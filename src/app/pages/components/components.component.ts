import { Component, signal, inject, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { EnumsListComponent } from '../../features/components/enums/enums-list.component/enums-list.component';
import { FormsModule } from '@angular/forms';
import { BitfieldsListComponent } from '../../features/components/bitfields/bitfields-list.component/bitfields-list.component';
import { ObjectsListComponent } from '../../features/components/objects/objects-list.component/objects-list.component';
import { ObjectsExpandedViewComponent } from '../../features/components/objects/objects-expanded-view.component/objects-expanded-view.component';
import { SwitchesListComponent } from '../../features/components/switches/switches-list.component/switches-list.component';
import { SwitchesExpandedViewComponent } from '../../features/components/switches/switches-expanded-view.component/switches-expanded-view.component';
import { ConfigurationService } from '../../services/configuration.service';
import { ParserContextService } from '../../services/parser-context.service';
import { EnumsExpandedViewComponent } from '../../features/components/enums/enums-expanded-view.component/enums-expanded-view.component';
import { BitfieldsExpandedViewComponent } from '../../features/components/bitfields/bitfields-expanded-view.component/bitfields-expanded-view.component';
import { AngularSplitModule } from 'angular-split';
import { ParserSelectorComponent } from '../../shared/parser-selector/parser-selector.component';
import { ParserRef } from '../../models/parser.model';
import { ParserApiService } from '../../services/parser-api.service';

@Component({
  selector: 'app-components',
  standalone: true,
  imports: [
    AngularSplitModule,
    CommonModule,
    FormsModule,
    ParserSelectorComponent,
    EnumsListComponent,
    EnumsExpandedViewComponent,
    BitfieldsListComponent,
    BitfieldsExpandedViewComponent,
    ObjectsListComponent,
    ObjectsExpandedViewComponent,
    SwitchesListComponent,
    SwitchesExpandedViewComponent,
  ],
  templateUrl: './components.component.html',
  styleUrls: ['./components.component.scss'],
})
export class ComponentsComponent implements OnInit {
  private readonly parserApi = inject(ParserApiService);
  private readonly configService = inject(ConfigurationService);
  private readonly parserContext = inject(ParserContextService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly activeTab = signal<'enums' | 'bitfields' | 'objects' | 'switches'>('enums');
  readonly parsers = signal<ParserRef[]>([]);
  readonly selectedParser = this.parserContext.selectedParser;

  readonly expandedMode = signal(false);
  readonly expandedTab = signal<'enums' | 'bitfields' | 'objects' | 'switches' | null>(null);
  readonly expandedEntity = signal<any | null>(null);

  selectedParserName = '';

  constructor() {
    const navigation = this.router.getCurrentNavigation();
    const state = (navigation?.extras?.state ?? history.state) as
      | { selectedParser?: string; activeTab?: 'enums' | 'bitfields' | 'objects' | 'switches' }
      | undefined;

    if (state?.activeTab) {
      this.activeTab.set(state.activeTab);
    }

    if (state?.selectedParser) {
      const parserName = state.selectedParser;

      effect(() => {
        const parser = this.parsers().find((p) => p.name === parserName);
        if (parser && !this.selectedParser()) {
          this.parserContext.setParser(parser);
        }
      });
    }

    effect(() => {
      const parser = this.selectedParser();
      this.selectedParserName = parser?.name ?? '';
    });
  }

  ngOnInit(): void {
    const routeParserIdRaw = this.route.snapshot.paramMap.get('parserId');
    const routeParserId =
      routeParserIdRaw != null && !Number.isNaN(Number(routeParserIdRaw))
        ? Number(routeParserIdRaw)
        : null;

    this.parserApi.getParsers().subscribe({
      next: (parsers) => {
        this.parsers.set(parsers);

        // Route param wins over stale session state.
        if (routeParserId != null) {
          const fromRoute = parsers.find((p) => p.id === routeParserId);
          if (fromRoute) {
            this.parserContext.setParser(fromRoute);
            this.selectedParserName = fromRoute.name;
            this.loadScopesForParser(fromRoute);
            return;
          }
          this.parserContext.clearParser();
          this.selectedParserName = '';
          console.warn(`Parser id ${routeParserId} not found in parser list`);
          return;
        }

        this.parserContext.restoreParser();

        const restored = this.parserContext.getParser();

        if (restored) {
          const exists = this.parsers().some((p) => p.name === restored.name);

          if (!exists) {
            this.parserContext.clearParser();
            this.selectedParserName = '';
            return;
          }

          this.selectedParserName = restored.name;
          this.loadScopesForParser(restored);
        } else {
          this.selectedParserName = '';
        }
      },
      error: (err) => console.error('Failed to load parsers', err),
    });
  }

  onOpenDetail(entity: any, tab: 'enums' | 'bitfields' | 'objects' | 'switches') {
    const parser = this.selectedParser();
    if (!parser) return;

    const navState = {
      selectedParser: parser.name,
      activeTab: tab,
    };

    switch (tab) {
      case 'enums':
        this.router.navigate(
          ['/components', parser.id, 'enums', entity.enum_id ?? entity.id],
          { state: navState },
        );
        break;

      case 'bitfields':
        this.router.navigate(
          ['/components', parser.id, 'bitfields', entity.bitfield_id ?? entity.id],
          {
            state: {
              ...navState,
              bitfield: entity,
            },
          },
        );
        break;

      case 'objects':
        this.router.navigate(
          ['/components', parser.id, 'objects', entity.object_id ?? entity.id],
          {
            state: {
              ...navState,
              object: entity,
            },
          },
        );
        break;

      case 'switches':
        this.router.navigate(
          ['/components', parser.id, 'switches', entity.switch_id ?? entity.id],
          { state: navState },
        );
        break;
    }
  }

  onCloseDetail() {
    this.expandedEntity.set(null);
    this.expandedTab.set(null);
    this.expandedMode.set(false);
  }

  onParserChangeName(parserName: string) {
    if (!parserName) {
      this.parserContext.clearParser();
      this.selectedParserName = '';
      return;
    }

    const parser = this.parsers().find((p) => p.name === parserName);
    if (parser) {
      this.parserContext.setParser(parser);
      this.loadScopesForParser(parser);
    }
  }

  private loadScopesForParser(parser: ParserRef) {
    if (parser.configurationId == null) return;
    this.configService.getScopesForConfiguration(parser.configurationId).subscribe({
      next: (scopes) => {
        const updated = { ...parser, scope: scopes.map((s) => s.name) };
        this.parserContext.setParser(updated);
      },
    });
  }

  goToFiles() {
    this.router.navigate(['/parsers']);
  }
}