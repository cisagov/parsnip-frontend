import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import {
  BitfieldFieldDto,
  BitfieldFieldCreatePayload,
} from '../../../../models/bitfield.model';

@Component({
  selector: 'app-bitfield-field-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './bitfields-field-form-modal.component.html',
  styleUrls: ['./bitfields-field-form-modal.component.scss'],
})
export class BitfieldsFieldFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly bitfieldId = input.required<number>();
  readonly fieldToEdit = input<BitfieldFieldDto | null>(null);
  readonly save = output<BitfieldFieldCreatePayload>();
  readonly cancel = output<void>();

  formData: any = {
    starting_bit: '',
    ending_bit: '',
    field_name: '',
    field_description: '',
    field_note: '',
    field_type: '',
    reference_type: '',
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  private resetForm() {
    const field = this.fieldToEdit();
    if (field) {
      this.formData = {
        starting_bit: field.bitfield_field_starting_bit ?? '',
        ending_bit: field.bitfield_field_ending_bit ?? '',
        field_name: field.bitfield_field_name || '',
        field_description: field.bitfield_field_description || '',
        field_note: field.bitfield_field_note || '',
        field_type: field.bitfield_field_type || '',
        reference_type: field.bitfield_field_reference_type || '',
      };
    } else {
      this.formData = {
        starting_bit: '',
        ending_bit: '',
        field_name: '',
        field_description: '',
        field_note: '',
        field_type: '',
        reference_type: '',
      };
    }
  }

  onFieldTypeChange() {
    if (this.formData.field_type !== 'enum') {
      this.formData.reference_type = '';
    }
  }

  onSubmit() {
    const data: BitfieldFieldCreatePayload = {
      starting_bit: Number(this.formData.starting_bit),
      ending_bit: Number(this.formData.ending_bit),
      field_name: this.formData.field_name?.trim(),
      field_description: this.formData.field_description?.trim() || '',
      field_note: this.formData.field_note?.trim() || '',
      field_type: this.formData.field_type,
      reference_type:
        this.formData.field_type === 'enum'
          ? this.formData.reference_type?.trim() || ''
          : '',
    };

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
