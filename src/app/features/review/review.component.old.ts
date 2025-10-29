import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';
import { ParserContextService } from '../../services/parser-context.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-review-old',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <h1>Review Configuration</h1>
      <p class="subtitle">Review and validate your parser configuration</p>

      <!-- Parser Selection -->
      <div class="parser-selector">
        <label for="parser-select">Select Parser:</label>
        <select 
          id="parser-select" 
          [(ngModel)]="selectedParser" 
          (change)="onParserChange()"
          class="parser-dropdown">
          <option value="">-- Select a Parser --</option>
          @for (config of allParsers(); track config.parser_name) {
            <option [value]="config.parser_name">{{ config.parser_name }}</option>
          }
        </select>
      </div>

      @if (!selectedParser) {
        <div class="card empty-state">
          <h2>No Parser Selected</h2>
          <p>Please select a parser from the dropdown above to review its configuration.</p>
          <p class="hint">Or <a routerLink="/files">create a new parser</a> to get started.</p>
        </div>
      } @else if (loading()) {
        <div class="card">
          <div class="spinner"></div>
          <p style="text-align: center; color: var(--text-light);">Loading parser details...</p>
        </div>
      } @else {
        <!-- Summary Cards -->
        <div class="summary-grid">
          <div class="card summary-card">
            <div class="summary-icon">🔢</div>
            <div class="summary-content">
              <h3>{{ enums().length }}</h3>
              <p>Enumerations</p>
            </div>
          </div>

          <div class="card summary-card">
            <div class="summary-icon">🔲</div>
            <div class="summary-content">
              <h3>{{ bitfields().length }}</h3>
              <p>BitFields</p>
            </div>
          </div>

          <div class="card summary-card">
            <div class="summary-icon">📦</div>
            <div class="summary-content">
              <h3>{{ objectNames().length }}</h3>
              <p>Objects</p>
            </div>
          </div>

          <div class="card summary-card status-card" [class.valid]="isValid()" [class.warning]="!isValid()">
            <div class="summary-icon">{{ isValid() ? '✓' : '⚠' }}</div>
            <div class="summary-content">
              <h3>{{ isValid() ? 'Valid' : 'Review' }}</h3>
              <p>Configuration Status</p>
            </div>
          </div>
        </div>

        <!-- Parser Details -->
        @if (parserDetails()) {
          <div class="card details-section">
            <h2>Parser Configuration: {{ parserDetails()!.parser_name }}</h2>
            <div class="config-details">
              <div class="config-row">
                <strong>Entry Point:</strong>
                <span>{{ parserDetails()!.entry_point }}</span>
              </div>
              <div class="config-row">
                <strong>Protocol:</strong>
                <span>{{ parserDetails()!.uses_tcp_ip ? 'TCP/IP' : 'Layer 2' }}</span>
              </div>
              @if (parserDetails()!.uses_tcp_ip) {
                <div class="config-row">
                  <strong>Transport:</strong>
                  <span>{{ parserDetails()!.uses_udp ? 'UDP' : 'TCP' }}</span>
                </div>
                @if (parserDetails()!.port_tuples && parserDetails()!.port_tuples.length > 0) {
                  <div class="config-row">
                    <strong>Ports:</strong>
                    <span>{{ parserDetails()!.port_tuples.join(', ') }}</span>
                  </div>
                }
              } @else {
                @if (parserDetails()!.ethernet_protocol_number) {
                  <div class="config-row">
                    <strong>Ethernet Protocol:</strong>
                    <span>{{ parserDetails()!.ethernet_protocol_number }}</span>
                  </div>
                }
              }
            </div>
          </div>
        }

        <!-- Validation Messages -->
        @if (validationMessages().length > 0) {
          <div class="card validation-section">
            <h2>⚠ Validation Warnings</h2>
            <ul class="validation-list">
              @for (msg of validationMessages(); track $index) {
                <li class="warning-item">{{ msg }}</li>
              }
            </ul>
          </div>
        }

        <!-- Enumerations -->
        <div class="card details-section">
          <h2>Enumerations ({{ enums().length }})</h2>
          @if (enums().length === 0) {
            <p class="empty-text">No enums defined for this parser</p>
          } @else {
            <div class="items-grid">
              @for (enum of enums(); track enum.id) {
                <div class="item-card">
                  <div class="item-header">
                    <strong>{{ enum.name }}</strong>
                    <span class="badge">{{ enum.size }} bit</span>
                  </div>
                  <div class="item-details">
                    <div class="detail-row">
                      <span class="label">Reference:</span>
                      <span>{{ enum.reference || 'N/A' }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Values:</span>
                      <span>{{ enum.values?.length || 0 }} defined</span>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- BitFields -->
        <div class="card details-section">
          <h2>BitFields ({{ bitfields().length }})</h2>
          @if (bitfields().length === 0) {
            <p class="empty-text">No bitfields defined for this parser</p>
          } @else {
            <div class="items-grid">
              @for (bitfield of bitfields(); track bitfield.id) {
                <div class="item-card">
                  <div class="item-header">
                    <strong>{{ bitfield.bitfield_name }}</strong>
                    <span class="badge">{{ bitfield.bitfield_size }} bit</span>
                  </div>
                  <div class="item-details">
                    <div class="detail-row">
                      <span class="label">Reference:</span>
                      <span>{{ bitfield.bitfield_reference || 'N/A' }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Endianness:</span>
                      <span>{{ bitfield.endianness || 'N/A' }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Fields:</span>
                      <span>{{ bitfield.fields?.length || 0 }} defined</span>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Objects -->
        <div class="card details-section">
          <h2>Objects ({{ objectDetails().length }})</h2>
          @if (objectDetails().length === 0) {
            <p class="empty-text">No objects defined for this parser</p>
          } @else {
            <div class="items-grid">
              @for (obj of objectDetails(); track obj.id) {
                <div class="item-card">
                  <div class="item-header">
                    <strong>{{ obj.name }}</strong>
                    <span class="badge">{{ obj.scope }}</span>
                  </div>
                  <div class="item-details">
                    <div class="detail-row">
                      <span class="label">Reference:</span>
                      <span>{{ obj.reference || 'N/A' }}</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Fields:</span>
                      <span>{{ obj.fields?.length || 0 }} defined</span>
                    </div>
                    <div class="detail-row">
                      <span class="label">Endianness:</span>
                      <span>{{ obj.endianness || 'N/A' }}</span>
                    </div>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <!-- Action Buttons -->
        <div class="actions-section">
          <button class="btn btn-secondary" routerLink="/components">
            ← Back to Components
          </button>
          <button class="btn btn-primary" (click)="goToExport()">
            Export Configuration →
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    h1 {
      font-size: 28px;
      margin-bottom: 8px;
      color: var(--text-dark);
    }

    .subtitle {
      color: var(--text-light);
      margin-bottom: 32px;
    }

    .parser-selector {
      margin-bottom: 32px;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .parser-selector label {
      display: block;
      font-weight: 600;
      margin-bottom: 8px;
      color: var(--text-dark);
    }

    .parser-dropdown {
      width: 100%;
      max-width: 400px;
      padding: 10px 12px;
      border: 1px solid var(--border-color);
      border-radius: 5px;
      font-size: 14px;
      cursor: pointer;
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
    }

    .empty-state h2 {
      margin-bottom: 16px;
      color: var(--text-dark);
    }

    .empty-state .hint {
      margin-top: 16px;
      color: var(--text-light);
    }

    .empty-state a {
      color: var(--primary-color);
      text-decoration: none;
    }

    .empty-state a:hover {
      text-decoration: underline;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
    }

    .summary-icon {
      font-size: 32px;
    }

    .summary-content h3 {
      font-size: 32px;
      color: var(--primary-color);
      margin-bottom: 4px;
    }

    .summary-content p {
      color: var(--text-light);
      font-size: 14px;
    }

    .status-card.valid .summary-icon {
      color: #4caf50;
    }

    .status-card.warning .summary-icon {
      color: #ff9800;
    }

    .status-card.valid h3 {
      color: #4caf50;
    }

    .status-card.warning h3 {
      color: #ff9800;
    }

    .details-section {
      margin-bottom: 16px;
    }

    .details-section h2 {
      font-size: 20px;
      margin-bottom: 16px;
      color: var(--text-dark);
    }

    .config-details {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .config-row {
      display: flex;
      justify-content: space-between;
      padding: 12px;
      background: #f9f9f9;
      border-radius: 4px;
    }

    .config-row strong {
      color: var(--text-dark);
    }

    .config-row span {
      color: var(--text-light);
    }

    .validation-section {
      border-left: 4px solid #ff9800;
      background: #fff9f0;
    }

    .validation-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .warning-item {
      padding: 8px 0;
      color: #e65100;
    }

    .items-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 16px;
    }

    .item-card {
      border: 1px solid var(--border-color);
      border-radius: 6px;
      padding: 16px;
      background: #fafafa;
    }

    .item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--border-color);
    }

    .item-header strong {
      font-size: 16px;
      color: var(--text-dark);
    }

    .badge {
      padding: 4px 8px;
      background: var(--primary-color);
      color: white;
      border-radius: 4px;
      font-size: 12px;
      font-weight: 500;
    }

    .item-details {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      font-size: 13px;
    }

    .detail-row .label {
      color: var(--text-light);
      font-weight: 500;
    }

    .detail-row span:last-child {
      color: var(--text-dark);
    }

    .empty-text {
      color: var(--text-light);
      font-style: italic;
      text-align: center;
      padding: 20px;
    }

    .actions-section {
      display: flex;
      justify-content: space-between;
      margin-top: 32px;
      padding: 20px;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary {
      background-color: var(--primary-color);
      color: white;
    }

    .btn-primary:hover {
      background-color: #e88a2e;
    }

    .btn-secondary {
      background-color: #f0f0f0;
      color: var(--text-dark);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
    }

    .spinner {
      border: 3px solid #f3f3f3;
      border-top: 3px solid var(--primary-color);
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
      margin: 40px auto;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `]
})
export class ReviewComponentOld implements OnInit {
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
    // Load all parsers
    this.configService.getConfigurations().subscribe(() => {
      // Auto-select parser from context if available and it still exists
      const contextParser = this.parserContext.getParserName();
      const parserExists = this.allParsers().some(p => p.parser_name === contextParser);
      
      if (contextParser && parserExists) {
        this.selectedParser = contextParser;
        this.onParserChange();
      } else if (contextParser && !parserExists) {
        // Clear stale parser from context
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

    // Load all parser-scoped data
    forkJoin({
      parser: this.configService.getConfiguration(this.selectedParser),
      enums: this.enumService.getEnums(this.selectedParser),
      bitfields: this.bitfieldService.getBitfields(this.selectedParser),
      objectNames: this.objectService.getObjects(this.selectedParser)
    }).subscribe({
      next: (data) => {
        this.parserDetails.set(data.parser);
        this.enums.set(data.enums);
        this.bitfields.set(data.bitfields);
        this.objectNames.set(data.objectNames);

        // Load detailed object data
        if (data.objectNames.length > 0) {
          const objectRequests = data.objectNames.map(name => 
            this.objectService.getObject(name)
          );
          forkJoin(objectRequests).subscribe({
            next: (objects) => {
              this.objectDetails.set(objects);
              this.validateConfiguration();
              this.loading.set(false);
            },
            error: () => {
              this.loading.set(false);
            }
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
      }
    });
  }

  validateConfiguration() {
    const messages: string[] = [];

    // Check if parser has entry point defined
    const parser = this.parserDetails();
    if (!parser?.entry_point) {
      messages.push('Parser has no entry point defined');
    }

    // Warn if no objects defined
    if (this.objectDetails().length === 0) {
      messages.push('No objects defined - parser may not function correctly');
    }

    // Check for objects without fields
    const emptyObjects = this.objectDetails().filter(obj => !obj.fields || obj.fields.length === 0);
    if (emptyObjects.length > 0) {
      messages.push(`${emptyObjects.length} object(s) have no fields defined: ${emptyObjects.map(o => o.name).join(', ')}`);
    }

    // Check for enums without values
    const emptyEnums = this.enums().filter(e => !e.values || e.values.length === 0);
    if (emptyEnums.length > 0) {
      messages.push(`${emptyEnums.length} enum(s) have no values defined: ${emptyEnums.map(e => e.name).join(', ')}`);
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
