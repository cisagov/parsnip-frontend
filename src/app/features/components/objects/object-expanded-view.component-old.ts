import { Component, input, output, effect, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectEntity, ObjectField } from '../../../models/object.model';
import { ObjectService } from '../../../services/object.service';
import { SwitchService, Switch } from '../../../services/switch.service';
import { ObjectFieldFormModalComponent } from './object-field-form-modal.component-old';
import { SwitchFormModalComponent } from './switch-form-modal.component-old';

import { ObjectFieldBulkImportModalComponent } from './object-field-bulk-import-modal.component-old';

@Component({
  selector: 'app-object-expanded-view-old',
  imports: [CommonModule, ObjectFieldFormModalComponent, SwitchFormModalComponent, ObjectFieldBulkImportModalComponent],
  template: `
    @if (isOpen() && object()) {
      <div class="expanded-overlay">
        <div class="expanded-content">
          <div class="expanded-header">
            <h2>{{ object()!.name }}</h2>
            <button class="close-btn" (click)="onClose()" title="Close">
              <span>↙</span> Collapse
            </button>
          </div>

          <div class="expanded-body">
            <div class="object-info">
              <div class="info-item">
                <strong>Reference:</strong> 
                <span>{{ object()!.reference || 'N/A' }}</span>
              </div>
              @if (object()!.note) {
                <div class="info-item">
                  <strong>Note:</strong> 
                  <span>{{ object()!.note }}</span>
                </div>
              }
              <div class="info-item">
                <strong>Scope:</strong> 
                <span>{{ object()!.scope }}</span>
              </div>
              <div class="info-item">
                <strong>Log Independently:</strong> 
                <span>{{ object()!.log_independently ? 'Yes' : 'No' }}</span>
              </div>
              <div class="info-item">
                <strong>Log With Parent:</strong> 
                <span>{{ object()!.log_with_parent ? 'Yes' : 'No' }}</span>
              </div>
              @if (object()!.endianness) {
                <div class="info-item">
                  <strong>Endianness:</strong> 
                  <span>{{ object()!.endianness === 'big' ? 'Big Endian' : 'Little Endian' }}</span>
                </div>
              }
            </div>

            <div class="fields-section">
              <div class="section-header">
                <h3>Object Fields ({{ fields().length }})</h3>
                <div class="header-actions">
                  <button class="btn btn-sm btn-secondary" (click)="onBulkImportFields()">
                    ⬆ Bulk Import
                  </button>
                  <button class="btn btn-sm btn-primary" (click)="onAddField()">
                    + Add Field
                  </button>
                </div>
              </div>

              <app-object-field-form-modal-old
                [isOpen]="showFieldModal()"
                [fieldToEdit]="editingField()"
                [currentObjectName]="object()?.name || ''"
                (save)="onSaveField($event)"
                (cancel)="onCancelFieldForm()" />

              <app-object-field-bulk-import-modal-old
                [isOpen]="showBulkImportModal()"
                (save)="onSaveBulkImportFields($event)"
                (cancel)="onCancelBulkImport()" />

              @if (loadingFields()) {
                <div class="spinner"></div>
              } @else if (fields().length === 0) {
                <p class="empty-state">No fields defined yet. Click "Add Field" to create one.</p>
              } @else {
                <div class="table-container">
                  <table class="fields-table">
                    <thead>
                      <tr>
                        <th>Offset</th>
                        <th>Name</th>
                        <th>Description</th>
                        <th>Type</th>
                        <th>Size</th>
                        <th>Ref Type Scope</th>
                        <th>Element Type</th>
                        <th>Reference Type</th>
                        <th>Notes</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      @for (field of fields(); track field.id) {
                        <tr>
                          <td>{{ field.offset }}</td>
                          <td>{{ field.name }}</td>
                          <td>{{ field.description || '-' }}</td>
                          <td>{{ field.type }}</td>
                          <td>{{ field.size || '-' }}</td>
                          <td>{{ field.reference_scope || '-' }}</td>
                          <td>{{ field.element_type || '-' }}</td>
                          <td>{{ field.reference_type || '-' }}</td>
                          <td>{{ field.notes || '-' }}</td>
                          <td>
                            <div class="action-buttons">
                              <button 
                                class="btn-icon" 
                                (click)="onEditField(field)"
                                title="Edit">
                                <span>✎</span>
                              </button>
                              <button 
                                class="btn-icon danger" 
                                (click)="onDeleteField(field)"
                                title="Delete">
                                <span>🗑</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              }
            </div>

            <!-- Switches Section -->
            <div class="switches-section">
              <div class="section-header">
                <h3>Switches ({{ switches().length }})</h3>
                <button class="btn btn-sm btn-primary" (click)="onAddSwitch()">
                  + Add Switch
                </button>
              </div>

              <app-switch-form-modal-old
                [isOpen]="showSwitchModal()"
                [switchToEdit]="editingSwitch()"
                [parserName]="parserName()"
                [objectId]="object()?.id || 0"
                (save)="onSaveSwitch($event)"
                (cancel)="onCancelSwitchForm()" />

              @if (loadingSwitches()) {
                <div class="spinner"></div>
              } @else if (switches().length === 0) {
                <p class="empty-state">No switches defined yet. Switches enable conditional parsing based on enum values.</p>
              } @else {
                <div class="switches-list">
                  @for (sw of switches(); track sw.id) {
                    <div class="switch-card">
                      <div class="switch-header">
                        <div class="switch-title">
                          <span class="switch-icon">🔀</span>
                          <strong>{{ sw.name }}</strong>
                        </div>
                        <div class="switch-actions">
                          <button 
                            class="btn-icon" 
                            (click)="onEditSwitch(sw)"
                            title="Edit">
                            <span>✎</span>
                          </button>
                          <button 
                            class="btn-icon danger" 
                            (click)="onDeleteSwitch(sw)"
                            title="Delete">
                            <span>🗑</span>
                          </button>
                        </div>
                      </div>
                      <div class="switch-body">
                        <div class="switch-info">
                          <span class="label">Dependencies:</span>
                          @if (sw.dependencies && sw.dependencies.length > 0) {
                            <span class="value">{{ sw.dependencies.length }} dependency(ies)</span>
                          } @else {
                            <span class="value text-muted">None</span>
                          }
                        </div>
                        <div class="switch-info">
                          <span class="label">Options:</span>
                          @if (sw.options && sw.options.length > 0) {
                            <span class="value">{{ sw.options.length }} option(s)</span>
                          } @else {
                            <span class="value text-muted">None</span>
                          }
                        </div>
                        <div class="switch-info">
                          <span class="label">Default Action:</span>
                          @if (sw.default_action) {
                            <span class="value">{{ sw.default_action.type }} - {{ sw.default_action.name }}</span>
                          } @else {
                            <span class="value text-muted">None</span>
                          }
                        </div>
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .expanded-overlay {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      height: 60vh;
      background-color: white;
      box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
      z-index: 900;
      display: flex;
      flex-direction: column;
    }

    .expanded-content {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
    }

    .expanded-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 2px solid var(--border-color);
      background-color: #f9f9f9;
    }

    .expanded-header h2 {
      margin: 0;
      font-size: 24px;
      color: var(--text-dark);
    }

    .close-btn {
      background-color: white;
      border: 2px solid var(--border-color);
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      color: var(--text-dark);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .close-btn:hover {
      background-color: #f5f5f5;
      border-color: var(--primary-color);
    }

    .expanded-body {
      flex: 1;
      overflow-y: auto;
      padding: 24px;
    }

    .object-info {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
      padding: 20px;
      background-color: #f9f9f9;
      border-radius: 8px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .info-item strong {
      font-size: 12px;
      color: var(--text-light);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .info-item span {
      font-size: 14px;
      color: var(--text-dark);
    }

    .fields-section {
      margin-top: 24px;
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .section-header h3 {
      margin: 0;
      font-size: 18px;
      color: var(--text-dark);
    }

    .header-actions {
      display: flex;
      gap: 8px;
    }

    .btn-sm {
      padding: 8px 16px;
      font-size: 13px;
    }

    .btn-secondary {
      background-color: #f5f5f5;
      color: var(--text-dark);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover {
      background-color: #e0e0e0;
    }

    .table-container {
      overflow-x: auto;
      border: 1px solid var(--border-color);
      border-radius: 8px;
    }

    .fields-table {
      width: 100%;
      border-collapse: collapse;
      background-color: white;
      table-layout: auto;
      min-width: 1700px;
    }

    .fields-table thead {
      background-color: #f9f9f9;
    }

    .fields-table th {
      padding: 12px;
      text-align: left;
      font-weight: 600;
      font-size: 12px;
      color: var(--text-dark);
      border-bottom: 2px solid var(--border-color);
      white-space: nowrap;
    }

    .fields-table td {
      padding: 12px;
      font-size: 13px;
      color: var(--text-dark);
      border-bottom: 1px solid #f0f0f0;
    }

    .fields-table tbody tr:hover {
      background-color: #f9f9f9;
    }

    .fields-table th:nth-child(1),
    .fields-table td:nth-child(1) { min-width: 80px; width: 80px; }

    .fields-table th:nth-child(2),
    .fields-table td:nth-child(2) { min-width: 180px; }

    .fields-table th:nth-child(3),
    .fields-table td:nth-child(3) { min-width: 250px; }

    .fields-table th:nth-child(4),
    .fields-table td:nth-child(4) { min-width: 130px; }

    .fields-table th:nth-child(5),
    .fields-table td:nth-child(5) { min-width: 80px; width: 80px; }

    .fields-table th:nth-child(6),
    .fields-table td:nth-child(6) { min-width: 140px; }

    .fields-table th:nth-child(7),
    .fields-table td:nth-child(7) { min-width: 140px; }

    .fields-table th:nth-child(8),
    .fields-table td:nth-child(8) { min-width: 150px; }

    .fields-table th:nth-child(9),
    .fields-table td:nth-child(9) { min-width: 250px; }

    .fields-table th:nth-child(10),
    .fields-table td:nth-child(10) { min-width: 100px; width: 100px; }

    .action-buttons {
      display: flex;
      gap: 4px;
    }

    .btn-icon {
      width: 28px;
      height: 28px;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
      font-size: 14px;
    }

    .btn-icon:hover {
      background-color: rgba(0, 0, 0, 0.05);
    }

    .btn-icon.danger:hover {
      background-color: rgba(244, 67, 54, 0.1);
      color: var(--error-color);
    }

    .empty-state {
      text-align: center;
      color: var(--text-light);
      padding: 40px;
      font-style: italic;
    }

    .spinner {
      border: 3px solid #f3f3f3;
      border-top: 3px solid var(--primary-color);
      border-radius: 50%;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
      margin: 40px auto;
    }

    .switches-section {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 2px solid #e0e0e0;
    }

    .switches-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .switch-card {
      border: 1px solid var(--border-color);
      border-radius: 8px;
      overflow: hidden;
      background: white;
      transition: box-shadow 0.2s;
    }

    .switch-card:hover {
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .switch-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      background: #f9f9f9;
      border-bottom: 1px solid var(--border-color);
    }

    .switch-title {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 15px;
    }

    .switch-icon {
      font-size: 20px;
    }

    .switch-actions {
      display: flex;
      gap: 8px;
    }

    .switch-body {
      padding: 16px;
      display: flex;
      gap: 24px;
    }

    .switch-info {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }

    .switch-info .label {
      font-weight: 600;
      color: var(--text-dark);
    }

    .switch-info .value {
      color: var(--text-light);
    }

    .switch-info .text-muted {
      font-style: italic;
      opacity: 0.7;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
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

    .btn-primary {
      background-color: var(--primary-color);
      color: white;
    }

    .btn-primary:hover {
      background-color: #e88a2e;
    }
  `]
})
export class ObjectExpandedViewComponent implements OnInit {
  private readonly objectService = inject(ObjectService);
  private readonly switchService = inject(SwitchService);

