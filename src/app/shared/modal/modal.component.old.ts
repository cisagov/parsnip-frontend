import { Component, input, output, effect } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal-old',
  imports: [CommonModule],
  template: `
    @if (isOpen()) {
      <div class="modal-backdrop" (click)="onBackdropClick()">
        <div class="modal-content" [class.wide]="wide()" (click)="onContentClick($event)">
          <div class="modal-header">
            <h2>{{ title() }}</h2>
            <button class="close-btn" (click)="close.emit()" type="button">
              ×
            </button>
          </div>
          <div class="modal-body">
            <ng-content></ng-content>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 20px;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
      max-width: 600px;
      width: 100%;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      animation: modalSlideIn 0.2s ease-out;
    }

    .modal-content.wide {
      max-width: 95vw;
      width: 95vw;
    }

    @keyframes modalSlideIn {
      from {
        transform: translateY(-20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px 24px 16px;
      border-bottom: 1px solid var(--border-color);
    }

    .modal-header h2 {
      font-size: 22px;
      font-weight: 600;
      color: var(--text-dark);
      margin: 0;
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 32px;
      line-height: 1;
      color: var(--text-light);
      cursor: pointer;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .close-btn:hover {
      background-color: rgba(0, 0, 0, 0.05);
      color: var(--text-dark);
    }

    .modal-body {
      padding: 24px;
      overflow-y: auto;
      flex: 1;
    }
  `]
})
export class ModalComponentOld {
  readonly isOpen = input.required<boolean>();
  readonly title = input.required<string>();
  readonly wide = input<boolean>(false);
  readonly close = output<void>();

  onBackdropClick() {
    this.close.emit();
  }

  onContentClick(event: Event) {
    event.stopPropagation();
  }
}
