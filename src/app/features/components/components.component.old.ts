import { Component, signal, inject, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { EnumsListComponent } from './enums/enums-list.component/enums-list.component';
import { BitfieldsListComponent } from './bitfields/bitfields-list.component/bitfields-list.component';
import { ObjectsListComponent } from './objects/objects-list.component/objects-list.component';
import { ConfigurationService } from '../../services/configuration.service';
import { ParserContextService } from '../../services/parser-context.service';
import { Configuration } from '../../models/configuration.model';

@Component({
  selector: 'app-components-old',
  imports: [CommonModule, EnumsListComponent, BitfieldsListComponent, ObjectsListComponent],
  template: `
    <div class="container">
      <div class="header">
        <h1>Components</h1>
        
        <div class="parser-selector">
          <label for="parser-select">Select Parser:</label>
          @if (parsers().length > 0) {
            <select 
              id="parser-select"
              class="parser-dropdown"
              [value]="selectedParser()?.parser_name || ''"
              (change)="onParserChange($event)">
              <option value="">-- Select a Parser --</option>
              @for (parser of parsers(); track parser.parser_name) {
                <option [value]="parser.parser_name">{{ parser.parser_name }}</option>
              }
            </select>
          } @else {
            <div class="no-parsers">
              No parsers available. 
              <button class="link-btn" (click)="goToFiles()">Create one first</button>
            </div>
          }
        </div>
      </div>

      @if (selectedParser()) {
        <div class="tabs">
          <button 
            class="tab" 
            [class.active]="activeTab() === 'enums'"
            (click)="activeTab.set('enums')">
            Enums
          </button>
          <button 
            class="tab" 
            [class.active]="activeTab() === 'bitfields'"
            (click)="activeTab.set('bitfields')">
            BitFields
          </button>
          <button 
            class="tab" 
            [class.active]="activeTab() === 'objects'"
            (click)="activeTab.set('objects')">
            Objects
          </button>
        </div>

        <div class="tab-content">
          @switch (activeTab()) {
            @case ('enums') {
              <app-enums-list />
            }
            @case ('bitfields') {
              <app-bitfields-list />
            }
            @case ('objects') {
              <app-objects-list />
            }
          }
        </div>
      } @else {
        <div class="empty-state">
          <h2>No Parser Selected</h2>
          <p>Please select a parser from the dropdown above to manage its components.</p>
          @if (parsers().length === 0) {
            <button class="btn-primary" (click)="goToFiles()">
              Create Your First Parser
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 25px;
      padding-bottom: 15px;
    }

    h1 {
      font-size: 28px;
      margin: 0;
      color: var(--text-dark);
    }

    .parser-selector {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .parser-selector label {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-dark);
    }

    .parser-dropdown {
      min-width: 250px;
      padding: 10px 16px;
      border: 2px solid var(--border-color);
      border-radius: 6px;
      font-size: 14px;
      background: white;
      color: var(--text-dark);
      cursor: pointer;
      transition: all 0.2s;
    }

    .parser-dropdown:hover {
      border-color: var(--primary-color);
    }

    .parser-dropdown:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(255, 153, 51, 0.1);
    }

    .no-parsers {
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--text-light);
      font-size: 14px;
    }

    .link-btn {
      background: none;
      border: none;
      color: var(--primary-color);
      text-decoration: underline;
      cursor: pointer;
      font-size: 14px;
      padding: 0;
    }

    .link-btn:hover {
      color: #e88a2e;
    }

    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
      border-bottom: 2px solid var(--border-color);
    }

    .tab {
      padding: 12px 24px;
      border: none;
      background: none;
      font-size: 16px;
      color: var(--text-light);
      cursor: pointer;
      border-bottom: 3px solid transparent;
      transition: all 0.2s;
      margin-bottom: -2px;
    }

    .tab:hover {
      color: var(--text-dark);
      background-color: rgba(0, 0, 0, 0.02);
    }

    .tab.active {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
      font-weight: 500;
    }

    .tab-content {
      min-height: 400px;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      background: #f9f9f9;
      border-radius: 8px;
      margin-top: 40px;
    }

    .empty-state h2 {
      font-size: 24px;
      color: var(--text-dark);
      margin: 0 0 12px 0;
    }

    .empty-state p {
      font-size: 16px;
      color: var(--text-light);
      margin: 0 0 24px 0;
    }

    .btn-primary {
      padding: 12px 32px;
      border-radius: 6px;
      border: none;
      background: var(--primary-color);
      color: white;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary:hover {
      background: #e88a2e;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(255, 153, 51, 0.3);
    }
  `]
})
export class ComponentsComponent implements OnInit {
  private readonly configService = inject(ConfigurationService);
  private readonly parserContext = inject(ParserContextService);
  private readonly router = inject(Router);

  readonly activeTab = signal<'enums' | 'bitfields' | 'objects'>('enums');
  readonly parsers = this.configService.configurations;
  readonly selectedParser = this.parserContext.selectedParser;

  constructor() {
    // Watch for router state to pre-select parser from navigation
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state?.['selectedParser']) {
      const parserName = navigation.extras.state['selectedParser'];
      // Find and set the parser after configurations load
      effect(() => {
        const parsers = this.parsers();
        const parser = parsers.find(p => p.parser_name === parserName);
        if (parser && !this.selectedParser()) {
          this.parserContext.setParser(parser);
        }
      });
    }
  }

  ngOnInit() {
    // Load all parsers
    this.configService.getConfigurations().subscribe();
    
    // Restore parser from session storage
    this.parserContext.restoreParser();
  }

  onParserChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    const parserName = select.value;
    
    if (parserName) {
      const parser = this.parsers().find(p => p.parser_name === parserName);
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
