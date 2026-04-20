import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss'],
})
export class ModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly heading = input.required<string>();
  readonly wide = input<boolean>(false);
  readonly tall = input<boolean>(false);
  readonly close = output<void>();

  onBackdropClick() {
    this.close.emit();
  }

  onContentClick(event: Event) {
    event.stopPropagation();
  }
}
