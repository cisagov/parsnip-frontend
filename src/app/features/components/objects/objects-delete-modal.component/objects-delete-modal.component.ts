import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { ObjectDto } from '../../../../models/object.model';

@Component({
  selector: 'app-objects-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './objects-delete-modal.component.html',
  styleUrls: ['./objects-delete-modal.component.scss']
})
export class ObjectsDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly objectToDelete = input<ObjectDto | null>(null);
  readonly confirm = output<number>();
  readonly cancel = output<void>();

  onConfirmDelete() {
    const obj = this.objectToDelete();
    if (obj && obj.object_id != null) {
      this.confirm.emit(obj.object_id);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
