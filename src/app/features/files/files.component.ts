import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ConfigurationService } from '../../services/configuration.service';
import { Configuration } from '../../models/configuration.model';
import { ParserFormModalComponent } from './parser-form-modal.component';

@Component({
  selector: 'app-files',
  imports: [CommonModule, ParserFormModalComponent],
  template: `
    <div class="container">
      <div class="page-header">
        <h1>Parser Configuration</h1>
        <div class="header-actions">
          <span class="parser-count">Parser count: {{ configurations().length }}</span>
          <button class="btn btn-add" (click)="onAddConfiguration()">
            <span>⊕</span> Add A New Item
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="spinner"></div>
      }

      @if (!loading() && configurations().length === 0) {
        <div class="card">
          <p class="empty-state">No configurations yet. Click "Add A New Item" to create one.</p>
        </div>
      }

      @for (config of configurations(); track config.parser_name) {
        <div class="parser-card">
          <div class="parser-label">Parser</div>
          <div class="parser-content">
            <div class="parser-name">{{ config.parser_name }}</div>
            <div class="parser-actions">
              <button class="icon-btn" (click)="onDownload(config)" title="Download">
                <span>↓</span>
              </button>
              <button class="icon-btn" (click)="onEdit(config)" title="Edit">
                <span>✎</span>
              </button>
              <button class="icon-btn danger" (click)="onDelete(config)" title="Delete">
                <span>🗑</span>
              </button>
            </div>
          </div>
        </div>
      }
    </div>

    <app-parser-form-modal
      [isOpen]="showFormModal()"
      [parserToEdit]="editingParser()"
      (save)="onSaveParser($event)"
      (cancel)="onCancelForm()" />
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 32px;
    }

    .page-header h1 {
      font-size: 28px;
      color: var(--text-dark);
      margin: 0;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .parser-count {
      color: var(--text-light);
      font-size: 14px;
    }

    .btn-add {
      background-color: var(--primary-color);
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .btn-add:hover {
      background-color: #e88a2e;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(255, 153, 51, 0.3);
    }

    .btn-add span {
      font-size: 18px;
    }

    .parser-card {
      background: white;
      border-radius: 8px;
      padding: 16px 20px;
      margin-bottom: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      transition: all 0.2s;
    }

    .parser-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .parser-label {
      font-size: 11px;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 8px;
    }

    .parser-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .parser-name {
      font-size: 18px;
      font-weight: 500;
      color: var(--text-dark);
    }

    .parser-actions {
      display: flex;
      gap: 8px;
    }

    .icon-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
      color: var(--text-light);
      font-size: 18px;
    }

    .icon-btn:hover {
      background-color: rgba(0, 0, 0, 0.05);
      color: var(--text-dark);
    }

    .icon-btn.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    .empty-state {
      text-align: center;
      color: var(--text-light);
      padding: 40px;
    }
  `],
})
export class FilesComponent implements OnInit {
  private readonly configService = inject(ConfigurationService);
  private readonly router = inject(Router);
  
  readonly configurations = this.configService.configurations;
  readonly loading = this.configService.loading;
  readonly showFormModal = signal(false);
  readonly editingParser = signal<Configuration | null>(null);

  ngOnInit() {
    this.loadConfigurations();
  }

  loadConfigurations() {
    this.configService.getConfigurations().subscribe();
  }

  onAddConfiguration() {
    this.editingParser.set(null);
    this.showFormModal.set(true);
  }

  onEdit(config: Configuration) {
    // Navigate to parser detail view
    this.router.navigate(['/files', config.parser_name]);
  }

  onSaveParser(data: Partial<Configuration>) {
    if (this.editingParser()) {
      // Update existing parser
      this.configService.updateConfiguration(this.editingParser()!.parser_name, data).subscribe(() => {
        this.showFormModal.set(false);
        this.editingParser.set(null);
        this.loadConfigurations();
      });
    } else {
      // Create new parser
      this.configService.createConfiguration(data).subscribe(() => {
        this.showFormModal.set(false);
        this.loadConfigurations();
      });
    }
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingParser.set(null);
  }

  onDelete(config: Configuration) {
    if (confirm(`Are you sure you want to delete parser "${config.parser_name}"?`)) {
      this.configService.deleteConfiguration(config.parser_name).subscribe({
        next: () => {
          this.loadConfigurations();
        },
        error: (err: unknown) => {
          alert('Delete endpoint not yet implemented in backend');
          console.error(err);
        }
      });
    }
  }

  onDownload(config: Configuration) {
    this.configService.downloadConfiguration(config.parser_name).subscribe((blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${config.parser_name}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
