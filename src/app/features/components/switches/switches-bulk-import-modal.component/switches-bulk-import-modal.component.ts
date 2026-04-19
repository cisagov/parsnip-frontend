import { Component, effect, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import {
  SwitchFormActionInput,
  SwitchFormDefaultAction,
  SwitchFormOption,
  SwitchFormResult,
} from '../switch-form-modal.component/switch-form-modal.component';
import { DependencyCreatePayload } from '../../../../models/object.model';
import { EnumService } from '../../../../services/enum.service';
import { BitfieldService } from '../../../../services/bitfield.service';
import { ObjectService } from '../../../../services/object.service';
import { SwitchService } from '../../../../services/switch.service';
import { ParserContextService } from '../../../../services/parser-context.service';

interface ParsedSwitch extends SwitchFormResult {
  valid: boolean;
  error?: string;
  option_count: number;
  additional_dependency_count: number;
}

@Component({
  selector: 'app-switches-bulk-import-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './switches-bulk-import-modal.component.html',
  styleUrls: ['./switches-bulk-import-modal.component.scss'],
})
export class SwitchesBulkImportModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly save = output<SwitchFormResult[]>();
  readonly cancel = output<void>();

  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly switchService = inject(SwitchService);
  private readonly parserContext = inject(ParserContextService);

  inputText = '';
  parsedSwitches = signal<ParsedSwitch[]>([]);
  parseError = signal<string | null>(null);
  validCount = signal(0);
  invalidCount = signal(0);

  private availableEnums = signal<Map<string, number>>(new Map());
  private availableBitfields = signal<Set<string>>(new Set());
  private availableObjects = signal<Set<string>>(new Set());
  private availableSwitches = signal<Set<string>>(new Set());

  private readonly loadOnOpen = effect(() => {
    if (this.isOpen()) {
      this.loadAvailableEntities();
    }
  });

  private loadAvailableEntities() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) return;

    this.enumService.getEnumsForParser(parserId).subscribe({
      next: (enums) => {
        const map = new Map<string, number>();
        for (const e of enums) map.set(e.enum_name, e.enum_id);
        this.availableEnums.set(map);
      },
    });
    this.bitfieldService.getBitfieldsForParser(parserId).subscribe({
      next: (bfs) => this.availableBitfields.set(new Set(bfs.map((b) => b.bitfield_name))),
    });
    this.objectService.getObjectsForParser(parserId).subscribe({
      next: (objs) => this.availableObjects.set(new Set(objs.map((o) => o.object_name))),
    });
    this.switchService.getSwitchesForParser(parserId).subscribe({
      next: (sws) => this.availableSwitches.set(new Set(sws.map((s) => s.switch_name))),
    });
  }

  onInputChange() {
    if (!this.inputText.trim()) {
      this.parsedSwitches.set([]);
      this.parseError.set(null);
      this.validCount.set(0);
      this.invalidCount.set(0);
    }
  }

  parseInput() {
    this.parseError.set(null);
    const text = this.inputText.trim();

    if (!text) {
      this.parseError.set('No data provided');
      return;
    }

    try {
      const data = JSON.parse(text);
      const array = Array.isArray(data) ? data : [data];
      const parsed = array.map((item, index) => this.normalizeAndValidate(item, index));
      this.parsedSwitches.set(parsed);
      this.updateCounts();
    } catch (e: any) {
      this.parseError.set('Invalid JSON format: ' + (e?.message || e));
      this.parsedSwitches.set([]);
    }
  }

  private normalizeAndValidate(item: any, index: number): ParsedSwitch {
    const errors: string[] = [];
    const switchName = item.name ?? item.switch_name ?? '';
    if (!switchName || typeof switchName !== 'string') {
      errors.push('missing `name`');
    }

    const primary = item.dependsOn ?? null;
    let selected_enum_id: number | null = null;
    let selected_enum_name: string | null = null;
    let selected_dependency_name: string | null = null;
    if (primary) {
      const primaryType = primary.type ?? '';
      const primaryRefType = primary.referenceType ?? primary.reference_type ?? '';
      if (primaryType !== 'enum') {
        errors.push(`dependsOn.type must be 'enum', got '${primaryType}'`);
      } else {
        selected_enum_name = primaryRefType || null;
        selected_dependency_name = primary.name ?? primaryRefType ?? null;
        if (selected_enum_name) {
          const eid = this.availableEnums().get(selected_enum_name);
          if (eid == null) {
            errors.push(`dependsOn references unknown enum '${selected_enum_name}'`);
          } else {
            selected_enum_id = eid;
          }
        }
      }
    }

    const rawAdditional = Array.isArray(item.additionalDependsOn) ? item.additionalDependsOn : [];
    const additional_dependencies: DependencyCreatePayload[] = rawAdditional.map((dep: any, i: number) => {
      if (!dep.name || !dep.type) {
        errors.push(`additionalDependsOn[${i}] missing name or type`);
      }
      const depType = dep.type as DependencyCreatePayload['type'];
      const payload: DependencyCreatePayload = {
        name: dep.name,
        type: depType,
      };
      if (dep.size != null) payload.size = Number(dep.size);
      if (dep.referenceType ?? dep.reference_type) {
        payload.reference_type = dep.referenceType ?? dep.reference_type;
      }
      if (dep.scope ?? dep.reference_scope) {
        payload.scope = dep.scope ?? dep.reference_scope;
      }
      return payload;
    });

    const rawOptions = Array.isArray(item.options) ? item.options : [];
    const options: SwitchFormOption[] = rawOptions.map((opt: any, i: number) => {
      const action = opt.action ?? {};
      const optValue = opt.value ?? opt.switch_option_value ?? '';
      if (!optValue) errors.push(`options[${i}] missing value`);

      const actionType = action.type ?? '';
      if (!action.name) errors.push(`options[${i}].action missing name`);
      if (!actionType) errors.push(`options[${i}].action missing type`);

      const inputs: SwitchFormActionInput[] = Array.isArray(action.inputs)
        ? action.inputs.map((inp: any) => ({
            source: inp.source,
            is_additional: inp.is_additional ?? false,
            ...(inp.minus != null ? { minus: Number(inp.minus) } : {}),
          }))
        : [];

      const additionalInputs: SwitchFormActionInput[] = Array.isArray(action.additionalInputs)
        ? action.additionalInputs.map((inp: any) => ({
            source: inp.source,
            is_additional: true,
            ...(inp.minus != null ? { minus: Number(inp.minus) } : {}),
          }))
        : [];

      return {
        switch_option_value: optValue,
        action_name: action.name,
        action_type: actionType,
        reference_type: action.referenceType ?? action.reference_type ?? null,
        reference_scope: action.scope ?? action.reference_scope ?? null,
        action_size: action.size != null ? Number(action.size) : null,
        element_type: action.elementType ?? action.element_type ?? null,
        inputs: [...inputs, ...additionalInputs],
      };
    });

    let default_action: SwitchFormDefaultAction | null = null;
    const rawDefault = item.default ?? item.defaultAction ?? item.default_action ?? null;
    if (rawDefault) {
      default_action = {
        action_name: rawDefault.name ?? '',
        action_type: rawDefault.type ?? '',
        reference_type: rawDefault.referenceType ?? rawDefault.reference_type ?? null,
        action_size: rawDefault.size != null ? Number(rawDefault.size) : null,
        element_type: rawDefault.elementType ?? rawDefault.element_type ?? null,
        until_condition_type: rawDefault.until?.conditionType ?? rawDefault.until_condition_type ?? null,
        until_indicator: rawDefault.until?.indicator ?? rawDefault.until_indicator ?? null,
        until_minus:
          rawDefault.until?.minus != null
            ? Number(rawDefault.until.minus)
            : rawDefault.until_minus != null
              ? Number(rawDefault.until_minus)
              : null,
      };
      if (!default_action.action_name) errors.push('defaultAction missing name');
      if (!default_action.action_type) errors.push('defaultAction missing type');
    }

    return {
      switch_name: switchName,
      selected_enum_id,
      selected_enum_name,
      selected_dependency_name,
      additional_dependencies,
      options,
      default_action,
      valid: errors.length === 0,
      error: errors.length > 0 ? errors.join('; ') : undefined,
      option_count: options.length,
      additional_dependency_count: additional_dependencies.length,
    };
  }

  private updateCounts() {
    const all = this.parsedSwitches();
    const valid = all.filter((s) => s.valid).length;
    this.validCount.set(valid);
    this.invalidCount.set(all.length - valid);
  }

  canImport(): boolean {
    return this.validCount() > 0 && this.invalidCount() === 0;
  }

  onImport() {
    if (!this.canImport()) return;
    const valid = this.parsedSwitches()
      .filter((s) => s.valid)
      .map((s) => {
        const { valid: _v, error: _e, option_count: _oc, additional_dependency_count: _ac, ...rest } = s;
        return rest as SwitchFormResult;
      });
    this.save.emit(valid);
  }

  onCancel() {
    this.cancel.emit();
  }
}
