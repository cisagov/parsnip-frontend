import { Component, effect, inject, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";

import { ParserApiService } from "../../services/parser-api.service";
import { ParserContextService } from "../../services/parser-context.service";
import { ToastService } from "../../services/toast.services";
import { ParserSelectorComponent } from "../../shared/parser-selector/parser-selector.component";
import { ParserRef } from "../../models/parser.model";

@Component({
  selector: "app-export",
  standalone: true,
  imports: [CommonModule, FormsModule, ParserSelectorComponent, RouterLink],
  templateUrl: "./export.component.html",
  styleUrls: ["./export.component.scss"],
})
export class ExportComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly parserApi = inject(ParserApiService);
  private readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly allParsers = signal<ParserRef[]>([]);
  readonly selectedParser = this.parserContext.selectedParser;
  readonly exporting = signal(false);

  selectedParserName = "";

  constructor() {
    effect(() => {
      const parser = this.selectedParser();
      this.selectedParserName = parser?.name ?? "";
    });
  }

  ngOnInit(): void {
    this.parserApi.getParsers().subscribe({
      next: (parsers) => {
        this.allParsers.set(parsers);
        this.parserContext.restoreParser();
      },
      error: (err) => console.error("Failed to load parsers", err),
    });
  }

  onParserChangeName(parserName: string): void {
    this.selectedParserName = parserName;

    if (!parserName) {
      this.parserContext.clearParser();
      return;
    }

    const parser = this.allParsers().find((p) => p.name === parserName);
    if (parser) {
      this.parserContext.setParser(parser);
    }
  }

  goToFiles(): void {
    this.router.navigate(["/parsers"]);
  }

  downloadPackage(): void {
    const parser = this.selectedParser();
    if (!parser) return;

    this.exporting.set(true);
    this.parserApi.generateIL(parser.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${parser.name}.pil`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.exporting.set(false);
        this.toast.success(`Downloaded ${parser.name}.pil`);
      },
      error: (err) => {
        this.exporting.set(false);
        console.error("Failed to generate PIL package:", err);
        this.toast.error(
          err?.status === 404
            ? "generate_il endpoint not available on the backend yet"
            : "Failed to generate PIL package",
        );
      },
    });
  }
}
