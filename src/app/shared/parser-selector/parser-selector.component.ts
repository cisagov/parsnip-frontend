import { Component, EventEmitter, Input, Output, SimpleChanges } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Configuration } from "../../models/configuration.model";

@Component({
  selector: "app-parser-selector",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./parser-selector.component.html",
  styleUrls: ["./parser-selector.component.scss"],
})
export class ParserSelectorComponent {
  @Input({ required: true }) parsers: Configuration[] = [];
  @Input() selectedParserName = "";

  @Output() selectedParserNameChange = new EventEmitter<string>();
  @Output() createParser = new EventEmitter<void>();

   ngOnChanges(changes: SimpleChanges): void {
    // If the parser list changes, validate current selection.
    if (changes["parsers"] || changes["selectedParserName"]) {
      this.ensureValidSelection();
    }
  }

  private ensureValidSelection(): void {
    // No parsers -> selection must be empty
    if (!this.parsers || this.parsers.length === 0) {
      if (this.selectedParserName !== "") {
        this.selectedParserNameChange.emit("");
      }
      return;
    }

    // If selected exists, we're good
    const exists = this.selectedParserName
      ? this.parsers.some((p) => p.parser_name === this.selectedParserName)
      : false;

    if (!exists) {
      // Selection was deleted or invalid -> fallback to first parser
      const fallback = this.parsers[0]?.parser_name ?? "";
      if (fallback !== this.selectedParserName) {
        this.selectedParserNameChange.emit(fallback);
      }
    }
  }

  onChange(value: string) {
    this.selectedParserNameChange.emit(value);
  }

  onCreateParser() {
    this.createParser.emit();
  }
}
