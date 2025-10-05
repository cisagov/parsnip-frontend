import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectService } from '../../../services/object.service';
import { ParserContextService } from '../../../services/parser-context.service';

@Component({
  selector: 'app-objects-list',
  imports: [CommonModule],
  template: `
    <div class="objects-container">
      <div class="list-header">
        <h2>Objects ({{ objects().length }})</h2>
        <div class="actions">
          <button class="btn btn-secondary" (click)="onDownload()">Download All</button>
          <button class="btn btn-primary" (click)="onAdd()">+ Add Object</button>
        </div>
      </div>

      @if (loading()) {
        <div class="spinner"></div>
      }

      @if (!loading() && objects().length === 0) {
        <div class="card">
          <p class="empty-state">No objects yet. Click "Add Object" to create one.</p>
        </div>
      }

      @for (objectName of objects(); track objectName) {
        <div class="card object-item">
          <div class="object-header">
            <div class="object-info">
              <h3>{{ objectName }}</h3>
            </div>
            <div class="object-actions">
              <button class="btn-icon" (click)="onExpand(objectName)" title="Expand">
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
    </div>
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
    }

    .object-info h3 {
      font-size: 18px;
      color: var(--text-dark);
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

    .btn-icon.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    .empty-state {
      text-align: center;
      color: var(--text-light);
      padding: 40px;
    }
  `]
})
export class ObjectsListComponent implements OnInit {
  private readonly objectService = inject(ObjectService);
  private readonly parserContext = inject(ParserContextService);
  
  readonly objects = this.objectService.objects;
  readonly loading = this.objectService.loading;

  ngOnInit() {
    this.loadObjects();
  }

  loadObjects() {
    this.objectService.getObjects().subscribe();
  }

  onAdd() {
    console.log('Add object');
  }

  onEdit(objectName: string) {
    console.log('Edit object:', objectName);
  }

  onExpand(objectName: string) {
    console.log('Expand object:', objectName);
  }

  onDelete(objectName: string) {
    if (confirm(`Are you sure you want to delete "${objectName}"?`)) {
      this.objectService.deleteObject(objectName).subscribe(() => {
        console.log('Object deleted');
      });
    }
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
