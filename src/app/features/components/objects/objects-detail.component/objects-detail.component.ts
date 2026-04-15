import { Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, Observable, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';

import {
  ObjectDto,
  ObjectFieldCreatePayload,
  ObjectFieldDto,
} from '../../../../models/object.model';
import { ObjectService } from '../../../../services/object.service';
import { SwitchService } from '../../../../services/switch.service';
import { SwitchDto } from '../../../../models/switch.model';

import { IconComponent } from '../../../../shared/icon/icon.component';
import { ObjectsFieldFormModalComponent } from '../objects-field-form-modal.component/objects-field-form-modal.component';
import { ObjectsFieldDeleteModalComponent } from '../objects-field-delete-modal.component/objects-field-delete-modal.component';
import { ObjectsFieldsBulkImportModalComponent } from '../objects-field-bulk-import-modal.component/objects-field-bulk-import-modal.component';
import {
  SwitchFormModalComponent,
  SwitchFormResult,
} from '../../switches/switch-form-modal.component/switch-form-modal.component';
import { SwitchDeleteModalComponent } from '../../switches/switch-delete-modal.component/switch-delete-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';

@Component({
  selector: 'app-objects-detail',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    ObjectsFieldFormModalComponent,
    ObjectsFieldDeleteModalComponent,
    ObjectsFieldsBulkImportModalComponent,
    SwitchFormModalComponent,
    SwitchDeleteModalComponent,
  ],
  templateUrl: './objects-detail.component.html',
  styleUrls: ['./objects-detail.component.scss'],
})
export class ObjectsDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly objectService = inject(ObjectService);
  private readonly switchService = inject(SwitchService);
  readonly parserContext = inject(ParserContextService);

  readonly object = signal<ObjectDto | null>(null);
  readonly parserName = signal<string>('');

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
  currentParser: string | null = '';

  ngOnInit() {
    const parserName = this.parserContext.getParserName();
    this.currentParser = parserName;

    const parserIdParam = this.route.snapshot.paramMap.get('parserId');
    if (parserIdParam && !Number.isNaN(Number(parserIdParam))) {
      const existing = this.parserContext.getParser();
      if (!existing || existing.id !== Number(parserIdParam)) {
        this.parserContext.setParser({ id: Number(parserIdParam), name: '', configurationId: null });
      }
    }

    // Route now uses :objectId (numeric)
    const objectIdParam =
      this.route.snapshot.paramMap.get('objectId') ??
      this.route.snapshot.paramMap.get('name');
    if (!objectIdParam) return;

    const objectId = Number(objectIdParam);
    if (Number.isNaN(objectId)) {
      console.error('Invalid object id route param:', objectIdParam);
      return;
    }

    this.objectService.getObject(objectId).subscribe({
      next: (obj) => {
        this.object.set(obj);
        this.loadFields();
        this.loadSwitches();
      },
      error: (err) => {
        console.error('Error loading object:', err);
        alert('Failed to load object details.');
      },
    });
  }

  goBack() {
    const p = this.parserName() ?? this.parserContext.getParserName();
    if (p) {
      this.router.navigate([`/components/${p}`], {
        state: { activeTab: 'objects' as const },
      });
      return;
    }

    this.router.navigate(['/components']);
  }

  // -------------------- FIELDS --------------------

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
        this.reloadObject();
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
        this.reloadObject();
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
        this.reloadObject();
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

  private reloadObject() {
    const current = this.object();
    if (!current) return;
    this.objectService.getObject(current.object_id).subscribe({
      next: obj => {
        this.object.set(obj);
        this.loadFields();
      },
      error: err => console.error('Error reloading object:', err),
    });
  }

  // -------------------- SWITCHES --------------------
  // NOTE: object-level switch wiring isn't fully exposed via the new API yet,
  // so we leave most operations as stubs / no-ops to keep the UI compiling.

  loadSwitches() {
    this.switches.set([]);
    this.loadingSwitches.set(false);
    void this.switchService;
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
    this.editingSwitch.set(null);
  }

  onSaveSwitch(data: SwitchFormResult) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      alert('No parser selected.');
      return;
    }

    this.switchService
      .createSwitchForParser(parserId, { switch_name: data.switch_name })
      .pipe(
        switchMap(({ switch_id }) => {
          if (data.options.length === 0) {
            return of(switch_id);
          }
          const optionChains = data.options.map((opt) =>
            this.switchService
              .createSwitchAction({
                switch_action_name: opt.action_name,
                switch_action_type: opt.action_type,
                switch_action_reference_type: opt.reference_type ?? null,
              })
              .pipe(
                switchMap(({ switch_action_id }) =>
                  this.switchService.createSwitchOptionForSwitch(switch_id, {
                    switch_option_value: opt.switch_option_value,
                    action_id: switch_action_id,
                  }),
                ),
              ),
          );
          return forkJoin(optionChains).pipe(map(() => switch_id));
        }),
      )
      .subscribe({
        next: () => {
          this.loadSwitches();
          this.showSwitchModal.set(false);
          this.editingSwitch.set(null);
        },
        error: (err: unknown) => {
          console.error('Failed to create switch:', err);
          alert('Failed to create switch.');
        },
      });
  }

  onCancelSwitchForm() {
    this.showSwitchModal.set(false);
    this.editingSwitch.set(null);
  }
}
