import { Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { concat, forkJoin, Observable, of } from 'rxjs';
import { catchError, map, switchMap, toArray } from 'rxjs/operators';

import {
  DependencyCreatePayload,
  DependencyDto,
  ObjectDto,
  ObjectFieldDto,
} from '../../../../models/object.model';
import { ObjectService } from '../../../../services/object.service';
import { ParserApiService } from '../../../../services/parser-api.service';
import { SwitchService } from '../../../../services/switch.service';
import { SwitchDto } from '../../../../models/switch.model';

import { IconComponent } from '../../../../shared/icon/icon.component';
import {
  ObjectsFieldFormModalComponent,
  ObjectFieldFormResult,
} from '../objects-field-form-modal.component/objects-field-form-modal.component';
import { ObjectsFieldDeleteModalComponent } from '../objects-field-delete-modal.component/objects-field-delete-modal.component';
import { ObjectsFieldsBulkImportModalComponent } from '../objects-field-bulk-import-modal.component/objects-field-bulk-import-modal.component';
import {
  SwitchFormModalComponent,
  SwitchFormResult,
} from '../../switches/switch-form-modal.component/switch-form-modal.component';
import { SwitchDeleteModalComponent } from '../../switches/switch-delete-modal.component/switch-delete-modal.component';
import { SwitchesBulkImportModalComponent } from '../../switches/switches-bulk-import-modal.component/switches-bulk-import-modal.component';
import { DependencyFormModalComponent } from '../../../../shared/dependency-form-modal/dependency-form-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';
import { ToastService } from '../../../../services/toast.services';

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
    SwitchesBulkImportModalComponent,
    SwitchDeleteModalComponent,
    DependencyFormModalComponent,
  ],
  templateUrl: './objects-detail.component.html',
  styleUrls: ['./objects-detail.component.scss'],
})
export class ObjectsDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly objectService = inject(ObjectService);
  private readonly parserApi = inject(ParserApiService);
  private readonly switchService = inject(SwitchService);
  readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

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
  readonly showSwitchBulkImportModal = signal(false);
  readonly showSwitchDeleteModal = signal(false);
  readonly editingSwitch = signal<SwitchDto | null>(null);
  readonly deletingSwitch = signal<SwitchDto | null>(null);

  readonly objectDependencies = signal<DependencyDto[]>([]);
  readonly showDependencyModal = signal(false);
  readonly editingDependency = signal<DependencyDto | null>(null);

  ngOnInit() {
    const parserIdParam = this.route.snapshot.paramMap.get('parserId');
    if (parserIdParam && !Number.isNaN(Number(parserIdParam))) {
      const routeParserId = Number(parserIdParam);
      const existing = this.parserContext.getParser();
      if (!existing || existing.id !== routeParserId) {
        this.parserContext.setParser({ id: routeParserId, name: '', configurationId: null });
      }
      if (!existing || existing.id !== routeParserId || existing.configurationId == null) {
        this.parserApi.getParser(routeParserId).subscribe({
          next: (parser) => this.parserContext.setParser(parser),
          error: (err) => console.error('Failed to hydrate parser context:', err),
        });
      }
    }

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
        this.loadDependencies();
      },
      error: (err) => {
        console.error('Error loading object:', err);
        this.toast.error('Failed to load object details.');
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
        this.toast.error('Failed to delete field.');
      },
    });
  }

  onCancelDeleteField() {
    this.showFieldDeleteModal.set(false);
    this.deletingField.set(null);
  }

  onSaveField(result: ObjectFieldFormResult) {
    const obj = this.object();
    if (!obj) {
      this.toast.error('Cannot save field: missing object');
      return;
    }

    const editingField = this.editingField();
    const req$ = editingField
      ? this.objectService.updateObjectField(editingField.object_field_id, result.field)
          .pipe(map(() => editingField.object_field_id))
      : this.objectService.createObjectFieldForObject(obj.object_id, result.field)
          .pipe(map((res) => res.object_field_id));

    req$.pipe(
      switchMap((fieldId) => {
        const deleteExisting$ = editingField
          ? this.deleteExistingAdvancedOptions(fieldId)
          : of(null);
        return deleteExisting$.pipe(map(() => fieldId));
      }),
      switchMap((fieldId) => this.createAdvancedOptions(fieldId, result)),
    ).subscribe({
      next: () => {
        this.showFieldModal.set(false);
        this.editingField.set(null);
        this.reloadObject();
      },
      error: (err: unknown) => {
        console.error('Error saving field:', err);
        this.toast.error('Failed to save field.');
      },
    });
  }

  private deleteExistingAdvancedOptions(fieldId: number): Observable<unknown> {
    return forkJoin({
      inputs: this.objectService.getInputsForField(fieldId),
      conditionals: this.objectService.getConditionalFieldsForField(fieldId),
      untils: this.objectService.getUntilConditionalsForField(fieldId),
    }).pipe(
      switchMap(({ inputs, conditionals, untils }) => {
        const deletes: Observable<unknown>[] = [
          ...inputs.map((i) => this.objectService.deleteInput(i.input_id)),
          ...conditionals.map((c) => this.objectService.deleteConditionalField(c.conditional_field_id)),
          ...untils.map((u) => this.objectService.deleteUntilConditional(u.until_conditional_id)),
        ];
        return deletes.length > 0 ? forkJoin(deletes) : of(null);
      }),
    );
  }

  private createAdvancedOptions(fieldId: number, result: ObjectFieldFormResult): Observable<unknown> {
    const ops: Observable<unknown>[] = [];

    // Serialize so DB-assigned IDs match authoring order (forkJoin is concurrent).
    if (result.inputs.length > 0) {
      const inputChain$ = result.inputs.reduce(
        (acc, inp) => acc.pipe(switchMap(() => this.objectService.createInputForField(fieldId, inp))),
        of(null as unknown),
      );
      ops.push(inputChain$);
    }

    if (result.conditionals) {
      const cond = result.conditionals;
      ops.push(
        this.objectService.createConditionalFieldForField(fieldId, {
          conditional_and: cond.logic === 'AND',
          conditional_or: cond.logic === 'OR',
          conditional_tuple_ids: [],
        }).pipe(
          switchMap(({ conditional_field_id }) => {
            if (cond.tuples.length === 0) return of(null);
            return cond.tuples.reduce(
              (acc, t) => acc.pipe(
                switchMap(() => this.objectService.createConditionalTupleForField(conditional_field_id, t)),
              ),
              of(null as unknown),
            );
          }),
        ),
      );
    }

    if (result.until) {
      ops.push(this.objectService.createUntilConditionalForField(fieldId, result.until));
    }

    return ops.length > 0 ? forkJoin(ops) : of(null);
  }

  onCancelFieldForm() {
    this.showFieldModal.set(false);
    this.editingField.set(null);
  }


  onBulkImportFields() {
    this.showBulkImportModal.set(true);
  }

  onSaveBulkImportFields(fields: ObjectFieldFormResult[]) {
    const obj = this.object();
    if (!obj) {
      this.toast.error('Cannot import fields: missing object');
      this.showBulkImportModal.set(false);
      return;
    }

    if (!fields.length) {
      this.showBulkImportModal.set(false);
      return;
    }

    this.loadingFields.set(true);

    // Sequential — each field fans out to inputs/conditionals/untils; parallel fan-out exhausts the browser's per-origin connection budget.
    // Per-op catchError: one aborted POST must not abandon the rest of the queue.
    const requests = fields.map(result =>
      this.objectService.createObjectFieldForObject(obj.object_id, result.field).pipe(
        switchMap(({ object_field_id }) => this.createAdvancedOptions(object_field_id, result)),
        catchError(() => of(null)),
      ),
    );

    concat(...requests).pipe(toArray()).subscribe({
      next: results => {
        const succeeded = results.filter(r => r !== null).length;
        const failed = results.length - succeeded;
        this.showBulkImportModal.set(false);
        if (failed === 0) {
          this.toast.success(`Imported ${succeeded} fields`);
        } else {
          this.toast.error(`Imported ${succeeded}/${results.length} fields (${failed} failed — retry to fill gaps)`);
        }
        this.reloadObject();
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


  loadSwitches() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.switches.set([]);
      this.loadingSwitches.set(false);
      return;
    }
    this.loadingSwitches.set(true);
    this.switchService.getSwitchesForParser(parserId).subscribe({
      next: (switches) => {
        this.switches.set(switches);
        this.loadingSwitches.set(false);
      },
      error: () => this.loadingSwitches.set(false),
    });
  }

  onAddSwitch() {
    this.editingSwitch.set(null);
    this.showSwitchModal.set(true);
  }

  onBulkImportSwitches() {
    this.showSwitchBulkImportModal.set(true);
  }

  onCancelSwitchBulkImport() {
    this.showSwitchBulkImportModal.set(false);
  }

  onBulkImportSwitchesSave(switches: SwitchFormResult[]) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.toast.error('No parser selected.');
      return;
    }
    if (switches.length === 0) {
      this.showSwitchBulkImportModal.set(false);
      return;
    }

    const createOne = (data: SwitchFormResult): Observable<unknown> =>
      this.switchService
        .createSwitchForParser(parserId, { switch_name: data.switch_name, switch_option_ids: [] })
        .pipe(switchMap(({ switch_id }) => this.buildSwitchChildren(switch_id, data)));

    const chain = switches.reduce<Observable<unknown>>(
      (acc, data) => acc.pipe(switchMap(() => createOne(data))),
      of(null),
    );

    chain.subscribe({
      next: () => {
        this.loadSwitches();
        this.showSwitchBulkImportModal.set(false);
        this.toast.success(`Imported ${switches.length} switch(es).`);
      },
      error: (err: unknown) => {
        console.error('Bulk switch import failed:', err);
        this.loadSwitches();
        this.toast.error('Bulk switch import failed; some switches may not have persisted.');
      },
    });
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
        this.toast.error('Failed to delete switch.');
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
      this.toast.error('No parser selected.');
      return;
    }

    const editing = this.editingSwitch();
    const switchId$ = editing
      ? this.resetSwitchChildren(editing.switch_id, data.switch_name).pipe(map(() => editing.switch_id))
      : this.switchService
          .createSwitchForParser(parserId, { switch_name: data.switch_name, switch_option_ids: [] })
          .pipe(map(({ switch_id }) => switch_id));

    switchId$
      .pipe(switchMap((switch_id) => this.buildSwitchChildren(switch_id, data)))
      .subscribe({
        next: () => {
          this.loadSwitches();
          this.showSwitchModal.set(false);
          this.editingSwitch.set(null);
        },
        error: (err: unknown) => {
          console.error('Failed to save switch:', err);
          this.toast.error('Failed to save switch.');
        },
      });
  }

  private resetSwitchChildren(switchId: number, newName: string): Observable<unknown> {
    return forkJoin({
      options: this.switchService.getSwitchOptions(switchId),
      deps: this.switchService.getDependenciesForSwitch(switchId),
      sw: this.switchService.getSwitch(switchId),
    }).pipe(
      switchMap(({ options, deps, sw }) =>
        this.switchService.updateSwitch(switchId, {
          switch_name: newName,
          default_action_id: null,
        }).pipe(
          switchMap(() => {
            const optionDeletes = options.map((opt) =>
              this.switchService.deleteSwitchOption(opt.switch_option_id).pipe(
                switchMap(() =>
                  opt.action_id != null
                    ? this.switchService.deleteSwitchAction(opt.action_id)
                    : of(null),
                ),
              ),
            );
            const defaultActionDelete$ = sw.default_action_id
              ? this.switchService.deleteSwitchAction(sw.default_action_id)
              : of(null);
            const depUnlinks = deps.map((d) =>
              this.switchService.unlinkDependencyFromSwitch(switchId, d.dependency_id),
            );
            const all = [...optionDeletes, defaultActionDelete$, ...depUnlinks];
            return all.length > 0 ? forkJoin(all) : of(null);
          }),
        ),
      ),
    );
  }

  private buildSwitchChildren(switch_id: number, data: SwitchFormResult): Observable<number> {
    const ops: Observable<unknown>[] = [];

    if (data.selected_enum_name) {
      ops.push(
        this.objectService.createDependency({
          name: data.selected_dependency_name || data.selected_enum_name,
          type: 'enum',
          reference_type: data.selected_enum_name,
          scope: 'general',
        }).pipe(
          switchMap(({ dependency_id }) =>
            this.switchService.linkDependencyToSwitch(switch_id, dependency_id),
          ),
        ),
      );
    }

    for (const dep of data.additional_dependencies) {
      ops.push(
        this.objectService.createDependency(dep).pipe(
          switchMap(({ dependency_id }) =>
            this.switchService.linkDependencyToSwitch(switch_id, dependency_id),
          ),
        ),
      );
    }

    const optionChains = data.options.map((opt) =>
      this.switchService
        .createSwitchAction({
          switch_action_name: opt.action_name,
          switch_action_type: opt.action_type,
          ...(opt.reference_type ? { switch_action_reference_type: opt.reference_type } : {}),
          ...(opt.reference_type && opt.reference_scope
            ? { switch_action_scope: opt.reference_scope }
            : opt.reference_type
              ? { switch_action_scope: 'general' }
              : {}),
          ...(opt.action_size != null ? { switch_action_size: opt.action_size } : {}),
          ...(opt.element_type ? { switch_action_element_type: opt.element_type } : {}),
        })
        .pipe(
          switchMap(({ switch_action_id }) => {
            const inputOps = (opt.inputs || [])
              .filter((i) => i.source?.trim())
              .map((i) =>
                this.switchService.createInputForAction(switch_action_id, {
                  source: i.source,
                  is_additional: i.is_additional,
                  ...(i.minus != null ? { minus: Number(i.minus) } : {}),
                }),
              );
            const createOption$ = this.switchService.createSwitchOptionForSwitch(switch_id, {
              switch_option_value: opt.switch_option_value,
              action_id: switch_action_id,
            });
            // Serialize so DB-assigned IDs match authoring order (forkJoin is concurrent).
            const serialInputs$ = inputOps.reduce(
              (acc, op) => acc.pipe(switchMap(() => op)),
              of(null as unknown),
            );
            return forkJoin([createOption$, serialInputs$]);
          }),
        ),
    );
    if (optionChains.length > 0) ops.push(forkJoin(optionChains));

    if (data.default_action) {
      const da = data.default_action;
      ops.push(
        this.switchService.createSwitchAction({
          switch_action_name: da.action_name,
          switch_action_type: da.action_type,
          ...(da.reference_type
            ? { switch_action_reference_type: da.reference_type, switch_action_scope: 'general' }
            : {}),
          ...(da.action_size != null ? { switch_action_size: da.action_size } : {}),
          ...(da.element_type ? { switch_action_element_type: da.element_type } : {}),
          ...(da.until_condition_type ? { switch_action_until_condition_type: da.until_condition_type } : {}),
          ...(da.until_indicator ? { switch_action_until_indicator: da.until_indicator } : {}),
          ...(da.until_minus != null ? { switch_action_until_minus: da.until_minus } : {}),
        }).pipe(
          switchMap(({ switch_action_id }) =>
            this.switchService.updateSwitch(switch_id, {
              switch_name: data.switch_name,
              default_action_id: switch_action_id,
            }),
          ),
        ),
      );
    }

    return ops.length > 0 ? forkJoin(ops).pipe(map(() => switch_id)) : of(switch_id);
  }

  onCancelSwitchForm() {
    this.showSwitchModal.set(false);
    this.editingSwitch.set(null);
  }


  loadDependencies() {
    const obj = this.object();
    if (!obj) return;
    this.objectService.getDependenciesForObject(obj.object_id).subscribe({
      next: (deps) => this.objectDependencies.set(deps),
      error: () => this.objectDependencies.set([]),
    });
  }

  onAddDependency() {
    this.editingDependency.set(null);
    this.showDependencyModal.set(true);
  }

  onEditDependency(dep: DependencyDto) {
    this.editingDependency.set(dep);
    this.showDependencyModal.set(true);
  }

  onSaveDependency(payload: DependencyCreatePayload) {
    const obj = this.object();
    if (!obj) return;

    const editing = this.editingDependency();
    const save$ = editing
      ? this.objectService.updateDependency(editing.dependency_id, payload)
      : this.objectService.createDependency(payload).pipe(
          switchMap(({ dependency_id }) =>
            this.objectService.linkDependencyToObject(obj.object_id, dependency_id),
          ),
        );

    save$.subscribe({
      next: () => {
        this.showDependencyModal.set(false);
        this.editingDependency.set(null);
        this.loadDependencies();
      },
      error: (err) => {
        console.error(editing ? 'Failed to update dependency:' : 'Failed to add dependency:', err);
        this.toast.error(editing ? 'Failed to update dependency.' : 'Failed to add dependency.');
      },
    });
  }

  onRemoveDependency(depId: number) {
    const obj = this.object();
    if (!obj) return;
    this.objectService.unlinkDependencyFromObject(obj.object_id, depId).subscribe({
      next: () => this.loadDependencies(),
      error: (err) => console.error('Failed to remove dependency:', err),
    });
  }

  onCancelDependencyForm() {
    this.showDependencyModal.set(false);
    this.editingDependency.set(null);
  }
}
