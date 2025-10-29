import { Component, input, output, effect, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ObjectEntity } from '../../../models/object.model';
import { ParserContextService } from '../../../services/parser-context.service';

@Component({
  selector: 'app-object-form-modal-old',
  imports: [CommonModule, FormsModule],
  template: `
    @if (isOpen()) {
      <div class="modal-overlay" (click)="onCancel()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <div class="tabs">
              <button 
                class="tab" 
                [class.active]="activeTab() === 'object'"
                (click)="activeTab.set('object')">
                Add Object
              </button>
              <button 
                class="tab" 
                [class.active]="activeTab() === 'direct-field'"
                (click)="activeTab.set('direct-field')">
                Add Direct Field
              </button>
            </div>
            <button class="close-btn" (click)="onCancel()">×</button>
          </div>

          <form (ngSubmit)="onSubmit()" #objectForm="ngForm">
            @if (activeTab() === 'object') {
              <!-- Add Object Tab -->
              <div class="modal-body">
                <div class="form-group">
                  <label for="name">Object Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    [(ngModel)]="formData.name"
                    required
                    class="form-control"
                    placeholder="Enter object name">
                </div>

                <div class="form-group">
                  <label for="reference">Object Reference</label>
                  <input
                    type="text"
                    id="reference"
                    name="reference"
                    [(ngModel)]="formData.reference"
                    class="form-control"
                    placeholder="String">
                </div>

                <div class="form-group">
                  <label for="note">Object Note</label>
                  <input
                    type="text"
                    id="note"
                    name="note"
                    [(ngModel)]="formData.note"
                    class="form-control"
                    placeholder="String">
                </div>

                <div class="form-group">
                  <label for="scope">Object Scope *</label>
                  <select
                    id="scope"
                    name="scope"
                    [(ngModel)]="formData.scope"
                    required
                    class="form-control">
                    <option value="">Select scope</option>
                    @for (scope of getAvailableScopes(); track scope) {
                      <option [value]="scope">{{ scope }}</option>
                    }
                    @if (getAvailableScopes().length === 0) {
                      <option disabled>No scopes defined in parser</option>
                    }
                  </select>
                  <small class="help-text">Scope for organizing related objects. Manage scopes in the parser settings.</small>
                </div>

                <div class="form-group">
                  <label>Logging Options</label>
                  <div class="checkbox-group">
                    <label class="checkbox-label">
                      <input
                        type="checkbox"
                        name="log_independently"
                        [(ngModel)]="formData.log_independently">
                      Log Independently
                    </label>
                    <label class="checkbox-label">
                      <input
                        type="checkbox"
                        name="log_with_parent"
                        [(ngModel)]="formData.log_with_parent">
                      Log With Parent
                    </label>
                  </div>
                </div>

                <div class="form-group">
                  <label for="endianness">Endianness</label>
                  <select
                    id="endianness"
                    name="endianness"
                    [(ngModel)]="formData.endianness"
                    class="form-control">
                    <option value="">Select endianness</option>
                    <option value="big">Big Endian</option>
                    <option value="little">Little Endian</option>
                  </select>
                </div>
              </div>
            } @else {
              <!-- Add Direct Field Tab -->
              <div class="modal-body">
                <div class="form-group">
                  <label for="field_reference">Direct Field Reference *</label>
                  <input
                    type="text"
                    id="field_reference"
                    name="field_reference"
                    [(ngModel)]="directFieldData.reference"
                    required
                    class="form-control"
                    placeholder="String">
                </div>

                <div class="form-group">
                  <label for="field_note">Direct Field Note</label>
                  <input
                    type="text"
                    id="field_note"
                    name="field_note"
                    [(ngModel)]="directFieldData.note"
                    class="form-control"
                    placeholder="String">
                </div>

                <div class="form-group">
                  <label for="field_type">Direct Field Type *</label>
                  <select
                    id="field_type"
                    name="field_type"
                    [(ngModel)]="directFieldData.type"
                    required
                    class="form-control">
                    <option value="">Select</option>
                    <option value="unsigned_integer">Unsigned Integer</option>
                    <option value="integer">Integer</option>
                    <option value="bytes">Bytes</option>
                    <option value="float">Float Value</option>
                    <option value="void">Void</option>
                    <option value="list">List</option>
                  </select>
                </div>
              </div>
            }

            <div class="modal-footer">
              <button 
                type="button" 
                class="btn btn-secondary"
                (click)="onCancel()">
                <span>✕</span> Cancel
              </button>
              <button 
                type="submit"
                class="btn btn-primary"
                [disabled]="!objectForm.form.valid">
                <span>✓</span> Save
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal-content {
      background: white;
      border-radius: 8px;
      width: 90%;
      max-width: 600px;
      max-height: 90vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px 0;
      border-bottom: 1px solid var(--border-color);
    }

    .tabs {
      display: flex;
      gap: 0;
      flex: 1;
    }

    .tab {
      padding: 12px 24px;
      border: none;
      background: none;
      font-size: 16px;
      color: var(--text-light);
      cursor: pointer;
      border-bottom: 3px solid transparent;
      transition: all 0.2s;
      font-weight: 500;
    }

    .tab:hover {
      color: var(--text-dark);
      background-color: rgba(0, 0, 0, 0.02);
    }

    .tab.active {
      color: var(--text-dark);
      border-bottom-color: var(--primary-color);
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 28px;
      color: var(--text-light);
      cursor: pointer;
      padding: 0;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: all 0.2s;
    }

    .close-btn:hover {
      background-color: rgba(0, 0, 0, 0.05);
      color: var(--text-dark);
    }

    .modal-body {
      padding: 24px;
      overflow-y: auto;
      flex: 1;
    }

    .form-group {
      margin-bottom: 20px;
    }

    .form-group label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: var(--text-dark);
      font-size: 14px;
    }

    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 2px solid var(--border-color);
      border-radius: 6px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-color);
    }

    .checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 400;
      cursor: pointer;
    }

    .checkbox-label input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
      padding: 16px 24px;
      border-top: 1px solid var(--border-color);
    }

    .btn {
      padding: 10px 20px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
      border: none;
    }

    .btn-secondary {
      background-color: #f5f5f5;
      color: var(--text-dark);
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
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class ObjectFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly objectToEdit = input<ObjectEntity | null>(null);
  readonly save = output<{ type: 'object' | 'direct-field', data: any }>();
  readonly cancel = output<void>();

  private readonly parserContext = inject(ParserContextService);
  readonly activeTab = signal<'object' | 'direct-field'>('object');

  formData: any = {
    name: '',
    reference: '',
    note: '',
    scope: 'general',
    log_independently: false,
    log_with_parent: false,
    endianness: ''
  };

  directFieldData: any = {
    reference: '',
    note: '',
    type: ''
  };

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.resetForm();
      }
    });
  }

  ngOnInit() {
    this.resetForm();
  }

  resetForm() {
    const object = this.objectToEdit();
    if (object) {
      this.formData = {
        name: object.name || '',
        reference: object.reference || '',
        note: object.note || '',
        scope: object.scope || 'general',
        log_independently: object.log_independently ?? false,
        log_with_parent: object.log_with_parent ?? false,
        endianness: object.endianness || ''
      };
      this.activeTab.set('object');
    } else {
      this.formData = {
        name: '',
        reference: '',
        note: '',
        scope: 'general',
        log_independently: false,
        log_with_parent: false,
        endianness: ''
      };
      this.directFieldData = {
        reference: '',
        note: '',
        type: ''
      };
    }
  }

  onSubmit() {
    if (this.activeTab() === 'object') {
      const data: Partial<ObjectEntity> = {
        name: this.formData.name,
        scope: this.formData.scope,
        log_independently: this.formData.log_independently,
        log_with_parent: this.formData.log_with_parent
      };

      if (this.formData.reference && this.formData.reference.trim()) {
        data.reference = this.formData.reference;
      }

      if (this.formData.note && this.formData.note.trim()) {
        data.note = this.formData.note;
      }

      if (this.formData.endianness) {
        data.endianness = this.formData.endianness as 'big' | 'little';
      }

      this.save.emit({ type: 'object', data });
    } else {
      const data: any = {
        reference: this.directFieldData.reference,
        type: this.directFieldData.type
      };

      if (this.directFieldData.note && this.directFieldData.note.trim()) {
        data.note = this.directFieldData.note;
      }

      this.save.emit({ type: 'direct-field', data });
    }
  }

  onCancel() {
    this.cancel.emit();
  }

  getAvailableScopes(): string[] {
    const parser = this.parserContext.getParser();
    return parser?.scope && parser.scope.length > 0 ? parser.scope : ['general'];
  }
}

