import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { BitfieldDto, BitfieldCreatePayload } from '../../../../models/bitfield.model';

@Component({
  selector: 'app-bitfields-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './bitfields-form-modal.component.html',
  styleUrls: ['./bitfields-form-modal.component.scss'],
})
export class BitfieldsFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly bitfieldToEdit = input<BitfieldDto | null>(null);

  readonly save = output<BitfieldCreatePayload>();
  readonly saveAndAddAnother = output<BitfieldCreatePayload>();
  readonly cancel = output<void>();

  formData: any = {
    bitfield_name: '',
    bitfield_reference: '',
    bitfield_note: '',
    bitfield_size: '',
    bitfield_endianness: 'big',
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  private resetForm() {
    const bitfield = this.bitfieldToEdit();

    if (bitfield) {
      this.formData = {
        bitfield_name: bitfield.bitfield_name || '',
        bitfield_reference: bitfield.bitfield_reference || '',
        bitfield_note: bitfield.bitfield_note || '',
        bitfield_size: bitfield.bitfield_size || '',
        bitfield_endianness: bitfield.bitfield_endianness || '',
      };
    } else {
      this.formData = {
        bitfield_name: '',
        bitfield_reference: '',
        bitfield_note: '',
        bitfield_size: '',
        bitfield_endianness: 'big',
      };
    }
  }

  private buildPayload(): BitfieldCreatePayload {
    return {
      bitfield_name: this.formData.bitfield_name?.trim(),
      bitfield_reference: this.formData.bitfield_reference?.trim() || '',
      bitfield_size: Number(this.formData.bitfield_size),
      bitfield_endianness: this.formData.bitfield_endianness || 'big',
      bitfield_note: this.formData.bitfield_note?.trim() || '',
    };
  }

  onSubmit() {
    this.save.emit(this.buildPayload());
  }

  onSaveAndAddAnother(form: NgForm) {
    if (this.bitfieldToEdit()) return;

    this.saveAndAddAnother.emit(this.buildPayload());

    this.formData = {
      bitfield_name: '',
      bitfield_reference: '',
      bitfield_note: '',
      bitfield_size: '',
      bitfield_endianness: 'big',
    };

    form.resetForm({
      bitfield_name: '',
      bitfield_reference: '',
      bitfield_note: '',
      bitfield_size: '',
      bitfield_endianness: 'big',
    });

    queueMicrotask(() => {
      const el = document.getElementById('bitfield_name') as HTMLInputElement | null;
      el?.focus();
    });
  }

  onCancel() {
    this.cancel.emit();
  }
}
