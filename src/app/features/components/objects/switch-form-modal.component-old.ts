import { Component, input, output, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../shared/modal.component/modal.component';
import { SwitchService, Switch, SwitchDependency, SwitchOption, SwitchDefaultAction } from '../../../services/switch.service';
import { EnumService } from '../../../services/enum.service';
import { ObjectService } from '../../../services/object.service';
import { BitfieldService } from '../../../services/bitfield.service';

@Component({
  selector: 'app-switch-form-modal-old',
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="switchToEdit() ? 'Edit Switch' : 'Add Switch'"
      (close)="onCancel()">
      
      <div class="switch-form">
        <!-- Step Indicator -->
        <div class="step-indicator">
          <div class="step" [class.active]="currentStep() === 1" [class.completed]="currentStep() > 1">
            <div class="step-number">1</div>
            <div class="step-label">Basic Info</div>
          </div>
          <div class="step-line"></div>
          <div class="step" [class.active]="currentStep() === 2" [class.completed]="currentStep() > 2">
            <div class="step-number">2</div>
            <div class="step-label">Dependencies</div>
          </div>
          <div class="step-line"></div>
          <div class="step" [class.active]="currentStep() === 3">
            <div class="step-number">3</div>
            <div class="step-label">Options</div>
          </div>
        </div>

        <!-- Step 1: Basic Info -->
        @if (currentStep() === 1) {
          <div class="form-section">
            <h3>Switch Information</h3>
            
            <div class="form-group">
              <label for="switch_name">Switch Name *</label>
              <input 
                type="text" 
                id="switch_name"
                [(ngModel)]="formData.name"
                class="form-control"
                placeholder="e.g., ProtocolTypeSwitch"
                required>
              <small class="help-text">A descriptive name for this switch</small>
            </div>

            <div class="form-group">
              <label>
                <input type="checkbox" [(ngModel)]="hasUntilCondition">
                Add Until Condition
              </label>
              <small class="help-text">Stop parsing when a condition is met</small>
            </div>
          </div>
        }

        <!-- Step 2: Dependencies -->
        @if (currentStep() === 2) {
          <div class="form-section">
            <h3>Switch Dependency</h3>
            <p class="section-description">
              Select the enum that will determine which path to take
            </p>

            <div class="form-group">
              <label for="dep_enum">Enum Reference *</label>
              <select 
                id="dep_enum"
                [(ngModel)]="selectedDependencyEnum"
                (change)="onDependencyEnumChange()"
                class="form-control">
                <option value="">-- Select Enum --</option>
                @for (enum of availableEnums(); track enum.name) {
                  <option [value]="enum.name">{{ enum.name }}</option>
                }
              </select>
            </div>

            @if (selectedDependencyEnum) {
              <div class="dependency-preview">
                <h4>Dependency Configuration</h4>
                <div class="preview-item">
                  <strong>Name:</strong> {{ dependencyName }}
                </div>
                <div class="preview-item">
                  <strong>Type:</strong> enum
                </div>
                <div class="preview-item">
                  <strong>Reference:</strong> {{ selectedDependencyEnum }}
                </div>
              </div>
            }
          </div>
        }

        <!-- Step 3: Options -->
        @if (currentStep() === 3) {
          <div class="form-section">
            <h3>Switch Options</h3>
            <p class="section-description">
              Define what to parse for each enum value
            </p>

            @if (selectedDependencyEnum && enumValues().length > 0) {
              <div class="options-list">
                @for (enumValue of enumValues(); track enumValue) {
                  <div class="option-card">
                    <div class="option-header">
                      <strong>When value = {{ enumValue }}</strong>
                    </div>
                    
                    <div class="option-body">
                      <div class="form-row">
                        <div class="form-group">
                          <label>Action Type</label>
                          <select 
                            [(ngModel)]="getOption(enumValue).action_type"
                            (change)="onActionTypeChange(enumValue)"
                            class="form-control">
                            <option value="">-- Select Type --</option>
                            <option value="object">Parse Object</option>
                            <option value="enum">Read Enum</option>
                            <option value="bitfield">Read Bitfield</option>
                            <option value="int">Read Integer</option>
                            <option value="bytes">Read Bytes</option>
                            <option value="string">Read String</option>
                            <option value="list">Read List</option>
                          </select>
                        </div>

                        <div class="form-group">
                          <label>Action Name</label>
                          <input 
                            type="text"
                            [(ngModel)]="getOption(enumValue).action_name"
                            class="form-control"
                            placeholder="Field name">
                        </div>
                      </div>

                      @if (needsReference(getOption(enumValue).action_type)) {
                        <div class="form-group">
                          <label>Reference {{ getReferenceLabel(getOption(enumValue).action_type) }}</label>
                          <select 
                            [(ngModel)]="getOption(enumValue).reference_type"
                            class="form-control">
                            <option value="">-- Select {{ getReferenceLabel(getOption(enumValue).action_type) }} --</option>
                            @for (ref of getReferenceOptions(getOption(enumValue).action_type); track ref) {
                              <option [value]="ref">{{ ref }}</option>
                            }
                          </select>
                        </div>
                      }

                      @if (needsSize(getOption(enumValue).action_type)) {
                        <div class="form-group">
                          <label>Size (bytes)</label>
                          <input 
                            type="number"
                            [(ngModel)]="getOption(enumValue).action_size"
                            class="form-control"
                            min="1">
                        </div>
                      }

                      <div class="form-group">
                        <label>Description (optional)</label>
                        <input 
                          type="text"
                          [(ngModel)]="getOption(enumValue).action_description"
                          class="form-control"
                          placeholder="Optional description">
                      </div>
                    </div>
                  </div>
                }
              </div>

              <!-- Default Action -->
              <div class="default-action-section">
                <h4>Default Action</h4>
                <p class="help-text">What to parse if no option matches</p>
                
                <div class="form-row">
                  <div class="form-group">
                    <label>Action Type</label>
                    <select 
                      [(ngModel)]="defaultAction.type"
                      (change)="onDefaultActionTypeChange()"
                      class="form-control">
                      <option value="">-- None (Skip) --</option>
                      <option value="object">Parse Object</option>
                      <option value="enum">Read Enum</option>
                      <option value="bitfield">Read Bitfield</option>
                      <option value="int">Read Integer</option>
                      <option value="bytes">Read Bytes</option>
                    </select>
                  </div>

                  @if (defaultAction.type) {
                    <div class="form-group">
                      <label>Action Name</label>
                      <input 
                        type="text"
                        [(ngModel)]="defaultAction.name"
                        class="form-control"
                        placeholder="Field name">
                    </div>
                  }
                </div>

                @if (defaultAction.type && needsReference(defaultAction.type)) {
                  <div class="form-group">
                    <label>Reference {{ getReferenceLabel(defaultAction.type) }}</label>
                    <select 
                      [(ngModel)]="defaultAction.reference_type"
                      class="form-control">
                      <option value="">-- Select {{ getReferenceLabel(defaultAction.type) }} --</option>
                      @for (ref of getReferenceOptions(defaultAction.type); track ref) {
                        <option [value]="ref">{{ ref }}</option>
                      }
                    </select>
                  </div>
                }
              </div>
            } @else {
              <div class="empty-state">
                <p>Please go back and select an enum to define options</p>
              </div>
            }
          </div>
        }

        <!-- Navigation Buttons -->
        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            Cancel
          </button>
          
          <div class="navigation-buttons">
            @if (currentStep() > 1) {
              <button type="button" class="btn btn-secondary" (click)="previousStep()">
                ← Previous
              </button>
            }
            
            @if (currentStep() < 3) {
              <button 
                type="button" 
                class="btn btn-primary" 
                (click)="nextStep()"
                [disabled]="!canProceed()">
                Next →
              </button>
            } @else {
              <button 
                type="button" 
                class="btn btn-primary" 
                (click)="onSubmit()"
                [disabled]="!isValid()">
                {{ switchToEdit() ? 'Update' : 'Create' }} Switch
              </button>
            }
          </div>
        </div>
      </div>
    </app-modal>
  `,
  styles: [`
    .switch-form {
      padding: 20px;
    }

    .step-indicator {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 40px;
      padding: 20px 0;
      border-bottom: 2px solid #e0e0e0;
    }

    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .step-number {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: #e0e0e0;
      color: #666;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 600;
      font-size: 16px;
      transition: all 0.3s;
    }

    .step.active .step-number {
      background: var(--primary-color);
      color: white;
    }

    .step.completed .step-number {
      background: #4caf50;
      color: white;
    }

    .step-label {
      font-size: 12px;
      color: #666;
      font-weight: 500;
    }

    .step.active .step-label {
      color: var(--primary-color);
      font-weight: 600;
    }

    .step-line {
      width: 80px;
      height: 2px;
      background: #e0e0e0;
      margin: 0 16px;
    }

    .form-section {
      margin-bottom: 24px;
    }

    .form-section h3 {
      font-size: 20px;
      margin-bottom: 8px;
      color: var(--text-dark);
    }

    .section-description {
      color: var(--text-light);
      margin-bottom: 24px;
      font-size: 14px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      font-weight: 500;
      color: var(--text-dark);
      font-size: 14px;
    }

    .form-control {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      font-size: 14px;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(255, 153, 51, 0.1);
    }

    .help-text {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      color: var(--text-light);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .dependency-preview {
      background: #f9f9f9;
      padding: 16px;
      border-radius: 6px;
      border-left: 3px solid var(--primary-color);
      margin-top: 16px;
    }

    .dependency-preview h4 {
      font-size: 14px;
      margin-bottom: 12px;
      color: var(--text-dark);
    }

    .preview-item {
      margin-bottom: 8px;
      font-size: 13px;
      color: #666;
    }

    .preview-item strong {
      color: var(--text-dark);
      margin-right: 8px;
    }

    .options-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
      margin-bottom: 24px;
      max-height: 400px;
      overflow-y: auto;
    }

    .option-card {
      border: 1px solid var(--border-color);
      border-radius: 6px;
      overflow: hidden;
    }

    .option-header {
      background: #f5f5f5;
      padding: 12px 16px;
      border-bottom: 1px solid var(--border-color);
    }

    .option-body {
      padding: 16px;
    }

    .default-action-section {
      background: #fff9f0;
      padding: 20px;
      border-radius: 6px;
      border: 2px dashed var(--primary-color);
      margin-top: 24px;
    }

    .default-action-section h4 {
      margin-bottom: 8px;
      color: var(--text-dark);
    }

    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: var(--text-light);
    }

    .form-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 32px;
      padding-top: 20px;
      border-top: 1px solid var(--border-color);
    }

    .navigation-buttons {
      display: flex;
      gap: 12px;
    }

    .btn {
      padding: 10px 24px;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      border: none;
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
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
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
    until_condition: null
  };

  options: Map<string, any> = new Map();
  defaultAction: any = {
    type: '',
    name: '',
    reference_type: ''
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
    
    this.enumService.getEnums(parser).subscribe(enums => {
      this.availableEnums.set(enums);
    });

    this.objectService.getObjects(parser).subscribe(objects => {
      this.availableObjects.set(objects);
    });

    this.bitfieldService.getBitfields(parser).subscribe(bitfields => {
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
        until_condition: sw.until_condition || null
      };
      // TODO: Load existing dependencies and options
    } else {
      this.formData = {
        name: '',
        until_condition: null
      };
    }
  }

  onDependencyEnumChange() {
    if (this.selectedDependencyEnum) {
      this.dependencyName = this.selectedDependencyEnum + '_field';
      
      // Load enum values - need to fetch them from the backend
      const selectedEnum = this.availableEnums().find(e => e.name === this.selectedDependencyEnum);
      if (selectedEnum && selectedEnum.id) {
        // Fetch enum values from the backend
        this.switchService.getEnumValues(selectedEnum.id).subscribe({
          next: (values: any[]) => {
            // Extract field_name from enum values
            const enumValueNames = values.map((v: any) => v.field_name);
            this.enumValues.set(enumValueNames);
            
            // Initialize options for each enum value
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
                  reference_scope: ''
                });
              }
            });
          },
          error: (err) => {
            console.error('Failed to load enum values:', err);
            this.enumValues.set([]);
          }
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
        reference_scope: ''
      });
    }
    return this.options.get(enumValue);
  }

  onActionTypeChange(enumValue: string) {
    const option = this.getOption(enumValue);
    // Clear reference when type changes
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
    if (type === 'object') return this.availableObjects().map(o => o.name);
    if (type === 'enum') return this.availableEnums().map(e => e.name);
    if (type === 'bitfield') return this.availableBitfields().map(b => b.name);
    if (type === 'list') return ['object', 'enum', 'bitfield', 'int', 'bytes'];
    return [];
  }

  nextStep() {
    if (this.canProceed()) {
      this.currentStep.update(s => s + 1);
    }
  }

  previousStep() {
    this.currentStep.update(s => Math.max(1, s - 1));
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
    
    // At least one option should be defined
    for (const option of this.options.values()) {
      if (option.action_type && option.action_name) {
        return true;
      }
    }
    
    return false;
  }

  onSubmit() {
    const switchData: any = {
      name: this.formData.name,
      until_condition: this.hasUntilCondition ? this.formData.until_condition : null,
      dependency: {
        name: this.dependencyName,
        type: 'enum',
        reference_type: this.selectedDependencyEnum,
        reference_scope: this.parserName()
      },
      options: Array.from(this.options.values()).filter(opt => opt.action_type && opt.action_name),
      default_action: this.defaultAction.type ? this.defaultAction : null
    };

    this.save.emit(switchData);
  }

  onCancel() {
    this.cancel.emit();
  }
}

