import {
  Component,
  effect,
  input,
  output,
  signal,
  OnInit,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import {
  ObjectDto,
  ObjectFieldCreatePayload,
  ObjectFieldDto,
  InputCreatePayload,
  ConditionalTupleCreatePayload,
  UntilConditionalCreatePayload,
} from '../../../../models/object.model';

export interface ObjectFieldFormResult {
  field: ObjectFieldCreatePayload;
  inputs: InputCreatePayload[];
  conditionals: {
    logic: 'AND' | 'OR';
    tuples: ConditionalTupleCreatePayload[];
  } | null;
  until: UntilConditionalCreatePayload | null;
}
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { EnumService } from '../../../../services/enum.service';
import { BitfieldService } from '../../../../services/bitfield.service';
import { ObjectService } from '../../../../services/object.service';
import { ConfigurationService } from '../../../../services/configuration.service';
import { SwitchService } from '../../../../services/switch.service';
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
  readonly save = output<ObjectFieldFormResult>();
  readonly cancel = output<void>();

  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly configService = inject(ConfigurationService);
  private readonly switchService = inject(SwitchService);
  private readonly parserContext = inject(ParserContextService);

  private lastOffset = 0;

  readonly loadingReferences = signal(false);
  readonly availableEnums = signal<string[]>([]);
  readonly availableBitfields = signal<string[]>([]);
  readonly availableObjects = signal<string[]>([]);
  readonly availableUserTypes = signal<string[]>([]);
  readonly availableSwitches = signal<string[]>([]);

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
  readonly hydrating = signal(false);
  readonly inputsList = signal<{ source: string; minus: string }[]>([]);
  readonly additionalInputsList = signal<{ source: string; minus: string }[]>([]);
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

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.loadAvailableReferences();
        this.resetForm();
      }
    });
  }

  ngOnInit() {
    this.loadAvailableReferences();
    this.resetForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fieldToEdit'] || changes['isOpen']) {
      this.resetForm();
    }
  }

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

    this.switchService.getSwitchesForParser(parserId).subscribe({
      next: (switches) => this.availableSwitches.set(switches.map((s) => s.switch_name)),
    });

    const configId = this.parserContext.getConfigurationId();
    if (configId != null) {
      this.configService.getUserTypesForConfiguration(configId).subscribe({
        next: (userTypes) => this.availableUserTypes.set(userTypes.map((ut) => ut.type_name)),
      });
    }
  }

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
      // Reopen must re-display and preserve a stored reference_scope; without
      // this, onSubmit() drops it because useCustomScope gates emission.
      this.useCustomScope = !!(field.object_field_reference_scope || '').trim();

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

      if (field.object_field_id) {
        this.loadExistingAdvancedOptions(field.object_field_id);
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
      this.useCustomScope = false;
      this.showAdvanced.set(false);
    }
  }

  private loadExistingAdvancedOptions(fieldId: number) {
    this.hydrating.set(true);
    forkJoin({
      inputs: this.objectService.getInputsForField(fieldId),
      cfs: this.objectService.getConditionalFieldsForField(fieldId),
      untils: this.objectService.getUntilConditionalsForField(fieldId),
    })
      .pipe(
        switchMap(({ inputs, cfs, untils }) => {
          this.inputsList.set(
            inputs
              .filter((i) => !i.is_additional)
              .map((i) => ({ source: i.source, minus: i.minus != null ? String(i.minus) : '' })),
          );
          this.additionalInputsList.set(
            inputs
              .filter((i) => i.is_additional)
              .map((i) => ({ source: i.source, minus: i.minus != null ? String(i.minus) : '' })),
          );
          if (inputs.length > 0) this.showAdvanced.set(true);

          if (untils.length > 0) {
            const u = untils[0];
            this.hasUntilCondition = true;
            this.untilConditionData = {
              type: u.condition_type || '',
              indicator: u.indicator || '',
              operator: '',
              value: '',
              minus: u.minus ?? '',
            };
            this.showAdvanced.set(true);
          }

          if (cfs.length === 0) return of(null);
          const cf = cfs[0];
          this.hasConditionalFields = true;
          this.conditionalLogic = cf.conditional_and ? 'AND' : 'OR';
          this.showAdvanced.set(true);
          return this.objectService
            .getConditionalTuplesForField(cf.conditional_field_id)
            .pipe(
              switchMap((tuples) => {
                this.conditionalFieldsList.set(
                  tuples.map((t) => ({
                    indicator: t.indicator,
                    operator: t.operator,
                    value: t.value,
                  })),
                );
                return of(null);
              }),
            );
        }),
      )
      .subscribe({
        next: () => this.hydrating.set(false),
        error: (err) => {
          console.error('Failed to hydrate object field for edit:', err);
          this.hydrating.set(false);
        },
      });
  }

  isReferenceType(t: string) {
    return ['enum', 'bitfield', 'object', 'switch'].includes(t);
  }

  isUserDefinedType(t: string) {
    return this.availableUserTypes().includes(t);
  }

  // Permissive authoring: require the reference string but do not require the
  // target to exist yet. Forward references are resolved at export preflight.
  validationError(): string | null {
    const type = (this.formData.type || '').trim();
    if (!type) return null;

    if (this.isReferenceType(type)) {
      const ref = (this.formData.reference_type || '').trim();
      if (!ref) {
        return `Reference ${this.getReferenceLabel(type)} is required for ${type} fields.`;
      }
    }

    if (type === 'list') {
      const element = (this.formData.element_type || '').trim();
      if (this.isReferenceType(element)) {
        const ref = (this.formData.reference_type || '').trim();
        if (!ref) {
          return `Element reference is required when list elementType is ${element}.`;
        }
      }
    }

    return null;
  }

  getReferenceLabel(type: string): string {
    if (type === 'enum') return 'Enum';
    if (type === 'bitfield') return 'Bitfield';
    if (type === 'object') return 'Object';
    if (type === 'switch') return 'Switch';
    return 'Reference';
  }

  getAvailableReferences(): string[] {
    const t = this.formData.type;
    if (t === 'enum') return this.availableEnums();
    if (t === 'bitfield') return this.availableBitfields();
    if (t === 'object')
      return this.availableObjects().filter(
        (o) => o !== this.currentObjectName()
      );
    if (t === 'switch') return this.availableSwitches();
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
    if (this.formData.element_type !== 'uint' && this.formData.element_type !== 'int') {
      this.formData.size = null;
    }
  }

  onReferenceSelected() {
    if (!this.useCustomScope) this.formData.reference_scope = '';
  }

  toggleAdvanced(e: Event) {
    e.preventDefault();
    this.showAdvanced.set(!this.showAdvanced());
  }

  addInput() {
    this.inputsList.set([...this.inputsList(), { source: '', minus: '' }]);
  }

  removeInput(i: number) {
    const arr = [...this.inputsList()];
    arr.splice(i, 1);
    this.inputsList.set(arr);
  }

  addAdditionalInput() {
    this.additionalInputsList.set([...this.additionalInputsList(), { source: '', minus: '' }]);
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

  private buildResult(): ObjectFieldFormResult {
    const field: ObjectFieldCreatePayload = {
      object_field_name: this.formData.name,
      object_field_offset: Number(this.formData.offset),
      object_field_type: this.formData.type,
    };

    if (this.formData.description?.trim())
      field.object_field_description = this.formData.description;
    if (this.formData.notes?.trim())
      field.object_field_notes = this.formData.notes;
    if (this.formData.size) field.object_field_size = Number(this.formData.size);
    if (this.formData.reference_type)
      field.object_field_reference_type = this.formData.reference_type;
    if (this.formData.element_type)
      field.object_field_element_type = this.formData.element_type;
    if (this.useCustomScope && this.formData.reference_scope?.trim())
      field.object_field_reference_scope = this.formData.reference_scope;

    const toInputPayload = (entry: { source: string; minus: string }, is_additional: boolean): InputCreatePayload => {
      const payload: InputCreatePayload = { source: entry.source, is_additional };
      if (entry.minus !== '' && entry.minus != null) payload.minus = Number(entry.minus);
      return payload;
    };
    const inputs: InputCreatePayload[] = [
      ...this.inputsList()
        .filter((e) => e.source.trim())
        .map((e) => toInputPayload(e, false)),
      ...this.additionalInputsList()
        .filter((e) => e.source.trim())
        .map((e) => toInputPayload(e, true)),
    ];

    const tuples = this.conditionalFieldsList().filter(
      (c: any) => c.indicator?.trim() && c.operator?.trim() && (c.value !== '' && c.value != null),
    );
    const conditionals =
      this.hasConditionalFields && tuples.length > 0
        ? {
            logic: this.conditionalLogic as 'AND' | 'OR',
            tuples: tuples.map((c: any) => ({
              indicator: c.indicator,
              operator: c.operator,
              value: String(c.value),
            })),
          }
        : null;

    const until: UntilConditionalCreatePayload | null =
      this.hasUntilCondition && this.untilConditionData.type?.trim() && this.untilConditionData.indicator?.trim()
        ? {
            condition_type: this.untilConditionData.type,
            indicator: this.untilConditionData.indicator,
            ...(this.untilConditionData.minus !== '' && this.untilConditionData.minus != null
              ? { minus: Number(this.untilConditionData.minus) }
              : {}),
          }
        : null;
    return {field, inputs, conditionals, until};
  }

  onSubmit() {
    if (this.hydrating()) return;
    if (this.validationError()) return;
    this.save.emit(this.buildResult());
  }

  onCancel() {
    this.cancel.emit();
  }
}
