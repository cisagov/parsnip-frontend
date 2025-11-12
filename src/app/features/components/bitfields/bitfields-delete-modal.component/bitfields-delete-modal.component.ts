import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { Bitfield } from '../../../../models/bitfield.model';

@Component({
  selector: 'app-bitfields-delete-modal',
  imports: [CommonModule, ModalComponent],
  templateUrl: './bitfields-delete-modal.component.html',
  styleUrls: ['./bitfields-delete-modal.component.scss']
})
export class BitfieldsDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly bitfieldToDelete = input<Bitfield | null>(null);
  readonly confirm = output<number>();
  readonly cancel = output<void>();

  onConfirmDelete() {
    if (this.bitfieldToDelete() && this.bitfieldToDelete()!.id) {
      this.confirm.emit(this.bitfieldToDelete()!.id!);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}