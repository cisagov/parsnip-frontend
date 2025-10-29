import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../shared/modal.component/modal.component';
import { Configuration } from '../../models/configuration.model';

@Component({
  selector: 'app-parser-form-modal',
  imports: [CommonModule, FormsModule, ModalComponent],
  template: `
    <app-modal 
      [isOpen]="isOpen()" 
      [title]="parserToEdit() ? 'Edit Parser' : 'Add Parser'"
      (close)="onCancel()">
      <form (ngSubmit)="onSubmit()" #parserForm="ngForm">
        <div class="form-group">
          <label for="parser_name">Protocol Name *</label>
          <input 
            type="text" 
            id="parser_name"
            name="parser_name"
            [(ngModel)]="formData.parser_name"
            required
            [disabled]="!!parserToEdit()"
            class="form-control"
            placeholder="Enter protocol name">
          @if (parserToEdit()) {
            <small class="help-text">Parser name cannot be changed after creation</small>
          }
        </div>

        <div class="form-group">
          <label>Uses TCP/IP? *</label>
          <div class="radio-group">
            <label class="radio-label">
              <input 
                type="radio" 
                name="uses_tcp_ip"
                [value]="false"
                [(ngModel)]="formData.uses_tcp_ip"
                (change)="onTcpIpChange()"
                required>
              No
            </label>
            <label class="radio-label">
              <input 
                type="radio" 
                name="uses_tcp_ip"
                [value]="true"
                [(ngModel)]="formData.uses_tcp_ip"
                (change)="onTcpIpChange()"
                required>
              Yes
            </label>
          </div>
        </div>

        @if (formData.uses_tcp_ip) {
          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input 
                type="checkbox" 
                name="uses_tcp"
                [(ngModel)]="formData.uses_tcp">
              Uses TCP
            </label>
            @if (formData.uses_tcp) {
              <div class="nested-field">
                <label for="tcp_port">TCP Port</label>
                <div class="port-list-simple">
                  @for (port of getTcpPorts(); track $index; let i = $index) {
                    <div class="port-input-group">
                      <input 
                        type="number" 
                        [(ngModel)]="formData.tcp_ports[i]"
                        [name]="'tcp_port_' + i"
                        class="form-control port-input"
                        placeholder="Port number"
                        min="1"
                        max="65535">
                      @if (formData.tcp_ports.length > 1) {
                        <button type="button" class="btn-remove-mini" (click)="removeTcpPort(i)">✕</button>
                      }
                    </div>
                  }
                  <button type="button" class="btn-add-mini" (click)="addTcpPort()">+ Add TCP Port</button>
                </div>
              </div>
            }
          </div>

          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input 
                type="checkbox" 
                name="uses_udp"
                [(ngModel)]="formData.uses_udp">
              Uses UDP
            </label>
            @if (formData.uses_udp) {
              <div class="nested-field">
                <label for="udp_port">UDP Port</label>
                <div class="port-list-simple">
                  @for (port of getUdpPorts(); track $index; let i = $index) {
                    <div class="port-input-group">
                      <input 
                        type="number" 
                        [(ngModel)]="formData.udp_ports[i]"
                        [name]="'udp_port_' + i"
                        class="form-control port-input"
                        placeholder="Port number"
                        min="1"
                        max="65535">
                      @if (formData.udp_ports.length > 1) {
                        <button type="button" class="btn-remove-mini" (click)="removeUdpPort(i)">✕</button>
                      }
                    </div>
                  }
                  <button type="button" class="btn-add-mini" (click)="addUdpPort()">+ Add UDP Port</button>
                </div>
              </div>
            }
          </div>
        }

        <div class="form-group">
          <label>Uses Layer 2? *</label>
          <div class="radio-group">
            <label class="radio-label">
              <input 
                type="radio" 
                name="uses_layer_2"
                [value]="false"
                [(ngModel)]="formData.uses_layer_2"
                (change)="onLayer2Change()"
                required>
              No
            </label>
            <label class="radio-label">
              <input 
                type="radio" 
                name="uses_layer_2"
                [value]="true"
                [(ngModel)]="formData.uses_layer_2"
                (change)="onLayer2Change()"
                required>
              Yes
            </label>
          </div>
          @if (formData.uses_tcp_ip && formData.uses_layer_2) {
            <small class="help-text error">TCP/IP and Layer 2 cannot both be enabled</small>
          }
        </div>

        @if (formData.uses_layer_2 && !formData.uses_tcp_ip) {
          <div class="form-group">
            <label for="ethernet_protocol_number">Ethernet Protocol Number *</label>
            <input 
              type="number" 
              id="ethernet_protocol_number"
              name="ethernet_protocol_number"
              [(ngModel)]="formData.ethernet_protocol_number"
              required
              class="form-control"
              placeholder="Enter ethernet protocol number (e.g., 0x0800)">
            <small class="help-text">Required when Layer 2 is enabled</small>
          </div>
        }

        <!-- Entry Point -->
        <div class="form-group">
          <label for="entry_point">Entry Point *</label>
          <input 
            type="text" 
            id="entry_point"
            name="entry_point"
            [(ngModel)]="formData.entry_point"
            required
            class="form-control"
            placeholder="e.g., Header, MBAPHeader, PacketHeader">
          <small class="help-text">Name of the root object where parsing begins. This object must be created in the Components section.</small>
        </div>

        <!-- Scope Management -->
        <div class="form-group">
          <label>Scopes</label>
          <small class="help-text">Define scopes to organize objects. Each object can be assigned to one scope.</small>
          <div class="scope-list">
            @for (scope of getScopes(); track $index; let i = $index) {
              <div class="scope-input-group">
                <input 
                  type="text" 
                  [(ngModel)]="formData.scopes[i]"
                  [name]="'scope_' + i"
                  class="form-control"
                  placeholder="e.g., general, protocol, application"
                  required>
                @if (formData.scopes.length > 1) {
                  <button type="button" class="btn-remove-mini" (click)="removeScope(i)">✕</button>
                }
              </div>
            }
            <button type="button" class="btn-add-mini" (click)="addScope()">+ Add Scope</button>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-secondary" (click)="onCancel()">
            <span>✕</span> No
          </button>
          <button type="submit" class="btn btn-primary" [disabled]="!parserForm.form.valid">
            <span>✓</span> Yes
          </button>
        </div>
      </form>
    </app-modal>
  `,
  styles: [`
    .form-group {
      margin-bottom: 24px;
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
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: var(--primary-color);
      box-shadow: 0 0 0 3px rgba(255, 153, 51, 0.1);
    }

    .form-control:disabled {
      background-color: #f5f5f5;
      cursor: not-allowed;
    }

    .form-control::placeholder {
      color: var(--text-light);
    }

    .help-text {
      display: block;
      margin-top: 4px;
      font-size: 12px;
      color: var(--text-light);
    }

    .help-text.error {
      color: #d32f2f;
      font-weight: 500;
    }

    .radio-group {
      display: flex;
      gap: 24px;
    }

    .radio-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-weight: normal;
    }

    .radio-label input[type="radio"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }

    .checkbox-group {
      border-left: 3px solid var(--primary-color);
      padding-left: 16px;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-weight: 500;
      margin-bottom: 12px;
    }

    .checkbox-label input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
    }

    .nested-field {
      margin-left: 26px;
      margin-top: 8px;
    }

    .nested-field label {
      font-size: 13px;
      margin-bottom: 4px;
    }

    .port-list-simple {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .port-input-group {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .port-input {
      flex: 1;
      max-width: 150px;
    }

    .btn-add-mini {
      padding: 6px 12px;
      border: 1px dashed var(--border-color);
      background: white;
      color: var(--primary-color);
      border-radius: 4px;
      cursor: pointer;
      font-size: 12px;
      transition: all 0.2s;
    }

    .btn-add-mini:hover {
      background: #fff9f0;
      border-color: var(--primary-color);
    }

    .btn-remove-mini {
      padding: 4px 8px;
      border: 1px solid #e0e0e0;
      background: white;
      color: #666;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
    }

    .btn-remove-mini:hover {
      background: #ffebee;
      border-color: #d32f2f;
      color: #d32f2f;
    }

    .scope-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 8px;
    }

    .scope-input-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .scope-input-group .form-control {
      flex: 1;
    }

    .form-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      margin-top: 32px;
      padding-top: 20px;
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
export class ParserFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly parserToEdit = input<Configuration | null>(null);
  readonly save = output<Partial<Configuration>>();
  readonly cancel = output<void>();

  formData: any = {
    parser_name: '',
    entry_point: '',
    uses_tcp_ip: true,
    uses_tcp: false,
    uses_udp: false,
    uses_layer_2: false,
    tcp_ports: [8080],
    udp_ports: [8080],
    ethernet_protocol_number: null,
    scopes: ['general']
  };

  ngOnInit() {
    this.resetForm();
  }

  ngOnChanges() {
    this.resetForm();
  }

  resetForm() {
    const parser = this.parserToEdit();
    if (parser) {
      // Extract TCP and UDP ports from port_tuples
      const tcpPorts = parser.port_tuples?.filter((pt: any) => pt.protocol === 'tcp').map((pt: any) => pt.port) || [];
      const udpPorts = parser.port_tuples?.filter((pt: any) => pt.protocol === 'udp').map((pt: any) => pt.port) || [];
      
      this.formData = {
        parser_name: parser.parser_name || '',
        entry_point: parser.entry_point || '',
        uses_tcp_ip: parser.uses_tcp_ip ?? true,
        uses_tcp: tcpPorts.length > 0,
        uses_udp: parser.uses_udp ?? false,
        uses_layer_2: parser.uses_layer_2 ?? false,
        tcp_ports: tcpPorts.length > 0 ? tcpPorts : [8080],
        udp_ports: udpPorts.length > 0 ? udpPorts : [8080],
        ethernet_protocol_number: parser.ethernet_protocol_number || null,
        scopes: parser.scope && parser.scope.length > 0 ? parser.scope : ['general']
      };
    } else {
      this.formData = {
        parser_name: '',
        entry_point: '',
        uses_tcp_ip: true,
        uses_tcp: false,
        uses_udp: false,
        uses_layer_2: false,
        tcp_ports: [8080],
        udp_ports: [8080],
        ethernet_protocol_number: null,
        scopes: ['general']
      };
    }
  }

  onTcpIpChange() {
    // If TCP/IP is enabled, disable Layer 2
    if (this.formData.uses_tcp_ip) {
      this.formData.uses_layer_2 = false;
      this.formData.ethernet_protocol_number = null;
    }
  }

  onLayer2Change() {
    // If Layer 2 is enabled, disable TCP/IP
    if (this.formData.uses_layer_2) {
      this.formData.uses_tcp_ip = false;
      this.formData.uses_tcp = false;
      this.formData.uses_udp = false;
      this.formData.tcp_ports = [8080];
      this.formData.udp_ports = [8080];
    } else {
      this.formData.ethernet_protocol_number = null;
    }
  }

  onSubmit() {
    // Filter out empty scopes
    const filteredScopes = this.formData.scopes.filter((s: string) => s.trim() !== '');
    
    const data: Partial<Configuration> = {
      parser_name: this.formData.parser_name,
      uses_tcp_ip: this.formData.uses_tcp_ip,
      uses_udp: this.formData.uses_udp,
      uses_layer_2: this.formData.uses_layer_2,
      entry_point: this.formData.entry_point || '',
      scope: filteredScopes.length > 0 ? filteredScopes : ['general']
    };

    // Build port_tuples from TCP and UDP ports
    if (this.formData.uses_tcp_ip) {
      data.port_tuples = [];
      
      if (this.formData.uses_tcp) {
        this.formData.tcp_ports.forEach((port: number) => {
          if (port && port > 0 && port <= 65535) {
            data.port_tuples!.push({ protocol: 'tcp', port: port });
          }
        });
      }
      
      if (this.formData.uses_udp) {
        this.formData.udp_ports.forEach((port: number) => {
          if (port && port > 0 && port <= 65535) {
            data.port_tuples!.push({ protocol: 'udp', port: port });
          }
        });
      }
    }

    // Add ethernet_protocol_number if Layer 2 is enabled
    if (this.formData.uses_layer_2 && this.formData.ethernet_protocol_number) {
      data.ethernet_protocol_number = this.formData.ethernet_protocol_number;
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }

  // Port management helper methods
  getTcpPorts() {
    return this.formData.tcp_ports || [8080];
  }

  getUdpPorts() {
    return this.formData.udp_ports || [8080];
  }

  addTcpPort() {
    if (!this.formData.tcp_ports) {
      this.formData.tcp_ports = [];
    }
    this.formData.tcp_ports.push(8080);
  }

  removeTcpPort(index: number) {
    this.formData.tcp_ports.splice(index, 1);
  }

  addUdpPort() {
    if (!this.formData.udp_ports) {
      this.formData.udp_ports = [];
    }
    this.formData.udp_ports.push(8080);
  }

  removeUdpPort(index: number) {
    this.formData.udp_ports.splice(index, 1);
  }

  // Scope management helper methods
  getScopes() {
    return this.formData.scopes || ['general'];
  }

  addScope() {
    if (!this.formData.scopes) {
      this.formData.scopes = [];
    }
    this.formData.scopes.push('');
  }

  removeScope(index: number) {
    this.formData.scopes.splice(index, 1);
  }
}
