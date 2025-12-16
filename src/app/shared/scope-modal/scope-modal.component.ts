import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../icon/icon.component';
@Component({
  selector: 'app-scope-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  templateUrl: './scope-modal.component.html',
  styleUrls: ['./scope-modal.component.scss'],
})
export class ScopeModalComponent implements OnChanges {
  @Input() open = false;
  @Input() scopes: string[] = [];
  @Input() parserName?: string;

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<string[]>();

  draftScopes: string[] = [];
  originalScopes: string[] = [];
  newScope = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['scopes']) {
      const incoming = Array.isArray(this.scopes) ? this.scopes : [];
      this.originalScopes = [...incoming];
      this.draftScopes = [...incoming];
      this.newScope = '';
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
      this.onCancel();
    }
  }

  get canAddScope(): boolean {
    return this.newScope.trim().length > 0;
  }

  get hasChanges(): boolean {
    if (this.originalScopes.length !== this.draftScopes.length) {
      return true;
    }

    const original = [...this.originalScopes].sort();
    const draft = [...this.draftScopes].sort();

    return original.some((scope, index) => scope !== draft[index]);
  }

  addScope(): void {
    const trimmed = this.newScope.trim();
    if (!trimmed) {
      return;
    }

    // avoid duplicates (exact match)
    if (!this.draftScopes.includes(trimmed)) {
      this.draftScopes = [...this.draftScopes, trimmed];
    }

    this.newScope = '';
  }

  removeScope(scope: string): void {
    this.draftScopes = this.draftScopes.filter((s) => s !== scope);
  }

  onCancel(): void {
    this.close.emit();
  }

  onSave(): void {
    // extra safety guard
    if (!this.hasChanges) {
      return;
    }

    this.save.emit(this.draftScopes);
  }
}
