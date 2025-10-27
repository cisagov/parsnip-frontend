import { Component, inject, signal, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BitfieldService } from '../../../services/bitfield.service';
import { ParserContextService } from '../../../services/parser-context.service';
import { Bitfield } from '../../../models/bitfield.model';
import { BitfieldsFormModalComponent } from './bitfields-form-modal.component/bitfields-form-modal.component';
import { BitfieldExpandedViewComponent } from './bitfields-expanded-view.component/bitfields-expanded-view.component';
import { IconComponent } from '../../../shared/icon/icon.component';

@Component({
  selector: 'app-bitfields-list-old',
  imports: [CommonModule, BitfieldsFormModalComponent, BitfieldExpandedViewComponent, IconComponent],
  template: `
    <div class="bitfields-container">
      <div class="list-header">
        <h2>BitFields ({{ bitfields().length }})</h2>
        <div class="actions">
          <button class="icon-btn" (click)="onDownload()" title="Download All">
            <app-icon name="download"></app-icon>
          </button>
          <button class="btn-add" (click)="onAdd()" title="Add a New BitField">
            <app-icon name="add" [size]="30"></app-icon>
          </button>
        </div>
      </div>

      @if (loading()) {
        <div class="spinner"></div>
      }

      @if (!loading() && bitfields().length === 0) {
        <div class="card">
          <p class="empty-state">No bitfields yet. Click "Add BitField" to create one.</p>
        </div>
      }

      @for (bitfield of bitfields(); track bitfield.id) {
        <div class="card bitfield-item">
          <div class="bitfield-header">
            <div class="bitfield-info">
              <div class="bitfield-label">BitField</div>
              <h3>{{ bitfield.bitfield_name }}</h3>
              @if (bitfield.bitfield_reference) {
                <p class="reference">{{ bitfield.bitfield_reference }}</p>
              }
            </div>
            <div class="bitfield-meta">
              <span class="size-badge">{{ bitfield.bitfield_size }} bit</span>
              <span class="fields-count">{{ bitfield.fields?.length || 0 }} fields</span>
            </div>
            <div class="bitfield-actions">
              <button class="icon-btn" (click)="onEdit(bitfield)" title="Edit">
                <app-icon name="pen"></app-icon>
              </button>
              <button  class="icon-btn" 
                [class.active]="expandedBitfield()?.id === bitfield.id"
                (click)="onExpand(bitfield)" 
                title="Expand">
                  <app-icon name="expand"></app-icon>
              </button>
              <button class="icon-btn danger" (click)="onDelete(bitfield)" title="Delete">
                <app-icon name="trash"></app-icon>
              </button>
            </div>
          </div>
          @if (bitfield.bitfield_note) {
            <p class="bitfield-note">{{ bitfield.bitfield_note }}</p>
          }
        </div>
      }
    </div>

    <app-bitfields-form-modal
      [isOpen]="showFormModal()"
      [bitfieldToEdit]="editingBitfield()"
      (save)="onSaveBitfield($event)"
      (cancel)="onCancelForm()" />

    <app-bitfields-expanded-view
      [isOpen]="!!expandedBitfield()"
      [bitfield]="expandedBitfield()"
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

    .bitfield-item {
      transition: transform 0.2s;
    }

    .bitfield-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .bitfield-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .bitfield-info {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .bitfield-label {
      font-size: 11px;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 500;
    }

    .bitfield-info h3 {
      font-size: 18px;
      color: var(--text-dark);
      margin-bottom: 4px;
    }

    .reference {
      font-size: 12px;
      color: var(--text-light);
    }

    .bitfield-meta {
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

    .fields-count {
      color: var(--text-light);
      font-size: 14px;
    }

    .bitfield-actions {
      display: flex;
      gap: 4px;
    }

    .btn-add {
      color: var(--primary-color);
      border: none;
      background: transparent;
      /* padding: 10px 20px; */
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
      transform: scale(1.1);
    }

    .btn-add span {
      font-size: 18px;
    }

    .icon-btn {
      width: 35px;
      height: 35px;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 25px;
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

    .icon-btn.danger {
      color: #ef5350;
    }

    .icon-btn.danger:hover {
      background-color: #ffeeee;
    }

    .btn-icon.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    .bitfield-note {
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
export class BitfieldsListComponent implements OnInit {
  private readonly bitfieldService = inject(BitfieldService);
  private readonly parserContext = inject(ParserContextService);
  
  readonly bitfields = this.bitfieldService.bitfields;
  readonly loading = this.bitfieldService.loading;
  readonly showFormModal = signal(false);
  readonly editingBitfield = signal<Bitfield | null>(null);
  readonly expandedBitfield = signal<Bitfield | null>(null);

  constructor() {
    // Reload bitfields whenever the selected parser changes
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.loadBitfields();
      } else {
        // Clear bitfields when no parser is selected
        this.bitfieldService.bitfields.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadBitfields();
  }

  loadBitfields() {
    this.bitfieldService.getBitfields().subscribe();
  }

  onAdd() {
    this.editingBitfield.set(null);
    this.showFormModal.set(true);
  }

  onEdit(bitfield: Bitfield) {
    this.editingBitfield.set(bitfield);
    this.showFormModal.set(true);
  }

  onExpand(bitfield: Bitfield) {
    this.expandedBitfield.set(bitfield);
  }

  onCloseExpanded() {
    this.expandedBitfield.set(null);
  }

  onSaveBitfield(data: Partial<Bitfield>) {
    if (this.editingBitfield()) {
      // Update existing bitfield
      this.bitfieldService.updateBitfield(this.editingBitfield()!.id!, data).subscribe(() => {
        this.showFormModal.set(false);
        this.editingBitfield.set(null);
        this.loadBitfields();
      });
    } else {
      // Create new bitfield
      this.bitfieldService.createBitfield(data).subscribe(() => {
        this.showFormModal.set(false);
        this.loadBitfields();
      });
    }
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingBitfield.set(null);
  }

  onDelete(bitfield: Bitfield) {
    if (confirm(`Are you sure you want to delete "${bitfield.bitfield_name}"?`)) {
      this.bitfieldService.deleteBitfield(bitfield.id!).subscribe(() => {
        this.loadBitfields();
      });
    }
  }

  onDownload() {
    const parserName = this.parserContext.getParserName();
    if (!parserName) {
      alert('Please select a parser first.');
      return;
    }

    this.bitfieldService.downloadBitfields().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${parserName}_bitfields.zip`;  // Include parser name in filename
        document.body.appendChild(a);  // Append to body for better browser compatibility
        a.click();
        document.body.removeChild(a);  // Clean up
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed:', err);
        alert('Failed to download bitfields. Please try again.');
      }
    });
  }
}
