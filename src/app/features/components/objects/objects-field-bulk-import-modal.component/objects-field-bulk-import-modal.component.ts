import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import {
  ConditionalTupleCreatePayload,
  InputCreatePayload,
  ObjectFieldCreatePayload,
  UntilConditionalCreatePayload,
} from '../../../../models/object.model';
import { ObjectFieldFormResult } from '../objects-field-form-modal.component/objects-field-form-modal.component';

interface ParsedField {
  offset: number | null;
  name: string;
  description: string;
  type: string;
  size: number | null;
  notes: string;
  reference_type: string;
  element_type: string;
  reference_scope: string;
  endianness: string;
  inputs: InputCreatePayload[];
  conditionals: ObjectFieldFormResult['conditionals'];
  until: UntilConditionalCreatePayload | null;
  valid: boolean;
  error?: string;
}

interface NormalizedField {
  offset?: number;
  name?: string;
  description?: string;
  type?: string;
  size?: number;
  notes?: string;
  reference_type?: string;
  element_type?: string;
  reference_scope?: string;
  endianness?: string;
  inputs?: InputCreatePayload[];
  conditionals?: ObjectFieldFormResult['conditionals'];
  until?: UntilConditionalCreatePayload | null;
}

@Component({
  selector: 'app-objects-field-bulk-import-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './objects-field-bulk-import-modal.component.html',
  styleUrls: ['./objects-field-bulk-import-modal.component.scss'],
})
export class ObjectsFieldsBulkImportModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly save = output<ObjectFieldFormResult[]>();
  readonly cancel = output<void>();

  inputText = '';
  parsedFields = signal<ParsedField[]>([]);
  parseError = signal<string | null>(null);

  validCount = signal(0);
  invalidCount = signal(0);

  onInputChange() {
    if (!this.inputText.trim()) {
      this.parsedFields.set([]);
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
      if (text.startsWith('[') || text.startsWith('{')) {
        this.parseJSON(text);
      } else {
        this.parseCSV(text);
      }
    } catch (error: any) {
      this.parseError.set(error.message || 'Failed to parse input');
      this.parsedFields.set([]);
    }
  }

  parseJSON(text: string) {
    try {
      const data = JSON.parse(text);
      const array = Array.isArray(data) ? data : [data];

      const parsed = array.map((item, index) =>
        this.validateField(this.normalizeJsonField(item, index), index)
      );

      this.parsedFields.set(parsed);
      this.updateCounts();
    } catch (e: any) {
      throw new Error('Invalid JSON format: ' + e.message);
    }
  }

  parseCSV(text: string) {
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);

    if (lines.length === 0) {
      throw new Error('No data lines found');
    }

    // Check if first line is a header
    const firstLine = lines[0].toLowerCase();
    const hasHeader =
      firstLine.includes('offset') ||
      firstLine.includes('name') ||
      firstLine.includes('type');

    const dataLines = hasHeader ? lines.slice(1) : lines;

    if (dataLines.length === 0) {
      throw new Error('No data rows found (only header)');
    }

    const parsed = dataLines.map((line, index) => {
      const delimiter = line.includes('\t') ? '\t' : ',';
      const parts = line.split(delimiter).map(p => p.trim());

      if (parts.length < 3) {
        return this.validateField(
          {
            offset: 0,
            name: '',
            description: '',
            type: '',
            size: undefined,
            notes: '',
          },
          index,
          'Not enough columns (need at least 3: offset, name, type)'
        );
      }

      return this.validateField(
        {
          offset: this.parseNumber(parts[0]),
          name: parts[1] || '',
          type: parts[2] || '',
          size: this.parseNumber(parts[3]),
          description: parts[4] || '',
          notes: parts[5] || '',
          reference_type: parts[6] || '',
          element_type: parts[7] || '',
          reference_scope: parts[8] || '',
          endianness: parts[9] || '',
        },
        index
      );
    });

    this.parsedFields.set(parsed);
    this.updateCounts();
  }

  parseNumber(value: any): number | undefined {
    if (value === null || value === undefined || value === '') {
      return undefined;
    }
    const num = Number(value);
    return isNaN(num) ? undefined : num;
  }

  private normalizeJsonField(item: any, index: number): NormalizedField {
    const rawType = item.type ?? item.object_field_type ?? '';
    const fieldType = rawType === 'bits' ? 'bitfield' : rawType;

    return {
      offset: this.parseNumber(item.offset ?? item.object_field_offset ?? index),
      name: item.name ?? item.object_field_name ?? '',
      description: item.description ?? item.object_field_description ?? '',
      type: fieldType,
      size: this.parseNumber(item.size ?? item.object_field_size),
      notes: item.notes ?? item.note ?? item.object_field_notes ?? '',
      reference_type:
        item.reference_type ?? item.referenceType ?? item.object_field_reference_type ?? '',
      element_type:
        item.element_type ?? item.elementType ?? item.object_field_element_type ?? '',
      reference_scope:
        item.reference_scope ?? item.scope ?? item.object_field_reference_scope ?? '',
      endianness: item.endianness ?? item.object_field_endianness ?? '',
      inputs: this.normalizeInputs(item),
      conditionals: this.normalizeConditional(item.conditional ?? item.conditionals),
      until: this.normalizeUntil(item.until ?? item.until_condition),
    };
  }

  private normalizeInputs(item: any): InputCreatePayload[] {
    const inputs: InputCreatePayload[] = [];
    const append = (value: any, isAdditional: boolean) => {
      const entries = Array.isArray(value) ? value : value ? [value] : [];
      for (const entry of entries) {
        const source = typeof entry === 'string' ? entry : entry?.source;
        if (!source) continue;
        const minus = typeof entry === 'string' ? undefined : this.parseNumber(entry?.minus);
        inputs.push({
          source,
          is_additional: isAdditional,
          ...(minus !== undefined ? { minus } : {}),
        });
      }
    };

    append(item.input, false);
    append(item.inputs, false);
    append(item.additionalInputs ?? item.additional_inputs, true);
    return inputs;
  }

  private normalizeConditional(value: any): ObjectFieldFormResult['conditionals'] {
    if (!value) return null;

    if (value.logic && Array.isArray(value.tuples)) {
      const tuples = this.normalizeConditionalTuples(value.tuples);
      if (!tuples.length) return null;
      return {
        logic: String(value.logic).toUpperCase() === 'OR' ? 'OR' : 'AND',
        tuples,
      };
    }

    if (Array.isArray(value.and)) {
      const tuples = this.normalizeConditionalTuples(value.and);
      return tuples.length ? { logic: 'AND', tuples } : null;
    }

    if (Array.isArray(value.or)) {
      const tuples = this.normalizeConditionalTuples(value.or);
      return tuples.length ? { logic: 'OR', tuples } : null;
    }

    const tuples = this.normalizeConditionalTuples([value]);
    return tuples.length ? { logic: 'AND', tuples } : null;
  }

  private normalizeConditionalTuples(values: any[]): ConditionalTupleCreatePayload[] {
    return values
      .filter((item) => item?.indicator && item?.operator && item?.value !== undefined)
      .map((item) => ({
        indicator: String(item.indicator),
        operator: String(item.operator),
        value: String(item.value),
      }));
  }

  private normalizeUntil(value: any): UntilConditionalCreatePayload | null {
    if (!value) return null;
    const conditionType = value.condition_type ?? value.conditionType ?? value.type;
    if (!conditionType || !value.indicator) return null;

    const minus = this.parseNumber(value.minus);
    return {
      condition_type: String(conditionType),
      indicator: String(value.indicator),
      ...(minus !== undefined ? { minus } : {}),
    };
  }

  validateField(
    field: NormalizedField,
    index: number,
    customError?: string,
  ): ParsedField {
    const result: ParsedField = {
      offset: typeof field.offset === 'number' ? field.offset : null,
      name: field.name || '',
      description: field.description || '',
      type: field.type || '',
      size: typeof field.size === 'number' ? field.size : null,
      notes: field.notes || '',
      reference_type: field.reference_type || '',
      element_type: field.element_type || '',
      reference_scope: field.reference_scope || '',
      endianness: field.endianness || '',
      inputs: field.inputs || [],
      conditionals: field.conditionals || null,
      until: field.until || null,
      valid: true,
    };

    if (customError) {
      result.valid = false;
      result.error = customError;
      return result;
    }

    if (!result.name) {
      result.valid = false;
      result.error = 'Missing name';
    } else if (result.offset === null || typeof field.offset !== 'number') {
      result.valid = false;
      result.error = 'Missing or invalid offset';
    } else if (!result.type) {
      result.valid = false;
      result.error = 'Missing type';
    }

    return result;
  }

  updateCounts() {
    const fields = this.parsedFields();
    const valid = fields.filter(f => f.valid).length;
    const invalid = fields.length - valid;
    this.validCount.set(valid);
    this.invalidCount.set(invalid);
  }

  canImport(): boolean {
    return this.validCount() > 0 && this.invalidCount() === 0;
  }

  onImport() {
    if (!this.canImport()) {
      return;
    }

    const validFields: ObjectFieldFormResult[] = this.parsedFields()
      .filter(f => f.valid)
      .map(f => {
        const field: ObjectFieldCreatePayload = {
          object_field_offset: f.offset!,
          object_field_name: f.name,
          object_field_type: f.type,
        };

        if (f.description) field.object_field_description = f.description;
        if (f.size !== null) field.object_field_size = f.size;
        if (f.notes) field.object_field_notes = f.notes;
        if (f.reference_type) field.object_field_reference_type = f.reference_type;
        if (f.element_type) field.object_field_element_type = f.element_type;
        if (f.reference_scope) field.object_field_reference_scope = f.reference_scope;
        if (f.endianness) field.object_field_endianness = f.endianness;

        return {
          field,
          inputs: f.inputs,
          conditionals: f.conditionals,
          until: f.until,
        };
      });

    this.save.emit(validFields);
  }

  onCancel() {
    this.cancel.emit();
  }
}
