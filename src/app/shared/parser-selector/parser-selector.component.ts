import { Component, EventEmitter, Input, Output } from "@angular/core";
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

  onChange(value: string) {
    this.selectedParserNameChange.emit(value);
  }

  onCreateParser() {
    this.createParser.emit();
  }
}
