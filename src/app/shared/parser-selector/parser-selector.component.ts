import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ParserRef } from '../../models/parser.model';

@Component({
  selector: 'app-parser-selector',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './parser-selector.component.html',
  styleUrls: ['./parser-selector.component.scss'],
})
export class ParserSelectorComponent {
  @Input({ required: true }) parsers: ParserRef[] = [];
  @Input() selectedParserName = '';

  @Output() selectedParserNameChange = new EventEmitter<string>();
  @Output() createParser = new EventEmitter<void>();

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['parsers'] || changes['selectedParserName']) {
      this.ensureValidSelection();
    }
  }

  private ensureValidSelection(): void {
    if (!this.parsers || this.parsers.length === 0) {
      if (this.selectedParserName !== '') {
        this.selectedParserNameChange.emit('');
      }
      return;
    }

    const exists = this.selectedParserName
      ? this.parsers.some((p) => p.name === this.selectedParserName)
      : false;

    if (!exists) {
      const fallback = this.parsers[0]?.name ?? '';
      if (fallback !== this.selectedParserName) {
        this.selectedParserNameChange.emit(fallback);
      }
    }
  }

  onChange(value: string): void {
    this.selectedParserNameChange.emit(value);
  }

  onCreateParser(): void {
    this.createParser.emit();
  }
}