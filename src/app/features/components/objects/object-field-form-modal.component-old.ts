import { Component, input, output, signal, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ObjectField } from '../../../models/object.model';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { EnumService } from '../../../services/enum.service';
import { BitfieldService } from '../../../services/bitfield.service';
import { ObjectService } from '../../../services/object.service';
import { ParserContextService } from '../../../services/parser-context.service';

@Component({
  selector: 'app-object-field-form-modal-old',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="fieldToEdit() ? 'Edit Field' : 'Add Field'"
      (close)="onCancel()">
      <form (ngSubmit)="onSubmit()" #fieldForm="ngForm">
        <!-- Basic Fields -->
        <div class="form-section">
          <h3>Basic Information</h3>
          
          <div class="form-row">
            <div class="form-group">
              <label for="name">Field Name *</label>
              <input 
                type="text" 
                id="name" 
                name="name" 
                [(ngModel)]="formData.name" 
                required 
                class="form-control"
                placeholder="e.g., status, packet_length, header">
            </div>

            <div class="form-group">
              <label for="offset">Offset *</label>
              <input 
                type="number" 
                id="offset" 
                name="offset" 
                [(ngModel)]="formData.offset" 
                required 
                class="form-control"
                placeholder="Byte offset (e.g., 0, 4, 8)">
            </div>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea 
              id="description" 
              name="description" 
              [(ngModel)]="formData.description" 
              class="form-control"
              placeholder="Describe this field's purpose"
              rows="2"></textarea>
          </div>
        </div>

        <!-- Type Selection (Cascading) -->
        <div class="form-section">
          <h3>Type Configuration</h3>
          
          <div class="form-group">
            <label for="type">Field Type *</label>
            <select 
              id="type" 
              name="type" 
              [(ngModel)]="formData.type" 
              (change)="onTypeChange()" 
              required 
              class="form-control">
              <option value="">-- Select Type --</option>
              <optgroup label="Primitive Types">
                <option value="uint">Unsigned Integer</option>
                <option value="int">Signed Integer</option>
                <option value="bytes">Bytes</option>
                <option value="float">Float Value</option>
                <option value="void">Void</option>
              </optgroup>
              <optgroup label="Reference Types">
                <option value="enum">🔗 Enum Reference</option>
                <option value="bitfield">🔗 Bitfield Reference</option>
                <option value="object">🔗 Object Reference</option>
              </optgroup>
              <optgroup label="Collection Types">
                <option value="list">📚 List/Array</option>
              </optgroup>
            </select>
          </div>

          <!-- Conditional: Integer subtype -->
          @if (formData.type === 'uint' || formData.type === 'int') {
            <div class="form-group">
              <label for="size">{{ formData.type === 'uint' ? 'Unsigned' : 'Signed' }} Integer Size *</label>
              <select id="size" name="size" [(ngModel)]="formData.size" required class="form-control">
                <option value="">-- Select Size --</option>
                <option value="8">8-bit ({{ formData.type }}8)</option>
                <option value="16">16-bit ({{ formData.type }}16)</option>
                <option value="32">32-bit ({{ formData.type }}32)</option>
                <option value="64">64-bit ({{ formData.type }}64)</option>
              </select>
            </div>
          }

          <!-- Conditional: Bytes size -->
          @if (formData.type === 'bytes') {
            <div class="form-group">
              <label for="size">Byte Size</label>
              <input 
                type="number" 
                id="size" 
                name="size" 
                [(ngModel)]="formData.size" 
                class="form-control"
                placeholder="Number of bytes (optional if variable-length)">
            </div>
          }

          <!-- Conditional: Reference type dropdown (for enum/bitfield/object) -->
          @if (isReferenceType(formData.type)) {
            <div class="form-group">
              <label for="reference_type">
                Reference {{ formData.type === 'enum' ? 'Enum' : formData.type === 'bitfield' ? 'Bitfield' : 'Object' }} *
              </label>
              <select 
                id="reference_type" 
                name="reference_type" 
                [(ngModel)]="formData.reference_type" 
                (change)="onReferenceSelected()"
                required 
                class="form-control">
                <option value="">-- Select {{ formData.type === 'enum' ? 'Enum' : formData.type === 'bitfield' ? 'Bitfield' : 'Object' }} --</option>
                @if (loadingReferences()) {
                  <option disabled>Loading...</option>
                } @else {
                  @for (ref of getAvailableReferences(); track ref) {
                    <option [value]="ref">{{ ref }}</option>
                  }
                  @if (getAvailableReferences().length === 0) {
                    <option disabled>No {{ formData.type }}s available in this parser</option>
                  }
                }
              </select>
              <small class="help-text">
                @if (formData.type === 'object') {
                  <strong>🔗 Embedded Object:</strong> This field will contain a nested instance of the selected object.
                } @else if (formData.type === 'enum') {
                  <strong>🔗 Enum Reference:</strong> This field will use values from the selected enum.
                } @else if (formData.type === 'bitfield') {
                  <strong>🔗 Bitfield Reference:</strong> This field will use the selected bitfield structure.
                }
                @if (getAvailableReferences().length === 0 && !loadingReferences()) {
                  <span class="warning">⚠️ No {{ formData.type }}s have been created yet in this parser. Create one first!</span>
                }
              </small>
            </div>

            <!-- Reference Scope: Show inherited scope or allow override -->
            @if (formData.reference_type) {
              <div class="form-group scope-info">
                <label>
                  <input 
                    type="checkbox" 
                    [(ngModel)]="useCustomScope" 
                    name="use_custom_scope">
                  Customize reference scope (by default, inherits from referenced {{ formData.type }})
                </label>
                
                @if (useCustomScope) {
                  <input 
                    type="text" 
                    id="reference_scope" 
                    name="reference_scope" 
                    [(ngModel)]="formData.reference_scope" 
                    class="form-control"
                    placeholder="e.g., general, protocol, application">
                  <small class="help-text">⚠️ Custom scope - normally this inherits from the referenced {{ formData.type }}</small>
                } @else {
                  <div class="inherited-scope">
                    <small class="help-text">
                      ℹ️ Scope will be inherited from <strong>{{ formData.reference_type }}</strong>
                    </small>
                  </div>
                }
              </div>
            }
          }

          <!-- Conditional: List element type -->
          @if (formData.type === 'list') {
            <div class="form-group">
              <label for="element_type">List Element Type *</label>
              <select 
                id="element_type" 
                name="element_type" 
                [(ngModel)]="formData.element_type" 
                (change)="onElementTypeChange()" 
                required 
                class="form-control">
                <option value="">-- Select Element Type --</option>
                <optgroup label="Primitive Types">
                  <option value="uint8">uint8</option>
                  <option value="uint16">uint16</option>
                  <option value="uint32">uint32</option>
                  <option value="uint64">uint64</option>
                  <option value="int8">int8</option>
                  <option value="int16">int16</option>
                  <option value="int32">int32</option>
                  <option value="int64">int64</option>
                  <option value="bytes">bytes</option>
                  <option value="float">float</option>
                </optgroup>
                <optgroup label="Reference Types">
                  <option value="enum">🔗 Enum</option>
                  <option value="bitfield">🔗 Bitfield</option>
                  <option value="object">🔗 Object</option>
                </optgroup>
              </select>
              <small class="help-text">What type of elements does this list contain?</small>
            </div>

            <!-- Nested: If list element is a reference type -->
            @if (isReferenceType(formData.element_type)) {
              <div class="form-group nested">
                <label for="list_reference_type">
                  List of {{ formData.element_type === 'enum' ? 'Enums' : formData.element_type === 'bitfield' ? 'Bitfields' : 'Objects' }} - Select Type *
                </label>
                <select 
                  id="list_reference_type" 
                  name="list_reference_type" 
                  [(ngModel)]="formData.reference_type" 
                  required 
                  class="form-control">
                  <option value="">-- Select {{ formData.element_type }} --</option>
                  @for (ref of getListReferenceOptions(); track ref) {
                    <option [value]="ref">{{ ref }}</option>
                  }
                </select>
                <small class="help-text">
                  List will contain multiple {{ formData.reference_type || formData.element_type }} items
                </small>
              </div>
            }
          }
        </div>

        <!-- Additional Fields -->
        <div class="form-section">
          <h3>Additional Information</h3>
          
          <div class="form-group">
            <label for="notes">Notes</label>
            <textarea 
              id="notes" 
              name="notes" 
              [(ngModel)]="formData.notes" 
              class="form-control"
              placeholder="Additional notes about this field"
              rows="3"></textarea>
          </div>
        </div>

        <!-- Advanced Section (Collapsible) -->
        <details class="advanced-section" [open]="showAdvanced()">
          <summary (click)="toggleAdvanced($event)">⚙️ Advanced Options (Optional)</summary>
          <div class="details-content">
          
          <div class="form-section">
            <!-- Field Dependencies / Inputs -->
            <div class="subsection">
              <h4>Field Dependencies</h4>
              <div class="input-list">
                @for (input of inputsList(); track $index) {
                  <div class="input-item">
                    <input 
                      type="text" 
                      [(ngModel)]="inputsList()[$index]" 
                      name="input_{{$index}}"
                      class="form-control"
                      placeholder="Input parameter name">
                    <button type="button" class="btn-icon danger" (click)="removeInput($index)" title="Remove">
                      <span>🗑</span>
                    </button>
                  </div>
                }
                <button type="button" class="btn btn-sm btn-secondary" (click)="addInput()">
                  + Add Input
                </button>
              </div>
              <small class="help-text">Fields this field depends on or requires as input</small>
            </div>

            <div class="subsection">
              <h4>Additional Inputs</h4>
              <div class="input-list">
                @for (input of additionalInputsList(); track $index) {
                  <div class="input-item">
                    <input 
                      type="text" 
                      [(ngModel)]="additionalInputsList()[$index]" 
                      name="additional_input_{{$index}}"
                      class="form-control"
                      placeholder="Additional parameter">
                    <button type="button" class="btn-icon danger" (click)="removeAdditionalInput($index)" title="Remove">
                      <span>🗑</span>
                    </button>
                  </div>
                }
                <button type="button" class="btn btn-sm btn-secondary" (click)="addAdditionalInput()">
                  + Add Additional Input
                </button>
              </div>
              <small class="help-text">Extra parameters for complex field processing</small>
            </div>

            <!-- Until Condition -->
            <div class="subsection">
              <h4>Until Condition</h4>
              <div class="checkbox-group">
                <input 
                  type="checkbox" 
                  id="has_until" 
                  [(ngModel)]="hasUntilCondition" 
                  name="has_until"
                  (change)="onUntilConditionToggle()">
                <label for="has_until">Stop parsing when condition is met</label>
              </div>

              @if (hasUntilCondition) {
                <div class="until-condition-form">
                  <div class="form-row">
                    <div class="form-group">
                      <label for="until_type">Condition Type *</label>
                      <select 
                        id="until_type" 
                        name="until_type" 
                        [(ngModel)]="untilConditionData.type" 
                        class="form-control">
                        <option value="">-- Select Type --</option>
                        <option value="byte_count">Byte Count</option>
                        <option value="field_value">Field Value</option>
                        <option value="delimiter">Delimiter</option>
                        <option value="end_of_data">End of Data</option>
                      </select>
                    </div>

                    <div class="form-group">
                      <label for="until_indicator">Indicator</label>
                      <input 
                        type="text" 
                        id="until_indicator" 
                        name="until_indicator" 
                        [(ngModel)]="untilConditionData.indicator" 
                        class="form-control"
                        placeholder="e.g., length, count">
                    </div>
                  </div>

                  @if (untilConditionData.type === 'field_value') {
                    <div class="form-row">
                      <div class="form-group">
                        <label for="until_operator">Operator *</label>
                        <select 
                          id="until_operator" 
                          name="until_operator" 
                          [(ngModel)]="untilConditionData.operator" 
                          class="form-control">
                          <option value="">-- Select Operator --</option>
                          <option value="==">Equals (==)</option>
                          <option value="!=">Not Equals (!=)</option>
                          <option value=">">Greater Than (>)</option>
                          <option value="<">Less Than (<)</option>
                          <option value=">=">Greater or Equal (>=)</option>
                          <option value="<=">Less or Equal (<=)</option>
                        </select>
                      </div>

                      <div class="form-group">
                        <label for="until_value">Value *</label>
                        <input 
                          type="text" 
                          id="until_value" 
                          name="until_value" 
                          [(ngModel)]="untilConditionData.value" 
                          class="form-control"
                          placeholder="Comparison value">
                      </div>
                    </div>
                  }

                  @if (untilConditionData.type === 'byte_count') {
                    <div class="form-group">
                      <label for="until_minus">Subtract From Count</label>
                      <input 
                        type="text" 
                        id="until_minus" 
                        name="until_minus" 
                        [(ngModel)]="untilConditionData.minus" 
                        class="form-control"
                        placeholder="e.g., header, offset">
                      <small class="help-text">Field name to subtract from byte count</small>
                    </div>
                  }
                </div>
              }
            </div>

            <!-- Conditional Fields -->
            <div class="subsection">
              <h4>Conditional Fields</h4>
              <div class="checkbox-group">
                <input 
                  type="checkbox" 
                  id="has_conditional" 
                  [(ngModel)]="hasConditionalFields" 
                  name="has_conditional"
                  (change)="onConditionalFieldsToggle()">
                <label for="has_conditional">This field is conditional</label>
              </div>

              @if (hasConditionalFields) {
                <div class="conditional-form">
                  <div class="form-group">
                    <label>Logic Type</label>
                    <div class="radio-group-inline">
                      <div class="radio-option">
                        <input 
                          type="radio" 
                          id="logic_and" 
                          name="conditional_logic" 
                          value="AND" 
                          [(ngModel)]="conditionalLogic">
                        <label for="logic_and">AND (All conditions must be true)</label>
                      </div>
                      <div class="radio-option">
                        <input 
                          type="radio" 
                          id="logic_or" 
                          name="conditional_logic" 
                          value="OR" 
                          [(ngModel)]="conditionalLogic">
                        <label for="logic_or">OR (Any condition can be true)</label>
                      </div>
                    </div>
                  </div>

                  <div class="conditions-list">
                    <label>Conditions</label>
                    @for (condition of conditionalFieldsList(); track $index) {
                      <div class="condition-item">
                        <div class="condition-row">
                          <input 
                            type="text" 
                            [(ngModel)]="conditionalFieldsList()[$index].indicator" 
                            name="cond_indicator_{{$index}}"
                            class="form-control"
                            placeholder="Field name">
                          <select 
                            [(ngModel)]="conditionalFieldsList()[$index].operator" 
                            name="cond_operator_{{$index}}"
                            class="form-control">
                            <option value="">-- Operator --</option>
                            <option value="==">==</option>
                            <option value="!=">!=</option>
                            <option value=">">></option>
                            <option value="<"><</option>
                            <option value=">=">>=</option>
                            <option value="<="><=</option>
                          </select>
                          <input 
                            type="text" 
                            [(ngModel)]="conditionalFieldsList()[$index].value" 
                            name="cond_value_{{$index}}"
                            class="form-control"
                            placeholder="Value">
                          <button type="button" class="btn-icon danger" (click)="removeCondition($index)" title="Remove">
                            <span>🗑</span>
                          </button>
                        </div>
                      </div>
                    }
                    <button type="button" class="btn btn-sm btn-secondary" (click)="addCondition()">
                      + Add Condition
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
          </div>
        </details>

        <!-- Form Actions -->
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <span>✕</span> Cancel
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="!fieldForm.form.valid || loadingReferences()">
            <span>✓</span> Save Field
          </button>
        </div>
      </form>
    </app-modal>
  `,
  styles: [`
    .modal-body {
      /* Modal body content */
    }

    .form-section {
      margin-bottom: 25px;
      padding-bottom: 20px;
      border-bottom: 1px solid #f0f0f0;
    }

    .form-section:last-of-type {
      border-bottom: none;
    }

    .form-section h3 {
      font-size: 16px;
      color: var(--text-dark);
      margin-top: 0;
      margin-bottom: 15px;
      font-weight: 600;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }

    .form-group {
      margin-bottom: 15px;
    }

    .form-group.nested {
      margin-left: 20px;
      padding-left: 15px;
      border-left: 3px solid var(--primary-color);
      background-color: #fffbf5;
      padding: 15px;
      border-radius: 4px;
    }

    .form-group label {
      display: block;
      margin-bottom: 6px;
      font-weight: 500;
      font-size: 14px;
      color: var(--text-dark);
    }

    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #ddd;
      border-radius: 5px;
      font-size: 14px;
      box-sizing: border-box;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 2px rgba(255, 153, 51, 0.2);
    }

    .form-control.monospace {
      font-family: 'Courier New', monospace;
      font-size: 13px;
    }

    select.form-control {
      cursor: pointer;
    }

    textarea.form-control {
      resize: vertical;
      min-height: 60px;
    }

    .help-text {
      display: block;
      margin-top: 5px;
      font-size: 12px;
      color: var(--text-light);
      font-style: italic;
    }

    .help-text .warning {
      color: #ff9800;
      font-weight: 500;
    }

    .scope-info {
      background-color: #f9f9f9;
      padding: 15px;
      border-radius: 5px;
      border: 1px solid #e0e0e0;
    }

    .scope-info label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      margin-bottom: 10px;
    }

    .scope-info input[type="checkbox"] {
      width: auto;
      margin: 0;
    }

    .inherited-scope {
      padding: 10px;
      background-color: #e8f5e9;
      border-radius: 4px;
      border-left: 3px solid #4caf50;
    }

    .advanced-section {
      margin: 20px 0;
      padding: 15px;
      border: 1px solid #e0e0e0;
      border-radius: 5px;
      background-color: #fafafa;
    }

    .advanced-section summary {
      cursor: pointer;
      font-weight: 500;
      color: var(--text-dark);
      padding: 5px;
      user-select: none;
    }

    .advanced-section summary:hover {
      color: var(--primary-color);
    }

    .advanced-section[open] summary {
      margin-bottom: 15px;
      border-bottom: 1px solid #e0e0e0;
      padding-bottom: 10px;
    }

    optgroup {
      font-weight: 600;
      font-style: normal;
    }

    option {
      font-weight: normal;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding-top: 20px;
      border-top: 1px solid #eee;
      margin-top: 20px;
    }

    .btn {
      padding: 10px 20px;
      border-radius: 5px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: none;
    }

    .btn span {
      font-size: 16px;
    }

    .btn-primary {
      background-color: var(--primary-color);
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #e88a2e;
      transform: translateY(-1px);
    }

    .btn-primary:disabled {
      background-color: #ccc;
      cursor: not-allowed;
      opacity: 0.6;
    }

    .btn-secondary {
      background-color: #f0f0f0;
      color: var(--text-dark);
      border: 1px solid #ddd;
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
    }

    .btn-sm {
      padding: 6px 12px;
      font-size: 13px;
    }

    .btn-icon {
      width: 32px;
      height: 32px;
      padding: 0;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
    }

    .btn-icon:hover {
      background-color: rgba(0, 0, 0, 0.05);
    }

    .btn-icon.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    /* Advanced features styling */
    .subsection {
      margin-bottom: 24px;
      padding: 16px;
      background-color: white;
      border-radius: 6px;
      border: 1px solid #e8e8e8;
    }

    .subsection h4 {
      margin-top: 0;
      margin-bottom: 12px;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-dark);
    }

    .input-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .input-item {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .input-item .form-control {
      flex: 1;
    }

    .checkbox-group {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }

    .checkbox-group input[type="checkbox"] {
      width: auto;
      margin: 0;
      cursor: pointer;
    }

    .checkbox-group label {
      margin: 0;
      cursor: pointer;
      font-weight: 500;
      color: var(--text-dark);
    }

    .until-condition-form {
      margin-top: 16px;
      padding: 16px;
      background-color: #f9f9f9;
      border-radius: 6px;
      border: 1px solid #e0e0e0;
    }

    .conditional-form {
      margin-top: 16px;
      padding: 16px;
      background-color: #f9f9f9;
      border-radius: 6px;
      border: 1px solid #e0e0e0;
    }

    .radio-group-inline {
      display: flex;
      gap: 16px;
      margin-top: 8px;
    }

    .radio-option {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .radio-option input[type="radio"] {
      width: auto;
      margin: 0;
      cursor: pointer;
    }

    .radio-option label {
      margin: 0;
      cursor: pointer;
      font-weight: normal;
      font-size: 14px;
    }

    .conditions-list {
      margin-top: 16px;
    }

    .conditions-list > label {
      display: block;
      margin-bottom: 12px;
      font-weight: 600;
      font-size: 14px;
    }

    .condition-item {
      margin-bottom: 8px;
    }

    .condition-row {
      display: grid;
      grid-template-columns: 1fr 120px 1fr 40px;
      gap: 8px;
      align-items: center;
    }
  `]
})
export class ObjectFieldFormModalComponent implements OnInit, OnChanges {
  readonly isOpen = input.required<boolean>();
  readonly fieldToEdit = input<ObjectField | null>(null);
  readonly currentObjectName = input<string>('');
  readonly save = output<Partial<ObjectField>>();
  readonly cancel = output<void>();

  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly parserContext = inject(ParserContextService);

  readonly loadingReferences = signal(false);
  readonly availableEnums = signal<string[]>([]);
  readonly availableBitfields = signal<string[]>([]);
  readonly availableObjects = signal<string[]>([]);

  useCustomScope = false;

  formData: any = {
    name: '',
    offset: 0,
    description: '',
    type: '',
    size: null,
    notes: '',
    reference_type: '',
    element_type: '',
    reference_scope: '',
    inputs_str: '',
    additional_inputs_str: '',
    conditional_fields_str: '',
    until_condition_str: ''
  };

  // Advanced features signals
  readonly showAdvanced = signal(false);
  readonly inputsList = signal<string[]>([]);
  readonly additionalInputsList = signal<string[]>([]);
  readonly conditionalFieldsList = signal<any[]>([]);
  
  hasUntilCondition = false;
  untilConditionData: any = {
    type: '',
    indicator: '',
    operator: '',
    value: '',
    minus: ''
  };

  hasConditionalFields = false;
  conditionalLogic = 'AND';

  ngOnInit() {
    this.loadAvailableReferences();
    this.resetForm();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['fieldToEdit'] || changes['isOpen']) {
      this.resetForm();
    }
  }

  loadAvailableReferences() {
    const parserName = this.parserContext.getParserName();
    if (!parserName) {
      console.warn('No parser selected - cannot load references');
      return;
    }

    this.loadingReferences.set(true);

    // Load all available enums, bitfields, and objects for this parser
    this.enumService.getEnums(parserName).subscribe({
      next: (enums) => {
        this.availableEnums.set(enums.map(e => e.name));
      },
      error: (err) => console.error('Error loading enums:', err)
    });

    this.bitfieldService.getBitfields(parserName).subscribe({
      next: (bitfields) => {
        this.availableBitfields.set(bitfields.map(b => b.bitfield_name));
      },
      error: (err) => console.error('Error loading bitfields:', err)
    });

    this.objectService.getObjects(parserName).subscribe({
      next: (objects) => {
        this.availableObjects.set(objects);
        this.loadingReferences.set(false);
      },
      error: (err) => {
        console.error('Error loading objects:', err);
        this.loadingReferences.set(false);
      }
    });
  }

  resetForm() {
    const field = this.fieldToEdit();
    if (field) {
      this.formData = {
        name: field.name || '',
        offset: field.offset || 0,
        description: field.description || '',
        type: field.type || '',
        size: field.size || null,
        notes: field.notes || '',
        reference_type: field.reference_type || '',
        element_type: field.element_type || '',
        reference_scope: field.reference_scope || '',
        inputs_str: field.inputs ? JSON.stringify(field.inputs) : '',
        additional_inputs_str: field.additional_inputs ? JSON.stringify(field.additional_inputs) : '',
        conditional_fields_str: field.conditional_fields ? JSON.stringify(field.conditional_fields) : '',
        until_condition_str: field.until_condition ? JSON.stringify(field.until_condition) : ''
      };

      // Load advanced features from existing field
      if (field.inputs && Array.isArray(field.inputs)) {
        this.inputsList.set(field.inputs);
      } else {
        this.inputsList.set([]);
      }

      if (field.additional_inputs && Array.isArray(field.additional_inputs)) {
        this.additionalInputsList.set(field.additional_inputs);
      } else {
        this.additionalInputsList.set([]);
      }

      if (field.conditional_fields) {
        this.hasConditionalFields = true;
        if (typeof field.conditional_fields === 'object') {
          this.conditionalLogic = field.conditional_fields.logic || 'AND';
          this.conditionalFieldsList.set(field.conditional_fields.conditions || []);
        } else {
          this.conditionalFieldsList.set([]);
        }
        this.showAdvanced.set(true);
      } else {
        this.hasConditionalFields = false;
        this.conditionalFieldsList.set([]);
        this.conditionalLogic = 'AND';
      }

      if (field.until_condition) {
        this.hasUntilCondition = true;
        this.untilConditionData = { ...field.until_condition };
        this.showAdvanced.set(true);
      } else {
        this.hasUntilCondition = false;
        this.untilConditionData = {
          type: '',
          indicator: '',
          operator: '',
          value: '',
          minus: ''
        };
      }
    } else {
      // Creating new field
      this.formData = {
        name: '',
        offset: 0,
        description: '',
        type: '',
        size: null,
        notes: '',
        reference_type: '',
        element_type: '',
        reference_scope: '',
        inputs_str: '',
        additional_inputs_str: '',
        conditional_fields_str: '',
        until_condition_str: ''
      };

      // Reset advanced features
      this.inputsList.set([]);
      this.additionalInputsList.set([]);
      this.conditionalFieldsList.set([]);
      this.hasUntilCondition = false;
      this.hasConditionalFields = false;
      this.conditionalLogic = 'AND';
      this.untilConditionData = {
        type: '',
        indicator: '',
        operator: '',
        value: '',
        minus: ''
      };
      this.showAdvanced.set(false);
    }
  }

  isReferenceType(type: string): boolean {
    return type === 'enum' || type === 'bitfield' || type === 'object';
  }

  getAvailableReferences(): string[] {
    const type = this.formData.type;
    
    if (type === 'enum') {
      return this.availableEnums();
    } else if (type === 'bitfield') {
      return this.availableBitfields();
    } else if (type === 'object') {
      // Filter out current object to prevent self-reference
      const currentObject = this.currentObjectName();
      return this.availableObjects().filter(o => o !== currentObject);
    }
    
    return [];
  }

  getListReferenceOptions(): string[] {
    const elementType = this.formData.element_type;
    
    if (elementType === 'enum') {
      return this.availableEnums();
    } else if (elementType === 'bitfield') {
      return this.availableBitfields();
    } else if (elementType === 'object') {
      const currentObject = this.currentObjectName();
      return this.availableObjects().filter(o => o !== currentObject);
    }
    
    return [];
  }

  onTypeChange() {
    // Reset dependent fields when type changes
    this.formData.size = null;
    this.formData.reference_type = '';
    this.formData.element_type = '';
    this.formData.reference_scope = '';
    this.useCustomScope = false;
  }

  onElementTypeChange() {
    // Reset reference when element type changes
    this.formData.reference_type = '';
    this.useCustomScope = false;
  }

  onReferenceSelected() {
    // When a reference is selected, by default inherit its scope
    if (!this.useCustomScope) {
      this.formData.reference_scope = '';
    }
  }

  parseJSON(jsonStr: string): any {
    if (!jsonStr || !jsonStr.trim()) {
      return null;
    }
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      console.warn('Invalid JSON:', jsonStr, e);
      return null;
    }
  }

  // Advanced features methods
  toggleAdvanced(event: Event) {
    event.preventDefault();
    this.showAdvanced.set(!this.showAdvanced());
  }

  // Input management
  addInput() {
    const currentInputs = [...this.inputsList()];
    currentInputs.push('');
    this.inputsList.set(currentInputs);
  }

  removeInput(index: number) {
    const currentInputs = [...this.inputsList()];
    currentInputs.splice(index, 1);
    this.inputsList.set(currentInputs);
  }

  addAdditionalInput() {
    const currentInputs = [...this.additionalInputsList()];
    currentInputs.push('');
    this.additionalInputsList.set(currentInputs);
  }

  removeAdditionalInput(index: number) {
    const currentInputs = [...this.additionalInputsList()];
    currentInputs.splice(index, 1);
    this.additionalInputsList.set(currentInputs);
  }

  // Until condition management
  onUntilConditionToggle() {
    if (!this.hasUntilCondition) {
      // Clear the data when disabled
      this.untilConditionData = {
        type: '',
        indicator: '',
        operator: '',
        value: '',
        minus: ''
      };
    }
  }

  // Conditional fields management
  onConditionalFieldsToggle() {
    if (!this.hasConditionalFields) {
      // Clear the data when disabled
      this.conditionalFieldsList.set([]);
      this.conditionalLogic = 'AND';
    } else if (this.conditionalFieldsList().length === 0) {
      // Add first condition
      this.addCondition();
    }
  }

  addCondition() {
    const currentConditions = [...this.conditionalFieldsList()];
    currentConditions.push({
      indicator: '',
      operator: '',
      value: ''
    });
    this.conditionalFieldsList.set(currentConditions);
  }

  removeCondition(index: number) {
    const currentConditions = [...this.conditionalFieldsList()];
    currentConditions.splice(index, 1);
    this.conditionalFieldsList.set(currentConditions);
  }

  onSubmit() {
    // Build the field data object
    const data: Partial<ObjectField> = {
      name: this.formData.name,
      offset: Number(this.formData.offset),
      type: this.formData.type
    };

    // Add optional basic fields
    if (this.formData.description && this.formData.description.trim()) {
      data.description = this.formData.description;
    }

    if (this.formData.notes && this.formData.notes.trim()) {
      data.notes = this.formData.notes;
    }

    if (this.formData.size) {
      data.size = Number(this.formData.size);
    }

    // Add reference fields if applicable
    if (this.formData.reference_type) {
      data.reference_type = this.formData.reference_type;
    }

    if (this.formData.element_type) {
      data.element_type = this.formData.element_type;
    }

    // Only include reference_scope if user explicitly customized it
    if (this.useCustomScope && this.formData.reference_scope && this.formData.reference_scope.trim()) {
      data.reference_scope = this.formData.reference_scope;
    }

    // Add advanced features from structured data
    const filteredInputs = this.inputsList().filter(input => input.trim() !== '');
    if (filteredInputs.length > 0) {
      data.inputs = filteredInputs;
    }

    const filteredAdditionalInputs = this.additionalInputsList().filter(input => input.trim() !== '');
    if (filteredAdditionalInputs.length > 0) {
      data.additional_inputs = filteredAdditionalInputs;
    }

    if (this.hasConditionalFields && this.conditionalFieldsList().length > 0) {
      data.conditional_fields = {
        logic: this.conditionalLogic,
        conditions: this.conditionalFieldsList()
      };
    }

    if (this.hasUntilCondition && this.untilConditionData.type) {
      data.until_condition = { ...this.untilConditionData };
    }

    // Include ID if editing
    if (this.fieldToEdit()) {
      data.id = this.fieldToEdit()!.id;
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}

