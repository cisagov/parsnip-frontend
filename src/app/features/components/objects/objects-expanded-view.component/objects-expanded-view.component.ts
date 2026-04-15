import { Component, input, output, effect, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, Observable } from 'rxjs';
import {
  ObjectDto,
  ObjectFieldCreatePayload,
  ObjectFieldDto,
} from '../../../../models/object.model';
import { ObjectService } from '../../../../services/object.service';
import { ObjectsFieldFormModalComponent } from '../objects-field-form-modal.component/objects-field-form-modal.component';
import { ObjectsFieldsBulkImportModalComponent } from '../objects-field-bulk-import-modal.component/objects-field-bulk-import-modal.component';
import { SwitchService } from '../../../../services/switch.service';
import { SwitchDto } from '../../../../models/switch.model';
import { SwitchFormModalComponent } from '../../switches/switch-form-modal.component/switch-form-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { ObjectsFieldDeleteModalComponent } from '../objects-field-delete-modal.component/objects-field-delete-modal.component';
import { SwitchDeleteModalComponent } from '../../switches/switch-delete-modal.component/switch-delete-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';

@Component({
  selector: 'app-objects-expanded-view',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    ObjectsFieldFormModalComponent,
    ObjectsFieldDeleteModalComponent,
    ObjectsFieldsBulkImportModalComponent,
    SwitchFormModalComponent,
    SwitchDeleteModalComponent
  ],
  templateUrl: './objects-expanded-view.component.html',
  styleUrls: ['./objects-expanded-view.component.scss'],
})
export class ObjectsExpandedViewComponent implements OnInit {
  private readonly objectService = inject(ObjectService);
  private readonly switchService = inject(SwitchService);
  readonly parserContext = inject(ParserContextService);

  readonly isOpen = input.required<boolean>();
  readonly object = input<ObjectDto | null>(null);
  readonly parserName = input.required<string>();
  readonly close = output<void>();

  readonly fields = signal<ObjectFieldDto[]>([]);
  readonly loadingFields = signal(false);
  readonly showFieldModal = signal(false);
  readonly showFieldDeleteModal = signal(false);
  readonly editingField = signal<ObjectFieldDto | null>(null);
  readonly deletingField = signal<ObjectFieldDto | null>(null);
  readonly showBulkImportModal = signal(false);

  readonly switches = signal<SwitchDto[]>([]);
  readonly loadingSwitches = signal(false);
  readonly showSwitchModal = signal(false);
  readonly showSwitchDeleteModal = signal(false);
  readonly editingSwitch = signal<SwitchDto | null>(null);
  readonly deletingSwitch = signal<SwitchDto | null>(null);

  constructor() {
    effect(() => {
      if (this.isOpen() && this.object()) {
        this.loadFields();
        this.loadSwitches();
      }
    });
  }

  ngOnInit() {
    if (this.object()) {
      this.loadFields();
      this.loadSwitches();
    }
  }

  loadFields() {
    const obj = this.object();
    if (!obj) return;

    this.loadingFields.set(true);
    this.objectService.getObjectFields(obj.object_id).subscribe({
      next: (fields) => {
        this.fields.set(fields);
        this.loadingFields.set(false);
      },
      error: (err) => {
        console.error('Error loading object fields:', err);
        this.loadingFields.set(false);
      },
    });
  }

  onClose() {
    this.close.emit();
  }

  // -------------------- FIELD MANAGEMENT --------------------

  onAddField() {
    this.editingField.set(null);
    this.showFieldModal.set(true);
  }

  onEditField(field: ObjectFieldDto) {
    this.editingField.set(field);
    this.showFieldModal.set(true);
  }

  onDeleteField(field: ObjectFieldDto) {
    this.deletingField.set(field);
    this.showFieldDeleteModal.set(true);
  }

