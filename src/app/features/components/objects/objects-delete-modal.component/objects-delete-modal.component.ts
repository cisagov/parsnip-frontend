import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { ObjectEntity } from '../../../../models/object.model';

@Component({
  selector: 'app-objects-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './objects-delete-modal.component.html',
  styleUrls: ['./objects-delete-modal.component.scss']
})
export class ObjectsDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly objectToDelete = input<ObjectEntity | null>(null);
  readonly confirm = output<string>();
  readonly cancel = output<void>();

  onConfirmDelete() {
    if (this.objectToDelete() && this.objectToDelete()!.name) {
      this.confirm.emit(this.objectToDelete()!.name!);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}

