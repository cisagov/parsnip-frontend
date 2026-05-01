import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { BitfieldFieldCreatePayload } from '../../../../models/bitfield.model';
import { tryParseStructured } from '../../../../shared/bulk-parse.util';

interface ParsedField extends BitfieldFieldCreatePayload {
  valid: boolean;
  error?: string;
  bits_display: string;
}

const BITFIELD_FIELD_TYPES = new Set(['bool', 'uint', 'int', 'enum', 'void']);

@Component({
  selector: 'app-bitfields-fields-bulk-import-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './bitfields-fields-bulk-import-modal.component.html',
  styleUrls: ['./bitfields-fields-bulk-import-modal.component.scss'],
})
export class BitfieldsFieldsBulkImportModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly save = output<BitfieldFieldCreatePayload[]>();
  readonly cancel = output<void>();

  inputText = '';
  parsedFields = signal<ParsedField[]>([]);
  parseError = signal<string | null>(null);
  validCount = signal(0);
  invalidCount = signal(0);
  readonly activeFormatTab = signal<'json' | 'yaml'>('json');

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
    const result = tryParseStructured(text);
    if (!result) {
      this.parseError.set('Could not parse input as JSON or YAML.');
      this.parsedFields.set([]);
      return;
    }

    const parsed = result.items.map((item, idx) => this.normalizeAndValidate(item, idx));
    this.parsedFields.set(parsed);
    this.updateCounts();
  }

  private parseBits(raw: any): { starting_bit: number | null; ending_bit: number | null; display: string } {
    if (raw == null) return { starting_bit: null, ending_bit: null, display: '' };
    if (typeof raw === 'number') return { starting_bit: raw, ending_bit: raw, display: String(raw) };
    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (trimmed.includes('..')) {
        const [loStr, hiStr] = trimmed.split('..');
        const lo = Number(loStr);
        const hi = Number(hiStr);
        if (Number.isFinite(lo) && Number.isFinite(hi)) {
          return { starting_bit: Math.min(lo, hi), ending_bit: Math.max(lo, hi), display: `${Math.min(lo, hi)}..${Math.max(lo, hi)}` };
        }
      } else {
        const n = Number(trimmed);
        if (Number.isFinite(n)) return { starting_bit: n, ending_bit: n, display: String(n) };
      }
    }
    return { starting_bit: null, ending_bit: null, display: String(raw) };
  }

  private normalizeAndValidate(item: any, index: number): ParsedField {
    const errors: string[] = [];

    const name = item.field_name ?? item.name ?? '';
    if (!name) errors.push('missing `name`');

    const type = item.field_type ?? item.type ?? '';
    if (!type) errors.push('missing `type`');
    else if (!BITFIELD_FIELD_TYPES.has(type))
      errors.push(`unsupported type '${type}' (allowed: ${[...BITFIELD_FIELD_TYPES].join(', ')})`);

    // bits can live at top-level as either a canonical "N" / "a..b" string, or
    // as separate starting_bit/ending_bit numeric fields.
    let starting_bit: number | null;
    let ending_bit: number | null;
    let bits_display: string;
    if (item.starting_bit != null && item.ending_bit != null) {
      starting_bit = Number(item.starting_bit);
      ending_bit = Number(item.ending_bit);
      bits_display = starting_bit === ending_bit ? String(starting_bit) : `${starting_bit}..${ending_bit}`;
    } else {
      const parsed = this.parseBits(item.bits);
      starting_bit = parsed.starting_bit;
      ending_bit = parsed.ending_bit;
      bits_display = parsed.display;
    }
    if (starting_bit == null || ending_bit == null)
      errors.push('missing or unparseable `bits` (expected "N" or "a..b")');

    // Empty string (not null) for non-enum; backend required-field validator treats null as missing.
    const rawRef = item.reference_type ?? item.referenceType;
    const reference_type = rawRef || '';
    if (type === 'enum' && !reference_type) {
      errors.push('enum-typed field missing referenceType');
    }

    return {
      field_name: name,
      field_description: item.field_description ?? item.description ?? '',
      field_note: item.field_note ?? item.notes ?? item.note ?? '',
      field_type: type,
      reference_type,
      starting_bit: starting_bit ?? 0,
      ending_bit: ending_bit ?? 0,
      valid: errors.length === 0,
      error: errors.length > 0 ? errors.join('; ') : undefined,
      bits_display,
    };
  }

  private updateCounts() {
    const all = this.parsedFields();
    const valid = all.filter((f) => f.valid).length;
    this.validCount.set(valid);
    this.invalidCount.set(all.length - valid);
  }

  canImport(): boolean {
    return this.validCount() > 0 && this.invalidCount() === 0;
  }

  onImport() {
    if (!this.canImport()) return;
    const valid = this.parsedFields()
      .filter((f) => f.valid)
      .map((f) => {
        const { valid: _v, error: _e, bits_display: _bd, ...rest } = f;
        return rest as BitfieldFieldCreatePayload;
      });
    this.save.emit(valid);
  }

  onCancel() {
    this.cancel.emit();
  }
}
