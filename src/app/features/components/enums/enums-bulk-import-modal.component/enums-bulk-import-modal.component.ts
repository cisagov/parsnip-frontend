import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { EnumValueCreatePayload } from '../../../../models/enum.model';
import { tryParseStructured } from '../../../../shared/bulk-parse.util';
import { parseEnumValueNumber } from '../../../../shared/enum-value-number.util';

interface ParsedValue {
  enum_value: string;
  enum_value_number?: number;
  enum_value_name: string;
  enum_log_value: string;
  enum_value_note: string;
  valid: boolean;
  error?: string;
}

@Component({
  selector: 'app-enums-bulk-import-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './enums-bulk-import-modal.component.html',
  styleUrls: ['./enums-bulk-import-modal.component.scss'],
})
export class EnumsBulkImportModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly enumSize = input<number | null>(null);
  readonly save = output<EnumValueCreatePayload[]>();
  readonly cancel = output<void>();

  inputText = '';
  parsedValues = signal<ParsedValue[]>([]);
  parseError = signal<string | null>(null);
  readonly activeFormatTab = signal<'csv' | 'tsv' | 'json' | 'yaml'>('csv');

  validCount = signal(0);
  invalidCount = signal(0);

  onInputChange() {
    if (!this.inputText.trim()) {
      this.parsedValues.set([]);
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
      const structured = tryParseStructured(text);
      if (structured) {
        this.parseStructuredItems(structured.items);
      } else {
        this.parseCSV(text);
      }
    } catch (error: any) {
      this.parseError.set(error.message || 'Failed to parse input');
      this.parsedValues.set([]);
    }
  }

  private parseStructuredItems(array: any[]) {
    const parsed = array.map((item, index) => {
      const rawValue = item.enum_value ?? item.field_value ?? item.value;
      return this.validateValue(
        {
          enum_value: rawValue !== undefined && rawValue !== null ? String(rawValue) : '',
          enum_value_name: item.enum_value_name || item.field_name || item.name || '',
          enum_log_value:
            item.enum_log_value || item.log_value || item.loggingValue || item.log || '',
          enum_value_note:
            item.enum_value_note || item.field_note || item.note || item.notes || '',
        },
        index,
      );
    });

    this.parsedValues.set(this.markDuplicateValues(parsed));
    this.updateCounts();
  }

  parseCSV(text: string) {
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l);

    if (lines.length === 0) {
      throw new Error('No data lines found');
    }

    const firstLine = lines[0].toLowerCase();
    const hasHeader =
      firstLine.includes('enum_value') ||
      firstLine.includes('field_value') ||
      firstLine.includes('field_name') ||
      (firstLine.includes('value') && firstLine.includes('name'));

    const dataLines = hasHeader ? lines.slice(1) : lines;

    if (dataLines.length === 0) {
      throw new Error('No data rows found (only header)');
    }

    const parsed = dataLines.map((line, index) => {
      const delimiter = line.includes('\t') ? '\t' : ',';
      const parts = line.split(delimiter).map((p) => p.trim());

      if (parts.length < 3) {
        return this.validateValue(
          {
            enum_value: '',
            enum_value_name: '',
            enum_log_value: '',
            enum_value_note: '',
          },
          index,
          'Not enough columns (need at least 3: value, name, log_value)'
        );
      }

      return this.validateValue(
        {
          enum_value: parts[0] || '',
          enum_value_name: parts[1] || '',
          enum_log_value: parts[2] || '',
          enum_value_note: parts[3] || '',
        },
        index
      );
    });

    this.parsedValues.set(this.markDuplicateValues(parsed));
    this.updateCounts();
  }

  validateValue(
    value: {
      enum_value?: unknown;
      enum_value_name?: string | null;
      enum_log_value?: string | null;
      enum_value_note?: string | null;
    },
    index: number,
    customError?: string,
  ): ParsedValue {
    const result: ParsedValue = {
      enum_value: value.enum_value !== undefined && value.enum_value !== null
        ? String(value.enum_value).trim()
        : '',
      enum_value_name: value.enum_value_name || '',
      enum_log_value: value.enum_log_value || '',
      enum_value_note: value.enum_value_note || '',
      valid: true,
    };

    if (customError) {
      result.valid = false;
      result.error = customError;
      return result;
    }

    if (!result.enum_value_name) {
      result.valid = false;
      result.error = 'Missing enum_value_name';
    } else if (!result.enum_log_value) {
      result.valid = false;
      result.error = 'Missing enum_log_value';
    } else {
      const parsed = parseEnumValueNumber(result.enum_value, this.enumSize());
      if (parsed.error || parsed.value == null) {
        result.valid = false;
        result.error = parsed.error || 'Invalid enum_value';
      } else {
        result.enum_value_number = parsed.value;
        result.enum_value = String(parsed.value);
      }
    }

    return result;
  }

  private markDuplicateValues(values: ParsedValue[]): ParsedValue[] {
    const seen = new Map<number, number>();
    return values.map((value, index) => {
      if (!value.valid || value.enum_value_number == null) return value;

      const firstIndex = seen.get(value.enum_value_number);
      if (firstIndex != null) {
        return {
          ...value,
          valid: false,
          error: `Duplicate enum_value ${value.enum_value} (also row ${firstIndex + 1})`,
        };
      }

      seen.set(value.enum_value_number, index);
      return value;
    });
  }

  updateCounts() {
    const values = this.parsedValues();
    const valid = values.filter((v) => v.valid).length;
    const invalid = values.length - valid;
    this.validCount.set(valid);
    this.invalidCount.set(invalid);
  }

  canImport(): boolean {
    return this.validCount() > 0 && this.invalidCount() === 0;
  }

  onImport() {
    if (!this.canImport()) return;

    const validValues: EnumValueCreatePayload[] = this.parsedValues()
      .filter((v) => v.valid)
      .map((v) => ({
        enum_value: v.enum_value_number!,
        enum_value_name: v.enum_value_name,
        enum_log_value: v.enum_log_value,
        enum_value_note: v.enum_value_note || null,
      }));

    this.save.emit(validValues);
  }

  onCancel() {
    this.cancel.emit();
  }
}
