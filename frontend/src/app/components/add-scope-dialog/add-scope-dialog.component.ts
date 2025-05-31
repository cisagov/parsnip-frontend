import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ParserService } from '../../services/parser.service';

@Component({
  selector: 'app-add-scope-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-scope-dialog.component.html',
  styleUrls: ['./add-scope-dialog.component.scss']
})
export class AddScopeDialogComponent {
  @Input() parserId = '';
  @Output() closeDialog = new EventEmitter<void>();
  @Output() scopeAdded = new EventEmitter<void>();

  scopeName = '';

  constructor(private parserService: ParserService) {}

  onCancel(): void {
    this.closeDialog.emit();
  }

  onConfirm(): void {
    if (!this.scopeName.trim() || !this.parserId) {
      return;
    }

    const newScope = {
      name: this.scopeName.trim(),
      color: 'blue',
      isDefault: false
    };

    this.parserService.addScope(this.parserId, newScope);
    this.scopeAdded.emit();
    this.scopeName = '';
  }
} 