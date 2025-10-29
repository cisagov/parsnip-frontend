import { Component, input, output, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal.component/modal.component';
import {
  SwitchService,
  Switch,
  SwitchDependency,
  SwitchOption,
  SwitchDefaultAction,
} from '../../../../services/switch.service';
import { EnumService } from '../../../../services/enum.service';
import { ObjectService } from '../../../../services/object.service';
import { BitfieldService } from '../../../../services/bitfield.service';

@Component({
  selector: 'app-switch-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './switch-form-modal.component.html',
  styleUrls: ['./switch-form-modal.component.scss'],
})
export class SwitchFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly switchToEdit = input<Switch | null>(null);
  readonly parserName = input.required<string>();
  readonly objectId = input.required<number>();
  readonly save = output<any>();
  readonly cancel = output<void>();

  private readonly switchService = inject(SwitchService);
  private readonly enumService = inject(EnumService);
  private readonly objectService = inject(ObjectService);
  private readonly bitfieldService = inject(BitfieldService);

  readonly currentStep = signal(1);
  readonly availableEnums = signal<any[]>([]);
  readonly availableObjects = signal<any[]>([]);
  readonly availableBitfields = signal<any[]>([]);
  readonly enumValues = signal<string[]>([]);

  selectedDependencyEnum: string = '';
  dependencyName: string = '';
  hasUntilCondition: boolean = false;

  formData: any = {
    name: '',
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

  ngOnChanges() {
    this.resetForm();
  }

  loadParserComponents() {
    const parser = this.parserName();

    this.enumService.getEnums(parser).subscribe((enums) => {
      this.availableEnums.set(enums);
    });

    this.objectService.getObjects(parser).subscribe((objects) => {
      this.availableObjects.set(objects);
    });

    this.bitfieldService.getBitfields(parser).subscribe((bitfields) => {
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
        name: sw.name || '',
        until_condition: sw.until_condition || null,
      };
    } else {
      this.formData = {
        name: '',
        until_condition: null,
      };
    }
  }

  onDependencyEnumChange() {
    if (this.selectedDependencyEnum) {
      this.dependencyName = this.selectedDependencyEnum + '_field';

      const selectedEnum = this.availableEnums().find(
        (e) => e.name === this.selectedDependencyEnum
      );
      if (selectedEnum && selectedEnum.id) {
        this.switchService.getEnumValues(selectedEnum.id).subscribe({
          next: (values: any[]) => {
            const enumValueNames = values.map((v: any) => v.field_name);
            this.enumValues.set(enumValueNames);

            enumValueNames.forEach((val: string) => {
              if (!this.options.has(val)) {
                this.options.set(val, {
                  value: val,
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
        value: enumValue,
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
    return ['int', 'bytes', 'string'].includes(type);
  }

  getReferenceLabel(type: string): string {
    if (type === 'object') return 'Object';
    if (type === 'enum') return 'Enum';
    if (type === 'bitfield') return 'Bitfield';
    if (type === 'list') return 'Element Type';
    return '';
  }

  getReferenceOptions(type: string): string[] {
    if (type === 'object') return this.availableObjects().map((o) => o.name);
    if (type === 'enum') return this.availableEnums().map((e) => e.name);
    if (type === 'bitfield') return this.availableBitfields().map((b) => b.name);
    if (type === 'list') return ['object', 'enum', 'bitfield', 'int', 'bytes'];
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
      return this.formData.name.trim().length > 0;
    }
    if (this.currentStep() === 2) {
      return this.selectedDependencyEnum.length > 0;
    }
    return true;
  }

  isValid(): boolean {
    if (!this.formData.name) return false;
    if (!this.selectedDependencyEnum) return false;

    for (const option of this.options.values()) {
      if (option.action_type && option.action_name) return true;
    }
    return false;
  }

  onSubmit() {
    const switchData: any = {
      name: this.formData.name,
      until_condition: this.hasUntilCondition
        ? this.formData.until_condition
        : null,
      dependency: {
        name: this.dependencyName,
        type: 'enum',
        reference_type: this.selectedDependencyEnum,
        reference_scope: this.parserName(),
      },
      options: Array.from(this.options.values()).filter(
        (opt) => opt.action_type && opt.action_name
      ),
      default_action: this.defaultAction.type ? this.defaultAction : null,
    };

    this.save.emit(switchData);
  }

  onCancel() {
    this.cancel.emit();
  }
}
