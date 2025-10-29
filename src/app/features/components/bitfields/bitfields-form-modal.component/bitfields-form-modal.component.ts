import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal.component/modal.component';
import { Bitfield } from '../../../../models/bitfield.model';

@Component({
  selector: 'app-bitfields-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './bitfields-form-modal.component.html',
  styleUrls: ['./bitfields-form-modal.component.scss'],
})
export class BitfieldsFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly bitfieldToEdit = input<Bitfield | null>(null); 
  readonly save = output<Partial<Bitfield>>();
  readonly cancel = output<void>();

  formData: any = {
    bitfield_name: '',
    bitfield_reference: '',
    bitfield_note: '',
    bitfield_size: '',
    endianness: '',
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
        endianness: bitfield.endianness || '',
      };
    } else {
      this.formData = {
        bitfield_name: '',
        bitfield_reference: '',
        bitfield_note: '',
        bitfield_size: '',
        endianness: '',
      };
    }
  }

  onSubmit() {
    const data: Partial<Bitfield> = {
      bitfield_name: this.formData.bitfield_name,
      bitfield_reference: this.formData.bitfield_reference,
      bitfield_size: Number(this.formData.bitfield_size) as 8 | 16 | 32 | 64,
      endianness: this.formData.endianness,
    };

    if (this.formData.bitfield_note?.trim()) {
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