  readonly isOpen = input.required<boolean>();
  readonly object = input<ObjectEntity | null>(null);
  readonly parserName = input.required<string>();
  readonly close = output<void>();

  readonly fields = signal<ObjectField[]>([]);
  readonly loadingFields = signal(false);
  readonly showFieldModal = signal(false);
  readonly editingField = signal<ObjectField | null>(null);
  readonly showBulkImportModal = signal(false);

  readonly switches = signal<Switch[]>([]);
  readonly loadingSwitches = signal(false);
  readonly showSwitchModal = signal(false);
  readonly editingSwitch = signal<Switch | null>(null);

  constructor() {
    effect(() => {
      if (this.isOpen() && this.object()) {
        this.loadFields();
        this.loadSwitches();
      }
    });
  }

  ngOnInit() {
    if (this.object()) {
      this.loadFields();
      this.loadSwitches();
    }
  }

  loadFields() {
    const obj = this.object();
    if (!obj || !obj.id) return;

    // For now, use the fields from the object if available
    if (obj.fields) {
      this.fields.set(obj.fields);
    } else {
      this.fields.set([]);
    }
  }

  onClose() {
    this.close.emit();
  }

  onAddField() {
    this.editingField.set(null);
    this.showFieldModal.set(true);
  }

  onEditField(field: ObjectField) {
    this.editingField.set(field);
    this.showFieldModal.set(true);
  }

