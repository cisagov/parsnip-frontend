import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { BitfieldField } from '../../../../models/bitfield.model';

@Component({
  selector: 'app-bitfield-field-delete-modal',
  imports: [CommonModule, ModalComponent],
  templateUrl: './bitfields-field-delete-modal.component.html',
  styleUrls: ['./bitfields-field-delete-modal.component.scss']
})
export class BitfieldsFieldDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly fieldToDelete = input<BitfieldField | null>(null);
  readonly confirm = output<void>();
  readonly cancel = output<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}
