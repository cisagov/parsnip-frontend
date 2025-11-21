import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { EnumValue } from '../../../../models/enum.model';

@Component({
  selector: 'app-enums-value-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './enums-value-delete-modal.component.html',
  styleUrls: ['./enums-value-delete-modal.component.scss'],
})
export class EnumsValueDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly valueToDelete = input<EnumValue | null>(null);
  readonly confirm = output<void>();
  readonly cancel = output<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}