  onDeleteField(field: ObjectField) {
    if (!confirm(`Are you sure you want to delete field "${field.name}"?`)) {
      return;
    }

    if (!field.id) {
      alert('Cannot delete field: missing ID');
      return;
    }

    this.objectService.deleteObjectField(field.id).subscribe({
      next: () => {
        console.log('Field deleted successfully');
        this.reloadObject();
      },
      error: (err) => {
        console.error('Error deleting field:', err);
        alert('Failed to delete field. Please try again.');
      }
    });
  }

  onSaveField(fieldData: Partial<ObjectField>) {
    const currentObj = this.object();
    if (!currentObj || !currentObj.id) {
      alert('Cannot save field: missing object ID');
      return;
    }

    if (this.editingField()) {
      // Update existing field
      const fieldId = this.editingField()!.id;
      if (!fieldId) {
        alert('Cannot update field: missing field ID');
        return;
      }

      this.objectService.updateObjectField(fieldId, fieldData).subscribe({
        next: () => {
          console.log('Field updated successfully');
          this.showFieldModal.set(false);
          this.editingField.set(null);
          this.reloadObject();
        },
        error: (err) => {
          console.error('Error updating field:', err);
          alert('Failed to update field. Please try again.');
        }
      });
    } else {
      // Create new field
      this.objectService.createObjectField(currentObj.id, fieldData).subscribe({
        next: () => {
          console.log('Field created successfully');
          this.showFieldModal.set(false);
          this.reloadObject();
        },
        error: (err) => {
          console.error('Error creating field:', err);
          alert('Failed to create field. Please try again.');
        }
      });
    }
  }

