import { Component, input, output, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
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
  readonly saveAndAddAnother = output<Partial<Enum>>();
  readonly cancel = output<void>();

  @ViewChild('nameInput') nameInput?: ElementRef<HTMLInputElement>;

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

  private resetForm(keepSize = false) {
    const enumItem = this.enumToEdit();

    if (enumItem) {
      this.formData = {
        name: enumItem.name || '',
        reference: enumItem.reference || '',
        note: enumItem.note || '',
        size: enumItem.size || '',
      };
      return;
    }

    const previousSize = keepSize ? this.formData.size : '';

    this.formData = {
      name: '',
      reference: '',
      note: '',
      size: previousSize,
    };
  }

  private buildPayload(): Partial<Enum> {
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
