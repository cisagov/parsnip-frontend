import { Component, input, output, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { Enum } from '../../../models/enum.model';

@Component({
  selector: 'app-enum-form-modal-old',
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="enumToEdit() ? 'Edit Enum' : 'Add New Enum'"
      (close)="onCancel()">
      <form (ngSubmit)="onSubmit()" #enumForm="ngForm">
        <div class="form-group">
          <label for="name">Enum Name *</label>
          <input 
            type="text" 
            id="name"
            name="name"
            [(ngModel)]="formData.name"
            required
            class="form-control"
            placeholder="Enter enum name">
        </div>

        <div class="form-group">
          <label for="reference">Enum Reference *</label>
          <input 
            type="text" 
            id="reference"
            name="reference"
            [(ngModel)]="formData.reference"
            required
            class="form-control"
            placeholder="e.g., msg_type, status_code (short identifier for code generation)">
          <small class="help-text">Short identifier used in generated code (e.g., msg_type for MessageType)</small>
        </div>

        <div class="form-group">
          <label for="note">Enum Note</label>
          <input 
            type="text" 
            id="note"
            name="note"
            [(ngModel)]="formData.note"
            class="form-control"
            placeholder="String">
        </div>

        <div class="form-group">
          <label for="size">Enum Size *</label>
          <select 
            id="size"
            name="size"
            [(ngModel)]="formData.size"
            required
            class="form-control">
            <option value="">Select size</option>
            <option [value]="8">8 bit</option>
            <option [value]="16">16 bit</option>
            <option [value]="32">32 bit</option>
            <option [value]="64">64 bit</option>
          </select>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <span>✕</span> Cancel
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="!enumForm.form.valid">
            <span>✓</span> {{ enumToEdit() ? 'Update' : 'Save' }}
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
export class EnumFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly enumToEdit = input<Enum | null>(null);
  readonly save = output<Partial<Enum>>();
  readonly cancel = output<void>();

  formData: any = {
    name: '',
    reference: '',
    note: '',
    size: ''
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  resetForm() {
    const enumItem = this.enumToEdit();
    if (enumItem) {
      this.formData = {
        name: enumItem.name || '',
        reference: enumItem.reference || '',
        note: enumItem.note || '',
        size: enumItem.size || ''
      };
    } else {
      this.formData = {
        name: '',
        reference: '',
        note: '',
        size: ''
      };
    }
  }

  onSubmit() {
    const data: Partial<Enum> = {
      name: this.formData.name,
      reference: this.formData.reference,
      size: Number(this.formData.size) as 8 | 16 | 32 | 64
    };

    // Only include note if it has a value
    if (this.formData.note && this.formData.note.trim()) {
      data.note = this.formData.note;
    }

    if (this.enumToEdit()) {
      data.id = this.enumToEdit()!.id;
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
