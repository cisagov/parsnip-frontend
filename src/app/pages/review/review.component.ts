import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';
import { ParserContextService } from '../../services/parser-context.service';

@Component({
  selector: 'app-review',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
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
  readonly enums = signal<any[]>([]);
  readonly bitfields = signal<any[]>([]);
  readonly objectNames = signal<string[]>([]);
  readonly objectDetails = signal<any[]>([]);
  readonly parserDetails = signal<any>(null);
  readonly loading = signal(false);
  readonly validationMessages = signal<string[]>([]);

  selectedParser: string = '';

  ngOnInit() {
    this.configService.getConfigurations().subscribe(() => {
      const contextParser = this.parserContext.getParserName();
      const parserExists = this.allParsers().some(
        (p) => p.parser_name === contextParser
      );

      if (contextParser && parserExists) {
        this.selectedParser = contextParser;
        this.onParserChange();
      } else if (contextParser && !parserExists) {
        this.parserContext.setParserName('');
      }
    });
  }

  onParserChange() {
    if (!this.selectedParser) {
      this.enums.set([]);
      this.bitfields.set([]);
      this.objectNames.set([]);
      this.objectDetails.set([]);
      this.parserDetails.set(null);
      return;
    }

    this.loading.set(true);
    this.parserContext.setParserName(this.selectedParser);

    forkJoin({
      parser: this.configService.getConfiguration(this.selectedParser),
      enums: this.enumService.getEnums(this.selectedParser),
      bitfields: this.bitfieldService.getBitfields(this.selectedParser),
      objectNames: this.objectService.getObjects(this.selectedParser),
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
