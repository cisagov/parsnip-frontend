import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { Configuration } from '../../../../models/configuration.model';

@Component({
  selector: 'app-parser-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './parser-delete-modal.component.html',
  styleUrls: ['./parser-delete-modal.component.scss'],
})
export class ParserDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly parserToDelete = input<Configuration | null>(null);
  readonly confirm = output<string>(); // emits parser_name
  readonly cancel = output<void>();

  onConfirmDelete() {
    const name = this.parserToDelete()?.parser_name;
    if (name) this.confirm.emit(name);
  }

  onCancel() {
    this.cancel.emit();
  }
}
