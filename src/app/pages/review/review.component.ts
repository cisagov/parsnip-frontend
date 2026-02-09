import { Component, inject, OnInit, signal, effect } from "@angular/core";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';
import { ParserContextService } from '../../services/parser-context.service';
import { ParserSelectorComponent } from '../../shared/parser-selector/parser-selector.component';

@Component({
  selector: 'app-review',
  standalone: true,
  imports: [CommonModule, FormsModule, ParserSelectorComponent, RouterLink],
  templateUrl: './review.component.html',
  styleUrls: ['./review.component.scss'],
})
export class ReviewComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly configService = inject(ConfigurationService);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly parserContext = inject(ParserContextService);

  readonly allParsers = this.configService.configurations;
  readonly selectedParser = this.parserContext.selectedParser;
  
  readonly enums = signal<any[]>([]);
  readonly bitfields = signal<any[]>([]);
  readonly objectNames = signal<string[]>([]);
  readonly objectDetails = signal<any[]>([]);
  readonly parserDetails = signal<any>(null);
  readonly loading = signal(false);
  readonly validationMessages = signal<string[]>([]);

  selectedParserName: string = '';

 constructor() {
    // keep dropdown in sync with global parser selection
    effect(() => {
      const parser = this.selectedParser();
      this.selectedParserName = parser?.parser_name ?? "";
    });
  }

  ngOnInit() {
    this.configService.getConfigurations().subscribe(() => {
      // makes global selection show up here
      this.parserContext.restoreParser();

      // If a parser is already selected globally, load the page data
      const parser = this.selectedParser();
      if (parser?.parser_name) {
        this.loadParser(parser.parser_name);
      }
    });
  }

  onParserChangeName(parserName: string) {
    this.selectedParserName = parserName;

    if (!parserName) {
      this.parserContext.clearParser();
      this.clearPageData();
      return;
    }

    const parser = this.allParsers().find((p) => p.parser_name === parserName);
    if (parser) {
      this.parserContext.setParser(parser);
      this.loadParser(parser.parser_name);
    }
  }

  private loadParser(parserName: string) {
    this.loading.set(true);

    forkJoin({
      parser: this.configService.getConfiguration(parserName),
      enums: this.enumService.getEnums(parserName),
      bitfields: this.bitfieldService.getBitfields(parserName),
      objectNames: this.objectService.getObjects(parserName),
    }).subscribe({
      next: (data) => {
        this.parserDetails.set(data.parser);
        this.enums.set(data.enums);
        this.bitfields.set(data.bitfields);
        this.objectNames.set(data.objectNames);

        if (data.objectNames.length > 0) {
          const objectRequests = data.objectNames.map((name) =>
            this.objectService.getObject(name)
          );
          forkJoin(objectRequests).subscribe({
            next: (objects) => {
              this.objectDetails.set(objects);
              this.validateConfiguration();
              this.loading.set(false);
            },
            error: () => this.loading.set(false),
          });
        } else {
          this.objectDetails.set([]);
          this.validateConfiguration();
          this.loading.set(false);
        }
      },
      error: (err) => {
        console.error('Error loading parser data:', err);
        this.loading.set(false);
      },
    });
  }

  private clearPageData() {
    this.enums.set([]);
    this.bitfields.set([]);
    this.objectNames.set([]);
    this.objectDetails.set([]);
    this.parserDetails.set(null);
    this.validationMessages.set([]);
  }

  goToEnum(enumId: string | number) {
    if (!this.selectedParserName) return;
    this.router.navigate(['/components', this.selectedParserName, 'enums', enumId]);
  }

  goToBitfield(bitfieldId: string | number) {
    if (!this.selectedParserName) return;
    this.router.navigate(['/components', this.selectedParserName, 'bitfields', bitfieldId]);
  }

  goToObject(objectName: string) {
    if (!this.selectedParserName) return;
    this.router.navigate(['/components', this.selectedParserName, 'objects', objectName]);
  }

  goToComponentsTab(tab: 'enums' | 'bitfields' | 'objects') {
    const parserName = this.selectedParserName || this.selectedParser()?.parser_name;
    if (!parserName) return;

    this.router.navigate(['/components', parserName], {
      state: {
        selectedParser: parserName,
        activeTab: tab,
      },
    });
  }

  goToFiles() {
    this.router.navigate(["/files"]);
  }

  validateConfiguration() {
    const messages: string[] = [];
    const parser = this.parserDetails();

    if (!parser?.entry_point) {
      messages.push('Parser has no entry point defined');
    }

    if (this.objectDetails().length === 0) {
      messages.push('No objects defined - parser may not function correctly');
    }

    const emptyObjects = this.objectDetails().filter(
      (obj) => !obj.fields || obj.fields.length === 0
    );
    if (emptyObjects.length > 0) {
      messages.push(
        `${emptyObjects.length} object(s) have no fields defined: ${emptyObjects
          .map((o) => o.name)
          .join(', ')}`
      );
    }

    const emptyEnums = this.enums().filter(
      (e) => !e.values || e.values.length === 0
    );
    if (emptyEnums.length > 0) {
      messages.push(
        `${emptyEnums.length} enum(s) have no values defined: ${emptyEnums
          .map((e) => e.name)
          .join(', ')}`
      );
    }

    this.validationMessages.set(messages);
  }

  isValid(): boolean {
    return this.validationMessages().length === 0;
  }

  goToExport() {
    this.router.navigate(['/export']);
  }
}
