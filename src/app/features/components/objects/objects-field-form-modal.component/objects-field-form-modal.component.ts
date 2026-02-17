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
import { ObjectField } from '../../../../models/object.model';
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
  readonly fieldToEdit = input<ObjectField | null>(null);
  readonly currentObjectName = input<string>('');
  readonly save = output<Partial<ObjectField>>();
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
    const parserName = this.parserContext.getParserName();
    if (!parserName) return;

    this.loadingReferences.set(true);

    this.enumService.getEnums(parserName).subscribe({
      next: (enums) => this.availableEnums.set(enums.map((e) => e.name)),
      error: (err) => console.error('Error loading enums:', err),
    });

    this.bitfieldService.getBitfields(parserName).subscribe({
      next: (bfs) => this.availableBitfields.set(bfs.map((b) => b.bitfield_name)),
      error: (err) => console.error('Error loading bitfields:', err),
    });

    this.objectService.getObjects(parserName).subscribe({
      next: (objs) => {
        this.availableObjects.set(objs);
        this.loadingReferences.set(false);
      },
      error: (err) => {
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
        name: field.name || '',
        offset: field.offset || 0,
        description: field.description || '',
        type: field.type || '',
        size: field.size || null,
        notes: field.notes || '',
        reference_type: field.reference_type || '',
        element_type: field.element_type || '',
        reference_scope: field.reference_scope || '',
        inputs_str: field.inputs ? JSON.stringify(field.inputs) : '',
        additional_inputs_str: field.additional_inputs
          ? JSON.stringify(field.additional_inputs)
          : '',
        conditional_fields_str: field.conditional_fields
          ? JSON.stringify(field.conditional_fields)
          : '',
        until_condition_str: field.until_condition
          ? JSON.stringify(field.until_condition)
          : '',
      };

      this.inputsList.set(field.inputs ?? []);
      this.additionalInputsList.set(field.additional_inputs ?? []);

      if (field.conditional_fields) {
        this.hasConditionalFields = true;
        this.conditionalLogic =
          field.conditional_fields.logic ?? 'AND';
        this.conditionalFieldsList.set(
          field.conditional_fields.conditions ?? []
        );
        this.showAdvanced.set(true);
      } else {
        this.hasConditionalFields = false;
        this.conditionalFieldsList.set([]);
        this.conditionalLogic = 'AND';
      }

      if (field.until_condition) {
        this.hasUntilCondition = true;
        this.untilConditionData = { ...field.until_condition };
        this.showAdvanced.set(true);
      } else {
        this.hasUntilCondition = false;
        this.untilConditionData = {
          type: '',
          indicator: '',
          operator: '',
          value: '',
          minus: '',
        };
      }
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
    const data: Partial<ObjectField> = {
      name: this.formData.name,
      offset: Number(this.formData.offset),
      type: this.formData.type,
    };

    if (this.formData.description?.trim()) data.description = this.formData.description;
    if (this.formData.notes?.trim()) data.notes = this.formData.notes;
    if (this.formData.size) data.size = Number(this.formData.size);
    if (this.formData.reference_type) data.reference_type = this.formData.reference_type;
    if (this.formData.element_type) data.element_type = this.formData.element_type;
    if (this.useCustomScope && this.formData.reference_scope?.trim())
      data.reference_scope = this.formData.reference_scope;

    const inputs = this.inputsList().filter((i) => i.trim());
    if (inputs.length) data.inputs = inputs;

    const addInputs = this.additionalInputsList().filter((i) => i.trim());
    if (addInputs.length) data.additional_inputs = addInputs;

    if (this.hasConditionalFields && this.conditionalFieldsList().length)
      data.conditional_fields = {
        logic: this.conditionalLogic,
        conditions: this.conditionalFieldsList(),
      };

    if (this.hasUntilCondition && this.untilConditionData.type)
      data.until_condition = { ...this.untilConditionData };

    if (this.fieldToEdit()) data.id = this.fieldToEdit()!.id;

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
