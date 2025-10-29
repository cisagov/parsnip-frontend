import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';
import { ParserContextService } from '../../services/parser-context.service';

@Component({
  selector: 'app-export-old',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h1>Export Configuration</h1>
      <p class="subtitle">Download your parser configuration files</p>

      <!-- Parser Selection -->
      <div class="parser-selector">
        <label for="parser-select">Select Parser to Export:</label>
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
          <p>Please select a parser from the dropdown above to export its configuration.</p>
          <p class="hint">Or <a routerLink="/files">create a new parser</a> to get started.</p>
        </div>
      } @else {
        <!-- Export Summary -->
        <div class="card summary-section">
          <h2>Export Summary: {{ selectedParser }}</h2>
          <div class="summary-stats">
            <div class="stat-item">
              <span class="stat-label">Enumerations:</span>
              <span class="stat-value">{{ enumCount() }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">BitFields:</span>
              <span class="stat-value">{{ bitfieldCount() }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Objects:</span>
              <span class="stat-value">{{ objectCount() }}</span>
            </div>
          </div>
        </div>

        <!-- Export Options -->
        <div class="export-grid">
          <div class="card export-card">
            <div class="export-icon">📄</div>
            <h3>Parser Configuration</h3>
            <p>Export parser settings and configuration</p>
            <button class="btn btn-primary" (click)="exportConfiguration()" [disabled]="exporting()">
              {{ exporting() ? 'Exporting...' : 'Download Configuration' }}
            </button>
          </div>

          <div class="card export-card">
            <div class="export-icon">🔢</div>
            <h3>Enumerations</h3>
            <p>Export {{ enumCount() }} enum definition(s)</p>
            <button class="btn btn-primary" (click)="exportEnums()" [disabled]="exporting() || enumCount() === 0">
              {{ exporting() ? 'Exporting...' : 'Download Enums' }}
            </button>
          </div>

          <div class="card export-card">
            <div class="export-icon">🔲</div>
            <h3>BitFields</h3>
            <p>Export {{ bitfieldCount() }} bitfield definition(s)</p>
            <button class="btn btn-primary" (click)="exportBitfields()" [disabled]="exporting() || bitfieldCount() === 0">
              {{ exporting() ? 'Exporting...' : 'Download BitFields' }}
            </button>
          </div>

          <div class="card export-card">
            <div class="export-icon">📦</div>
            <h3>Objects</h3>
            <p>Export {{ objectCount() }} object definition(s)</p>
            <button class="btn btn-primary" (click)="exportObjects()" [disabled]="exporting() || objectCount() === 0">
              {{ exporting() ? 'Exporting...' : 'Download Objects' }}
            </button>
          </div>

          <div class="card export-card complete-export">
            <div class="export-icon">📦</div>
            <h3>Complete Package</h3>
            <p>Export all components in one ZIP file</p>
            <button class="btn btn-primary btn-large" (click)="exportAll()" [disabled]="exporting()">
              {{ exporting() ? 'Exporting...' : '⬇ Download All' }}
            </button>
          </div>
        </div>

        <!-- Export Info -->
        <div class="card info-section">
          <h2>💡 About Exports</h2>
          <p>
            Each export creates a ZIP file containing JSON files with your parser configuration.
            These files can be used for:
          </p>
          <ul>
            <li><strong>Configuration:</strong> Parser settings, entry points, and protocol details</li>
            <li><strong>Enumerations:</strong> All enum definitions with their values and references</li>
            <li><strong>BitFields:</strong> Bit field structures with field definitions and ranges</li>
            <li><strong>Objects:</strong> Complex object structures with fields, dependencies, and nested objects</li>
          </ul>
          <p class="hint">
            <strong>Tip:</strong> Use "Download All" to get a complete package with all components in one file.
          </p>
        </div>

        <!-- Action Buttons -->
        <div class="actions-section">
          <button class="btn btn-secondary" routerLink="/review">
            ← Back to Review
          </button>
          <button class="btn btn-secondary" routerLink="/components">
            Edit Components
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

    .summary-section {
      margin-bottom: 32px;
    }

    .summary-section h2 {
      font-size: 20px;
      margin-bottom: 20px;
      color: var(--text-dark);
    }

    .summary-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 16px;
    }

    .stat-item {
      display: flex;
      justify-content: space-between;
      padding: 12px 16px;
      background: #f9f9f9;
      border-radius: 6px;
      border-left: 3px solid var(--primary-color);
    }

    .stat-label {
      font-weight: 500;
      color: var(--text-dark);
    }

    .stat-value {
      font-weight: 600;
      color: var(--primary-color);
      font-size: 18px;
    }

    .export-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .export-card {
      text-align: center;
      padding: 32px 24px;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .export-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
    }

    .export-card.complete-export {
      grid-column: 1 / -1;
      background: linear-gradient(135deg, #fff 0%, #fff9f0 100%);
      border: 2px solid var(--primary-color);
    }

    .export-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .export-card h3 {
      font-size: 18px;
      margin-bottom: 12px;
      color: var(--text-dark);
    }

    .export-card p {
      color: var(--text-light);
      margin-bottom: 20px;
      font-size: 14px;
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

    .btn-primary:hover:not(:disabled) {
      background-color: #e88a2e;
      transform: translateY(-1px);
    }

    .btn-primary:disabled {
      background-color: #ccc;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .btn-large {
      padding: 16px 32px;
      font-size: 16px;
    }

    .btn-secondary {
      background-color: #f0f0f0;
      color: var(--text-dark);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
    }

    .info-section {
      margin-bottom: 32px;
    }

    .info-section h2 {
      font-size: 20px;
      margin-bottom: 16px;
      color: var(--text-dark);
    }

    .info-section p {
      color: var(--text-light);
      margin-bottom: 16px;
      line-height: 1.6;
    }

    .info-section ul {
      padding-left: 24px;
      color: var(--text-light);
      line-height: 1.8;
    }

    .info-section li {
      margin-bottom: 8px;
    }

    .hint {
      color: var(--text-light);
      font-style: italic;
      margin-top: 16px;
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
  `]
})
export class ExportComponentOld implements OnInit {
  private readonly router = inject(Router);
  private readonly configService = inject(ConfigurationService);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly parserContext = inject(ParserContextService);

  readonly allParsers = this.configService.configurations;
  readonly exporting = signal(false);
  readonly enumCount = signal(0);
  readonly bitfieldCount = signal(0);
  readonly objectCount = signal(0);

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
      this.enumCount.set(0);
      this.bitfieldCount.set(0);
      this.objectCount.set(0);
      return;
    }

    this.parserContext.setParserName(this.selectedParser);

    // Load counts for this parser
    this.enumService.getEnums(this.selectedParser).subscribe(enums => {
      this.enumCount.set(enums.length);
    });

    this.bitfieldService.getBitfields(this.selectedParser).subscribe(bitfields => {
      this.bitfieldCount.set(bitfields.length);
    });

    this.objectService.getObjects(this.selectedParser).subscribe(objects => {
      this.objectCount.set(objects.length);
    });
  }

  exportConfiguration() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.configService.downloadConfiguration(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_configuration.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting configuration:', err);
        alert('Failed to export configuration. Please try again.');
        this.exporting.set(false);
      }
    });
  }

  exportEnums() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.enumService.downloadEnums(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_enums.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting enums:', err);
        alert('Failed to export enums. Please try again.');
        this.exporting.set(false);
      }
    });
  }

  exportBitfields() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.bitfieldService.downloadBitfields(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_bitfields.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting bitfields:', err);
        alert('Failed to export bitfields. Please try again.');
        this.exporting.set(false);
      }
    });
  }

  exportObjects() {
    if (!this.selectedParser) return;

    this.exporting.set(true);
    this.objectService.downloadObjects(this.selectedParser).subscribe({
      next: (blob) => {
        this.downloadFile(blob, `${this.selectedParser}_objects.zip`);
        this.exporting.set(false);
      },
      error: (err) => {
        console.error('Error exporting objects:', err);
        alert('Failed to export objects. Please try again.');
        this.exporting.set(false);
      }
    });
  }

  exportAll() {
    if (!this.selectedParser) return;

    // Export all components sequentially
    this.exporting.set(true);
    this.exportConfiguration();
    setTimeout(() => this.exportEnums(), 500);
    setTimeout(() => this.exportBitfields(), 1000);
    setTimeout(() => this.exportObjects(), 1500);
    setTimeout(() => this.exporting.set(false), 2000);
  }

  private downloadFile(blob: Blob, filename: string) {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
