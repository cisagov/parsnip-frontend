import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal.component/modal.component';
import { ObjectField } from '../../../../models/object.model';

interface ParsedField {
  offset: number | null;
  name: string;
  description: string;
  type: string;
  size: number | null;
  notes: string;
  valid: boolean;
  error?: string;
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
  readonly save = output<Partial<ObjectField>[]>();
  readonly cancel = output<void>();

  inputText = '';
  parsedFields = signal<ParsedField[]>([]);
  parseError = signal<string | null>(null);

  validCount = signal(0);
  invalidCount = signal(0);

  // Valid field types - must match backend validators
  private readonly validTypes = new Set([
    'uint', 'int', 'bytes', 'float', 'void',
    'enum', 'bitfield', 'object', 'list', 'bool', 'switch'
  ]);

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
        this.validateField(
          {
            offset: this.parseNumber(item.offset),
            name: item.name || '',
            description: item.description || '',
            type: item.type || '',
            size: this.parseNumber(item.size),
            notes: item.notes || '',
          },
          index
        )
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

  validateField(field: Partial<ObjectField>, index: number, customError?: string): ParsedField {
    const result: ParsedField = {
      offset: typeof field.offset === 'number' ? field.offset : null,
      name: field.name || '',
      description: field.description || '',
      type: field.type || '',
      size: typeof field.size === 'number' ? field.size : null,
      notes: field.notes || '',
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
    } else if (!this.validTypes.has(result.type)) {
      result.valid = false;
      result.error = `Invalid type: ${result.type}`;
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

    const validFields: Partial<ObjectField>[] = this.parsedFields()
      .filter(f => f.valid)
      .map(f => {
        const field: Partial<ObjectField> = {
          offset: f.offset!,
          name: f.name,
          type: f.type,
        };

        if (f.description) field.description = f.description;
        if (f.size !== null) field.size = f.size;
        if (f.notes) field.notes = f.notes;

        return field;
      });

    this.save.emit(validFields);
  }

  onCancel() {
    this.cancel.emit();
  }
}
