import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { EnumValueCreatePayload, EnumValueDto } from '../../../../models/enum.model';
import { parseEnumValueNumber } from '../../../../shared/enum-value-number.util';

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
  readonly enumSize = input<number | null>(null);
  readonly valueToEdit = input<EnumValueDto | null>(null);
  readonly save = output<EnumValueCreatePayload>();
  readonly cancel = output<void>();

  formData: any = {
    enum_value: '',
    enum_value_name: '',
    enum_log_value: '',
    enum_value_note: '',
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
        enum_value: value.enum_value != null ? String(value.enum_value) : '',
        enum_value_name: value.enum_value_name || '',
        enum_log_value: value.enum_log_value || '',
        enum_value_note: value.enum_value_note || '',
      };
    } else {
      this.formData = {
        enum_value: '',
        enum_value_name: '',
        enum_log_value: '',
        enum_value_note: '',
      };
    }
  }

  onSubmit() {
    const parsed = parseEnumValueNumber(this.formData.enum_value, this.enumSize());
    if (parsed.error || parsed.value == null) return;

    const data: EnumValueCreatePayload = {
      enum_value: parsed.value,
      enum_value_name: this.formData.enum_value_name?.trim(),
      enum_log_value: this.formData.enum_log_value?.trim(),
      enum_value_note: this.formData.enum_value_note?.trim() || '',
    };

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }

  enumValueError(): string | null {
    return parseEnumValueNumber(this.formData.enum_value, this.enumSize()).error ?? null;
  }
}
