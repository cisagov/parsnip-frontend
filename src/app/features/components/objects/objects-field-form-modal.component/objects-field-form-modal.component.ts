import {
  Component,
  input,
  output,
  signal,
  OnInit,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ObjectDto,
  ObjectFieldCreatePayload,
  ObjectFieldDto,
} from '../../../../models/object.model';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { EnumService } from '../../../../services/enum.service';
import { BitfieldService } from '../../../../services/bitfield.service';
import { ObjectService } from '../../../../services/object.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { IconComponent } from '../../../../shared/icon/icon.component';

@Component({
  selector: 'app-objects-field-form-modal',
  standalone: true,
  imports: [CommonModule, IconComponent, FormsModule, ModalComponent],
  templateUrl: './objects-field-form-modal.component.html',
  styleUrls: ['./objects-field-form-modal.component.scss'],
})
export class ObjectsFieldFormModalComponent implements OnInit, OnChanges {
  readonly isOpen = input.required<boolean>();
  readonly fieldToEdit = input<ObjectFieldDto | null>(null);
  readonly currentObjectName = input<string>('');
  readonly save = output<ObjectFieldCreatePayload>();
  readonly cancel = output<void>();

  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly parserContext = inject(ParserContextService);

  readonly loadingReferences = signal(false);
  readonly availableEnums = signal<string[]>([]);
  readonly availableBitfields = signal<string[]>([]);
  readonly availableObjects = signal<string[]>([]);

  useCustomScope = false;

  formData: any = {
    name: '',
    offset: 0,
    description: '',
    type: '',
    size: null,
    notes: '',
    reference_type: '',
    element_type: '',
    reference_scope: '',
    inputs_str: '',
    additional_inputs_str: '',
    conditional_fields_str: '',
    until_condition_str: '',
  };

  readonly showAdvanced = signal(false);
  readonly inputsList = signal<string[]>([]);
  readonly additionalInputsList = signal<string[]>([]);
  readonly conditionalFieldsList = signal<any[]>([]);

  hasUntilCondition = false;
  untilConditionData: any = {
    type: '',
    indicator: '',
    operator: '',
    value: '',
    minus: '',
  };

  hasConditionalFields = false;
  conditionalLogic = 'AND';

