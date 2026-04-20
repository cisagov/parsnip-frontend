import { Component, input, output, OnInit, effect, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { SwitchService } from '../../../../services/switch.service';
import {
  SwitchActionDto,
  SwitchDto,
  SwitchFormActionInput,
  SwitchFormDefaultAction,
  SwitchFormOption,
  SwitchFormResult,
} from '../../../../models/switch.model';
import { EnumService } from '../../../../services/enum.service';
import { ObjectService } from '../../../../services/object.service';
import { BitfieldService } from '../../../../services/bitfield.service';
import { EnumDto } from '../../../../models/enum.model';
import { DependencyCreatePayload, DependencyDto, InputDto, ObjectDto } from '../../../../models/object.model';
import { BitfieldDto } from '../../../../models/bitfield.model';

export type {
  SwitchFormActionInput,
  SwitchFormDefaultAction,
  SwitchFormOption,
  SwitchFormResult,
};

@Component({
  selector: 'app-switch-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './switch-form-modal.component.html',
  styleUrls: ['./switch-form-modal.component.scss'],
})
export class SwitchFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly switchToEdit = input<SwitchDto | null>(null);
  readonly parserId = input.required<number>();
  readonly save = output<SwitchFormResult>();
  readonly cancel = output<void>();

  private readonly resetOnOpen = effect(() => {
    if (this.isOpen()) {
      this.loadParserComponents();
      this.resetForm();
    }
  });

  private readonly switchService = inject(SwitchService);
  private readonly enumService = inject(EnumService);
  private readonly objectService = inject(ObjectService);
  private readonly bitfieldService = inject(BitfieldService);

  readonly activeTab = signal<'dependencies' | 'options'>('dependencies');
  readonly availableEnums = signal<EnumDto[]>([]);
  readonly availableObjects = signal<ObjectDto[]>([]);
  readonly availableBitfields = signal<BitfieldDto[]>([]);
  readonly enumValues = signal<string[]>([]);
  readonly hydrating = signal(false);

  selectedDependencyEnum: string = '';
  dependencyName: string = '';
  additionalDependencies: DependencyCreatePayload[] = [];

  formData: { switch_name: string; until_condition: unknown } = {
    switch_name: '',
    until_condition: null,
  };

  options: Map<string, any> = new Map();
  collapsedOptions = new Map<string, boolean>();
  collapsedPrimaryDep = true;
  collapsedDeps = new Map<DependencyCreatePayload, boolean>();
  defaultAction: any = {
    type: '',
    name: '',
    reference_type: '',
    element_type: '',
    action_size: null,
    until_condition_type: '',
    until_indicator: '',
    until_minus: null,
  };

  ngOnInit() {
    this.loadParserComponents();
    this.resetForm();
  }

  loadParserComponents() {
    const parserId = this.parserId();
    if (parserId == null || parserId === 0) {
      return;
    }

    this.enumService.getEnumsForParser(parserId).subscribe((enums) => {
      this.availableEnums.set(enums);
    });

    this.objectService.getObjectsForParser(parserId).subscribe((objects) => {
      this.availableObjects.set(objects);
    });

    this.bitfieldService.getBitfieldsForParser(parserId).subscribe((bitfields) => {
      this.availableBitfields.set(bitfields);
    });
  }

  resetForm() {
    this.activeTab.set('dependencies');
    this.selectedDependencyEnum = '';
    this.dependencyName = '';
    this.additionalDependencies = [];
    this.options.clear();
    this.collapsedOptions.clear();
    this.collapsedPrimaryDep = true;
    this.collapsedDeps.clear();
    this.enumValues.set([]);
    this.defaultAction = {
      type: '',
      name: '',
      reference_type: '',
      element_type: '',
      action_size: null,
      until_condition_type: '',
      until_indicator: '',
      until_minus: null,
    };

    const sw = this.switchToEdit();
    if (sw) {
      this.formData = {
        switch_name: sw.switch_name || '',
        until_condition: null,
      };
      this.hydrateForEdit(sw);
    } else {
      this.formData = {
        switch_name: '',
        until_condition: null,
      };
    }
  }

  private hydrateForEdit(sw: SwitchDto) {
    const parserId = this.parserId();
    this.hydrating.set(true);
    forkJoin({
      deps: this.switchService.getDependenciesForSwitch(sw.switch_id),
      enums: parserId ? this.enumService.getEnumsForParser(parserId) : of([] as EnumDto[]),
    }).pipe(
      switchMap(({ deps, enums }) => {
        const primary = deps.find((d) => d.type === 'enum') ?? deps[0] ?? null;
        if (primary) {
          this.selectedDependencyEnum = primary.reference_type ?? '';
          this.dependencyName = primary.name;
          this.additionalDependencies = deps
            .filter((d) => d !== primary)
            .map((d) => this.depToPayload(d));
        }

        const enumDto = primary
          ? enums.find((e) => e.enum_name === primary.reference_type)
          : null;
        const enumValues$ = enumDto
          ? this.enumService.getEnumValues(enumDto.enum_id)
          : of([] as any[]);

        return forkJoin({
          enumValues: enumValues$,
          options: this.switchService.getSwitchOptions(sw.switch_id),
          defaultAction: sw.default_action_id
            ? this.switchService.getSwitchAction(sw.default_action_id)
            : of(null),
        });
      }),
      switchMap(({ enumValues, options, defaultAction }) => {
        const valueNames = enumValues.map(
          (v: any) => v.enum_value_name ?? v.field_name,
        );
        this.enumValues.set(valueNames);
        valueNames.forEach((val: string) => {
          if (!this.options.has(val)) {
            this.options.set(val, this.makeBlankOption(val));
          }
        });

        if (defaultAction) {
          this.applyActionToDefault(defaultAction);
        }

        const actionLoads = options
          .filter((o) => o.action_id != null)
          .map((opt) =>
            this.switchService.getSwitchAction(opt.action_id!).pipe(
              switchMap((action) =>
                this.switchService.getInputsForAction(action.switch_action_id).pipe(
                  switchMap((inputs) => {
                    this.applyActionToOption(opt.switch_option_value, action, inputs);
                    return of(null);
                  }),
                ),
              ),
            ),
          );

        return actionLoads.length > 0 ? forkJoin(actionLoads) : of([]);
      }),
    ).subscribe({
      next: () => this.hydrating.set(false),
      error: (err) => {
        console.error('Failed to hydrate switch for edit:', err);
        this.hydrating.set(false);
      },
    });
  }

  private depToPayload(d: DependencyDto): DependencyCreatePayload {
    return {
      name: d.name,
      type: d.type,
      size: d.size,
      reference_type: d.reference_type,
      scope: d.scope ?? 'general',
      description: d.description,
      notes: d.notes,
      endianness: d.endianness,
    };
  }

  private makeBlankOption(value: string) {
    return {
      switch_option_value: value,
      action_type: '',
      action_name: '',
      action_description: '',
      action_size: null,
      reference_type: '',
      element_type: '',
      reference_scope: '',
      inputs: [],
    };
  }

  private applyActionToOption(value: string, action: SwitchActionDto, inputs: InputDto[]) {
    const opt = this.options.get(value) ?? this.makeBlankOption(value);
    opt.action_type = action.switch_action_type ?? '';
    opt.action_name = action.switch_action_name ?? '';
    opt.action_size = action.switch_action_size ?? null;
    opt.reference_scope = action.switch_action_scope ?? '';
    if (opt.action_type === 'list') {
      opt.reference_type = action.switch_action_element_type ?? '';
      opt.element_type = action.switch_action_element_type ?? '';
    } else {
      opt.reference_type = action.switch_action_reference_type ?? '';
      opt.element_type = action.switch_action_element_type ?? '';
    }
    opt.inputs = inputs.map((i) => ({
      source: i.source,
      is_additional: i.is_additional,
      minus: i.minus ?? null,
    }));
    this.options.set(value, opt);
  }

  private applyActionToDefault(action: SwitchActionDto) {
    const isList = action.switch_action_type === 'list';
    this.defaultAction = {
      type: action.switch_action_type ?? '',
      name: action.switch_action_name ?? '',
      reference_type: isList
        ? (action.switch_action_element_type ?? '')
        : (action.switch_action_reference_type ?? ''),
      element_type: action.switch_action_element_type ?? '',
      action_size: action.switch_action_size ?? null,
      until_condition_type: action.switch_action_until_condition_type ?? '',
      until_indicator: action.switch_action_until_indicator ?? '',
      until_minus: action.switch_action_until_minus ?? null,
    };
  }

  onDependencyEnumChange() {
    if (this.selectedDependencyEnum) {
      this.dependencyName = this.selectedDependencyEnum + '_field';

      const selectedEnum = this.availableEnums().find(
        (e: any) => e.enum_name === this.selectedDependencyEnum
      );
      const enumId = (selectedEnum as any)?.enum_id;
      if (selectedEnum && enumId != null) {
        this.enumService.getEnumValues(enumId).subscribe({
          next: (values: any[]) => {
            const enumValueNames = values.map(
              (v: any) => v.enum_value_name ?? v.field_name,
            );
            this.enumValues.set(enumValueNames);

            enumValueNames.forEach((val: string) => {
              if (!this.options.has(val)) {
                this.options.set(val, {
                  switch_option_value: val,
                  action_type: '',
                  action_name: '',
                  action_description: '',
                  action_size: null,
                  reference_type: '',
                  element_type: '',
                  reference_scope: '',
                  inputs: [],
                });
              }
            });
          },
          error: (err) => {
            console.error('Failed to load enum values:', err);
            this.enumValues.set([]);
          },
        });
      }
    }
  }

  addAdditionalDependency() {
    this.additionalDependencies = [
      ...this.additionalDependencies,
      {
        name: '',
        type: 'uint',
        size: 8,
        reference_type: '',
        scope: 'general',
      },
    ];
  }

  removeAdditionalDependency(index: number) {
    this.additionalDependencies = this.additionalDependencies.filter((_, i) => i !== index);
  }

  getOption(enumValue: string): any {
    if (!this.options.has(enumValue)) {
      this.options.set(enumValue, {
        switch_option_value: enumValue,
        action_type: '',
        action_name: '',
        action_description: '',
        action_size: null,
        reference_type: '',
        element_type: '',
        reference_scope: '',
        inputs: [],
      });
    }
    return this.options.get(enumValue);
  }

  addOptionInput(enumValue: string) {
    const opt = this.getOption(enumValue);
    opt.inputs = [...(opt.inputs || []), { source: '', is_additional: false, minus: null }];
  }

  removeOptionInput(enumValue: string, index: number) {
    const opt = this.getOption(enumValue);
    opt.inputs = opt.inputs.filter((_: any, i: number) => i !== index);
  }

  isOptionCollapsed(enumValue: string): boolean {
    return this.collapsedOptions.get(enumValue) !== false;
  }

  toggleOptionCollapsed(enumValue: string) {
    this.collapsedOptions.set(enumValue, !this.isOptionCollapsed(enumValue));
  }

  setAllOptionsCollapsed(collapsed: boolean) {
    for (const value of this.enumValues()) {
      this.collapsedOptions.set(value, collapsed);
    }
  }

  isPrimaryDepCollapsed(): boolean {
    return this.collapsedPrimaryDep;
  }

  togglePrimaryDepCollapsed() {
    this.collapsedPrimaryDep = !this.collapsedPrimaryDep;
  }

  isDepCollapsed(dep: DependencyCreatePayload): boolean {
    return this.collapsedDeps.get(dep) !== false;
  }

  toggleDepCollapsed(dep: DependencyCreatePayload) {
    this.collapsedDeps.set(dep, !this.isDepCollapsed(dep));
  }

  setAllDepsCollapsed(collapsed: boolean) {
    this.collapsedPrimaryDep = collapsed;
    for (const dep of this.additionalDependencies) {
      this.collapsedDeps.set(dep, collapsed);
    }
  }

  onActionTypeChange(enumValue: string) {
    const option = this.getOption(enumValue);
    option.reference_type = '';
    option.action_size = null;
  }

  onDefaultActionTypeChange() {
    this.defaultAction.reference_type = '';
    this.defaultAction.element_type = '';
    this.defaultAction.action_size = null;
    this.defaultAction.until_condition_type = '';
    this.defaultAction.until_indicator = '';
    this.defaultAction.until_minus = null;
  }

  needsReference(type: string): boolean {
    return ['object', 'enum', 'bitfield', 'list'].includes(type);
  }

  needsSize(type: string): boolean {
    return ['uint', 'int', 'bytes', 'string', 'list'].includes(type);
  }

  getReferenceLabel(type: string): string {
    if (type === 'object') return 'Object';
    if (type === 'enum') return 'Enum';
    if (type === 'bitfield') return 'Bitfield';
    if (type === 'list') return 'Element Type';
    return '';
  }

  getReferenceOptions(type: string): string[] {
    if (type === 'object')
      return this.availableObjects().map((o: any) => o.object_name);
    if (type === 'enum')
      return this.availableEnums().map((e: any) => e.enum_name);
    if (type === 'bitfield')
      return this.availableBitfields().map((b: any) => b.bitfield_name);
    if (type === 'list') return ['object', 'enum', 'bitfield', 'uint', 'int', 'bytes'];
    return [];
  }

  isValid(): boolean {
    if (this.hydrating()) return false;
    if (!this.formData.switch_name) return false;
    if (!this.selectedDependencyEnum) return false;

    for (const option of this.options.values()) {
      if (option.action_type && option.action_name) return true;
    }
    return false;
  }

  onSubmit() {
    const selectedEnum = this.availableEnums().find(
      (e: any) => e.enum_name === this.selectedDependencyEnum,
    );
    const selectedEnumId = (selectedEnum as any)?.enum_id ?? null;

    const options: SwitchFormOption[] = [...this.options.entries()]
      .filter(([, opt]) => opt.action_type && opt.action_name)
      .map(([value, opt]) => {
        const isListType = opt.action_type === 'list';
        return {
          switch_option_value: value,
          action_name: opt.action_name,
          action_type: opt.action_type,
          reference_type: isListType ? null : (opt.reference_type || null),
          action_size: opt.action_size ?? null,
          reference_scope: opt.reference_scope || null,
          element_type: isListType ? (opt.reference_type || null) : (opt.element_type || null),
          inputs: (opt.inputs || []).filter((i: any) => i.source?.trim()),
        };
      });

    const da = this.defaultAction;
    const hasDefault = da.type && da.name;
    const isDefaultList = da.type === 'list';
    const default_action: SwitchFormDefaultAction | null = hasDefault
      ? {
          action_name: da.name,
          action_type: da.type,
          reference_type: isDefaultList ? null : (da.reference_type || null),
          action_size: da.action_size ?? null,
          element_type: isDefaultList ? (da.reference_type || da.element_type || null) : (da.element_type || null),
          until_condition_type: da.until_condition_type || null,
          until_indicator: da.until_indicator || null,
          until_minus: da.until_minus != null && da.until_minus !== '' ? Number(da.until_minus) : null,
        }
      : null;

    const complexTypes = ['enum', 'object', 'bitfield', 'switch'];
    const additional_dependencies = this.additionalDependencies
      .filter((dep) => dep.name?.trim() && dep.type?.trim())
      .map((dep) => {
        const depType = dep.type.trim();
        const isComplex = complexTypes.includes(depType);
        return {
          name: dep.name.trim(),
          type: depType,
          // size applies to primitive deps (uint/int/bytes); complex deps
          // reference another entity by name and carry no size.
          ...(!isComplex && dep.size != null ? { size: Number(dep.size) } : {}),
          // reference_type + scope apply only to complex deps.
          ...(isComplex ? { reference_type: dep.reference_type?.trim() || dep.name.trim() } : {}),
          ...(isComplex ? { scope: dep.scope?.trim() || 'general' } : {}),
          ...(dep.description?.trim() ? { description: dep.description.trim() } : {}),
          ...(dep.notes?.trim() ? { notes: dep.notes.trim() } : {}),
          ...(dep.endianness?.trim() ? { endianness: dep.endianness.trim() } : {}),
        };
      });

    const payload: SwitchFormResult = {
      switch_name: this.formData.switch_name.trim(),
      selected_enum_id: selectedEnumId,
      selected_enum_name: this.selectedDependencyEnum || null,
      selected_dependency_name: this.dependencyName || null,
      additional_dependencies,
      options,
      default_action,
    };

    this.save.emit(payload);
  }

  onCancel() {
    this.cancel.emit();
  }
}
