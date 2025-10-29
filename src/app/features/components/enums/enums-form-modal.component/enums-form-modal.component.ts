import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal.component/modal.component';
import { Enum } from '../../../../models/enum.model';

@Component({
  selector: 'app-enums-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './enums-form-modal.component.html',
  styleUrls: ['./enums-form-modal.component.scss'],
})
export class EnumsFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly enumToEdit = input<Enum | null>(null);
  readonly save = output<Partial<Enum>>();
  readonly cancel = output<void>();

  formData: any = {
    name: '',
    reference: '',
    note: '',
    size: '',
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  private resetForm() {
    const enumItem = this.enumToEdit();
    if (enumItem) {
      this.formData = {
        name: enumItem.name || '',
        reference: enumItem.reference || '',
        note: enumItem.note || '',
        size: enumItem.size || '',
      };
    } else {
      this.formData = {
        name: '',
        reference: '',
        note: '',
        size: '',
      };
    }
  }

  onSubmit() {
    const data: Partial<Enum> = {
      name: this.formData.name?.trim(),
      reference: this.formData.reference?.trim(),
      size: Number(this.formData.size) as 8 | 16 | 32 | 64,
    };

    if (this.formData.note && this.formData.note.trim()) {
      data.note = this.formData.note.trim();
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
