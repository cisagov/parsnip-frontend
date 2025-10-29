import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { EnumValue } from '../../../models/enum.model';

interface ParsedValue {
  field_value: string;
  field_name: string;
  log_value: string;
  field_note: string;
  valid: boolean;
  error?: string;
}

@Component({
  selector: 'app-enum-bulk-import-modal-old',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="'Bulk Import Enum Values'"
      (close)="onCancel()"
      [wide]="true">
      <div class="bulk-import-container">
        <div class="instructions">
          <h3>📋 Import Format</h3>
          <p>Paste your data in one of the following formats:</p>
          
          <div class="format-examples">
            <div class="format-option">
              <h4>CSV Format (Recommended)</h4>
              <pre class="example">field_value, field_name, log_value, field_note
0x01, READ_COILS, Read Coils, Read coil status
0x02, READ_DISCRETE_INPUTS, Read Discrete Inputs, Read input status
0x03, READ_HOLDING_REGISTERS, Read Holding Registers, Read holding registers</pre>
            </div>
            
            <div class="format-option">
              <h4>Tab-Separated (TSV)</h4>
              <pre class="example">0x01	READ_COILS	Read Coils	Read coil status
0x02	READ_DISCRETE_INPUTS	Read Discrete Inputs	Read input status</pre>
            </div>

            <div class="format-option">
              <h4>JSON Format</h4>
              <pre class="example">[
  {{"{"}} "field_value": "0x01", "field_name": "READ_COILS", "log_value": "Read Coils", "field_note": "Read coil status" {{"}"}},
  {{"{"}} "field_value": "0x02", "field_name": "READ_DISCRETE_INPUTS", "log_value": "Read Discrete Inputs", "field_note": "Read input status" {{"}"}}
]</pre>
            </div>
          </div>
        </div>

        <div class="input-section">
          <label for="bulkData">Paste Your Data:</label>
          <textarea 
            id="bulkData"
            [(ngModel)]="inputText"
            (ngModelChange)="onInputChange()"
            class="bulk-textarea"
            placeholder="Paste CSV, TSV, or JSON data here..."
            rows="12"></textarea>
          
          <div class="parse-controls">
            <button type="button" class="btn btn-secondary" (click)="parseInput()">
              🔍 Parse & Preview
            </button>
            @if (parsedValues().length > 0) {
              <span class="parse-info">
                Found {{ parsedValues().length }} values 
                ({{ validCount() }} valid, {{ invalidCount() }} invalid)
              </span>
            }
          </div>
        </div>

        @if (parseError()) {
          <div class="error-message">
            <strong>Parse Error:</strong> {{ parseError() }}
          </div>
        }

        @if (parsedValues().length > 0) {
          <div class="preview-section">
            <h3>Preview ({{ parsedValues().length }} values)</h3>
            <div class="preview-table-container">
              <table class="preview-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Field Value</th>
                    <th>Field Name</th>
                    <th>Log Value</th>
                    <th>Field Note</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (value of parsedValues(); track $index) {
                    <tr [class.invalid-row]="!value.valid">
                      <td>{{ $index + 1 }}</td>
                      <td>{{ value.field_value || '-' }}</td>
                      <td>{{ value.field_name || '-' }}</td>
                      <td>{{ value.log_value || '-' }}</td>
                      <td>{{ value.field_note || '-' }}</td>
                      <td>
                        @if (value.valid) {
                          <span class="status-valid">✓ Valid</span>
                        } @else {
                          <span class="status-invalid">✗ {{ value.error }}</span>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        }

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <span>✕</span> Cancel
          </button>
          <button 
            type="button" 
            class="btn btn-primary" 
            [disabled]="!canImport()"
            (click)="onImport()">
            <span>⬆</span> Import {{ validCount() }} Values
          </button>
        </div>
      </div>
    </app-modal>
  `,
  styles: [`
    .bulk-import-container {
      display: flex;
      flex-direction: column;
      gap: 24px;
      max-height: 80vh;
      overflow-y: auto;
    }

    .instructions {
      background: #f9f9f9;
      padding: 16px;
      border-radius: 6px;
      border-left: 4px solid var(--primary-color);
    }

    .instructions h3 {
      margin: 0 0 12px 0;
      color: var(--text-dark);
      font-size: 16px;
    }

    .instructions p {
      margin: 0 0 16px 0;
      color: var(--text-light);
    }

    .format-examples {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .format-option h4 {
      margin: 0 0 8px 0;
      font-size: 13px;
      color: var(--primary-color);
      font-weight: 600;
    }

    .example {
      background: white;
      padding: 12px;
      border-radius: 4px;
      font-size: 11px;
      border: 1px solid #ddd;
      overflow-x: auto;
      margin: 0;
      line-height: 1.6;
    }

    .input-section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .input-section label {
      font-weight: 600;
      color: var(--text-dark);
    }

    .bulk-textarea {
      width: 100%;
      padding: 12px;
      border: 2px solid var(--border-color);
      border-radius: 6px;
      font-family: 'Courier New', monospace;
      font-size: 12px;
      resize: vertical;
      min-height: 200px;
    }

    .bulk-textarea:focus {
      outline: none;
      border-color: var(--primary-color);
    }

    .parse-controls {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .parse-info {
      color: var(--text-light);
      font-size: 14px;
    }

    .error-message {
      padding: 12px;
      background: #fee;
      border: 1px solid #fcc;
      border-radius: 4px;
      color: #c33;
    }

    .preview-section {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .preview-section h3 {
      margin: 0;
      font-size: 16px;
      color: var(--text-dark);
    }

    .preview-table-container {
      max-height: 400px;
      overflow-y: auto;
      border: 1px solid var(--border-color);
      border-radius: 6px;
    }

    .preview-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .preview-table thead {
      position: sticky;
      top: 0;
      background: #f5f5f5;
      z-index: 1;
    }

    .preview-table th {
      padding: 10px 8px;
      text-align: left;
      font-weight: 600;
      border-bottom: 2px solid var(--border-color);
      color: var(--text-dark);
    }

    .preview-table td {
      padding: 8px;
      border-bottom: 1px solid #eee;
    }

    .preview-table tr:hover {
      background: #fafafa;
    }

    .invalid-row {
      background: #fff3f3 !important;
    }

    .invalid-row:hover {
      background: #ffe8e8 !important;
    }

    .status-valid {
      color: #0a0;
      font-weight: 600;
    }

    .status-invalid {
      color: #c33;
      font-weight: 600;
      font-size: 12px;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding-top: 16px;
      border-top: 1px solid var(--border-color);
    }

    .btn {
      padding: 10px 24px;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: none;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .btn-secondary {
      background-color: #f5f5f5;
      color: var(--text-dark);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
    }

    .btn-primary {
      background-color: var(--primary-color);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #e88a2e;
      transform: translateY(-1px);
      box-shadow: 0 2px 8px rgba(255, 153, 51, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class EnumBulkImportModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly save = output<Partial<EnumValue>[]>();
  readonly cancel = output<void>();

  inputText = '';
  parsedValues = signal<ParsedValue[]>([]);
  parseError = signal<string | null>(null);

  validCount = signal(0);
  invalidCount = signal(0);

  onInputChange() {
    // Clear preview when input changes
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
      // Try JSON first
      if (text.startsWith('[') || text.startsWith('{')) {
        this.parseJSON(text);
      } else {
        // Try CSV/TSV
        this.parseCSV(text);
      }
    } catch (error: any) {
      this.parseError.set(error.message || 'Failed to parse input');
      this.parsedValues.set([]);
    }
  }

  parseJSON(text: string) {
    try {
      const data = JSON.parse(text);
      const array = Array.isArray(data) ? data : [data];
      
      const parsed = array.map((item, index) => this.validateValue({
        field_value: item.field_value || item.value || '',
        field_name: item.field_name || item.name || '',
        log_value: item.log_value || item.log || '',
        field_note: item.field_note || item.note || item.notes || ''
      }, index));

      this.parsedValues.set(parsed);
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
    const hasHeader = firstLine.includes('field_value') || 
                      firstLine.includes('field_name') ||
                      firstLine.includes('value') && firstLine.includes('name');
    
    const dataLines = hasHeader ? lines.slice(1) : lines;
    
    if (dataLines.length === 0) {
      throw new Error('No data rows found (only header)');
    }

    const parsed = dataLines.map((line, index) => {
      // Try to detect delimiter (comma or tab)
      const delimiter = line.includes('\t') ? '\t' : ',';
      const parts = line.split(delimiter).map(p => p.trim());
      
      if (parts.length < 3) {
        return this.validateValue({
          field_value: '',
          field_name: '',
          log_value: '',
          field_note: ''
        }, index, 'Not enough columns (need at least 3: value, name, log_value)');
      }

      return this.validateValue({
        field_value: parts[0] || '',
        field_name: parts[1] || '',
        log_value: parts[2] || '',
        field_note: parts[3] || ''
      }, index);
    });

    this.parsedValues.set(parsed);
    this.updateCounts();
  }

  validateValue(value: Partial<EnumValue>, index: number, customError?: string): ParsedValue {
    const result: ParsedValue = {
      field_value: value.field_value || '',
      field_name: value.field_name || '',
      log_value: value.log_value || '',
      field_note: value.field_note || '',
      valid: true
    };

    if (customError) {
      result.valid = false;
      result.error = customError;
      return result;
    }

    // Validate required fields
    if (!result.field_name) {
      result.valid = false;
      result.error = 'Missing field_name';
    } else if (!result.field_value && result.field_value !== '0') {
      result.valid = false;
      result.error = 'Missing field_value';
    } else if (!result.log_value) {
      result.valid = false;
      result.error = 'Missing log_value';
    }

    return result;
  }

  updateCounts() {
    const values = this.parsedValues();
    const valid = values.filter(v => v.valid).length;
    const invalid = values.length - valid;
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

    const validValues: Partial<EnumValue>[] = this.parsedValues()
      .filter(v => v.valid)
      .map(v => {
        const value: Partial<EnumValue> = {
          field_value: v.field_value,
          field_name: v.field_name,
          log_value: v.log_value
        };
        
        if (v.field_note) {
          value.field_note = v.field_note;
        }
        
        return value;
      });

    this.save.emit(validValues);
  }

  onCancel() {
    this.cancel.emit();
  }
}

