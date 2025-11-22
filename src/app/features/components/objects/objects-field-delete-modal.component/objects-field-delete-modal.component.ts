import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { ObjectField } from '../../../../models/object.model';

@Component({
  selector: 'app-objects-field-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './objects-field-delete-modal.component.html',
  styleUrls: ['./objects-field-delete-modal.component.scss'],
})
export class ObjectsFieldDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly fieldToDelete = input<ObjectField | null>(null);
  readonly confirm = output<void>();
  readonly cancel = output<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}