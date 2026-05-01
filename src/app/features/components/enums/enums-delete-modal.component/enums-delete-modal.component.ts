import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { EnumDto } from '../../../../models/enum.model';

@Component({
  selector: 'app-enums-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './enums-delete-modal.component.html',
  styleUrls: ['./enums-delete-modal.component.scss'],
})
export class EnumsDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly enumToDelete = input<EnumDto | null>(null);
  readonly confirm = output<number>();
  readonly cancel = output<void>();

  onConfirmDelete() {
    const item = this.enumToDelete();
    if (item && item.enum_id != null) {
      this.confirm.emit(item.enum_id);
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
