import { Component, inject, signal, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectService } from '../../../services/object.service';
import { ParserContextService } from '../../../services/parser-context.service';
import { ObjectEntity } from '../../../models/object.model';
import { ObjectFormModalComponent } from './object-form-modal.component';
import { ObjectExpandedViewComponent } from './object-expanded-view.component';
import { ObjectsGraphViewComponent } from './objects-graph-view.component';

@Component({
  selector: 'app-objects-list',
  imports: [CommonModule, ObjectFormModalComponent, ObjectExpandedViewComponent, ObjectsGraphViewComponent],
  template: `
    <div class="objects-container">
      <div class="list-header">
        <h2>Objects ({{ objectNames().length }})</h2>
        <div class="actions">
          <div class="view-toggle">
            <button 
              class="btn-toggle" 
              [class.active]="viewMode() === 'list'"
              (click)="viewMode.set('list')"
              title="List View">
              📋 List
            </button>
            <button 
              class="btn-toggle" 
              [class.active]="viewMode() === 'graph'"
              (click)="viewMode.set('graph')"
              title="Graph View">
              🔗 Connections
            </button>
          </div>
          <button class="btn btn-secondary" (click)="onDownload()">Download All</button>
          <button class="btn btn-primary" (click)="onAdd()">+ Add Object</button>
        </div>
      </div>

      @if (viewMode() === 'graph') {
        <!-- Graph View -->
        <app-objects-graph-view 
          (expand)="onExpand($event)"
          (edit)="onEdit($event)"
          (deleteObject)="onDelete($event)" />
      } @else {
        <!-- List View -->
        @if (loading()) {
          <div class="spinner"></div>
        }

        @if (!loading() && objectNames().length === 0) {
          <div class="card">
            <p class="empty-state">No objects yet. Click "Add Object" to create one.</p>
          </div>
        }

        @for (objectName of objectNames(); track objectName) {
        <div class="card object-item">
          <div class="object-header">
            <div class="object-info">
              <div class="object-label">Object</div>
              <h3>{{ objectName }}</h3>
              <button 
                class="add-component-btn" 
                (click)="onAddComponent(objectName)"
                title="Add component to object">
                ⊕
              </button>
            </div>
            <div class="object-actions">
              <button 
                class="btn-icon" 
                [class.active]="expandedObjectName() === objectName"
                (click)="onExpand(objectName)" 
                title="Expand">
                <span>↗</span>
              </button>
              <button class="btn-icon" (click)="onEdit(objectName)" title="Edit">
                <span>✎</span>
              </button>
              <button class="btn-icon danger" (click)="onDelete(objectName)" title="Delete">
                <span>🗑</span>
              </button>
            </div>
          </div>
        </div>
      }
      }
    </div>

    <app-object-form-modal
      [isOpen]="showFormModal()"
      [objectToEdit]="editingObject()"
      (save)="onSaveObject($event)"
      (cancel)="onCancelForm()" />

    <app-object-expanded-view
      [isOpen]="!!expandedObject()"
      [object]="expandedObject()"
      [parserName]="parserContext.getParserName() || ''"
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
      gap: 12px;
      align-items: center;
    }

    .view-toggle {
      display: flex;
      gap: 0;
      border: 1px solid #ddd;
      border-radius: 6px;
      overflow: hidden;
    }

    .btn-toggle {
      padding: 8px 16px;
      border: none;
      background: white;
      color: var(--text-dark);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      border-right: 1px solid #ddd;
    }

    .btn-toggle:last-child {
      border-right: none;
    }

    .btn-toggle:hover {
      background: #f5f5f5;
    }

    .btn-toggle.active {
      background: var(--primary-color);
      color: white;
    }

    .object-item {
      transition: transform 0.2s;
    }

    .object-item:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .object-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
    }

    .object-info {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .object-label {
      font-size: 11px;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      font-weight: 500;
    }

    .object-info h3 {
      font-size: 18px;
      color: var(--text-dark);
      margin: 0;
    }

    .add-component-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: none;
      background-color: var(--primary-color);
      color: white;
      font-size: 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      margin-left: 8px;
    }

    .add-component-btn:hover {
      background-color: #e88a2e;
      transform: scale(1.1);
    }

    .object-actions {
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

    .btn-icon.active {
      background-color: var(--primary-color);
      color: white;
    }

    .btn-icon.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    .empty-state {
      text-align: center;
      color: var(--text-light);
      padding: 40px;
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
export class ObjectsListComponent implements OnInit {
  private readonly objectService = inject(ObjectService);
  readonly parserContext = inject(ParserContextService);
  
  readonly objectNames = this.objectService.objects;
  readonly loading = this.objectService.loading;
  readonly showFormModal = signal(false);
  readonly editingObject = signal<ObjectEntity | null>(null);
  readonly expandedObject = signal<ObjectEntity | null>(null);
  readonly expandedObjectName = signal<string | null>(null);
  readonly viewMode = signal<'list' | 'graph'>('list');

  constructor() {
    // Reload objects whenever the selected parser changes
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.loadObjects();
      } else {
        // Clear objects when no parser is selected
        this.objectService.objects.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadObjects();
  }

  loadObjects() {
    this.objectService.getObjects().subscribe();
  }

  onAdd() {
    this.editingObject.set(null);
    this.showFormModal.set(true);
  }

  onAddComponent(objectName: string) {
    console.log('Add component to object:', objectName);
    // TODO: Open modal to add fields/switches to this object
  }

  onEdit(objectName: string) {
    // Fetch full object details
    this.objectService.getObject(objectName).subscribe({
      next: (object) => {
        this.editingObject.set(object);
        this.showFormModal.set(true);
      },
      error: (err) => {
        console.error('Error fetching object:', err);
        alert('Failed to load object details');
      }
    });
  }

  onExpand(objectName: string) {
    if (this.expandedObjectName() === objectName) {
      // Close if already expanded
      this.expandedObject.set(null);
      this.expandedObjectName.set(null);
    } else {
      // Fetch and expand
      this.objectService.getObject(objectName).subscribe({
        next: (object) => {
          this.expandedObject.set(object);
          this.expandedObjectName.set(objectName);
        },
        error: (err) => {
          console.error('Error fetching object:', err);
          alert('Failed to load object details');
        }
      });
    }
  }

  onDelete(objectName: string) {
    if (confirm(`Are you sure you want to delete "${objectName}"?`)) {
      this.objectService.deleteObject(objectName).subscribe({
        next: () => {
          this.loadObjects();
          // Close expanded view if deleting the expanded object
          if (this.expandedObjectName() === objectName) {
            this.expandedObject.set(null);
            this.expandedObjectName.set(null);
          }
        },
        error: (err) => {
          console.error('Error deleting object:', err);
          alert('Failed to delete object');
        }
      });
    }
  }

  onSaveObject(event: { type: 'object' | 'direct-field', data: any }) {
    if (event.type === 'object') {
      if (this.editingObject()) {
        // Update existing object
        this.objectService.updateObject(this.editingObject()!.name, event.data).subscribe({
          next: () => {
            this.showFormModal.set(false);
            this.editingObject.set(null);
            this.loadObjects();
          },
          error: (err) => {
            console.error('Error updating object:', err);
            alert('Failed to update object');
          }
        });
      } else {
        // Create new object
        this.objectService.createObject(event.data).subscribe({
          next: () => {
            this.showFormModal.set(false);
            this.loadObjects();
          },
          error: (err) => {
            console.error('Error creating object:', err);
            alert('Failed to create object');
          }
        });
      }
    } else {
      // Handle direct field creation
      console.log('Create direct field:', event.data);
      // TODO: Implement direct field creation
      this.showFormModal.set(false);
    }
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingObject.set(null);
  }

  onCloseExpanded() {
    this.expandedObject.set(null);
    this.expandedObjectName.set(null);
  }

  onDownload() {
    const parserName = this.parserContext.getParserName();
    if (!parserName) {
      alert('Please select a parser first.');
      return;
    }

    this.objectService.downloadObjects().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${parserName}_objects.zip`;  // Include parser name in filename
        document.body.appendChild(a);  // Append to body for better browser compatibility
        a.click();
        document.body.removeChild(a);  // Clean up
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed:', err);
        alert('Failed to download objects. Please try again.');
      }
    });
  }
}
