import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { Switch } from '../../../../services/switch.service';

@Component({
  selector: 'app-switch-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './switch-delete-modal.component.html',
  styleUrls: ['./switch-delete-modal.component.scss'],
})
export class SwitchDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly switchToDelete = input<Switch | null>(null);
  readonly confirm = output<void>();
  readonly cancel = output<void>();

  onConfirm() {
    this.confirm.emit();
  }

  onCancel() {
    this.cancel.emit();
  }
}
