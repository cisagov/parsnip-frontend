import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { Enum } from '../../../../models/enum.model';

@Component({
  selector: 'app-enums-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './enums-delete-modal.component.html',
  styleUrls: ['./enums-delete-modal.component.scss'],
})
export class EnumsDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly enumToDelete = input<Enum | null>(null);
  readonly confirm = output<number>();
  readonly cancel = output<void>();

  onConfirmDelete() {
    if (this.enumToDelete() && this.enumToDelete()!.id) {
      this.confirm.emit(this.enumToDelete()!.id!);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
