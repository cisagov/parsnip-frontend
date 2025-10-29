import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { EnumValue } from '../../../models/enum.model';

@Component({
  selector: 'app-enum-value-form-modal-old',
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="valueToEdit() ? 'Edit Enum Value' : 'Add Enum Value'"
      (close)="onCancel()">
      <form (ngSubmit)="onSubmit()" #valueForm="ngForm">
        <div class="form-group">
          <label for="field_value">Field Value *</label>
          <input 
            type="text" 
            id="field_value"
            name="field_value"
            [(ngModel)]="formData.field_value"
            required
            class="form-control"
            placeholder="e.g., 1, 0x01, 255, 0xFF">
          <small class="help-text">The actual numeric/hex value read from the protocol packet</small>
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
            placeholder="e.g., REQUEST, RESPONSE, SYN, ACK">
          <small class="help-text">Constant name used in generated code (typically UPPERCASE)</small>
        </div>

        <div class="form-group">
          <label for="log_value">Log Value *</label>
          <input 
            type="text" 
            id="log_value"
            name="log_value"
            [(ngModel)]="formData.log_value"
            required
            class="form-control"
            placeholder="e.g., Request Message, Response, Synchronize">
          <small class="help-text">Human-readable text displayed in logs and UI output</small>
        </div>

        <div class="form-group">
          <label for="field_note">Field Note</label>
          <input 
            type="text" 
            id="field_note"
            name="field_note"
            [(ngModel)]="formData.field_note"
            class="form-control"
            placeholder="e.g., Sent by client to initiate connection">
          <small class="help-text">Optional documentation explaining when/why this value is used</small>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <span>✕</span> Cancel
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="!valueForm.form.valid">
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
export class EnumValueFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly enumId = input.required<number>();
  readonly valueToEdit = input<EnumValue | null>(null);
  readonly save = output<Partial<EnumValue>>();
  readonly cancel = output<void>();

  formData: any = {
    field_value: '',
    field_name: '',
    log_value: '',
    field_note: ''
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  resetForm() {
    const value = this.valueToEdit();
    if (value) {
      this.formData = {
        field_value: value.field_value ?? '',
        field_name: value.field_name || '',
        log_value: value.log_value || '',
        field_note: value.field_note || ''
      };
    } else {
      this.formData = {
        field_value: '',
        field_name: '',
        log_value: '',
        field_note: ''
      };
    }
  }

  onSubmit() {
    const data: Partial<EnumValue> = {
      field_value: this.formData.field_value,
      field_name: this.formData.field_name,
      log_value: this.formData.log_value,
      field_note: this.formData.field_note || null
    };

    if (this.valueToEdit()) {
      data.id = this.valueToEdit()!.id;
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
