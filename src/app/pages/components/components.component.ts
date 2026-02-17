import { Component, signal, inject, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EnumsListComponent } from '../../features/components/enums/enums-list.component/enums-list.component';
import { FormsModule } from '@angular/forms';
import { BitfieldsListComponent } from '../../features/components/bitfields/bitfields-list.component/bitfields-list.component';
import { ObjectsListComponent } from '../../features/components/objects/objects-list.component/objects-list.component';
import { ObjectsExpandedViewComponent } from '../../features/components/objects/objects-expanded-view.component/objects-expanded-view.component';
import { ConfigurationService } from '../../services/configuration.service';
import { ParserContextService } from '../../services/parser-context.service';
import { Configuration } from '../../models/configuration.model';
import { EnumsExpandedViewComponent } from '../../features/components/enums/enums-expanded-view.component/enums-expanded-view.component';
import { BitfieldsExpandedViewComponent } from '../../features/components/bitfields/bitfields-expanded-view.component/bitfields-expanded-view.component';
import { AngularSplitModule } from 'angular-split';
import { ParserSelectorComponent } from '../../shared/parser-selector/parser-selector.component';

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
  ],
  templateUrl: './components.component.html',
  styleUrls: ['./components.component.scss'],
})
export class ComponentsComponent implements OnInit {
  private readonly configService = inject(ConfigurationService);
  private readonly parserContext = inject(ParserContextService);
  private readonly router = inject(Router);

  readonly activeTab = signal<'enums' | 'bitfields' | 'objects'>('enums');
  readonly parsers = this.configService.configurations;
  readonly selectedParser = this.parserContext.selectedParser;

  readonly expandedMode = signal(false);
  readonly expandedTab = signal<'enums' | 'bitfields' | 'objects' | null>(null);
  readonly expandedEntity = signal<any | null>(null);

  selectedParserName = '';

  constructor() {
    // Watch for router state to pre-select parser from navigation
    const navigation = this.router.getCurrentNavigation();
    const state = (navigation?.extras?.state ?? history.state) as
      | { selectedParser?: string; activeTab?: 'enums' | 'bitfields' | 'objects' }
      | undefined;

    // Restore active tab if passed back from a detail page
    if (state?.activeTab) {
      this.activeTab.set(state.activeTab);
    }

    // Existing logic to restore parser from navigation state
    if (state?.selectedParser) {
      const parserName = state.selectedParser;
      effect(() => {
        const parsers = this.parsers();
        const parser = parsers.find((p) => p.parser_name === parserName);
        if (parser && !this.selectedParser()) {
          this.parserContext.setParser(parser);
        }
      });
    }

    // if (navigation?.extras?.state?.['selectedParser']) {
    //   const parserName = navigation.extras.state['selectedParser'];
    //   effect(() => {
    //     const parsers = this.parsers();
    //     const parser = parsers.find((p) => p.parser_name === parserName);
    //     if (parser && !this.selectedParser()) {
    //       this.parserContext.setParser(parser);
    //     }
    //   });
    // }

    // Keep dropdown reactive to parser changes (register ONCE)
    effect(() => {
      const parser = this.selectedParser();
      this.selectedParserName = parser ? parser.parser_name : "";
    });
  }

  ngOnInit() {
    // Load all parsers
    this.configService.getConfigurations().subscribe({
      next: (_parsers) => {
        // Restore parser from session storage
        this.parserContext.restoreParser();

        // Sync immediately after restore
        const restored = this.parserContext.getParser();
        if (restored) {
          const exists = this.parsers().some(
            (p) => p.parser_name === restored.parser_name,
          );

          if (!exists) {
            // Parser was deleted on Files page (or configs changed)
            this.parserContext.clearParser();
            this.selectedParserName = "";
            return;
          }

          // Sync immediately after restore (safe now)
          this.selectedParserName = restored.parser_name;
        } else {
          this.selectedParserName = "";
        }
      },
    });
  }

  onOpenDetail(entity: any, tab: 'enums' | 'bitfields' | 'objects') {
    // this.expandedEntity.set(entity);
    // this.expandedTab.set(tab);
    // this.expandedMode.set(true);
    const parser = this.selectedParser();
    if (!parser) return;

    const navState = {
      selectedParser: parser.parser_name,
      activeTab: tab,
    };

    switch (tab) {
      case 'enums':
        this.router.navigate(
          ['/components', parser.parser_name, 'enums', entity.id], // assumes enum has .id
          { state: navState },
        );
        break;

      case 'bitfields':
        this.router.navigate(
          ['/components', parser.parser_name, 'bitfields', entity.id], // assumes bitfield has .id
          {
            state: {
              ...navState,
              bitfield: entity, // used by BitfieldsDetailComponent
            },
          },
        );
        break;

      case 'objects':
        this.router.navigate(
          ['/components', parser.parser_name, 'objects', entity.name], // assumes object has .name
          {
            state: {
              ...navState,
              object: entity, // used by ObjectsDetailComponent
            },
          },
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
    if (parserName) {
      const parser = this.parsers().find((p) => p.parser_name === parserName);
      if (parser) {
        this.parserContext.setParser(parser);
      }
    } else {
      this.parserContext.clearParser();
      this.selectedParserName = "";
    }
  }

  goToFiles() {
    this.router.navigate(['/files']);
  }
}
