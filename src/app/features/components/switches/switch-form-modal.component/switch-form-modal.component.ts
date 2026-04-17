import { Component, input, output, OnInit, effect, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { SwitchService } from '../../../../services/switch.service';
import { SwitchDto } from '../../../../models/switch.model';
import { EnumService } from '../../../../services/enum.service';
import { ObjectService } from '../../../../services/object.service';
import { BitfieldService } from '../../../../services/bitfield.service';
import { EnumDto } from '../../../../models/enum.model';
import { ObjectDto } from '../../../../models/object.model';
import { BitfieldDto } from '../../../../models/bitfield.model';

export interface SwitchFormOption {
  switch_option_value: string;
  action_name: string;
  action_type: string;
  reference_type?: string | null;
  action_size?: number | null;
  reference_scope?: string | null;
}

export interface SwitchFormDefaultAction {
  action_name: string;
  action_type: string;
  reference_type?: string | null;
}

export interface SwitchFormResult {
  switch_name: string;
  selected_enum_id: number | null;
  options: SwitchFormOption[];
  default_action: SwitchFormDefaultAction | null;
}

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
      this.resetForm();
    }
  });

  private readonly switchService = inject(SwitchService);
  private readonly enumService = inject(EnumService);
  private readonly objectService = inject(ObjectService);
  private readonly bitfieldService = inject(BitfieldService);

  readonly currentStep = signal(1);
  readonly availableEnums = signal<EnumDto[]>([]);
  readonly availableObjects = signal<ObjectDto[]>([]);
  readonly availableBitfields = signal<BitfieldDto[]>([]);
  readonly enumValues = signal<string[]>([]);

  selectedDependencyEnum: string = '';
  dependencyName: string = '';
  hasUntilCondition: boolean = false;

  formData: { switch_name: string; until_condition: unknown } = {
    switch_name: '',
    until_condition: null,
  };

  options: Map<string, any> = new Map();
  defaultAction: any = {
    type: '',
    name: '',
    reference_type: '',
  };

  ngOnInit() {
    this.loadParserComponents();
    this.resetForm();
  }

  loadParserComponents() {
    const parserId = this.parserId();
    if (parserId == null) {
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
    this.currentStep.set(1);
    this.selectedDependencyEnum = '';
    this.dependencyName = '';
    this.hasUntilCondition = false;
    this.options.clear();

    const sw = this.switchToEdit();
    if (sw) {
      this.formData = {
        switch_name: sw.switch_name || '',
        until_condition: null,
      };
    } else {
      this.formData = {
        switch_name: '',
        until_condition: null,
      };
    }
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
      });
    }
    return this.options.get(enumValue);
  }

  onActionTypeChange(enumValue: string) {
    const option = this.getOption(enumValue);
    option.reference_type = '';
    option.action_size = null;
  }

  onDefaultActionTypeChange() {
    this.defaultAction.reference_type = '';
    this.defaultAction.size = null;
  }

  needsReference(type: string): boolean {
    return ['object', 'enum', 'bitfield', 'list'].includes(type);
  }

  needsSize(type: string): boolean {
    return ['uint', 'int', 'bytes', 'string'].includes(type);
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

  nextStep() {
    if (this.canProceed()) {
      this.currentStep.update((s) => s + 1);
    }
  }

  previousStep() {
    this.currentStep.update((s) => Math.max(1, s - 1));
  }

  canProceed(): boolean {
    if (this.currentStep() === 1) {
      return this.formData.switch_name.trim().length > 0;
    }
    if (this.currentStep() === 2) {
      return (
        this.selectedDependencyEnum.length > 0 &&
        this.enumValues().length > 0
      );
    }
    return true;
  }

  isValid(): boolean {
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
      .map(([value, opt]) => ({
        switch_option_value: value,
        action_name: opt.action_name,
        action_type: opt.action_type,
        reference_type: opt.reference_type || null,
        action_size: opt.action_size ?? null,
        reference_scope: opt.reference_scope || null,
      }));

    const default_action: SwitchFormDefaultAction | null =
      this.defaultAction.type && this.defaultAction.name
        ? {
            action_name: this.defaultAction.name,
            action_type: this.defaultAction.type,
            reference_type: this.defaultAction.reference_type || null,
          }
        : null;

    const payload: SwitchFormResult = {
      switch_name: this.formData.switch_name.trim(),
      selected_enum_id: selectedEnumId,
      options,
      default_action,
    };

    this.save.emit(payload);
  }

  onCancel() {
    this.cancel.emit();
  }
}
