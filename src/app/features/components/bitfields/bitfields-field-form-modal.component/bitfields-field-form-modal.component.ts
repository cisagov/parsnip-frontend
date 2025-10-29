import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal.component/modal.component';
import { BitfieldField } from '../../../../models/bitfield.model';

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
        starting_bit: field.starting_bit ?? '',
        ending_bit: field.ending_bit ?? '',
        field_name: field.field_name || '',
        field_description: field.field_description || '',
        field_note: field.field_note || '',
        field_type: field.field_type || '',
        reference_type: field.reference_type || '',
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
    const data: Partial<BitfieldField> = {
      starting_bit: Number(this.formData.starting_bit),
      ending_bit: Number(this.formData.ending_bit),
      field_name: this.formData.field_name,
      field_description: this.formData.field_description || null,
      field_note: this.formData.field_note || null,
      field_type: this.formData.field_type,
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
