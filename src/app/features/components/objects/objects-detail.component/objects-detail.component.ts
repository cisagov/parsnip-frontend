import { Component, input, output, effect, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { ObjectEntity, ObjectField } from '../../../../models/object.model';
import { ObjectService } from '../../../../services/object.service';
import { SwitchService, Switch } from '../../../../services/switch.service';

import { IconComponent } from '../../../../shared/icon/icon.component';
import { ObjectsFieldFormModalComponent } from '../objects-field-form-modal.component/objects-field-form-modal.component';
import { ObjectsFieldDeleteModalComponent } from '../objects-field-delete-modal.component/objects-field-delete-modal.component';
import { ObjectsFieldsBulkImportModalComponent } from '../objects-field-bulk-import-modal.component/objects-field-bulk-import-modal.component';
import { SwitchFormModalComponent } from '../../switches/switch-form-modal.component/switch-form-modal.component';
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
  private readonly parserContext = inject(ParserContextService);

  readonly object = signal<ObjectEntity | null>(null);
  readonly parserName = signal<string>('');

  readonly fields = signal<ObjectField[]>([]);
  readonly loadingFields = signal(false);
  readonly showFieldModal = signal(false);
  readonly showFieldDeleteModal = signal(false);
  readonly editingField = signal<ObjectField | null>(null);
  readonly deletingField = signal<ObjectField | null>(null);
  readonly showBulkImportModal = signal(false);

  readonly switches = signal<Switch[]>([]);
  readonly loadingSwitches = signal(false);
  readonly showSwitchModal = signal(false);
  readonly showSwitchDeleteModal = signal(false);
  readonly editingSwitch = signal<Switch | null>(null);
  readonly deletingSwitch = signal<Switch | null>(null);
  currentParser: string | null = '';

  ngOnInit() {
    const parserName = this.parserContext.getParserName();
    this.currentParser = parserName;
    console.log("current parser:", parserName);

    const parserNameParam = this.route.snapshot.paramMap.get('parserName');

    if (parserNameParam) {
      this.parserName.set(parserNameParam);
      this.parserContext.setParserName(parserNameParam);
    }

    // Route uses :name today, we treat it as objectName (string)
    const rawParam = this.route.snapshot.paramMap.get('name');
    if (!rawParam) return;

    const objectName = decodeURIComponent(rawParam);

    // Always fetch object by name (deep-link safe)
    this.objectService.getObject(objectName).subscribe({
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

  // goBack() {
  //   this.router.navigate(['/components'], {
  //     state: {
  //       selectedParser: this.parserName(),
  //       activeTab: 'objects' as const,
  //     },
  //   });
  // }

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
    if (!obj || !obj.id) return;
    this.fields.set(obj.fields ?? []);
  }

  onAddField() {
    this.editingField.set(null);
    this.showFieldModal.set(true);
  }

  onEditField(field: ObjectField) {
    this.editingField.set(field);
    this.showFieldModal.set(true);
  }

  onDeleteField(field: ObjectField) {
    this.deletingField.set(field);
    this.showFieldDeleteModal.set(true);
  }

  onConfirmDeleteField() {
    const field = this.deletingField();
    if (!field?.id) return;
    this.objectService.deleteObjectField(field.id).subscribe({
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

  onSaveField(fieldData: Partial<ObjectField>) {
    const obj = this.object();
    if (!obj?.id) return alert('Cannot save field: missing object ID');

    const fieldId = this.editingField()?.id;
    const req$ = fieldId
      ? this.objectService.updateObjectField(fieldId, fieldData)
      : this.objectService.createObjectField(obj.id, fieldData);

    req$.subscribe({
      next: () => {
        this.showFieldModal.set(false);
        this.editingField.set(null);
        this.reloadObject();
      },
      error: err => {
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

  onSaveBulkImportFields(fields: Partial<ObjectField>[]) {
    const obj = this.object();
    if (!obj?.id) {
      alert('Cannot import fields: missing object ID');
      this.showBulkImportModal.set(false);
      return;
    }

    this.loadingFields.set(true);

    this.objectService.bulkCreateObjectFields(obj.id, fields).subscribe({
      next: response => {
        this.showBulkImportModal.set(false);
        alert(`Successfully imported ${response.count} fields!`);
        this.reloadObject();
      },
      error: error => {
        this.loadingFields.set(false);
        const msg = error.error?.error || 'Failed to import fields';
        const details = error.error?.details;
        if (Array.isArray(details)) {
          const list = details.map((d: any) => `Row ${d.index + 1}: ${JSON.stringify(d.error)}`).join('\n');
          alert(`Import failed:\n${msg}\n\n${list}`);
        } else {
          alert(`Import failed: ${msg}`);
        }
      },
    });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadObject() {
    const objName = this.object()?.name;
    if (!objName) return;
    this.objectService.getObject(objName).subscribe({
      next: obj => {
        this.object.set(obj);
        this.fields.set(obj.fields ?? []);
      },
      error: err => console.error('Error reloading object:', err),
    });
  }

  // -------------------- SWITCHES --------------------

  loadSwitches() {
    const obj = this.object();
    if (!obj?.id) return;

    this.loadingSwitches.set(true);
    this.switchService.getSwitchesForObject(obj.id).subscribe({
      next: switches => {
        if (!switches.length) {
          this.switches.set([]);
          this.loadingSwitches.set(false);
          return;
        }

        let loaded = 0;
        const detailed = switches.map(sw => ({ ...sw }));

        detailed.forEach((sw, i) => {
          if (!sw.id) {
            if (++loaded === detailed.length) this.finishSwitchLoad(detailed);
            return;
          }

          this.switchService.getSwitchDependencies(sw.id).subscribe({
            next: deps => {
              detailed[i].dependencies = deps;
              this.switchService.getSwitchOptions(sw.id!).subscribe({
                next: opts => {
                  detailed[i].options = opts;
                  if (++loaded === detailed.length) this.finishSwitchLoad(detailed);
                },
                error: () => {
                  if (++loaded === detailed.length) this.finishSwitchLoad(detailed);
                },
              });
            },
            error: () => {
              if (++loaded === detailed.length) this.finishSwitchLoad(detailed);
            },
          });
        });
      },
      error: err => {
        console.error('Error loading switches:', err);
        this.loadingSwitches.set(false);
      },
    });
  }

  private finishSwitchLoad(data: Switch[]) {
    this.switches.set(data);
    this.loadingSwitches.set(false);
  }

  onAddSwitch() {
    this.editingSwitch.set(null);
    this.showSwitchModal.set(true);
  }

  onEditSwitch(sw: Switch) {
    this.editingSwitch.set(sw);
    this.showSwitchModal.set(true);
  }

  onDeleteSwitch(sw: Switch) {
    this.deletingSwitch.set(sw);
    this.showSwitchDeleteModal.set(true);
  }

  onConfirmDeleteSwitch() {
    const sw = this.deletingSwitch();
    if (!sw?.id) return;
    this.switchService.deleteSwitch(sw.id).subscribe({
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

  onSaveSwitch(data: any) {
    const obj = this.object();
    if (!obj?.id) return alert('Cannot save switch: missing object ID');

    const switchId = this.editingSwitch()?.id;
    if (switchId) {
      this.switchService.updateSwitch(switchId, data).subscribe({
        next: () => {
          this.showSwitchModal.set(false);
          this.editingSwitch.set(null);
          this.loadSwitches();
        },
        error: err => {
          console.error('Error updating switch:', err);
          alert('Failed to update switch.');
        },
      });
      return;
    }

    const base = { name: data.name, until_condition: data.until_condition };
    this.switchService.createSwitch(obj.id, base).subscribe({
      next: res => {
        const id = res.id;
        if (!id) {
          this.showSwitchModal.set(false);
          this.loadSwitches();
          return;
        }

        const deps$ = data.dependency
          ? this.switchService.createSwitchDependency(id, data.dependency)
          : undefined;

        deps$?.subscribe({
          next: () => this.createSwitchOptions(id, data.options),
          error: err => console.error('Error creating switch dependency:', err),
        }) ?? this.createSwitchOptions(id, data.options);
      },
      error: err => {
        console.error('Error creating switch:', err);
        alert('Failed to create switch.');
      },
    });
  }

  private createSwitchOptions(id: number, options: any[]) {
    if (!options?.length) {
      this.showSwitchModal.set(false);
      this.loadSwitches();
      return;
    }

    let created = 0;
    options.forEach(opt =>
      this.switchService.createSwitchOption(id, opt).subscribe({
        next: () => {
          if (++created === options.length) {
            this.showSwitchModal.set(false);
            this.loadSwitches();
          }
        },
        error: err => console.error('Error creating switch option:', err),
      }),
    );
  }

  onCancelSwitchForm() {
    this.showSwitchModal.set(false);
    this.editingSwitch.set(null);
  }
}
