import {
  Component,
  inject,
  signal,
  OnInit,
  effect,
  Output,
  EventEmitter,
} from '@angular/core'; // 🧹 Removed HostBinding import since we won’t use expandedMode class binding
import { CommonModule } from '@angular/common';
import { ObjectService } from '../../../../services/object.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { ObjectEntity } from '../../../../models/object.model';
import { ObjectsFormModalComponent } from '../../objects/objects-form-modal.component/objects-form-modal.component';
import { ObjectsGraphViewComponent } from '../../objects/objects-graph-view.component/objects-graph-view.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { DirectFieldService } from '../../../../services/direct-field.service';
import { AngularSplitModule } from 'angular-split';
import { ObjectsDeleteModalComponent } from '../objects-delete-modal.component/objects-delete-modal.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-objects-list',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    ObjectsDeleteModalComponent,
    ObjectsFormModalComponent,
    ObjectsGraphViewComponent,
    AngularSplitModule,
  ],
  templateUrl: './objects-list.component.html',
  styleUrls: ['./objects-list.component.scss'],
})
export class ObjectsListComponent implements OnInit {
  private readonly router = inject(Router);

  private readonly objectService = inject(ObjectService);
  readonly parserContext = inject(ParserContextService);
  private readonly directFieldService = inject(DirectFieldService);

  readonly directFields = this.directFieldService.directFields;
  readonly objectNames = this.objectService.objects;
  readonly loading = this.objectService.loading;

  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingObject = signal<ObjectEntity | null>(null);
  readonly deletingObject = signal<ObjectEntity | null>(null);
  readonly viewMode = signal<'list' | 'graph'>('list');
  readonly parserName = signal<string>('');

  // Outputs for parent-controlled detail panel
  @Output() openDetail = new EventEmitter<ObjectEntity>();
  @Output() closeDetail = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.parserName.set(parser.parser_name);
        this.loadObjects();
      } else {
        this.parserName.set('');
        this.objectService.objects.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadObjects();
    this.loadDirectFields();
  }

  loadObjects() {
    this.objectService.getObjects().subscribe();
  }

  loadDirectFields() {
    this.directFieldService.getDirectFields().subscribe();
  }

  getFieldsForObject() {
    return this.directFields();
  }

  onAdd() {
    this.editingObject.set(null);
    this.showFormModal.set(true);
  }

  onAddComponent(objectName: string) {
    console.log('Add component to object:', objectName);
  }

  onEdit(objectName: string) {
    this.objectService.getObject(objectName).subscribe({
      next: (object) => {
        this.editingObject.set(object);
        this.showFormModal.set(true);
      },
      error: (err) => {
        console.error('Error fetching object:', err);
        alert('Failed to load object details');
      },
    });
  }

  // Emits Expanded Panel to parent
  // onExpand(objectName: string) {
  //   this.objectService.getObject(objectName).subscribe({
  //     next: (object) => {
  //       this.openDetail.emit(object); // tell parent to go to detail view
  //     },
  //     error: (err) => {
  //       console.error('Error fetching object:', err);
  //       alert('Failed to load object details');
  //     },
  //   });
  // }

  onExpand(objectName: string) {
    const parserName = this.parserContext.getParserName();

    // Deep-link route path
    if (parserName && objectName) {
      this.router.navigate([
        `/components/${parserName}/objects/${encodeURIComponent(objectName)}`,
      ]);
      return;
    }

    // Fallback: old behavior (expanded panel)
    this.objectService.getObject(objectName).subscribe({
      next: (object) => this.openDetail.emit(object),
      error: (err) => {
        console.error('Error fetching object:', err);
        alert('Failed to load object details');
      },
    });
  } 

  onDelete(objectItem: ObjectEntity | string) {
    if (typeof objectItem === 'string') {
      this.objectService.getObject(objectItem).subscribe({
        next: (object) => {
          this.deletingObject.set(object);
          this.showDeleteModal.set(true);
        },
        error: (err) => {
          console.error('Error fetching object for delete:', err);
          alert('Failed to prepare object for deletion');
        },
      });
    } else {
      this.deletingObject.set(objectItem);
      this.showDeleteModal.set(true);
    }
  }

  onConfirmDelete(objectName: string) {
    this.objectService.deleteObject(objectName).subscribe({
      next: () => {
        this.loadObjects();
        this.showDeleteModal.set(false);
        this.deletingObject.set(null);

        this.closeDetail.emit(); // notify parent if it was open
      },
      error: (err) => {
        console.error('Error deleting object:', err);
        alert('Failed to delete object');
      },
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingObject.set(null);
  }

  onSaveObject(event: { type: 'object' | 'direct-field'; data: any }) {
    if (event.type === 'object') {
      if (this.editingObject()) {
        this.objectService
          .updateObject(this.editingObject()!.name, event.data)
          .subscribe({
            next: () => {
              this.showFormModal.set(false);
              this.editingObject.set(null);
              this.loadObjects();
            },
            error: (err) => {
              console.error('Error updating object:', err);
              alert('Failed to update object');
            },
          });
      } else {
        this.objectService.createObject(event.data).subscribe({
          next: () => {
            this.showFormModal.set(false);
            this.loadObjects();
          },
          error: (err) => {
            console.error('Error creating object:', err);
            alert('Failed to create object');
          },
        });
      }
    } else {
      this.directFieldService.createDirectField(event.data).subscribe({
        next: () => {
          this.showFormModal.set(false);
          this.loadDirectFields();
        },
        error: (err) => {
          console.error('Error creating direct field:', err);
          alert('Failed to create direct field');
        },
      });
    }
  }

  onSaveAndAddAnotherObject(event: { type: 'object' | 'direct-field'; data: any }) {
    if (event.type === 'object') {
      this.objectService.createObject(event.data).subscribe({
        next: () => {
          this.editingObject.set(null);
          this.loadObjects();
        },
        error: (err) => {
          console.error('Error creating object:', err);
          alert('Failed to create object');
        },
      });
    } else {
      this.directFieldService.createDirectField(event.data).subscribe({
        next: () => {
          this.loadDirectFields();
        },
        error: (err) => {
          console.error('Error creating direct field:', err);
          alert('Failed to create direct field');
        },
      });
    }
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingObject.set(null);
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
        a.download = `${parserName}_objects.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed:', err);
        alert('Failed to download objects. Please try again.');
      },
    });
  }
}
