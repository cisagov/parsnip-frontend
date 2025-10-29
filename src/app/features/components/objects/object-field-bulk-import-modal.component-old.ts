import { Component, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { ObjectField } from '../../../models/object.model';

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
  selector: 'app-object-field-bulk-import-modal-old',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="'Bulk Import Object Fields'"
      (close)="onCancel()"
      [wide]="true">
      <div class="bulk-import-container">
        <div class="instructions">
          <h3>📋 Import Format</h3>
          <p>Paste your data in one of the following formats:</p>
          
          <div class="format-examples">
            <div class="format-option">
              <h4>CSV Format (Recommended)</h4>
              <pre class="example">offset, name, type, size, description, notes
0, transaction_id, uint, 16, Transaction ID, MBAP Header field
2, protocol_id, uint, 16, Protocol ID, Always 0 for Modbus
4, length, uint, 16, Length field, Bytes following</pre>
            </div>
            
            <div class="format-option">
              <h4>Tab-Separated (TSV)</h4>
              <pre class="example">0	transaction_id	uint	16	Transaction ID	MBAP field
2	protocol_id	uint	16	Protocol ID	Always 0</pre>
            </div>

            <div class="format-option">
              <h4>JSON Format</h4>
              <pre class="example">[
  {{"{"}} "offset": 0, "name": "transaction_id", "type": "uint", "size": 16, "description": "Transaction ID" {{"}"}},
  {{"{"}} "offset": 2, "name": "protocol_id", "type": "uint", "size": 16, "description": "Protocol ID" {{"}"}}
]</pre>
            </div>
          </div>

          <div class="type-reference">
            <h4>Valid Field Types:</h4>
            <ul>
              <li><code>uint</code> - Unsigned integer value</li>
              <li><code>int</code> - Signed integer value</li>
              <li><code>bytes</code> - Raw byte data</li>
              <li><code>float</code> - Floating point value</li>
              <li><code>bool</code> - Boolean value</li>
              <li><code>void</code> - Placeholder/padding</li>
              <li><code>enum</code> - Enum reference</li>
              <li><code>bitfield</code> - Bitfield reference</li>
              <li><code>object</code> - Nested object</li>
              <li><code>list</code> - Array/List</li>
              <li><code>switch</code> - Conditional switch</li>
            </ul>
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
            @if (parsedFields().length > 0) {
              <span class="parse-info">
                Found {{ parsedFields().length }} fields 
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

        @if (parsedFields().length > 0) {
          <div class="preview-section">
            <h3>Preview ({{ parsedFields().length }} fields)</h3>
            <div class="preview-table-container">
              <table class="preview-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Offset</th>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Size</th>
                    <th>Description</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (field of parsedFields(); track $index) {
                    <tr [class.invalid-row]="!field.valid">
                      <td>{{ $index + 1 }}</td>
                      <td>{{ field.offset !== null ? field.offset : '-' }}</td>
                      <td>{{ field.name || '-' }}</td>
                      <td><code>{{ field.type || '-' }}</code></td>
                      <td>{{ field.size !== null ? field.size : '-' }}</td>
                      <td class="description-cell">{{ field.description || '-' }}</td>
                      <td>
                        @if (field.valid) {
                          <span class="status-valid">✓ Valid</span>
                        } @else {
                          <span class="status-invalid">✗ {{ field.error }}</span>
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
            <span>⬆</span> Import {{ validCount() }} Fields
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
      margin-bottom: 16px;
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

    .type-reference {
      background: white;
      padding: 12px;
      border-radius: 4px;
      border: 1px solid #ddd;
    }

    .type-reference h4 {
      margin: 0 0 8px 0;
      font-size: 13px;
      color: var(--text-dark);
      font-weight: 600;
    }

    .type-reference ul {
      margin: 0;
      padding-left: 20px;
      font-size: 12px;
      line-height: 1.8;
    }

    .type-reference code {
      background: #f5f5f5;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      color: var(--primary-color);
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
      white-space: nowrap;
    }

    .preview-table td {
      padding: 8px;
      border-bottom: 1px solid #eee;
    }

    .preview-table code {
      background: #f5f5f5;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 11px;
    }

    .description-cell {
      max-width: 200px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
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
export class ObjectFieldBulkImportModalComponent {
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
      
      const parsed = array.map((item, index) => this.validateField({
        offset: this.parseNumber(item.offset),
        name: item.name || '',
        description: item.description || '',
        type: item.type || '',
        size: this.parseNumber(item.size),
        notes: item.notes || ''
      }, index));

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
    const hasHeader = firstLine.includes('offset') || 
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
        return this.validateField({
          offset: 0,
          name: '',
          description: '',
          type: '',
          size: undefined,
          notes: ''
        }, index, 'Not enough columns (need at least 3: offset, name, type)');
      }

      return this.validateField({
        offset: this.parseNumber(parts[0]),
        name: parts[1] || '',
        type: parts[2] || '',
        size: this.parseNumber(parts[3]),
        description: parts[4] || '',
        notes: parts[5] || ''
      }, index);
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
      valid: true
    };

    if (customError) {
      result.valid = false;
      result.error = customError;
      return result;
    }

    // Validate required fields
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
          type: f.type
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

