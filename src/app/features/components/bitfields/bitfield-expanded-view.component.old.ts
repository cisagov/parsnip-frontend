import { Component, input, output, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../shared/modal/modal.component';
import { Bitfield, BitfieldField } from '../../../models/bitfield.model';
import { BitfieldService } from '../../../services/bitfield.service';
import { BitfieldFieldFormModalComponent } from './bitfields-field-form-modal.component/bitfields-field-form-modal.component';

@Component({
  selector: 'app-bitfield-expanded-view-old',
  imports: [CommonModule, ModalComponent, BitfieldFieldFormModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="bitfield()?.bitfield_name || 'BitField Details'"
      [wide]="true"
      (close)="close.emit()">
      @if (bitfield()) {
        <div class="expanded-content">
          <div class="bitfield-info">
            <div class="info-row">
              <span class="label">Reference:</span>
              <span class="value">{{ bitfield()!.bitfield_reference }}</span>
            </div>
            <div class="info-row">
              <span class="label">Size:</span>
              <span class="value">{{ bitfield()!.bitfield_size }} bit</span>
            </div>
            <div class="info-row">
              <span class="label">Endianness:</span>
              <span class="value">{{ bitfield()!.endianness }}</span>
            </div>
            @if (bitfield()!.bitfield_note) {
              <div class="info-row">
                <span class="label">Note:</span>
                <span class="value">{{ bitfield()!.bitfield_note }}</span>
              </div>
            }
          </div>

          <div class="fields-section">
            <div class="section-header">
              <h3>BitField Fields</h3>
              <button class="btn btn-primary" (click)="onAddField()">
                + Add Field
              </button>
            </div>

            @if (loading()) {
              <div class="spinner"></div>
            }

            @if (!loading() && fields().length === 0) {
              <p class="empty-state">No bitfield fields yet. Click "Add Field" to create one.</p>
            }

            @if (fields().length > 0) {
              <div class="table-container">
                <table class="fields-table">
                  <thead>
                    <tr>
                      <th>Start Bit</th>
                      <th>End Bit</th>
                      <th>Field Name</th>
                      <th>Description</th>
                      <th>Type</th>
                      <th>Ref Type</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (field of fields(); track field.id) {
                      <tr>
                        <td>{{ field.starting_bit }}</td>
                        <td>{{ field.ending_bit }}</td>
                        <td>{{ field.field_name }}</td>
                        <td>{{ field.field_description || '-' }}</td>
                        <td>{{ field.field_type }}</td>
                        <td>{{ field.reference_type || '-' }}</td>
                        <td class="actions-cell">
                          <button class="btn-icon" (click)="onEditField(field)" title="Edit">
                            <span>✎</span>
                          </button>
                          <button class="btn-icon danger" (click)="onDeleteField(field)" title="Delete">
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

    <app-bitfield-field-form-modal
      [isOpen]="showFieldFormModal()"
      [bitfieldId]="bitfield()?.id || 0"
      [fieldToEdit]="editingField()"
      (save)="onSaveField($event)"
      (cancel)="onCancelFieldForm()" />
  `,
  styles: [`
    .expanded-content {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .bitfield-info {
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
      min-width: 100px;
    }

    .value {
      color: var(--text-light);
    }

    .fields-section {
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

    .table-container {
      border: 1px solid var(--border-color);
      border-radius: 6px;
      overflow: hidden;
      overflow-x: auto;
    }

    .fields-table {
      width: 100%;
      border-collapse: collapse;
      background-color: white;
      table-layout: auto;
      min-width: 1400px;
    }

    .fields-table thead {
      background-color: #f5f5f5;
    }

    .fields-table th {
      padding: 12px 8px;
      text-align: left;
      font-weight: 600;
      color: var(--text-dark);
      font-size: 12px;
      border-bottom: 2px solid var(--border-color);
      white-space: nowrap;
    }

    .fields-table td {
      padding: 12px 8px;
      font-size: 13px;
      color: var(--text-dark);
      border-bottom: 1px solid #f0f0f0;
      word-break: break-word;
    }

    .fields-table tbody tr:hover {
      background-color: #f9f9f9;
    }

    .fields-table tbody tr:last-child td {
      border-bottom: none;
    }

    .fields-table th:nth-child(1),
    .fields-table td:nth-child(1) { min-width: 100px; width: 100px; }

    .fields-table th:nth-child(2),
    .fields-table td:nth-child(2) { min-width: 100px; width: 100px; }

    .fields-table th:nth-child(3),
    .fields-table td:nth-child(3) { min-width: 200px; }

    .fields-table th:nth-child(4),
    .fields-table td:nth-child(4) { min-width: 300px; }

    .fields-table th:nth-child(5),
    .fields-table td:nth-child(5) { min-width: 140px; }

    .fields-table th:nth-child(6),
    .fields-table td:nth-child(6) { min-width: 160px; }

    .fields-table th:nth-child(7),
    .fields-table td:nth-child(7) { min-width: 100px; width: 100px; }

    .actions-cell {
      text-align: right;
      white-space: nowrap;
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
export class BitfieldExpandedViewComponent {
  private readonly bitfieldService = inject(BitfieldService);
  
  readonly isOpen = input.required<boolean>();
  readonly bitfield = input<Bitfield | null>(null);
  readonly close = output<void>();

  readonly fields = signal<BitfieldField[]>([]);
  readonly loading = signal(false);
  readonly showFieldFormModal = signal(false);
  readonly editingField = signal<BitfieldField | null>(null);

  constructor() {
    effect(() => {
      const bitfield = this.bitfield();
      if (bitfield && this.isOpen()) {
        this.loadFields(bitfield.id!);
      }
    });
  }

  loadFields(bitfieldId: number) {
    this.loading.set(true);
    this.bitfieldService.getBitfieldFields(bitfieldId).subscribe({
      next: (fields) => {
        this.fields.set(fields);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      }
    });
  }

  onAddField() {
    this.editingField.set(null);
    this.showFieldFormModal.set(true);
  }

  onEditField(field: BitfieldField) {
    this.editingField.set(field);
    this.showFieldFormModal.set(true);
  }

  onSaveField(data: Partial<BitfieldField>) {
    const bitfieldId = this.bitfield()!.id!;
    
    if (this.editingField()) {
      // Update existing field
      this.bitfieldService.updateBitfieldField(this.editingField()!.id!, data).subscribe(() => {
        this.showFieldFormModal.set(false);
        this.editingField.set(null);
        this.loadFields(bitfieldId);
      });
    } else {
      // Create new field
      this.bitfieldService.createBitfieldField(bitfieldId, data).subscribe(() => {
        this.showFieldFormModal.set(false);
        this.loadFields(bitfieldId);
      });
    }
  }

  onCancelFieldForm() {
    this.showFieldFormModal.set(false);
    this.editingField.set(null);
  }

  onDeleteField(field: BitfieldField) {
    if (confirm(`Are you sure you want to delete this bitfield field?`)) {
      this.bitfieldService.deleteBitfieldField(field.id!).subscribe(() => {
        this.loadFields(this.bitfield()!.id!);
      });
    }
  }
}
