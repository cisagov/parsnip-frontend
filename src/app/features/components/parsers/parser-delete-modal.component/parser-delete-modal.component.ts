import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { Configuration } from '../../../../models/configuration.model';
import { ParserRef } from '../../../../models/parser.model';

@Component({
  selector: 'app-parser-delete-modal',
  standalone: true,
  imports: [CommonModule, ModalComponent],
  templateUrl: './parser-delete-modal.component.html',
  styleUrls: ['./parser-delete-modal.component.scss'],
})
export class ParserDeleteModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly parserToDelete = input<Configuration | ParserRef | null>(null);
  readonly confirm = output<number>(); // emits parser_name
  readonly cancel = output<void>();

  onConfirmDelete() {
    const id = this.parserToDelete()?.id;
    if (id) this.confirm.emit(id);
  }

  onCancel() {
    this.cancel.emit();
  }
}
