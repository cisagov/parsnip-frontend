import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal.component/modal.component';
import { EnumValue } from '../../../../models/enum.model';

@Component({
  selector: 'app-enums-value-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './enums-value-form-modal.component.html',
  styleUrls: ['./enums-value-form-modal.component.scss'],
})
export class EnumsValueFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly enumId = input.required<number>();
  readonly valueToEdit = input<EnumValue | null>(null);
  readonly save = output<Partial<EnumValue>>();
  readonly cancel = output<void>();

  formData: any = {
    field_value: '',
    field_name: '',
    log_value: '',
    field_note: '',
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  private resetForm() {
    const value = this.valueToEdit();
    if (value) {
      this.formData = {
        field_value: value.field_value ?? '',
        field_name: value.field_name || '',
        log_value: value.log_value || '',
        field_note: value.field_note || '',
      };
    } else {
      this.formData = {
        field_value: '',
        field_name: '',
        log_value: '',
        field_note: '',
      };
    }
  }

  onSubmit() {
    const data: Partial<EnumValue> = {
      field_value: this.formData.field_value?.trim(),
      field_name: this.formData.field_name?.trim(),
      log_value: this.formData.log_value?.trim(),
      field_note: this.formData.field_note?.trim() || null,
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
