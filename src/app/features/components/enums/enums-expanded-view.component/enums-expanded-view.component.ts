import { Component, input, output, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Enum, EnumValue } from '../../../../models/enum.model';
import { EnumService } from '../../../../services/enum.service';
import { EnumsValueFormModalComponent } from '../enums-value-form-modal.component/enums-value-form-modal.component';
import { EnumsBulkImportModalComponent } from '../enums-bulk-import-modal.component/enums-bulk-import-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { EnumsValueDeleteModalComponent } from '../enums-value-delete-modal.component/enums-value-delete-modal.component';

@Component({
  selector: 'app-enums-expanded-view',
  standalone: true,
  imports: [CommonModule, IconComponent, EnumsValueFormModalComponent, EnumsValueDeleteModalComponent, EnumsBulkImportModalComponent],
  templateUrl: './enums-expanded-view.component.html',
  styleUrls: ['./enums-expanded-view.component.scss'],
})
export class EnumsExpandedViewComponent {
  private readonly enumService = inject(EnumService);

  readonly isOpen = input.required<boolean>();
  readonly enum = input<Enum | null>(null);
   readonly parserName = input.required<string>();
  readonly close = output<void>();

  readonly values = signal<EnumValue[]>([]);
  readonly loading = signal(false);
  readonly showValueFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingValue = signal<EnumValue | null>(null);
  readonly deletingValue = signal<EnumValue | null>(null);
  readonly showBulkImportModal = signal(false);

  constructor() {
    effect(() => {
      const enumItem = this.enum();
      if (enumItem && this.isOpen()) {
        this.loadValues(enumItem.id!);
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

  onEditValue(value: EnumValue) {
    this.editingValue.set(value);
    this.showValueFormModal.set(true);
  }

  onSaveValue(data: Partial<EnumValue>) {
    const enumId = this.enum()!.id!;

    if (this.editingValue()) {
      this.enumService.updateEnumValue(this.editingValue()!.id!, data).subscribe(() => {
        this.showValueFormModal.set(false);
        this.editingValue.set(null);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      });
    } else {
      this.enumService.createEnumValue(enumId, data).subscribe(() => {
        this.showValueFormModal.set(false);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      });
    }
  }

  onCancelValueForm() {
    this.showValueFormModal.set(false);
    this.editingValue.set(null);
  }

  onDeleteValue(value: EnumValue) {
    this.deletingValue.set(value);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const value = this.deletingValue();
    if (!value) return;

    const enumId = this.enum()!.id!;
    this.enumService.deleteEnumValue(value.id!).subscribe(() => {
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

  onSaveBulkImport(values: Partial<EnumValue>[]) {
    const enumId = this.enum()!.id!;
    this.loading.set(true);

    this.enumService.bulkCreateEnumValues(enumId, values).subscribe({
      next: (response) => {
        this.showBulkImportModal.set(false);
        alert(`Successfully imported ${response.count} enum values!`);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      },
      error: (error) => {
        this.loading.set(false);
        const errorMsg = error.error?.error || 'Failed to import enum values';
        const details = error.error?.details;
        if (details && Array.isArray(details)) {
          const errorList = details
            .map((d: any) => `Row ${d.index + 1}: ${JSON.stringify(d.error)}`)
            .join('\n');
          alert(`Import failed:\n\n${errorMsg}\n\n${errorList}`);
        } else {
          alert(`Import failed: ${errorMsg}`);
        }
      },
    });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadParentEnum(enumId: number) {
    this.enumService.getEnum(enumId).subscribe({
      next: (updatedEnum) => {
        const currentEnums = this.enumService.enums();
        const index = currentEnums.findIndex((e) => e.id === enumId);
        if (index !== -1) {
          const updated = [...currentEnums];
          updated[index] = updatedEnum;
          this.enumService.enums.set(updated);
        }
      },
      error: (err) => {
        console.error('Error reloading parent enum:', err);
      },
    });
  }
}
