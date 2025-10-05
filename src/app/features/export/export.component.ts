import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';

@Component({
  selector: 'app-export',
  imports: [CommonModule],
  template: `
    <div class="container">
      <h1>Export Files</h1>
      <p class="subtitle">Download IL (Intermediate Language) files for your configurations</p>

      <div class="export-grid">
        <div class="card export-card">
          <div class="export-icon">📄</div>
          <h3>Parser Configurations</h3>
          <p>Export all parser configurations as IL files</p>
          <button class="btn btn-primary" (click)="exportConfigurations()">
            Download Configurations
          </button>
        </div>

        <div class="card export-card">
          <div class="export-icon">🔢</div>
          <h3>Enumerations</h3>
          <p>Export all enum definitions as IL files</p>
          <button class="btn btn-primary" (click)="exportEnums()">
            Download Enums
          </button>
        </div>

        <div class="card export-card">
          <div class="export-icon">🔲</div>
          <h3>BitFields</h3>
          <p>Export all bitfield definitions as IL files</p>
          <button class="btn btn-primary" (click)="exportBitfields()">
            Download BitFields
          </button>
        </div>

        <div class="card export-card">
          <div class="export-icon">📦</div>
          <h3>Objects</h3>
          <p>Export all object definitions as IL files</p>
          <button class="btn btn-primary" (click)="exportObjects()">
            Download Objects
          </button>
        </div>

        <div class="card export-card">
          <div class="export-icon">🔀</div>
          <h3>Switches</h3>
          <p>Export all switch definitions as IL files</p>
          <button class="btn btn-primary" (click)="exportSwitches()">
            Download Switches
          </button>
        </div>
      </div>

      <div class="card info-section">
        <h2>About IL Export</h2>
        <p>
          IL (Intermediate Language) files contain your parser configuration in a format
          that can be used by the PARSNIP compiler. Each export creates a ZIP file containing
          the relevant IL definitions.
        </p>
        <ul>
          <li>Configurations include parser settings, port tuples, and user types</li>
          <li>Enums include all enumeration definitions and their values</li>
          <li>BitFields include field definitions with bit ranges</li>
          <li>Objects include complex object structures with fields and dependencies</li>
          <li>Switches include conditional logic and switch options</li>
        </ul>
      </div>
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

    .export-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .export-card {
      text-align: center;
      padding: 32px 24px;
      transition: transform 0.2s;
    }

    .export-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
    }

    .export-icon {
      font-size: 48px;
      margin-bottom: 16px;
    }

    .export-card h3 {
      font-size: 20px;
      margin-bottom: 12px;
      color: var(--text-dark);
    }

    .export-card p {
      color: var(--text-light);
      margin-bottom: 20px;
      font-size: 14px;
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
  `]
})
export class ExportComponent {
  private readonly configService = inject(ConfigurationService);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);

  exportConfigurations() {
    // Note: Backend doesn't have a download-all endpoint for configs
    // This would need to be implemented or handled differently
    alert('Configuration export will download individual parser files. Use the Files page to download specific configurations.');
  }

  exportEnums() {
    this.enumService.downloadEnums().subscribe(blob => {
      this.downloadFile(blob, 'enums.zip');
    });
  }

  exportBitfields() {
    this.bitfieldService.downloadBitfields().subscribe(blob => {
      this.downloadFile(blob, 'bitfields.zip');
    });
  }

  exportObjects() {
    this.objectService.downloadObjects().subscribe(blob => {
      this.downloadFile(blob, 'objects.zip');
    });
  }

  exportSwitches() {
    this.objectService.downloadSwitches().subscribe(blob => {
      this.downloadFile(blob, 'switches.zip');
    });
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
