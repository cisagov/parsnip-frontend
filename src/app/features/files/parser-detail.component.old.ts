import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfigurationService } from '../../services/configuration.service';
import { Configuration } from '../../models/configuration.model';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-parser-detail-old',
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <div class="parser-detail">
      @if (loading()) {
        <div class="loading">Loading parser...</div>
      } @else if (parser()) {
        <div class="header">
          <!-- <button class="btn-back" (click)="goBack()" title="Back to parser list">
            <app-icon name="arrowLeft" [size]="30" color="#2C3034"></app-icon>
          </button> -->
          <h1>{{ parser()!.parser_name }}</h1>
          <div class="actions">
            @if (!editMode()) {
              <button class="btn-icon" (click)="goBack()" title="Back to parser list">
                <app-icon name="arrowLeft"></app-icon>
              </button>
              <button class="btn-icon btn-edit" (click)="enterEditMode()" title="Edit Configuration">
                 <app-icon name="pen"></app-icon>
              </button>
              <button class="btn-icon" (click)="downloadParser()" title="Download">
                 <app-icon name="download"></app-icon>
              </button>
              <button class="btn-icon" (click)="copyParser()" title="Copy">
                 <app-icon name="copy"></app-icon>
              </button>
              <button class="btn-icon btn-delete" (click)="deleteParser()" title="Delete">
                 <app-icon name="trash"></app-icon>
              </button>
            } @else {
              <button class="btn-save" (click)="saveChanges()" title="Save Changes">
                <span>✓</span> Save
              </button>
              <button class="btn-cancel" (click)="cancelEdit()" title="Cancel">
                <span>✕</span> Cancel
              </button>
            }
          </div>
        </div>

        <div class="content">
          <!-- Protocol Configuration Section -->
          <div class="section">
            <h2>Protocol Configuration</h2>
            @if (!editMode()) {
              <!-- Read-only view -->
              <div class="config-grid">
                <div class="config-item">
                  <label>Protocol Name</label>
                  <div class="value">{{ parser()!.parser_name }}</div>
                </div>

                <div class="config-item">
                  <label>Entry Point</label>
                  <div class="value">{{ parser()!.entry_point || 'Not set' }}</div>
                </div>
                
                <div class="config-item">
                  <label>Uses TCP/IP?</label>
                  <div class="value">
                    <span class="radio-indicator" [class.active]="!parser()!.uses_tcp_ip">No</span>
                    <span class="radio-indicator" [class.active]="parser()!.uses_tcp_ip">Yes</span>
                  </div>
                </div>

                @if (parser()!.uses_tcp_ip) {
                  <div class="config-item">
                    <label>Uses TCP</label>
                    <div class="value">
                      <input type="checkbox" [checked]="hasPortTuples('tcp')" disabled>
                      <span>Port: {{ getTcpPorts() }}</span>
                    </div>
                  </div>

                  <div class="config-item">
                    <label>Uses UDP</label>
                    <div class="value">
                      <input type="checkbox" [checked]="parser()!.uses_udp" disabled>
                      @if (parser()!.uses_udp) {
                        <span>Port: {{ getUdpPorts() }}</span>
                      }
                    </div>
                  </div>
                }

                <div class="config-item">
                  <label>Uses Layer 2?</label>
                  <div class="value">
                    <span class="radio-indicator" [class.active]="!parser()!.uses_layer_2">No</span>
                    <span class="radio-indicator" [class.active]="parser()!.uses_layer_2">Yes</span>
                  </div>
                </div>

                @if (parser()!.uses_layer_2 && parser()!.ethernet_protocol_number) {
                  <div class="config-item">
                    <label>Ethernet Protocol Number</label>
                    <div class="value">{{ parser()!.ethernet_protocol_number }}</div>
                  </div>
                }
              </div>
            } @else {
              <!-- Edit mode -->
              <div class="edit-form">
                <div class="form-group">
                  <label>Entry Point <span class="required">*</span></label>
                  <input type="text" [(ngModel)]="editData.entry_point" placeholder="e.g., parse_protocol" class="form-control">
                </div>

                <div class="form-section">
                  <h3>Protocol Type</h3>
                  <div class="radio-group">
                    <label class="radio-label">
                      <input type="radio" name="protocol_type" [checked]="editData.uses_tcp_ip" (change)="onProtocolTypeChange(true)">
                      <span>TCP/IP</span>
                    </label>
                    <label class="radio-label">
                      <input type="radio" name="protocol_type" [checked]="editData.uses_layer_2" (change)="onProtocolTypeChange(false)">
                      <span>Layer 2</span>
                    </label>
                  </div>
                </div>

                @if (editData.uses_tcp_ip) {
                  <div class="form-section">
                    <h3>TCP/IP Configuration</h3>
                    
                    <div class="checkbox-group">
                      <label class="checkbox-label">
                        <input type="checkbox" [(ngModel)]="editData.uses_tcp">
                        <span>Use TCP</span>
                      </label>
                      <label class="checkbox-label">
                        <input type="checkbox" [(ngModel)]="editData.uses_udp">
                        <span>Use UDP</span>
                      </label>
                    </div>

                    @if (editData.uses_tcp) {
                      <div class="port-config">
                        <label>TCP Ports</label>
                        <div class="port-list">
                          @for (port of getTcpPortsList(); track port; let i = $index) {
                            <div class="port-item">
                              <input type="number" [(ngModel)]="editData.port_tuples[i].port" class="port-input" min="1" max="65535">
                              <button type="button" class="btn-remove-port" (click)="removePort(i)">✕</button>
                            </div>
                          }
                          <button type="button" class="btn-add-port" (click)="addTcpPort()">+ Add TCP Port</button>
                        </div>
                      </div>
                    }

                    @if (editData.uses_udp) {
                      <div class="port-config">
                        <label>UDP Ports</label>
                        <div class="port-list">
                          @for (port of getUdpPortsList(); track port; let i = $index) {
                            <div class="port-item">
                              <input type="number" [(ngModel)]="editData.port_tuples[getTcpPortsList().length + i].port" class="port-input" min="1" max="65535">
                              <button type="button" class="btn-remove-port" (click)="removePort(getTcpPortsList().length + i)">✕</button>
                            </div>
                          }
                          <button type="button" class="btn-add-port" (click)="addUdpPort()">+ Add UDP Port</button>
                        </div>
                      </div>
                    }
                  </div>
                }

                @if (editData.uses_layer_2) {
                  <div class="form-section">
                    <h3>Layer 2 Configuration</h3>
                    <div class="form-group">
                      <label>Ethernet Protocol Number</label>
                      <input type="number" [(ngModel)]="editData.ethernet_protocol_number" class="form-control" min="0" max="65535" placeholder="e.g., 0x0800">
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Scope Section -->
          <div class="section">
            <div class="section-header">
              <h2>Scope</h2>
              <button class="btn-add" (click)="addScope()">
                <!-- <span>⊕</span> -->
                 <app-icon name="add" [size]="30"></app-icon>
              </button>
            </div>
            
            <div class="scope-list">
              @for (scope of parser()!.scope; track scope) {
                <div class="scope-item">
                  <span class="scope-badge">{{ scope }}</span>
                  <button class="btn-icon-small" (click)="removeScope(scope)">
                    <app-icon name="trash"></app-icon>
                  </button>
                </div>
              }
              @empty {
                <div class="empty-state">No scopes defined</div>
              }
            </div>
          </div>

          <!-- User Types Section -->
          <div class="section">
            <div class="section-header">
              <h2>User Types</h2>
              <button class="btn-add" (click)="addUserType()">
                <!-- <span>⊕</span> -->
                 <app-icon name="add" [size]="30"></app-icon>
              </button>
            </div>

            @if (parser()!.user_types && parser()!.user_types!.length > 0) {
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Type Name</th>
                    <th>Interpretation Function Name</th>
                    <th>Function Return Type</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (userType of parser()!.user_types; track userType.id) {
                    <tr>
                      <td>{{ userType.type_name }}</td>
                      <td>{{ userType.func_name || 'N/A' }}</td>
                      <td>{{ userType.return_type || 'N/A' }}</td>
                      <td>
                        <button class="btn-icon-small" (click)="deleteUserType(userType.id!)">
                          <span>🗑</span>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            } @else {
              <div class="empty-state">No user types defined</div>
            }
          </div>

          <!-- Quick Actions -->
          <div class="quick-actions">
            <h3>Add Components to this Parser</h3>
            <p>Go to the <strong>Components</strong> tab and select "{{ parser()!.parser_name }}" from the parser dropdown to add Enums, BitFields, and Objects.</p>
            <button class="btn-primary" (click)="goToComponents()">
              <span>→</span> Go to Components
            </button>
          </div>
        </div>
      } @else {
        <div class="error">Parser not found</div>
      }
    </div>
  `,
  styles: [`
    .parser-detail {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .loading, .error {
      text-align: center;
      padding: 40px;
      font-size: 16px;
      color: var(--text-dark);
    }

    .header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--border-color);
    }

    .btn-back {
      /* width: 40px; */
      /* height: 40px; */
      /* border-radius: 50%; */
      border: none;
      background: transparent;
      /* background: var(--primary-color); */
      color: white;
      font-size: 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-back:hover {
      /* background: #e88a2e; */
      transform: scale(1.1);
    }

    .header h1 {
      flex: 1;
      margin: 0;
      font-size: 28px;
      color: var(--text-dark);
    }

    /* BUTTONS (TOP ACTIONS) */
    .actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .btn-icon {
      width: 35px;
      height: 35px;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 25px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
      color: var(--text-light);
      font-size: 18px;
    }

    .btn-icon:hover {
      background-color: rgba(0, 0, 0, 0.05);
      color: var(--text-dark);
    }

    .btn-icon.btn-delete {
      color: #ef5350;
    }

    .btn-icon.btn-delete:hover {
      background-color: #ffeeee;
    }

    /*
    .actions {
      display: flex;
      gap: 10px;
    }

    .btn-icon {
      width: 36px;
      height: 36px;
      border-radius: 4px;
      border: 1px solid var(--border-color);
      background: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-icon:hover {
      background: #f5f5f5;
      border-color: var(--primary-color);
    }

    .btn-icon.btn-delete:hover {
      background: #ffebee;
      border-color: #ef5350;
    }

    .btn-icon.btn-edit {
      background: var(--primary-color);
      color: white;
      border-color: var(--primary-color);
    }

    .btn-icon.btn-edit:hover {
      background: #e88a2e;
    } */

    .btn-save {
      padding: 8px 16px;
      border-radius: 4px;
      border: none;
      background: #4caf50;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn-save:hover {
      background: #45a049;
    }

    .btn-cancel {
      padding: 8px 16px;
      border-radius: 4px;
      border: 1px solid var(--border-color);
      background: white;
      color: var(--text-dark);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn-cancel:hover {
      background: #f5f5f5;
    }

    .content {
      display: flex;
      flex-direction: column;
      gap: 30px;
    }

    .edit-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-dark);
    }

    .required {
      color: #ef5350;
    }

    .form-control {
      padding: 10px 12px;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(255, 153, 51, 0.1);
    }

    .form-section {
      padding: 16px;
      background: #f9f9f9;
      border-radius: 6px;
      border: 1px solid var(--border-color);
    }

    .form-section h3 {
      margin: 0 0 12px 0;
      font-size: 16px;
      color: var(--text-dark);
    }

    .radio-group {
      display: flex;
      gap: 16px;
    }

    .radio-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-size: 14px;
      color: var(--text-dark);
    }

    .radio-label input[type="radio"] {
      cursor: pointer;
    }

    .checkbox-group {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-size: 14px;
      color: var(--text-dark);
    }

    .checkbox-label input[type="checkbox"] {
      cursor: pointer;
    }

    .port-config {
      margin-top: 16px;
    }

    .port-config > label {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: var(--text-dark);
      margin-bottom: 8px;
    }

    .port-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .port-item {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .port-input {
      width: 150px;
      padding: 8px 12px;
      border: 1px solid var(--border-color);
      border-radius: 4px;
      font-size: 14px;
    }

    .port-input:focus {
      outline: none;
      border-color: var(--primary-color);
    }

    .btn-remove-port {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      border: none;
      background: #ef5350;
      color: white;
      cursor: pointer;
      font-size: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-remove-port:hover {
      background: #e53935;
    }

    .btn-add-port {
      padding: 8px 16px;
      border-radius: 4px;
      border: 1px dashed var(--primary-color);
      background: white;
      color: var(--primary-color);
      cursor: pointer;
      font-size: 13px;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn-add-port:hover {
      background: #fff7ed;
      border-color: #e88a2e;
    }

    .section {
      background: white;
      border-radius: 8px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }

    .section h2 {
      margin: 0 0 20px 0;
      font-size: 20px;
      color: var(--text-dark);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .section-header h2 {
      margin: 0;
    }

    .btn-add {
      /* width: 32px; */
      /* height: 32px; */
      /* border-radius: 50%; */
      border: none;
      background: transparent;
      color: var(--primary-color);
      font-size: 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-add:hover {
      /* background: #e88a2e; */
      transform: scale(1.1);
    }

    .config-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .config-item label {
      display: block;
      font-size: 12px;
      color: var(--text-light);
      margin-bottom: 8px;
      text-transform: uppercase;
      font-weight: 500;
    }

    .config-item .value {
      font-size: 14px;
      color: var(--text-dark);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .radio-indicator {
      padding: 4px 12px;
      border-radius: 4px;
      background: #f5f5f5;
      color: var(--text-light);
      font-size: 13px;
    }

    .radio-indicator.active {
      background: var(--primary-color);
      color: white;
      font-weight: 500;
    }

    /* SCOPE TAGS */
    .scope-list {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }

    .scope-item {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #fff7ed;
      border-radius: 20px;
      padding: 6px 12px;
    }

    .scope-badge {
      color: #e88a2e;
      font-size: 14px;
      font-weight: 500;
    }

    /* SMALL ICON BUTTON (trash) */
    .btn-icon-small {
      width: 24px;
      height: 24px;
      border-radius: 4px;
      border: none;
      background: transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #e88a2e;
      transition: background-color 0.2s ease;
    }

    .btn-icon-small:hover {
      transform: scale(1.1);
    }

    /* TABLE STYLES */
    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th {
      text-align: left;
      padding: 12px;
      background: #f5f5f5;
      font-size: 12px;
      color: var(--text-light);
      text-transform: uppercase;
      font-weight: 600;
    }

    .data-table td {
      padding: 12px;
      border-bottom: 1px solid var(--border-color);
      font-size: 14px;
      color: var(--text-dark);
    }

    .data-table tbody tr:hover {
      background: #fafafa;
    }

    .empty-state {
      padding: 40px;
      text-align: center;
      color: var(--text-light);
      font-style: italic;
    }

    .quick-actions {
      background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
      border-radius: 8px;
      padding: 24px;
      border: 2px solid var(--primary-color);
    }

    .quick-actions h3 {
      margin: 0 0 10px 0;
      font-size: 18px;
      color: var(--text-dark);
    }

    .quick-actions p {
      margin: 0 0 20px 0;
      font-size: 14px;
      color: var(--text-dark);
    }

    .btn-primary {
      padding: 12px 24px;
      border-radius: 6px;
      border: none;
      background: var(--primary-color);
      color: white;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }

    .btn-primary:hover {
      background: #e88a2e;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(255, 153, 51, 0.3);
    }
  `]
})
export class ParserDetailComponentOld implements OnInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly configService = inject(ConfigurationService);

  readonly parser = signal<Configuration | null>(null);
  readonly loading = signal(true);
  readonly editMode = signal(false);
  
  editData: any = {};

  ngOnInit() {
    const parserName = this.route.snapshot.paramMap.get('name');
    if (parserName) {
      this.loadParser(parserName);
    }
  }

  enterEditMode() {
    const current = this.parser();
    if (current) {
      this.editData = {
        entry_point: current.entry_point || '',
        uses_tcp_ip: current.uses_tcp_ip || false,
        uses_layer_2: current.uses_layer_2 || false,
        uses_tcp: this.hasPortTuples('tcp'),
        uses_udp: current.uses_udp || false,
        port_tuples: [...(current.port_tuples || [])],
        ethernet_protocol_number: current.ethernet_protocol_number || null
      };
      this.editMode.set(true);
    }
  }

  cancelEdit() {
    this.editMode.set(false);
    this.editData = {};
  }

  onProtocolTypeChange(isTcpIp: boolean) {
    this.editData.uses_tcp_ip = isTcpIp;
    this.editData.uses_layer_2 = !isTcpIp;
    if (isTcpIp) {
      this.editData.ethernet_protocol_number = null;
    } else {
      this.editData.uses_tcp = false;
      this.editData.uses_udp = false;
      this.editData.port_tuples = [];
    }
  }

  getTcpPortsList() {
    return this.editData.port_tuples?.filter((pt: any) => pt.protocol === 'tcp') || [];
  }

  getUdpPortsList() {
    return this.editData.port_tuples?.filter((pt: any) => pt.protocol === 'udp') || [];
  }

  addTcpPort() {
    if (!this.editData.port_tuples) {
      this.editData.port_tuples = [];
    }
    this.editData.port_tuples.push({ protocol: 'tcp', port: 8080 });
  }

  addUdpPort() {
    if (!this.editData.port_tuples) {
      this.editData.port_tuples = [];
    }
    this.editData.port_tuples.push({ protocol: 'udp', port: 8080 });
  }

  removePort(index: number) {
    this.editData.port_tuples.splice(index, 1);
  }

  saveChanges() {
    const currentParser = this.parser();
    if (!currentParser) return;

    // Clean up port_tuples based on TCP/UDP selection
    let cleanedPortTuples = this.editData.port_tuples || [];
    if (!this.editData.uses_tcp) {
      cleanedPortTuples = cleanedPortTuples.filter((pt: any) => pt.protocol !== 'tcp');
    }
    if (!this.editData.uses_udp) {
      cleanedPortTuples = cleanedPortTuples.filter((pt: any) => pt.protocol !== 'udp');
    }

    const updates: Partial<Configuration> = {
      entry_point: this.editData.entry_point,
      uses_tcp_ip: this.editData.uses_tcp_ip,
      uses_layer_2: this.editData.uses_layer_2,
      uses_udp: this.editData.uses_udp,
      port_tuples: cleanedPortTuples,
      ethernet_protocol_number: this.editData.ethernet_protocol_number
    };

    this.updateParser(updates);
    this.editMode.set(false);
  }

  loadParser(name: string) {
    this.loading.set(true);
    this.configService.getConfiguration(name).subscribe({
      next: (config) => {
        this.parser.set(config);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading parser:', err);
        this.loading.set(false);
      }
    });
  }

  goBack() {
    this.router.navigate(['/files']);
  }

  goToComponents() {
    // Navigate to components and pass parser name as state
    this.router.navigate(['/components'], {
      state: { selectedParser: this.parser()?.parser_name }
    });
  }

  downloadParser() {
    const parserName = this.parser()?.parser_name;
    if (parserName) {
      this.configService.downloadConfiguration(parserName).subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${parserName}.zip`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
        },
        error: (err) => console.error('Download failed:', err)
      });
    }
  }

  copyParser() {
    // TODO: Implement copy functionality
    alert('Copy functionality coming soon!');
  }

  deleteParser() {
    if (confirm(`Are you sure you want to delete parser "${this.parser()?.parser_name}"? This will delete all associated enums, bitfields, and objects.`)) {
      const parserName = this.parser()?.parser_name;
      if (parserName) {
        this.configService.deleteConfiguration(parserName).subscribe({
          next: () => {
            this.router.navigate(['/files']);
          },
          error: (err) => console.error('Delete failed:', err)
        });
      }
    }
  }

  addScope() {
    const scope = prompt('Enter new scope name:');
    if (scope && scope.trim()) {
      const currentParser = this.parser();
      if (currentParser) {
        const updatedScopes = [...(currentParser.scope || []), scope.trim()];
        this.updateParser({ scope: updatedScopes });
      }
    }
  }

  removeScope(scope: string) {
    const currentParser = this.parser();
    if (currentParser) {
      const updatedScopes = currentParser.scope.filter(s => s !== scope);
      this.updateParser({ scope: updatedScopes });
    }
  }

  addUserType() {
    // TODO: Implement user type modal
    alert('User type management coming soon!');
  }

  deleteUserType(id: number) {
    if (confirm('Are you sure you want to delete this user type?')) {
      this.configService.deleteUserType(id).subscribe({
        next: () => {
          const parserName = this.parser()?.parser_name;
          if (parserName) {
            this.loadParser(parserName);
          }
        },
        error: (err) => console.error('Delete failed:', err)
      });
    }
  }

  private updateParser(updates: Partial<Configuration>) {
    const currentParser = this.parser();
    if (currentParser) {
      this.configService.updateConfiguration(currentParser.parser_name, updates).subscribe({
        next: () => {
          this.loadParser(currentParser.parser_name);
        },
        error: (err) => console.error('Update failed:', err)
      });
    }
  }

  hasPortTuples(protocol: string): boolean {
    return this.parser()?.port_tuples?.some(pt => pt.protocol === protocol) || false;
  }

  getTcpPorts(): string {
    const ports = this.parser()?.port_tuples?.filter(pt => pt.protocol === 'tcp').map(pt => pt.port);
    return ports && ports.length > 0 ? ports.join(', ') : 'Not configured';
  }

  getUdpPorts(): string {
    const ports = this.parser()?.port_tuples?.filter(pt => pt.protocol === 'udp').map(pt => pt.port);
    return ports && ports.length > 0 ? ports.join(', ') : 'Not configured';
  }
}

