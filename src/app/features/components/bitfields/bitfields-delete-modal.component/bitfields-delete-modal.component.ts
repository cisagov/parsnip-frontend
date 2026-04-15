import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { BitfieldDto } from '../../../../models/bitfield.model';

@Component({
  selector: 'app-bitfields-delete-modal',
  imports: [CommonModule, ModalComponent],
  templateUrl: './bitfields-delete-modal.component.html',
  styleUrls: ['./bitfields-delete-modal.component.scss']
})
export class BitfieldsDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly bitfieldToDelete = input<BitfieldDto | null>(null);
  readonly confirm = output<number>();
  readonly cancel = output<void>();

  onConfirmDelete() {
    const bf = this.bitfieldToDelete();
    if (bf && bf.bitfield_id != null) {
      this.confirm.emit(bf.bitfield_id);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
