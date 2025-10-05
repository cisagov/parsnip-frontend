import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../shared/modal/modal.component';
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
                <label for="tcp_ports">Port</label>
                <input 
                  type="text" 
                  id="tcp_ports"
                  name="tcp_ports"
                  [(ngModel)]="formData.tcp_ports"
                  class="form-control"
                  placeholder="Port number">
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
                <label for="udp_port">Port</label>
                <input 
                  type="number" 
                  id="udp_port"
                  name="udp_port"
                  [(ngModel)]="formData.udp_port"
                  class="form-control"
                  placeholder="Port number">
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
    uses_tcp_ip: true,
    uses_tcp: false,
    uses_udp: false,
    uses_layer_2: false,
    tcp_ports: '',
    udp_port: null,
    ethernet_protocol_number: null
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
      this.formData = {
        parser_name: parser.parser_name || '',
        uses_tcp_ip: parser.uses_tcp_ip ?? true,
        uses_tcp: false,  // Parse from port_tuples
        uses_udp: parser.uses_udp ?? false,
        uses_layer_2: parser.uses_layer_2 ?? false,
        tcp_ports: '',
        udp_port: null,
        ethernet_protocol_number: parser.ethernet_protocol_number || null
      };
    } else {
      this.formData = {
        parser_name: '',
        uses_tcp_ip: true,
        uses_tcp: false,
        uses_udp: false,
        uses_layer_2: false,
        tcp_ports: '',
        udp_port: null,
        ethernet_protocol_number: null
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
      this.formData.tcp_ports = '';
      this.formData.udp_port = null;
    } else {
      this.formData.ethernet_protocol_number = null;
    }
  }

  onSubmit() {
    const data: Partial<Configuration> = {
      parser_name: this.formData.parser_name,
      uses_tcp_ip: this.formData.uses_tcp_ip,
      uses_udp: this.formData.uses_udp,
      uses_layer_2: this.formData.uses_layer_2,
      entry_point: '',
      scope: ['general']
    };

    // Add ethernet_protocol_number if Layer 2 is enabled
    if (this.formData.uses_layer_2 && this.formData.ethernet_protocol_number) {
      data.ethernet_protocol_number = this.formData.ethernet_protocol_number;
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }
}
