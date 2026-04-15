import { Component, effect, inject, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { catchError, of } from "rxjs";

import { EnumService } from "../../services/enum.service";
import { BitfieldService } from "../../services/bitfield.service";
import { ObjectService } from "../../services/object.service";
import { SwitchService } from "../../services/switch.service";
import { ConfigurationService } from "../../services/configuration.service";
import { ParserApiService } from "../../services/parser-api.service";
import { ParserContextService } from "../../services/parser-context.service";
import { ToastService } from "../../services/toast.services";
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
  private readonly switchService = inject(SwitchService);
  private readonly configService = inject(ConfigurationService);
  private readonly parserApi = inject(ParserApiService);
  private readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly allParsers = signal<ParserRef[]>([]);
  readonly selectedParser = this.parserContext.selectedParser;

  readonly exporting = signal(false);
  readonly enumCount = signal(0);
  readonly bitfieldCount = signal(0);
  readonly objectCount = signal(0);
  readonly switchCount = signal(0);
  readonly dependencyCount = signal(0);
  readonly configurationPresent = signal(false);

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

    this.switchService.getSwitchesForParser(parserId).subscribe((switches) => {
      this.switchCount.set(switches.length);
    });

    // Dependencies are a global pool (not parser-scoped). Show the total so
    // the user knows what's available to link from this parser's switches/objects.
    this.objectService.listDependencies().subscribe((deps) => {
      this.dependencyCount.set(deps.length);
    });

    this.configService
      .getParserConfiguration(parserId)
      .pipe(catchError(() => of(null)))
      .subscribe((config) => {
        this.configurationPresent.set(config != null);
      });
  }

  private clearCounts(): void {
    this.enumCount.set(0);
    this.bitfieldCount.set(0);
    this.objectCount.set(0);
    this.switchCount.set(0);
    this.dependencyCount.set(0);
    this.configurationPresent.set(false);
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
