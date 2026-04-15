import { Component, effect, inject, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";

import { EnumService } from "../../services/enum.service";
import { BitfieldService } from "../../services/bitfield.service";
import { ObjectService } from "../../services/object.service";
import { ParserApiService } from "../../services/parser-api.service";
import { ParserContextService } from "../../services/parser-context.service";
import { ParserSelectorComponent } from "../../shared/parser-selector/parser-selector.component";
import { ParserRef } from "../../models/parser.model";

@Component({
  selector: "app-export",
  standalone: true,
  imports: [CommonModule, FormsModule, ParserSelectorComponent],
  templateUrl: "./export.component.html",
  styleUrls: ["./export.component.scss"],
})
export class ExportComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly parserApi = inject(ParserApiService);
  private readonly parserContext = inject(ParserContextService);

  readonly allParsers = signal<ParserRef[]>([]);
  readonly selectedParser = this.parserContext.selectedParser;

  readonly exporting = signal(false);
  readonly enumCount = signal(0);
  readonly bitfieldCount = signal(0);
  readonly objectCount = signal(0);

  selectedParserName = "";

  constructor() {
    effect(() => {
      const parser = this.selectedParser();
      this.selectedParserName = parser?.name ?? "";
      if (parser?.id != null && parser.id >= 0) {
        this.loadParser(parser.id);
      } else {
        this.clearCounts();
      }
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
      this.clearCounts();
      return;
    }

    const parser = this.allParsers().find((p) => p.name === parserName);
    if (parser) {
      this.parserContext.setParser(parser);
    }
  }

  private loadParser(parserId: number): void {
    this.enumService.getEnumsForParser(parserId).subscribe((enums) => {
      this.enumCount.set(enums.length);
    });

    this.bitfieldService.getBitfieldsForParser(parserId).subscribe((bfs) => {
      this.bitfieldCount.set(bfs.length);
    });

    this.objectService.getObjectsForParser(parserId).subscribe((objs) => {
      this.objectCount.set(objs.length);
    });
  }

  private clearCounts(): void {
    this.enumCount.set(0);
    this.bitfieldCount.set(0);
    this.objectCount.set(0);
  }

  goToFiles(): void {
    this.router.navigate(["/files"]);
  }

  // Download/export endpoints are not implemented by the backend.
  // Export flow lives in the compiler pipeline, not a backend route.
  exportConfiguration(): void {
    console.warn('Download/export runs through the compiler pipeline, not the API.');
  }

  exportEnums(): void {
    console.warn('Download/export runs through the compiler pipeline, not the API.');
  }

  exportBitfields(): void {
    console.warn('Download/export runs through the compiler pipeline, not the API.');
  }

  exportObjects(): void {
    console.warn('Download/export runs through the compiler pipeline, not the API.');
  }

  exportAll(): void {
    console.warn('Download/export runs through the compiler pipeline, not the API.');
  }
}
