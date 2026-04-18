import {
  Component,
  inject,
  signal,
  OnInit,
  effect,
  Output,
  EventEmitter,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectService } from '../../../../services/object.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import {
  ObjectCreatePayload,
  ObjectDto,
} from '../../../../models/object.model';
import { ObjectsFormModalComponent } from '../../objects/objects-form-modal.component/objects-form-modal.component';
import { ObjectsGraphViewComponent } from '../../objects/objects-graph-view.component/objects-graph-view.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { AngularSplitModule } from 'angular-split';
import { ObjectsDeleteModalComponent } from '../objects-delete-modal.component/objects-delete-modal.component';
import { Router } from '@angular/router';
import { ToastService } from '../../../../services/toast.services';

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
  private readonly toast = inject(ToastService);

  readonly objects = signal<ObjectDto[]>([]);
  readonly loading = signal(false);

  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingObject = signal<ObjectDto | null>(null);
  readonly deletingObject = signal<ObjectDto | null>(null);
  readonly viewMode = signal<'list' | 'graph'>('list');
  readonly parserName = signal<string>('');

  // Outputs for parent-controlled detail panel
  @Output() openDetail = new EventEmitter<ObjectDto>();
  @Output() closeDetail = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.parserName.set(parser.name);
        this.loadObjects();
      } else {
        this.parserName.set('');
        this.objects.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadObjects();
  }

  loadObjects() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.objects.set([]);
      return;
    }

    this.loading.set(true);
    this.objectService.getObjectsForParser(parserId).subscribe({
      next: (objects) => {
        this.objects.set(objects);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading objects:', err);
        this.loading.set(false);
      },
    });
  }

  onAdd() {
    this.editingObject.set(null);
    this.showFormModal.set(true);
  }

  onAddComponent(objectId: number) {
    console.log('Add component to object:', objectId);
  }

  onEdit(objectId: number) {
    this.objectService.getObject(objectId).subscribe({
      next: (object) => {
        this.editingObject.set(object);
        this.showFormModal.set(true);
      },
      error: (err) => {
        console.error('Error fetching object:', err);
        this.toast.error('Failed to load object details');
      },
    });
  }

  onExpand(objectId: number) {
    const parserId = this.parserContext.getParserId();

    // Deep-link route path
    if (parserId != null) {
      this.router.navigate([`/components/${parserId}/objects/${objectId}`]);
      return;
    }

    // Fallback: old behavior (expanded panel)
    this.objectService.getObject(objectId).subscribe({
      next: (object) => this.openDetail.emit(object),
      error: (err) => {
        console.error('Error fetching object:', err);
        this.toast.error('Failed to load object details');
      },
    });
  }

  onDelete(objectItem: ObjectDto | number) {
    if (typeof objectItem === 'number') {
      this.objectService.getObject(objectItem).subscribe({
        next: (object) => {
          this.deletingObject.set(object);
          this.showDeleteModal.set(true);
        },
        error: (err) => {
          console.error('Error fetching object for delete:', err);
          this.toast.error('Failed to prepare object for deletion');
        },
      });
    } else {
      this.deletingObject.set(objectItem);
      this.showDeleteModal.set(true);
    }
  }

  onConfirmDelete(objectId: number) {
    this.objectService.deleteObject(objectId).subscribe({
      next: () => {
        this.loadObjects();
        this.showDeleteModal.set(false);
        this.deletingObject.set(null);

        this.closeDetail.emit(); // notify parent if it was open
      },
      error: (err) => {
        console.error('Error deleting object:', err);
        this.toast.error('Failed to delete object');
      },
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingObject.set(null);
  }

  onSaveObject(event: { type: 'object' | 'direct-field'; data: any }) {
    if (event.type !== 'object') {
      // direct-field path is deprecated; ignore.
      return;
    }

    const payload = event.data as ObjectCreatePayload;
    const editing = this.editingObject();

    if (editing) {
      this.objectService.updateObject(editing.object_id, payload).subscribe({
        next: () => {
          this.showFormModal.set(false);
          this.editingObject.set(null);
          this.loadObjects();
        },
        error: (err) => {
          console.error('Error updating object:', err);
          this.toast.error('Failed to update object');
        },
      });
      return;
    }

    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.toast.error('Please select a parser first.');
      return;
    }

    this.objectService.createObjectForParser(parserId, payload).subscribe({
      next: () => {
        this.showFormModal.set(false);
        this.loadObjects();
      },
      error: (err) => {
        console.error('Error creating object:', err);
        this.toast.error('Failed to create object');
      },
    });
  }

  onSaveAndAddAnotherObject(event: { type: 'object' | 'direct-field'; data: any }) {
    if (event.type !== 'object') return;

    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.toast.error('Please select a parser first.');
      return;
    }

    this.objectService
      .createObjectForParser(parserId, event.data as ObjectCreatePayload)
      .subscribe({
        next: () => {
          this.editingObject.set(null);
          this.loadObjects();
        },
        error: (err) => {
          console.error('Error creating object:', err);
          this.toast.error('Failed to create object');
        },
      });
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingObject.set(null);
  }

  onDownload() {
    console.warn(
      'Object download not yet implemented against the new API.',
    );
    this.toast.warning('Download is temporarily unavailable.');
  }
}
