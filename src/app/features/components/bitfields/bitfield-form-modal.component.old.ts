import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { Bitfield } from '../../../models/bitfield.model';

@Component({
  selector: 'app-bitfield-form-modal-old',
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="bitfieldToEdit() ? 'Edit BitField' : 'Add BitField'"
      (close)="onCancel()">
      <form (ngSubmit)="onSubmit()" #bitfieldForm="ngForm">
        <div class="form-group">
          <label for="bitfield_name">BitField Name *</label>
          <input 
            type="text" 
            id="bitfield_name"
            name="bitfield_name"
            [(ngModel)]="formData.bitfield_name"
            required
            class="form-control"
            placeholder="Enter bitfield name">
        </div>

        <div class="form-group">
          <label for="bitfield_reference">BitField Reference *</label>
          <input 
            type="text" 
            id="bitfield_reference"
            name="bitfield_reference"
            [(ngModel)]="formData.bitfield_reference"
            required
            class="form-control"
            placeholder="e.g., flags, status_bits, ctrl_bits">
          <small class="help-text">Short identifier for code generation (e.g., flags for ProtocolFlags)</small>
        </div>

        <div class="form-group">
          <label for="bitfield_note">BitField Note</label>
          <input 
            type="text" 
            id="bitfield_note"
            name="bitfield_note"
            [(ngModel)]="formData.bitfield_note"
            class="form-control"
            placeholder="e.g., Control and status flags for the protocol header">
          <small class="help-text">Optional description of this bitfield's purpose</small>
        </div>

        <div class="form-group">
          <label for="bitfield_size">BitField Size *</label>
          <select 
            id="bitfield_size"
            name="bitfield_size"
            [(ngModel)]="formData.bitfield_size"
            required
            class="form-control">
            <option value="">Select size</option>
            <option [value]="8">8 bit</option>
            <option [value]="16">16 bit</option>
            <option [value]="32">32 bit</option>
            <option [value]="64">64 bit</option>
          </select>
        </div>

        <div class="form-group">
          <label for="endianness">Endianness *</label>
          <select 
            id="endianness"
            name="endianness"
            [(ngModel)]="formData.endianness"
            required
            class="form-control">
            <option value="">Select endianness</option>
            <option value="big">Big Endian</option>
            <option value="little">Little Endian</option>
          </select>
          <small class="help-text">Byte order for multi-byte bitfields (Big = most significant byte first, Little = least significant byte first)</small>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <span>✕</span> Cancel
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="!bitfieldForm.form.valid">
            <span>✓</span> {{ bitfieldToEdit() ? 'Update' : 'Save' }}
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
export class BitfieldFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly bitfieldToEdit = input<Bitfield | null>(null);
  readonly save = output<Partial<Bitfield>>();
  readonly cancel = output<void>();

  formData: any = {
    bitfield_name: '',
    bitfield_reference: '',
    bitfield_note: '',
    bitfield_size: '',
    endianness: ''
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  resetForm() {
    const bitfield = this.bitfieldToEdit();
    if (bitfield) {
      this.formData = {
        bitfield_name: bitfield.bitfield_name || '',
        bitfield_reference: bitfield.bitfield_reference || '',
        bitfield_note: bitfield.bitfield_note || '',
        bitfield_size: bitfield.bitfield_size || '',
        endianness: bitfield.endianness || ''
      };
    } else {
      this.formData = {
        bitfield_name: '',
        bitfield_reference: '',
        bitfield_note: '',
        bitfield_size: '',
        endianness: ''
      };
    }
  }

  onSubmit() {
    const data: Partial<Bitfield> = {
      bitfield_name: this.formData.bitfield_name,
      bitfield_reference: this.formData.bitfield_reference,
      bitfield_size: Number(this.formData.bitfield_size) as 8 | 16 | 32 | 64,
      endianness: this.formData.endianness
    };

    // Only include note if it has a value
    if (this.formData.bitfield_note && this.formData.bitfield_note.trim()) {
      data.bitfield_note = this.formData.bitfield_note;
    }

    if (this.bitfieldToEdit()) {
      data.id = this.bitfieldToEdit()!.id;
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
