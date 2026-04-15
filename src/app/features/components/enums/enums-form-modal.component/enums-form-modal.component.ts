import { Component, input, output, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { EnumCreatePayload, EnumDto } from '../../../../models/enum.model';

@Component({
  selector: 'app-enums-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './enums-form-modal.component.html',
  styleUrls: ['./enums-form-modal.component.scss'],
})
export class EnumsFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly enumToEdit = input<EnumDto | null>(null);
  readonly save = output<EnumCreatePayload>();
  readonly saveAndAddAnother = output<EnumCreatePayload>();
  readonly cancel = output<void>();

  @ViewChild('nameInput') nameInput?: ElementRef<HTMLInputElement>;

  formData: any = {
    name: '',
    reference: '',
    note: '',
    size: '',
    endianness: 'big',
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  private resetForm(keepSize = false) {
    const enumItem = this.enumToEdit();

    if (enumItem) {
      this.formData = {
        name: enumItem.enum_name || '',
        reference: enumItem.enum_reference || '',
        note: enumItem.enum_notes || '',
        size: enumItem.enum_size || '',
        endianness: enumItem.enum_endianness || 'big',
      };
      return;
    }

    const previousSize = keepSize ? this.formData.size : '';

    this.formData = {
      name: '',
      reference: '',
      note: '',
      size: previousSize,
      endianness: 'big',
    };
  }

  private buildPayload(): EnumCreatePayload {
    const data: EnumCreatePayload = {
      enum_name: this.formData.name?.trim(),
      enum_reference: this.formData.reference?.trim() || null,
      enum_size: Number(this.formData.size),
      enum_endianness: this.formData.endianness || 'big',
      enum_notes: this.formData.note?.trim() || '',
    };

    return data;
  }

  onSubmit() {
    this.save.emit(this.buildPayload());
  }

  onSaveAndAddAnother(form: NgForm) {
    if (this.enumToEdit()) return;

    this.saveAndAddAnother.emit(this.buildPayload());

    // Reset All fields
     this.formData = {
      name: '',
      reference: '',
      note: '',
      size: '',
    };

    // Reset form state so validation looks clean
    form.resetForm({
      name: '',
      reference: '',
      note: '',
      size: '',
    });

    // Focus name input
    queueMicrotask(() => {
      const el = document.getElementById('name') as HTMLInputElement | null;
      el?.focus();
    });
  }

  onCancel() {
    this.cancel.emit();
  }
}
