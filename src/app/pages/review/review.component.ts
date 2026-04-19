import { Component, inject, OnInit, signal, effect } from "@angular/core";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';
import { SwitchService } from '../../services/switch.service';
import { ParserApiService } from '../../services/parser-api.service';
import { ParserContextService } from '../../services/parser-context.service';
import { ParserSelectorComponent } from '../../shared/parser-selector/parser-selector.component';
import { ParserRef } from '../../models/parser.model';
import { EnumDto } from '../../models/enum.model';
import { BitfieldDto } from '../../models/bitfield.model';
import { DependencyDto, ObjectDto } from '../../models/object.model';
import { SwitchDto } from '../../models/switch.model';
import { ConfigurationDto, PortTupleDto, ScopeDto, UserTypeDto } from '../../models/configuration.model';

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
  private readonly switchService = inject(SwitchService);
  private readonly parserApi = inject(ParserApiService);
  private readonly parserContext = inject(ParserContextService);

  readonly allParsers = signal<ParserRef[]>([]);
  readonly selectedParser = this.parserContext.selectedParser;

  readonly enums = signal<EnumDto[]>([]);
  readonly bitfields = signal<BitfieldDto[]>([]);
  readonly objects = signal<ObjectDto[]>([]);
  readonly switches = signal<SwitchDto[]>([]);
  readonly dependencies = signal<DependencyDto[]>([]);
  readonly scopes = signal<ScopeDto[]>([]);
  readonly userTypes = signal<UserTypeDto[]>([]);
  readonly parserDetails = signal<ConfigurationDto | null>(null);
  readonly portTuples = signal<PortTupleDto[]>([]);
  readonly loading = signal(false);
  readonly validationMessages = signal<string[]>([]);

  selectedParserName = '';

  constructor() {
    effect(() => {
      const parser = this.selectedParser();
      this.selectedParserName = parser?.name ?? '';
    });
  }

  ngOnInit(): void {
    this.parserApi.getParsers().subscribe({
      next: (parsers) => {
        this.allParsers.set(parsers);

        this.parserContext.restoreParser();

        const parser = this.selectedParser();
        if (parser?.id != null && parser.id >= 0) {
          this.loadParser(parser.id);
        }
      },
      error: (err) => {
        console.error('Failed to load parsers', err);
      },
    });
  }

  onParserChangeName(parserName: string): void {
    this.selectedParserName = parserName;

    if (!parserName) {
      this.parserContext.clearParser();
      this.clearPageData();
      return;
    }

    const parser = this.allParsers().find((p) => p.name === parserName);
    if (parser) {
      this.parserContext.setParser(parser);
      this.loadParser(parser.id);
    }
  }

  private loadParser(parserId: number): void {
    this.loading.set(true);

    forkJoin({
      parser: this.configService
        .getParserConfiguration(parserId)
        .pipe(catchError(() => of(null as ConfigurationDto | null))),
      enums: this.enumService.getEnumsForParser(parserId),
      bitfields: this.bitfieldService.getBitfieldsForParser(parserId),
      objects: this.objectService.getObjectsForParser(parserId),
      switches: this.switchService.getSwitchesForParser(parserId),
    })
      .pipe(
        // Aggregate dependencies from the parser's own objects + switches
        // rather than the global /dependencies endpoint, so this page is a
        // trustworthy pre-export review of the selected parser.
        switchMap((data) => {
          const objDeps$ =
            data.objects.length > 0
              ? forkJoin(
                  data.objects.map((o) =>
                    this.objectService
                      .getDependenciesForObject(o.object_id)
                      .pipe(catchError(() => of([]))),
                  ),
                )
              : of<DependencyDto[][]>([]);
          const swDeps$ =
            data.switches.length > 0
              ? forkJoin(
                  data.switches.map((s) =>
                    this.switchService
                      .getDependenciesForSwitch(s.switch_id)
                      .pipe(catchError(() => of([]))),
                  ),
                )
              : of<DependencyDto[][]>([]);
          return forkJoin([objDeps$, swDeps$]).pipe(
            map(([objDeps, swDeps]) => {
              const byId = new Map<number, DependencyDto>();
              for (const d of [...objDeps.flat(), ...swDeps.flat()]) {
                byId.set(d.dependency_id, d);
              }
              return { ...data, dependencies: [...byId.values()] };
            }),
          );
        }),
      )
      .subscribe({
      next: (data) => {
        this.parserDetails.set(data.parser);
        this.enums.set(data.enums);
        this.bitfields.set(data.bitfields);
        this.objects.set(data.objects);
        this.switches.set(data.switches);
        this.dependencies.set(data.dependencies);
        if (data.parser?.configuration_id) {
          forkJoin({
            pts: this.configService.getPortTuplesForConfiguration(data.parser.configuration_id),
            scopes: this.configService.getScopesForConfiguration(data.parser.configuration_id),
            userTypes: this.configService.getUserTypesForConfiguration(data.parser.configuration_id),
          }).subscribe({
            next: ({ pts, scopes, userTypes }) => {
              this.portTuples.set(pts);
              this.scopes.set(scopes);
              this.userTypes.set(userTypes);
            },
          });
        } else {
          this.portTuples.set([]);
          this.scopes.set([]);
          this.userTypes.set([]);
        }
        this.validateConfiguration();
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading parser data:', err);
        this.loading.set(false);
      },
    });
  }

  private clearPageData(): void {
    this.enums.set([]);
    this.bitfields.set([]);
    this.objects.set([]);
    this.switches.set([]);
    this.dependencies.set([]);
    this.scopes.set([]);
    this.userTypes.set([]);
    this.parserDetails.set(null);
    this.portTuples.set([]);
    this.validationMessages.set([]);
  }

  formatPortTuples(): string {
    return this.portTuples()
      .map((pt) => `${pt.tcp_or_udp}/${pt.number}`)
      .join(', ');
  }

  formatScopeNames(): string {
    return this.scopes().map((s) => s.name).join(', ');
  }

  formatUserTypeNames(): string {
    return this.userTypes().map((ut) => ut.type_name).join(', ');
  }

  goToEnum(enumId: number): void {
    const parserId = this.selectedParser()?.id;
    if (parserId == null) return;
    this.router.navigate(['/components', parserId, 'enums', enumId]);
  }

  goToBitfield(bitfieldId: number): void {
    const parserId = this.selectedParser()?.id;
    if (parserId == null) return;
    this.router.navigate(['/components', parserId, 'bitfields', bitfieldId]);
  }

  goToObject(objectId: number): void {
    const parserId = this.selectedParser()?.id;
    if (parserId == null) return;
    this.router.navigate(['/components', parserId, 'objects', objectId]);
  }

  goToComponentsTab(tab: 'enums' | 'bitfields' | 'objects'): void {
    const parser = this.selectedParser();
    if (!parser) return;

    this.router.navigate(['/components', parser.id], {
      state: {
        selectedParserId: parser.id,
        activeTab: tab,
      },
    });
  }

  goToFiles(): void {
    this.router.navigate(['/parsers']);
  }

  validateConfiguration(): void {
    const messages: string[] = [];
    const parser = this.parserDetails();

    if (!parser?.entry_point) {
      messages.push('Parser has no entry point defined');
    }

    if (this.objects().length === 0) {
      messages.push('No objects defined, parser may not function correctly');
    }

    const emptyObjects = this.objects().filter(
      (obj) => !obj.object_field_ids || obj.object_field_ids.length === 0
    );
    if (emptyObjects.length > 0) {
      messages.push(
        `${emptyObjects.length} object(s) have no fields defined: ${emptyObjects
          .map((o) => o.object_name)
          .join(', ')}`
      );
    }

    const emptyEnums = this.enums().filter(
      (e) => !e.enum_value_ids || e.enum_value_ids.length === 0
    );
    if (emptyEnums.length > 0) {
      messages.push(
        `${emptyEnums.length} enum(s) have no values defined: ${emptyEnums
          .map((e) => e.enum_name)
          .join(', ')}`
      );
    }

    this.validationMessages.set(messages);
  }

  isValid(): boolean {
    return this.validationMessages().length === 0;
  }

  goToExport(): void {
    this.router.navigate(['/export']);
  }
}
