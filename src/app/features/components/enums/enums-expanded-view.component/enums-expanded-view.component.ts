import { Component, input, output, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { concat, of } from 'rxjs';
import { catchError, map, toArray } from 'rxjs/operators';
import {
  EnumDto,
  EnumValueCreatePayload,
  EnumValueDto,
  EnumValueUpdatePayload,
} from '../../../../models/enum.model';
import { EnumService } from '../../../../services/enum.service';
import { EnumsValueFormModalComponent } from '../enums-value-form-modal.component/enums-value-form-modal.component';
import { EnumsBulkImportModalComponent } from '../enums-bulk-import-modal.component/enums-bulk-import-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { EnumsValueDeleteModalComponent } from '../enums-value-delete-modal.component/enums-value-delete-modal.component';
import { ToastService } from '../../../../services/toast.services';
import { apiErrorMessage } from '../../../../shared/api-error.util';
import { enumValuePrecisionTitle as enumValuePrecisionTitleFor } from '../../../../shared/enum-value-number.util';

@Component({
  selector: 'app-enums-expanded-view',
  standalone: true,
  imports: [CommonModule, IconComponent, EnumsValueFormModalComponent, EnumsValueDeleteModalComponent, EnumsBulkImportModalComponent],
  templateUrl: './enums-expanded-view.component.html',
  styleUrls: ['./enums-expanded-view.component.scss'],
})
export class EnumsExpandedViewComponent {
  private readonly enumService = inject(EnumService);
  private readonly toast = inject(ToastService);

  readonly isOpen = input.required<boolean>();
  readonly enum = input<EnumDto | null>(null);
  readonly parserName = input.required<string>();
  readonly close = output<void>();

  readonly values = signal<EnumValueDto[]>([]);
  readonly loading = signal(false);
  readonly showValueFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingValue = signal<EnumValueDto | null>(null);
  readonly deletingValue = signal<EnumValueDto | null>(null);
  readonly showBulkImportModal = signal(false);

  constructor() {
    effect(() => {
      const enumItem = this.enum();
      if (enumItem && this.isOpen()) {
        this.loadValues(enumItem.enum_id);
      }
    });
  }

  loadValues(enumId: number) {
    this.loading.set(true);
    this.enumService.getEnumValues(enumId).subscribe({
      next: (values) => {
        this.values.set(values);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  onClose() {
    this.close.emit();
  }

  onAddValue() {
    this.editingValue.set(null);
    this.showValueFormModal.set(true);
  }

  onEditValue(value: EnumValueDto) {
    this.editingValue.set(value);
    this.showValueFormModal.set(true);
  }

  onSaveValue(data: EnumValueCreatePayload) {
    const enumId = this.enum()!.enum_id;
    const editing = this.editingValue();

    if (editing) {
      const payload: EnumValueUpdatePayload = data;
      this.enumService.updateEnumValue(editing.enum_value_id, payload).subscribe({
        next: () => {
          this.showValueFormModal.set(false);
          this.editingValue.set(null);
          this.loadValues(enumId);
          this.reloadParentEnum(enumId);
        },
        error: (err) => {
          this.toast.error(apiErrorMessage(err, 'Failed to update enum value.'));
        },
      });
    } else {
      this.enumService.createEnumValueForEnum(enumId, data).subscribe({
        next: () => {
          this.showValueFormModal.set(false);
          this.loadValues(enumId);
          this.reloadParentEnum(enumId);
        },
        error: (err) => {
          this.toast.error(apiErrorMessage(err, 'Failed to create enum value.'));
        },
      });
    }
  }

  onCancelValueForm() {
    this.showValueFormModal.set(false);
    this.editingValue.set(null);
  }

  onDeleteValue(value: EnumValueDto) {
    this.deletingValue.set(value);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const value = this.deletingValue();
    if (!value) return;

    const enumId = this.enum()!.enum_id;
    this.enumService.deleteEnumValue(value.enum_value_id).subscribe(() => {
      this.showDeleteModal.set(false);
      this.deletingValue.set(null);
      this.loadValues(enumId);
      this.reloadParentEnum(enumId);
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingValue.set(null);
  }

  onBulkImport() {
    this.showBulkImportModal.set(true);
  }

  onSaveBulkImport(values: EnumValueCreatePayload[]) {
    const enumId = this.enum()!.enum_id;
    if (values.length === 0) {
      this.showBulkImportModal.set(false);
      return;
    }
    this.loading.set(true);

    // Sequential — parallel fan-out on large batches exhausts the browser's per-origin connection budget.
    // Per-op catchError: one aborted POST (ERR_ABORTED from Chromium throttle) must not abandon the rest of the queue.
    const ops = values.map((v) =>
      this.enumService.createEnumValueForEnum(enumId, v).pipe(
        map(() => ({ ok: true as const })),
        catchError((err) =>
          of({
            ok: false as const,
            error: apiErrorMessage(err, 'Failed to import enum value.'),
          }),
        ),
      ),
    );
    concat(...ops)
      .pipe(toArray())
      .subscribe({
        next: (responses) => {
          const failedResponses = responses.filter((r) => !r.ok);
          const succeeded = responses.length - failedResponses.length;
          const failed = failedResponses.length;
          this.showBulkImportModal.set(false);
          if (failed === 0) {
            this.toast.success(`Imported ${succeeded} enum values`);
          } else {
            this.toast.error(
              `Imported ${succeeded}/${responses.length} enum values (${failed} failed): ${failedResponses[0].error}`,
              10000,
            );
          }
          this.loadValues(enumId);
          this.reloadParentEnum(enumId);
        },
      });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadParentEnum(enumId: number) {
    this.enumService.getEnum(enumId).subscribe({
      error: (err) => {
        console.error('Error reloading parent enum:', err);
      },
    });
  }

  enumValuePrecisionTitle(value: number): string | null {
    return enumValuePrecisionTitleFor(value);
  }
}
