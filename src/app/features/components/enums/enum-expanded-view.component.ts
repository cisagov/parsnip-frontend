import { Component, input, output, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { Enum, EnumValue } from '../../../models/enum.model';
import { EnumService } from '../../../services/enum.service';
import { EnumValueFormModalComponent } from './enum-value-form-modal.component';

@Component({
  selector: 'app-enum-expanded-view',
  imports: [CommonModule, ModalComponent, EnumValueFormModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="enum()?.name || 'Enum Details'"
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
              <h3>Enum Values</h3>
              <button class="btn btn-primary" (click)="onAddValue()">
                + Add Value
              </button>
            </div>

            @if (loading()) {
              <div class="spinner"></div>
            }

            @if (!loading() && values().length === 0) {
              <p class="empty-state">No enum values yet. Click "Add Value" to create one.</p>
            }

            @if (values().length > 0) {
              <div class="values-table">
                <div class="table-header">
                  <div class="col">Field Value</div>
                  <div class="col">Field Name</div>
                  <div class="col">Log Value</div>
                  <div class="col">Field Note</div>
                  <div class="col-actions">Actions</div>
                </div>
                @for (value of values(); track value.id) {
                  <div class="table-row">
                    <div class="col">{{ value.field_value }}</div>
                    <div class="col">{{ value.field_name }}</div>
                    <div class="col">{{ value.log_value }}</div>
                    <div class="col">{{ value.field_note || '-' }}</div>
                    <div class="col-actions">
                      <button class="btn-icon" (click)="onEditValue(value)" title="Edit">
                        <span>✎</span>
                      </button>
                      <button class="btn-icon danger" (click)="onDeleteValue(value)" title="Delete">
                        <span>🗑</span>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }
    </app-modal>

    <app-enum-value-form-modal
      [isOpen]="showValueFormModal()"
      [enumId]="enum()?.id || 0"
      [valueToEdit]="editingValue()"
      (save)="onSaveValue($event)"
      (cancel)="onCancelValueForm()" />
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

    .values-table {
      border: 1px solid var(--border-color);
      border-radius: 6px;
      overflow: hidden;
    }

    .table-header {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1.5fr 100px;
      background-color: #f5f5f5;
      padding: 12px;
      font-weight: 600;
      color: var(--text-dark);
      font-size: 13px;
      border-bottom: 1px solid var(--border-color);
    }

    .table-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr 1.5fr 100px;
      padding: 12px;
      border-bottom: 1px solid var(--border-color);
      font-size: 14px;
      color: var(--text-dark);
    }

    .table-row:last-child {
      border-bottom: none;
    }

    .table-row:hover {
      background-color: #f9f9f9;
    }

    .col {
      display: flex;
      align-items: center;
      padding: 0 8px;
    }

    .col-actions {
      display: flex;
      gap: 4px;
      justify-content: flex-end;
      padding: 0 8px;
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
      });
    } else {
      // Create new value
      this.enumService.createEnumValue(enumId, data).subscribe(() => {
        this.showValueFormModal.set(false);
        this.loadValues(enumId);
      });
    }
  }

  onCancelValueForm() {
    this.showValueFormModal.set(false);
    this.editingValue.set(null);
  }

  onDeleteValue(value: EnumValue) {
    if (confirm(`Are you sure you want to delete this enum value?`)) {
      this.enumService.deleteEnumValue(value.id!).subscribe(() => {
        this.loadValues(this.enum()!.id!);
      });
    }
  }
}
