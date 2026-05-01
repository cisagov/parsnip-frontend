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
    // Treat an empty parsers list as "still loading" and don't touch the
    // selection. Emitting '' here fires before the page's restoreParser()
    // runs, and the parent's change handler would wipe sessionStorage.
    // Also never auto-pick parsers[0] — the parent owns defaulting, and
    // silently choosing a replacement would clobber a restored selection
    // during the brief window where the parent's plain-field sync trails
    // the context signal.
    if (!this.parsers || this.parsers.length === 0) {
      return;
    }

    if (this.selectedParserName && !this.parsers.some((p) => p.name === this.selectedParserName)) {
      this.selectedParserNameChange.emit('');
    }
  }

  onChange(value: string): void {
    this.selectedParserNameChange.emit(value);
  }

  onCreateParser(): void {
    this.createParser.emit();
  }
}