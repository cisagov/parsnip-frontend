import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { BitfieldField } from '../../../models/bitfield.model';

@Component({
  selector: 'app-bitfield-field-form-modal-old',
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="fieldToEdit() ? 'Edit BitField Field' : 'Add BitField Field'"
      (close)="onCancel()">
      <form (ngSubmit)="onSubmit()" #fieldForm="ngForm">
        <div class="form-row">
          <div class="form-group">
            <label for="starting_bit">Starting Bit *</label>
            <input 
              type="number" 
              id="starting_bit"
              name="starting_bit"
              [(ngModel)]="formData.starting_bit"
              required
              min="0"
              class="form-control"
              placeholder="e.g., 0, 4, 7">
            <small class="help-text">First bit position (0-indexed, bit 0 is rightmost/LSB)</small>
          </div>

          <div class="form-group">
            <label for="ending_bit">Ending Bit *</label>
            <input 
              type="number" 
              id="ending_bit"
              name="ending_bit"
              [(ngModel)]="formData.ending_bit"
              required
              min="0"
              class="form-control"
              placeholder="e.g., 3, 6, 15">
            <small class="help-text">Last bit position (inclusive)</small>
          </div>
        </div>

        <div class="form-group">
          <label for="field_name">Field Name *</label>
          <input 
            type="text" 
            id="field_name"
            name="field_name"
            [(ngModel)]="formData.field_name"
            required
            class="form-control"
            placeholder="e.g., enabled, priority, mode">
          <small class="help-text">Name of this bit field within the bitfield structure</small>
        </div>

        <div class="form-group">
          <label for="field_description">Field Description</label>
          <input 
            type="text" 
            id="field_description"
            name="field_description"
            [(ngModel)]="formData.field_description"
            class="form-control"
            placeholder="e.g., Enable/disable flag for this feature">
          <small class="help-text">Short description of what this field represents</small>
        </div>

        <div class="form-group">
          <label for="field_note">Field Note</label>
          <input 
            type="text" 
            id="field_note"
            name="field_note"
            [(ngModel)]="formData.field_note"
            class="form-control"
            placeholder="e.g., Set to 1 to enable, 0 to disable">
          <small class="help-text">Additional notes or usage instructions</small>
        </div>

        <div class="form-group">
          <label for="field_type">Field Type *</label>
          <select 
            id="field_type"
            name="field_type"
            [(ngModel)]="formData.field_type"
            required
            class="form-control"
            (change)="onFieldTypeChange()">
            <option value="">Select type</option>
            <option value="uint">uint</option>
            <option value="bool">bool</option>
            <option value="void">void</option>
            <option value="enum">enum</option>
          </select>
        </div>

        @if (formData.field_type === 'enum') {
          <div class="form-group">
            <label for="reference_type">Reference Type *</label>
            <input 
              type="text" 
              id="reference_type"
              name="reference_type"
              [(ngModel)]="formData.reference_type"
              [required]="formData.field_type === 'enum'"
              class="form-control"
              placeholder="e.g., MessageType, StatusCode">
            <small class="help-text">Name of the enum this field references</small>
          </div>
        }

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <span>✕</span> Cancel
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="!fieldForm.form.valid">
            <span>✓</span> Save
          </button>
        </div>
      </form>
    </app-modal>
  `,
  styles: [`
    .form-group {
      margin-bottom: 20px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: var(--text-dark);
      font-size: 14px;
    }

    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(255, 153, 51, 0.1);
    }

    .form-control::placeholder {
      color: var(--text-light);
    }

    .help-text {
      display: block;
      margin-top: 5px;
      font-size: 12px;
      color: var(--text-light);
      font-style: italic;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid var(--border-color);
    }

    .btn {
      padding: 10px 24px;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .btn-secondary {
      background-color: #f5f5f5;
      color: var(--text-dark);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
    }

    .btn-primary {
      background-color: var(--primary-color);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #e88a2e;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(255, 153, 51, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class BitfieldFieldFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly bitfieldId = input.required<number>();
  readonly fieldToEdit = input<BitfieldField | null>(null);
  readonly save = output<Partial<BitfieldField>>();
  readonly cancel = output<void>();

  formData: any = {
    starting_bit: '',
    ending_bit: '',
    field_name: '',
    field_description: '',
    field_note: '',
    field_type: '',
    reference_type: ''
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  resetForm() {
    const field = this.fieldToEdit();
    if (field) {
      this.formData = {
        starting_bit: field.starting_bit ?? '',
        ending_bit: field.ending_bit ?? '',
        field_name: field.field_name || '',
        field_description: field.field_description || '',
        field_note: field.field_note || '',
        field_type: field.field_type || '',
        reference_type: field.reference_type || ''
      };
    } else {
      this.formData = {
        starting_bit: '',
        ending_bit: '',
        field_name: '',
        field_description: '',
        field_note: '',
        field_type: '',
        reference_type: ''
      };
    }
  }

  onFieldTypeChange() {
    if (this.formData.field_type !== 'enum') {
      this.formData.reference_type = '';
    }
  }

  onSubmit() {
    const data: Partial<BitfieldField> = {
      starting_bit: Number(this.formData.starting_bit),
      ending_bit: Number(this.formData.ending_bit),
      field_name: this.formData.field_name,
      field_description: this.formData.field_description || null,
      field_note: this.formData.field_note || null,
      field_type: this.formData.field_type
    };

    if (this.formData.field_type === 'enum' && this.formData.reference_type) {
      data.reference_type = this.formData.reference_type;
    }

    if (this.fieldToEdit()) {
      data.id = this.fieldToEdit()!.id;
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