  onConfirmDeleteField() {
    const field = this.deletingField();
    if (!field) return;
    this.objectService.deleteObjectField(field.object_field_id).subscribe({
      next: () => {
        this.reloadFields();
        this.showFieldDeleteModal.set(false);
        this.deletingField.set(null);
      },
      error: err => {
        console.error('Error deleting field:', err);
        alert('Failed to delete field.');
      },
    });
  }

  onCancelDeleteField() {
    this.showFieldDeleteModal.set(false);
    this.deletingField.set(null);
  }

  onSaveField(fieldData: ObjectFieldCreatePayload) {
    const obj = this.object();
    if (!obj) return alert('Cannot save field: missing object');

    const editingField = this.editingField();
    const req$: Observable<unknown> = editingField
      ? this.objectService.updateObjectField(editingField.object_field_id, fieldData)
      : this.objectService.createObjectFieldForObject(obj.object_id, fieldData);

    req$.subscribe({
      next: () => {
        this.showFieldModal.set(false);
        this.editingField.set(null);
        this.reloadFields();
      },
      error: (err: unknown) => {
        console.error('Error saving field:', err);
        alert('Failed to save field.');
      },
    });
  }

  onCancelFieldForm() {
    this.showFieldModal.set(false);
    this.editingField.set(null);
  }

  // -------------------- BULK IMPORT --------------------

  onBulkImportFields() {
    this.showBulkImportModal.set(true);
  }

  onSaveBulkImportFields(fields: ObjectFieldCreatePayload[]) {
    const obj = this.object();
    if (!obj) {
      alert('Cannot import fields: missing object');
      this.showBulkImportModal.set(false);
      return;
    }

    if (!fields.length) {
      this.showBulkImportModal.set(false);
      return;
    }

    this.loadingFields.set(true);

    const requests = fields.map(field =>
      this.objectService.createObjectFieldForObject(obj.object_id, field),
    );

    forkJoin(requests).subscribe({
      next: results => {
        this.showBulkImportModal.set(false);
        alert(`Successfully imported ${results.length} fields!`);
        this.reloadFields();
      },
      error: error => {
        this.loadingFields.set(false);
        const msg = error?.error?.error || error?.message || 'Failed to import fields';
        alert(`Import failed: ${msg}`);
      },
    });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadFields() {
    this.loadFields();
  }

  // -------------------- SWITCH MANAGEMENT --------------------
  // NOTE: object-level switch wiring isn't fully exposed via the new API yet,
  // so we leave most operations as stubs / no-ops to keep the UI compiling.

  loadSwitches() {
    this.switches.set([]);
    this.loadingSwitches.set(false);
  }

  onAddSwitch() {
    this.editingSwitch.set(null);
    this.showSwitchModal.set(true);
  }

  onEditSwitch(sw: SwitchDto) {
    this.editingSwitch.set(sw);
    this.showSwitchModal.set(true);
  }

  onDeleteSwitch(sw: SwitchDto) {
    this.deletingSwitch.set(sw);
    this.showSwitchDeleteModal.set(true);
  }

  onConfirmDeleteSwitch() {
    const sw = this.deletingSwitch();
    if (!sw) return;
    this.switchService.deleteSwitch(sw.switch_id).subscribe({
      next: () => {
        this.loadSwitches();
        this.showSwitchDeleteModal.set(false);
        this.deletingSwitch.set(null);
      },
      error: err => {
        console.error('Error deleting switch:', err);
        alert('Failed to delete switch.');
      },
    });
  }

  onCancelDeleteSwitch() {
    this.showSwitchDeleteModal.set(false);
    this.deletingSwitch.set(null);
  }

  onSaveSwitch(_data: any) {
    console.warn('Switch save flow needs to be re-wired against the new API.');
    this.showSwitchModal.set(false);
    this.editingSwitch.set(null);
  }

  onCancelSwitchForm() {
    this.showSwitchModal.set(false);
    this.editingSwitch.set(null);
  }
}