  onCancelFieldForm() {
    this.showFieldModal.set(false);
    this.editingField.set(null);
  }

  onBulkImportFields() {
    this.showBulkImportModal.set(true);
  }

  onSaveBulkImportFields(fields: Partial<ObjectField>[]) {
    const currentObj = this.object();
    if (!currentObj || !currentObj.id) {
      alert('Cannot import fields: missing object ID');
      this.showBulkImportModal.set(false);
      return;
    }

    this.loadingFields.set(true);

    this.objectService.bulkCreateObjectFields(currentObj.id, fields).subscribe({
      next: (response) => {
        this.showBulkImportModal.set(false);
        alert(`Successfully imported ${response.count} object fields!`);
        this.reloadObject();
      },
      error: (error) => {
        this.loadingFields.set(false);
        const errorMsg = error.error?.error || 'Failed to import object fields';
        const details = error.error?.details;
        if (details && Array.isArray(details)) {
          const errorList = details.map((d: any) => `Row ${d.index + 1}: ${JSON.stringify(d.error)}`).join('\n');
          alert(`Import failed:\n\n${errorMsg}\n\n${errorList}`);
        } else {
          alert(`Import failed: ${errorMsg}`);
        }
      }
    });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadObject() {
    const objName = this.object()?.name;
    if (objName) {
      this.objectService.getObject(objName).subscribe({
        next: (obj) => {
          // Update fields signal
          if (obj.fields) {
            this.fields.set(obj.fields);
          }
        },
        error: (err) => {
          console.error('Error reloading object:', err);
        }
      });
    }
  }

  // Switch Management Methods
  loadSwitches() {
    const obj = this.object();
    if (!obj || !obj.id) return;

    this.loadingSwitches.set(true);
    this.switchService.getSwitchesForObject(obj.id).subscribe({
      next: (switches) => {
        // For each switch, fetch its dependencies and options
        if (switches.length === 0) {
          this.switches.set(switches);
          this.loadingSwitches.set(false);
          return;
        }

        let switchesLoaded = 0;
        const switchesWithDetails = switches.map(sw => ({ ...sw }));

        switchesWithDetails.forEach((sw, index) => {
          if (!sw.id) {
            switchesLoaded++;
            if (switchesLoaded === switchesWithDetails.length) {
              this.switches.set(switchesWithDetails);
              this.loadingSwitches.set(false);
            }
            return;
          }

          // Load dependencies
          this.switchService.getSwitchDependencies(sw.id).subscribe({
            next: (deps) => {
              switchesWithDetails[index].dependencies = deps;
              
              // Load options
              this.switchService.getSwitchOptions(sw.id!).subscribe({
                next: (opts) => {
                  switchesWithDetails[index].options = opts;
                  switchesLoaded++;
                  
                  if (switchesLoaded === switchesWithDetails.length) {
                    this.switches.set(switchesWithDetails);
                    this.loadingSwitches.set(false);
                  }
                },
                error: (err) => {
                  console.error('Error loading switch options:', err);
                  switchesLoaded++;
                  if (switchesLoaded === switchesWithDetails.length) {
                    this.switches.set(switchesWithDetails);
                    this.loadingSwitches.set(false);
                  }
                }
              });
            },
            error: (err) => {
              console.error('Error loading switch dependencies:', err);
              switchesLoaded++;
              if (switchesLoaded === switchesWithDetails.length) {
                this.switches.set(switchesWithDetails);
                this.loadingSwitches.set(false);
              }
            }
          });
        });
      },
      error: (err) => {
        console.error('Error loading switches:', err);
        this.loadingSwitches.set(false);
      }
    });
  }

  onAddSwitch() {
    this.editingSwitch.set(null);
    this.showSwitchModal.set(true);
  }

  onEditSwitch(sw: Switch) {
    this.editingSwitch.set(sw);
    this.showSwitchModal.set(true);
  }

  onDeleteSwitch(sw: Switch) {
    if (!sw.id) return;
    
    if (confirm(`Are you sure you want to delete switch "${sw.name}"?`)) {
      this.switchService.deleteSwitch(sw.id).subscribe({
        next: () => {
          console.log('Switch deleted successfully');
          this.loadSwitches();
        },
        error: (err) => {
          console.error('Error deleting switch:', err);
          alert('Failed to delete switch. Please try again.');
        }
      });
    }
  }

  onSaveSwitch(switchData: any) {
    const currentObj = this.object();
    if (!currentObj || !currentObj.id) {
      alert('Cannot save switch: missing object ID');
      return;
    }

    // The switchData already includes dependency, options, and default_action
    // Backend expects: { name, until_condition, dependency: {...}, options: [...], default_action: {...} }
    // But the backend POST expects them separately, so we need to adapt

    if (this.editingSwitch()) {
      // Update existing switch
      const switchId = this.editingSwitch()!.id;
      if (!switchId) {
        alert('Cannot update switch: missing switch ID');
        return;
      }

      this.switchService.updateSwitch(switchId, switchData).subscribe({
        next: () => {
          console.log('Switch updated successfully');
          this.showSwitchModal.set(false);
          this.editingSwitch.set(null);
          this.loadSwitches();
        },
        error: (err) => {
          console.error('Error updating switch:', err);
          alert('Failed to update switch. Please try again.');
        }
      });
    } else {
      // Create new switch - need to call backend differently
      // First create the switch, then add dependencies and options
      const basicSwitchData = {
        name: switchData.name,
        until_condition: switchData.until_condition
      };

      this.switchService.createSwitch(currentObj.id, basicSwitchData).subscribe({
        next: (response) => {
          console.log('Switch created successfully');
          const newSwitchId = response.id;

          // Now add dependency if exists
          if (switchData.dependency && newSwitchId) {
            this.switchService.createSwitchDependency(newSwitchId, switchData.dependency).subscribe({
              next: () => {
                console.log('Switch dependency created');

                // Add options
                if (switchData.options && switchData.options.length > 0) {
                  let optionsCreated = 0;
                  switchData.options.forEach((option: any) => {
                    this.switchService.createSwitchOption(newSwitchId, option).subscribe({
                      next: () => {
                        optionsCreated++;
                        if (optionsCreated === switchData.options.length) {
                          console.log('All switch options created');
                          this.showSwitchModal.set(false);
                          this.loadSwitches();
                        }
                      },
                      error: (err) => {
                        console.error('Error creating switch option:', err);
                      }
                    });
                  });
                } else {
                  this.showSwitchModal.set(false);
                  this.loadSwitches();
                }
              },
              error: (err) => {
                console.error('Error creating switch dependency:', err);
                alert('Failed to create switch dependency.');
              }
            });
          } else {
            this.showSwitchModal.set(false);
            this.loadSwitches();
          }
        },
        error: (err) => {
          console.error('Error creating switch:', err);
          alert('Failed to create switch. Please try again.');
        }
      });
    }
  }

  onCancelSwitchForm() {
    this.showSwitchModal.set(false);
    this.editingSwitch.set(null);
  }
}

