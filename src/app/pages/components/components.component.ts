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

@Component({
  selector: 'app-components',
  standalone: true,
  imports: [
    AngularSplitModule,
    CommonModule,
    FormsModule,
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
    if (navigation?.extras?.state?.['selectedParser']) {
      const parserName = navigation.extras.state['selectedParser'];
      effect(() => {
        const parsers = this.parsers();
        const parser = parsers.find((p) => p.parser_name === parserName);
        if (parser && !this.selectedParser()) {
          this.parserContext.setParser(parser);
        }
      });
    }
  }

  ngOnInit() {
    // Load all parsers
    this.configService.getConfigurations().subscribe({
      next: (parsers) => {
        // Restore parser from session storage
        this.parserContext.restoreParser();

        // Sync immediately after restore
        const restored = this.parserContext.getParser();
        if (restored) {
          this.selectedParserName = restored.parser_name;
        }

        // Keep dropdown reactive to parser changes
        effect(() => {
          const parser = this.selectedParser();
          if (parser) {
            this.selectedParserName = parser.parser_name;
          } else {
            this.selectedParserName = '';
          }
        });
      },
    });
  }

  onOpenDetail(entity: any, tab: 'enums' | 'bitfields' | 'objects') {
    this.expandedEntity.set(entity);
    this.expandedTab.set(tab);
    this.expandedMode.set(true);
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
    }
  }

  goToFiles() {
    this.router.navigate(['/files']);
  }
}
