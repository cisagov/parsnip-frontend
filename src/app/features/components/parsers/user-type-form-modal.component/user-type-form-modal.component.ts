import { Component, input, output, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { UserTypeDto, UserTypeCreatePayload } from '../../../../models/configuration.model';

@Component({
  selector: 'app-user-type-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './user-type-form-modal.component.html',
  styleUrls: ['./user-type-form-modal.component.scss'],
})
export class UserTypeFormModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly userTypeToEdit = input<UserTypeDto | null>(null);
  readonly save = output<UserTypeCreatePayload>();
  readonly cancel = output<void>();

  formData = { type_name: '', function_name: '', return_type: '' };

  private readonly resetOnOpen = effect(() => {
    if (this.isOpen()) {
      this.resetForm();
    }
  });

  resetForm() {
    const ut = this.userTypeToEdit();
    if (ut) {
      this.formData = {
        type_name: ut.type_name || '',
        function_name: ut.function_name || '',
        return_type: ut.return_type || '',
      };
    } else {
      this.formData = { type_name: '', function_name: '', return_type: '' };
    }
  }

  isValid(): boolean {
    return !!(
      this.formData.type_name.trim() &&
      this.formData.function_name.trim() &&
      this.formData.return_type.trim()
    );
  }

  onSubmit() {
    if (!this.isValid()) return;
    this.save.emit({
      type_name: this.formData.type_name.trim(),
      function_name: this.formData.function_name.trim(),
      return_type: this.formData.return_type.trim(),
    });
  }

  onCancel() {
    this.cancel.emit();
  }
}
