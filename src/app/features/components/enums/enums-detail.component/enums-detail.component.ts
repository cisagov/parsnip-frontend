import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { concat, of } from 'rxjs';
import { catchError, map, toArray } from 'rxjs/operators';

import {
  EnumCreatePayload,
  EnumDto,
  EnumValueCreatePayload,
  EnumValueDto,
  EnumValueUpdatePayload,
} from '../../../../models/enum.model';
import { EnumService } from '../../../../services/enum.service';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { EnumsValueFormModalComponent } from '../enums-value-form-modal.component/enums-value-form-modal.component';
import { EnumsBulkImportModalComponent } from '../enums-bulk-import-modal.component/enums-bulk-import-modal.component';
import { EnumsValueDeleteModalComponent } from '../enums-value-delete-modal.component/enums-value-delete-modal.component';
import { EnumsFormModalComponent } from '../enums-form-modal.component/enums-form-modal.component';
import { EnumsDeleteModalComponent } from '../enums-delete-modal.component/enums-delete-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';
import { ToastService } from '../../../../services/toast.services';
import { apiErrorMessage } from '../../../../shared/api-error.util';
import { enumValuePrecisionTitle as enumValuePrecisionTitleFor } from '../../../../shared/enum-value-number.util';

@Component({
  selector: 'app-enums-detail',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    EnumsValueFormModalComponent,
    EnumsValueDeleteModalComponent,
    EnumsBulkImportModalComponent,
    EnumsFormModalComponent,
    EnumsDeleteModalComponent,
  ],
  templateUrl: './enums-detail.component.html',
  styleUrls: ['./enums-detail.component.scss'],
})
export class EnumsDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly enumService = inject(EnumService);
  private readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly enum = signal<EnumDto | null>(null);
  readonly parserName = signal<string>('');
  readonly loading = signal(true);

  readonly values = signal<EnumValueDto[]>([]);
  readonly showValueFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingValue = signal<EnumValueDto | null>(null);
  readonly deletingValue = signal<EnumValueDto | null>(null);
  readonly showBulkImportModal = signal(false);
  readonly showEnumFormModal = signal(false);
  readonly showEnumDeleteModal = signal(false);
  currentParser: string | null = '';

  ngOnInit() {
    const parserIdParam = this.route.snapshot.paramMap.get('parserId');
    if (parserIdParam && !Number.isNaN(Number(parserIdParam))) {
      const routeParserId = Number(parserIdParam);
      const existing = this.parserContext.getParser();
      if (!existing || existing.id !== routeParserId) {
        this.parserContext.setParser({ id: routeParserId, name: '', configurationId: null });
      }
    }

    const ctxName = this.parserContext.getParserName();
    this.currentParser = ctxName;
    if (ctxName) {
      this.parserName.set(ctxName);
    }

    const idParam = this.route.snapshot.paramMap.get('enumId');
    if (!idParam) {
      this.loading.set(false);
      return;
    }

    const enumId = Number(idParam);

    this.enumService.getEnum(enumId).subscribe({
      next: (e) => {
        this.enum.set(e);
        this.loadValues(enumId);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading enum:', err);
        this.loading.set(false);
      },
    });
  }

  goBack() {
    const parserId = this.parserContext.getParserId();
    if (parserId != null && parserId >= 0) {
      this.router.navigate([`/components/${parserId}`], {
        state: { activeTab: 'enums' as const },
      });
      return;
    }

    this.router.navigate(['/components']);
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

  onAddValue() {
    this.editingValue.set(null);
    this.showValueFormModal.set(true);
  }

  onEditValue(value: EnumValueDto) {
    this.editingValue.set(value);
    this.showValueFormModal.set(true);
  }

  onSaveValue(data: EnumValueCreatePayload) {
    const currentEnum = this.enum();
    if (!currentEnum?.enum_id) return;

    const enumId = currentEnum.enum_id;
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
    const currentEnum = this.enum();
    if (!value || !currentEnum?.enum_id) return;

    const enumId = currentEnum.enum_id;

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
    const currentEnum = this.enum();
    if (!currentEnum?.enum_id) return;

    const enumId = currentEnum.enum_id;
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
      next: (updatedEnum) => {
        this.enum.set(updatedEnum);
      },
    });
  }

  onEditEnum() {
    this.showEnumFormModal.set(true);
  }

  onSaveEnum(payload: EnumCreatePayload) {
    const current = this.enum();
    if (!current) return;
    this.enumService.updateEnum(current.enum_id, payload).subscribe({
      next: () => {
        this.showEnumFormModal.set(false);
        this.reloadParentEnum(current.enum_id);
      },
      error: (err) => {
        console.error('Failed to update enum:', err);
        this.toast.error(apiErrorMessage(err, 'Failed to update enum.'));
      },
    });
  }

  onCancelEnumForm() {
    this.showEnumFormModal.set(false);
  }

  onDeleteEnum() {
    this.showEnumDeleteModal.set(true);
  }

  onConfirmDeleteEnum(enumId: number) {
    this.enumService.deleteEnum(enumId).subscribe({
      next: () => {
        this.showEnumDeleteModal.set(false);
        this.goBack();
      },
      error: (err) => {
        console.error('Failed to delete enum:', err);
        this.toast.error('Failed to delete enum.');
      },
    });
  }

  onCancelDeleteEnum() {
    this.showEnumDeleteModal.set(false);
  }

  enumValuePrecisionTitle(value: number): string | null {
    return enumValuePrecisionTitleFor(value);
  }
}
