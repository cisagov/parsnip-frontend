import { Component, input, output, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { Enum, EnumValue } from '../../../models/enum.model';
import { EnumService } from '../../../services/enum.service';
import { EnumValueFormModalComponent } from './enum-value-form-modal.component-old';
import { EnumBulkImportModalComponent } from './enum-bulk-import-modal.component-old';

@Component({
  selector: 'app-enum-expanded-view-old',
  imports: [CommonModule, ModalComponent, EnumValueFormModalComponent, EnumBulkImportModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="enum()?.name || 'Enum Details'"
      [wide]="true"
      (close)="close.emit()">
      @if (enum()) {
        <div class="expanded-content">
          <div class="enum-info">
            <div class="info-row">
              <span class="label">Reference:</span>
              <span class="value">{{ enum()!.reference }}</span>
            </div>
            <div class="info-row">
              <span class="label">Size:</span>
              <span class="value">{{ enum()!.size }} bit</span>
            </div>
            @if (enum()!.note) {
              <div class="info-row">
                <span class="label">Note:</span>
                <span class="value">{{ enum()!.note }}</span>
              </div>
            }
          </div>

          <div class="values-section">
            <div class="section-header">
              <h3>Enum Values ({{ values().length }})</h3>
              <div class="header-actions">
                <button class="btn btn-secondary" (click)="onBulkImport()">
                  ⬆ Bulk Import
                </button>
                <button class="btn btn-primary" (click)="onAddValue()">
                  + Add Value
                </button>
              </div>
            </div>

            @if (loading()) {
              <div class="spinner"></div>
            }

            @if (!loading() && values().length === 0) {
              <p class="empty-state">No enum values yet. Click "Add Value" to create one.</p>
            }

            @if (values().length > 0) {
              <div class="table-container">
                <table class="values-table">
                  <thead>
                    <tr>
                      <th>Field Value</th>
                      <th>Field Name</th>
                      <th>Log Value</th>
                      <th>Field Note</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (value of values(); track value.id) {
                      <tr>
                        <td>{{ value.field_value }}</td>
                        <td>{{ value.field_name }}</td>
                        <td>{{ value.log_value }}</td>
                        <td>{{ value.field_note || '-' }}</td>
                        <td class="actions-cell">
                          <button class="btn-icon" (click)="onEditValue(value)" title="Edit">
                            <span>✎</span>
                          </button>
                          <button class="btn-icon danger" (click)="onDeleteValue(value)" title="Delete">
                            <span>🗑</span>
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }
          </div>
        </div>
      }
    </app-modal>

    <app-enum-value-form-modal-old
      [isOpen]="showValueFormModal()"
      [enumId]="enum()?.id || 0"
      [valueToEdit]="editingValue()"
      (save)="onSaveValue($event)"
      (cancel)="onCancelValueForm()" />

    <app-enum-bulk-import-modal-old
      [isOpen]="showBulkImportModal()"
      (save)="onSaveBulkImport($event)"
      (cancel)="onCancelBulkImport()" />
  `,
  styles: [`
    .expanded-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .enum-info {
      background-color: #f9f9f9;
      padding: 16px;
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .info-row {
      display: flex;
      gap: 12px;
    }

    .label {
      font-weight: 600;
      color: var(--text-dark);
      min-width: 80px;
    }

    .value {
      color: var(--text-light);
    }

    .values-section {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .section-header h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-dark);
      margin: 0;
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .table-container {
      border: 1px solid var(--border-color);
      border-radius: 6px;
      overflow: hidden;
      overflow-x: auto;
    }

    .values-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: auto;
      min-width: 1600px;
    }

    .values-table thead {
      background-color: #f5f5f5;
    }

    .values-table th {
      padding: 12px 20px;
      text-align: left;
      font-weight: 600;
      color: var(--text-dark);
      font-size: 13px;
      border-bottom: 2px solid var(--border-color);
      white-space: nowrap;
    }

    .values-table td {
      padding: 12px 20px;
      font-size: 14px;
      color: var(--text-dark);
      border-bottom: 1px solid #eee;
      vertical-align: top;
    }

    .values-table tbody tr:hover {
      background-color: #f9f9f9;
    }

    .values-table tbody tr:last-child td {
      border-bottom: none;
    }

    .values-table th:nth-child(1),
    .values-table td:nth-child(1) {
      min-width: 100px;
      width: 100px;
      white-space: nowrap;
    }

    .values-table th:nth-child(2),
    .values-table td:nth-child(2) {
      min-width: 380px;
      white-space: nowrap;
    }

    .values-table th:nth-child(3),
    .values-table td:nth-child(3) {
      min-width: 320px;
    }

    .values-table th:nth-child(4),
    .values-table td:nth-child(4) {
      min-width: 550px;
    }

    .values-table th:nth-child(5),
    .values-table td:nth-child(5) {
      min-width: 100px;
      width: 100px;
    }

    .actions-cell {
      text-align: right;
      white-space: nowrap;
    }

    .actions-cell .btn-icon {
      display: inline-flex;
      margin-left: 4px;
    }

    .btn-icon {
      width: 28px;
      height: 28px;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
      font-size: 16px;
    }

    .btn-icon:hover {
      background-color: rgba(0, 0, 0, 0.05);
    }

    .btn-icon.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    .empty-state {
      text-align: center;
      color: var(--text-light);
      padding: 32px;
    }

    .btn {
      padding: 8px 16px;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      transition: all 0.2s;
    }

    .btn-primary {
      background-color: var(--primary-color);
      color: white;
    }

    .btn-primary:hover {
      background-color: #e88a2e;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(255, 153, 51, 0.3);
    }
  `]
})
export class EnumExpandedViewComponent {
  private readonly enumService = inject(EnumService);
  
  readonly isOpen = input.required<boolean>();
  readonly enum = input<Enum | null>(null);
  readonly close = output<void>();

  readonly values = signal<EnumValue[]>([]);
  readonly loading = signal(false);
  readonly showValueFormModal = signal(false);
  readonly editingValue = signal<EnumValue | null>(null);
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
      }
    });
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
      // Update existing value
      this.enumService.updateEnumValue(this.editingValue()!.id!, data).subscribe(() => {
        this.showValueFormModal.set(false);
        this.editingValue.set(null);
        this.loadValues(enumId);
        // Reload the parent enum to update the value count
        this.reloadParentEnum(enumId);
      });
    } else {
      // Create new value
      this.enumService.createEnumValue(enumId, data).subscribe(() => {
        this.showValueFormModal.set(false);
        this.loadValues(enumId);
        // Reload the parent enum to update the value count
        this.reloadParentEnum(enumId);
      });
    }
  }

  onCancelValueForm() {
    this.showValueFormModal.set(false);
    this.editingValue.set(null);
  }

  onDeleteValue(value: EnumValue) {
    if (confirm(`Are you sure you want to delete this enum value?`)) {
      const enumId = this.enum()!.id!;
      this.enumService.deleteEnumValue(value.id!).subscribe(() => {
        this.loadValues(enumId);
        // Reload the parent enum to update the value count
        this.reloadParentEnum(enumId);
      });
    }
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
        // Reload the parent enum to update the value count
        this.reloadParentEnum(enumId);
      },
      error: (error) => {
        this.loading.set(false);
        const errorMsg = error.error?.error || 'Failed to import enum values';
        const details = error.error?.details;
        if (details && Array.isArray(details)) {
          const errorList = details.map((d: any) => `Row ${d.index + 1}: ${JSON.stringify(d.error)}`).join('\n');
          alert(`Import failed:\n\n${errorMsg}\n\n${errorList}`);
        } else {
          alert(`Import failed: ${errorMsg}`);
        }
      }
    });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadParentEnum(enumId: number) {
    // Reload the specific enum to update its values count in the parent list
    this.enumService.getEnum(enumId).subscribe({
      next: (updatedEnum) => {
        // Update the enums signal in the service
        const currentEnums = this.enumService.enums();
        const index = currentEnums.findIndex(e => e.id === enumId);
        if (index !== -1) {
          const updated = [...currentEnums];
          updated[index] = updatedEnum;
          this.enumService.enums.set(updated);
        }
      },
      error: (err) => {
        console.error('Error reloading parent enum:', err);
      }
    });
  }
}
