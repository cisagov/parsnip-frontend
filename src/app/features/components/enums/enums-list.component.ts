import { Component, inject, signal, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnumService } from '../../../services/enum.service';
import { ParserContextService } from '../../../services/parser-context.service';
import { Enum } from '../../../models/enum.model';
import { EnumFormModalComponent } from './enum-form-modal.component';
import { EnumExpandedViewComponent } from './enum-expanded-view.component';

@Component({
  selector: 'app-enums-list',
  imports: [CommonModule, EnumFormModalComponent, EnumExpandedViewComponent],
  template: `
    <div class="enums-container">
      <div class="list-header">
        <h2>Enums ({{ enums().length }})</h2>
        <div class="actions">
          <button class="btn btn-secondary" (click)="onDownload()">Download All</button>
          <button class="btn btn-primary" (click)="onAdd()">+ Add Enum</button>
        </div>
      </div>

      @if (loading()) {
        <div class="spinner"></div>
      }

      @if (!loading() && enums().length === 0) {
        <div class="card">
          <p class="empty-state">No enums yet. Click "Add Enum" to create one.</p>
        </div>
      }

      @for (enum of enums(); track enum.id) {
        <div class="card enum-item">
          <div class="enum-header">
            <div class="enum-info">
              <h3>{{ enum.name }}</h3>
              @if (enum.reference) {
                <p class="reference">{{ enum.reference }}</p>
              }
            </div>
            <div class="enum-meta">
              <span class="size-badge">{{ enum.size }} bit</span>
              <span class="values-count">{{ enum.values?.length || 0 }} values</span>
            </div>
            <div class="enum-actions">
              <button 
                class="btn-icon" 
                [class.active]="expandedEnum()?.id === enum.id"
                (click)="onExpand(enum)" 
                title="Expand">
                <span>↗</span>
              </button>
              <button class="btn-icon" (click)="onEdit(enum)" title="Edit">
                <span>✎</span>
              </button>
              <button class="btn-icon danger" (click)="onDelete(enum)" title="Delete">
                <span>🗑</span>
              </button>
            </div>
          </div>
          @if (enum.note) {
            <p class="enum-note">{{ enum.note }}</p>
          }
        </div>
      }
    </div>

    <app-enum-form-modal
      [isOpen]="showFormModal()"
      [enumToEdit]="editingEnum()"
      (save)="onSaveEnum($event)"
      (cancel)="onCancelForm()" />

    <app-enum-expanded-view
      [isOpen]="!!expandedEnum()"
      [enum]="expandedEnum()"
      (close)="onCloseExpanded()" />
  `,
  styles: [`
    .list-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }

    .list-header h2 {
      font-size: 24px;
      color: var(--text-dark);
    }

    .actions {
      display: flex;
      gap: 8px;
    }

    .enum-item {
      transition: transform 0.2s;
    }

    .enum-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .enum-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .enum-info {
      flex: 1;
    }

    .enum-info h3 {
      font-size: 18px;
      color: var(--text-dark);
      margin-bottom: 4px;
    }

    .reference {
      font-size: 12px;
      color: var(--text-light);
    }

    .enum-meta {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .size-badge {
      background-color: var(--primary-color);
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }

    .values-count {
      color: var(--text-light);
      font-size: 14px;
    }

    .enum-actions {
      display: flex;
      gap: 4px;
    }

    .btn-icon {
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
    }

    .btn-icon:hover {
      background-color: rgba(0, 0, 0, 0.05);
    }

    .btn-icon.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    .enum-note {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border-color);
      color: var(--text-light);
      font-size: 14px;
    }

    .empty-state {
      text-align: center;
      color: var(--text-light);
      padding: 40px;
    }
  `]
})
export class EnumsListComponent implements OnInit {
  private readonly enumService = inject(EnumService);
  private readonly parserContext = inject(ParserContextService);
  
  readonly enums = this.enumService.enums;
  readonly loading = this.enumService.loading;
  readonly showFormModal = signal(false);
  readonly editingEnum = signal<Enum | null>(null);
  readonly expandedEnum = signal<Enum | null>(null);

  constructor() {
    // Reload enums whenever the selected parser changes
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.loadEnums();
      } else {
        // Clear enums when no parser is selected
        this.enumService.enums.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadEnums();
  }

  loadEnums() {
    this.enumService.getEnums().subscribe();
  }

  onAdd() {
    this.editingEnum.set(null);
    this.showFormModal.set(true);
  }

  onEdit(enumItem: Enum) {
    this.editingEnum.set(enumItem);
    this.showFormModal.set(true);
  }

  onExpand(enumItem: Enum) {
    this.expandedEnum.set(enumItem);
  }

  onCloseExpanded() {
    this.expandedEnum.set(null);
  }

  onSaveEnum(data: Partial<Enum>) {
    if (this.editingEnum()) {
      // Update existing enum
      this.enumService.updateEnum(this.editingEnum()!.id!, data).subscribe(() => {
        this.showFormModal.set(false);
        this.editingEnum.set(null);
        this.loadEnums();
      });
    } else {
      // Create new enum
      this.enumService.createEnum(data).subscribe(() => {
        this.showFormModal.set(false);
        this.loadEnums();
      });
    }
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingEnum.set(null);
  }

  onDelete(enumItem: Enum) {
    if (confirm(`Are you sure you want to delete "${enumItem.name}"?`)) {
      this.enumService.deleteEnum(enumItem.id!).subscribe(() => {
        this.loadEnums();
      });
    }
  }

  onDownload() {
    const parserName = this.parserContext.getParserName();
    if (!parserName) {
      alert('Please select a parser first.');
      return;
    }

    this.enumService.downloadEnums().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${parserName}_enums.zip`;  // Include parser name in filename
        document.body.appendChild(a);  // Append to body for better browser compatibility
        a.click();
        document.body.removeChild(a);  // Clean up
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed:', err);
        alert('Failed to download enums. Please try again.');
      }
    });
  }
}
