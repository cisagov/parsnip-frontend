import { Component, effect, inject, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { ConfigurationService } from "../../services/configuration.service";
import { EnumService } from "../../services/enum.service";
import { BitfieldService } from "../../services/bitfield.service";
import { ObjectService } from "../../services/object.service";
import { ParserContextService } from "../../services/parser-context.service";
import { ParserSelectorComponent } from "../../shared/parser-selector/parser-selector.component";

@Component({
  selector: "app-export",
  standalone: true,
  imports: [CommonModule, FormsModule, ParserSelectorComponent],
  templateUrl: "./export.component.html",
  styleUrls: ["./export.component.scss"],
})
export class ExportComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly configService = inject(ConfigurationService);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly parserContext = inject(ParserContextService);

  readonly allParsers = this.configService.configurations;
  readonly selectedParser = this.parserContext.selectedParser;

  readonly exporting = signal(false);
  readonly enumCount = signal(0);
  readonly bitfieldCount = signal(0);
  readonly objectCount = signal(0);

  selectedParserName: string = '';

  constructor() {
    // keep dropdown synced with global parser selection
    effect(() => {
      const parser = this.selectedParser();
      this.selectedParserName = parser?.parser_name ?? "";
    });
  }

  ngOnInit() {
    this.configService.getConfigurations().subscribe(() => {
      // make global selection show up here
      this.parserContext.restoreParser();

      // If a parser is already selected globally, load counts
      const parser = this.selectedParser();
      if (parser?.parser_name) {
        this.loadParser(parser.parser_name);
      }
    });

    effect(() => {
      const parserName = this.selectedParser()?.parser_name ?? "";
      if (parserName) this.loadParser(parserName);
      else this.clearCounts();
    });
  }

  onParserChangeName(parserName: string) {
    this.selectedParserName = parserName;

    if (!parserName) {
      this.parserContext.clearParser();
      this.clearCounts();
      return;
    }

    const parser = this.allParsers().find((p) => p.parser_name === parserName);
    if (parser) {
      this.parserContext.setParser(parser);
      this.loadParser(parser.parser_name);
    }
  }

  private loadParser(parserName: string) {
    this.enumService.getEnums(parserName).subscribe((enums) => {
      this.enumCount.set(enums.length);
    });

    this.bitfieldService.getBitfields(parserName).subscribe((bfs) => {
      this.bitfieldCount.set(bfs.length);
    });

    this.objectService.getObjects(parserName).subscribe((objs) => {
      this.objectCount.set(objs.length);
    });
  }

  goToFiles() {
    this.router.navigate(["/files"]);
  }

  private clearCounts() {
    this.enumCount.set(0);
    this.bitfieldCount.set(0);
    this.objectCount.set(0);
  }

  exportConfiguration() {
    const parserName = this.selectedParser()?.parser_name;
    if (!parserName) return;

    this.exporting.set(true);
    this.configService.downloadConfiguration(parserName).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${parserName}_configuration.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error("Error exporting configuration:", err);
        alert("Failed to export configuration. Please try again.");
        this.exporting.set(false);
      },
    });
  }

  exportEnums() {
    const parserName = this.selectedParser()?.parser_name;
    if (!parserName) return;

    this.exporting.set(true);
    this.enumService.downloadEnums(parserName).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${parserName}_enums.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error("Error exporting enums:", err);
        alert("Failed to export enums. Please try again.");
        this.exporting.set(false);
      },
    });
  }

  exportBitfields() {
    const parserName = this.selectedParser()?.parser_name;
    if (!parserName) return;

    this.exporting.set(true);
    this.bitfieldService.downloadBitfields(parserName).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${parserName}_bitfields.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error("Error exporting bitfields:", err);
        alert("Failed to export bitfields. Please try again.");
        this.exporting.set(false);
      },
    });
  }

  exportObjects() {
    const parserName = this.selectedParser()?.parser_name;
    if (!parserName) return;

    this.exporting.set(true);
    this.objectService.downloadObjects(parserName).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${parserName}_objects.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error("Error exporting objects:", err);
        alert("Failed to export objects. Please try again.");
        this.exporting.set(false);
      },
    });
  }

  exportAll() {
    const parserName = this.selectedParser()?.parser_name;
    if (!parserName) return;

    this.exporting.set(true);

    this.configService.downloadConfiguration(parserName).subscribe({
      next: (blob) => this.downloadFile(blob, `${parserName}_configuration.zip`),
      error: (err) => console.error(err),
    });

    setTimeout(() => this.exportEnums(), 500);
    setTimeout(() => this.exportBitfields(), 1000);
    setTimeout(() => this.exportObjects(), 1500);
    setTimeout(() => this.exporting.set(false), 2000);
  }

  private downloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