  ngOnInit() {
    this.loadAvailableReferences();
    this.resetForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fieldToEdit'] || changes['isOpen']) {
      this.resetForm();
    }
  }

  // ---- Reference Loading ----
  loadAvailableReferences() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) return;

    this.loadingReferences.set(true);

    this.enumService.getEnumsForParser(parserId).subscribe({
      next: (enums) => this.availableEnums.set(enums.map((e) => e.enum_name)),
      error: (err: unknown) => console.error('Error loading enums:', err),
    });

    this.bitfieldService.getBitfieldsForParser(parserId).subscribe({
      next: (bfs) => this.availableBitfields.set(bfs.map((b) => b.bitfield_name)),
      error: (err: unknown) => console.error('Error loading bitfields:', err),
    });

    this.objectService.getObjectsForParser(parserId).subscribe({
      next: (objs: ObjectDto[]) => {
        this.availableObjects.set(objs.map((o) => o.object_name));
        this.loadingReferences.set(false);
      },
      error: (err: unknown) => {
        console.error('Error loading objects:', err);
        this.loadingReferences.set(false);
      },
    });
  }

  // ---- Reset Form ----
  resetForm() {
    const field = this.fieldToEdit();
    if (field) {
      this.formData = {
        name: field.object_field_name || '',
        offset: field.object_field_offset || 0,
        description: field.object_field_description || '',
        type: field.object_field_type || '',
        size: field.object_field_size || null,
        notes: field.object_field_notes || '',
        reference_type: field.object_field_reference_type || '',
        element_type: field.object_field_element_type || '',
        reference_scope: field.object_field_reference_scope || '',
        inputs_str: '',
        additional_inputs_str: '',
        conditional_fields_str: '',
        until_condition_str: '',
      };

      this.inputsList.set([]);
      this.additionalInputsList.set([]);
      this.conditionalFieldsList.set([]);
      this.hasConditionalFields = false;
      this.conditionalLogic = 'AND';
      this.hasUntilCondition = false;
      this.untilConditionData = {
        type: '',
        indicator: '',
        operator: '',
        value: '',
        minus: '',
      };
    } else {
      this.formData = {
        name: '',
        offset: 0,
        description: '',
        type: '',
        size: null,
        notes: '',
        reference_type: '',
        element_type: '',
        reference_scope: '',
        inputs_str: '',
        additional_inputs_str: '',
        conditional_fields_str: '',
        until_condition_str: '',
      };

      this.inputsList.set([]);
      this.additionalInputsList.set([]);
      this.conditionalFieldsList.set([]);
      this.hasUntilCondition = false;
      this.hasConditionalFields = false;
      this.conditionalLogic = 'AND';
      this.untilConditionData = {
        type: '',
        indicator: '',
        operator: '',
        value: '',
        minus: '',
      };
      this.showAdvanced.set(false);
    }
  }

  // ---- Utility ----
  isReferenceType(t: string) {
    return ['enum', 'bitfield', 'object'].includes(t);
  }

  getAvailableReferences(): string[] {
    const t = this.formData.type;
    if (t === 'enum') return this.availableEnums();
    if (t === 'bitfield') return this.availableBitfields();
    if (t === 'object')
      return this.availableObjects().filter(
        (o) => o !== this.currentObjectName()
      );
    return [];
  }

  getListReferenceOptions(): string[] {
    const t = this.formData.element_type;
    if (t === 'enum') return this.availableEnums();
    if (t === 'bitfield') return this.availableBitfields();
    if (t === 'object')
      return this.availableObjects().filter(
        (o) => o !== this.currentObjectName()
      );
    return [];
  }

  onTypeChange() {
    this.formData.size = null;
    this.formData.reference_type = '';
    this.formData.element_type = '';
    this.formData.reference_scope = '';
    this.useCustomScope = false;
  }

  onElementTypeChange() {
    this.formData.reference_type = '';
    this.useCustomScope = false;
  }

  onReferenceSelected() {
    if (!this.useCustomScope) this.formData.reference_scope = '';
  }

  // ---- Advanced Features ----
  toggleAdvanced(e: Event) {
    e.preventDefault();
    this.showAdvanced.set(!this.showAdvanced());
  }

  addInput() {
    this.inputsList.set([...this.inputsList(), '']);
  }

  removeInput(i: number) {
    const arr = [...this.inputsList()];
    arr.splice(i, 1);
    this.inputsList.set(arr);
  }

  addAdditionalInput() {
    this.additionalInputsList.set([...this.additionalInputsList(), '']);
  }

  removeAdditionalInput(i: number) {
    const arr = [...this.additionalInputsList()];
    arr.splice(i, 1);
    this.additionalInputsList.set(arr);
  }

  onUntilConditionToggle() {
    if (!this.hasUntilCondition) {
      this.untilConditionData = {
        type: '',
        indicator: '',
        operator: '',
        value: '',
        minus: '',
      };
    }
  }

  onConditionalFieldsToggle() {
    if (!this.hasConditionalFields) {
      this.conditionalFieldsList.set([]);
      this.conditionalLogic = 'AND';
    } else if (!this.conditionalFieldsList().length) this.addCondition();
  }

  addCondition() {
    this.conditionalFieldsList.set([
      ...this.conditionalFieldsList(),
      { indicator: '', operator: '', value: '' },
    ]);
  }

  removeCondition(i: number) {
    const arr = [...this.conditionalFieldsList()];
    arr.splice(i, 1);
    this.conditionalFieldsList.set(arr);
  }

  // ---- Submit / Cancel ----
  onSubmit() {
    const data: ObjectFieldCreatePayload = {
      object_field_name: this.formData.name,
      object_field_offset: Number(this.formData.offset),
      object_field_type: this.formData.type,
    };

    if (this.formData.description?.trim())
      data.object_field_description = this.formData.description;
    if (this.formData.notes?.trim())
      data.object_field_notes = this.formData.notes;
    if (this.formData.size) data.object_field_size = Number(this.formData.size);
    if (this.formData.reference_type)
      data.object_field_reference_type = this.formData.reference_type;
    if (this.formData.element_type)
      data.object_field_element_type = this.formData.element_type;
    if (this.useCustomScope && this.formData.reference_scope?.trim())
      data.object_field_reference_scope = this.formData.reference_scope;

    // Note: inputs / conditional_fields / until_condition are separate entities now;
    // they need to be created via dedicated ObjectService methods after the field
    // is saved. Not emitted as part of the create payload.

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
