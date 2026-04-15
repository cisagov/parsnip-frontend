import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { ParserRef } from '../../../../models/parser.model';

export interface ParserFormConfigurationSeed {
  entry_point: string;
  uses_tcp: boolean;
  uses_udp: boolean;
  uses_layer_2: boolean;
  ethernet_protocol_number?: number | null;
}

export interface ParserFormPortTuple {
  number: number;
  tcp_or_udp: 'tcp' | 'udp';
}

export interface ParserFormResult {
  parser_name: string;
  configuration_id: number | null;
  configuration?: ParserFormConfigurationSeed;
  scopes?: string[];
  port_tuples?: ParserFormPortTuple[];
}

@Component({
  selector: 'app-parser-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './parser-form-modal.component.html',
  styleUrls: ['./parser-form-modal.component.scss'],
})
export class ParserFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly parserToEdit = input<ParserRef | null>(null);
  readonly save = output<ParserFormResult>();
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
    scopes: ['general'],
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
        parser_name: parser.name ?? '',
        entry_point: '',
        uses_tcp_ip: true,
        uses_tcp: false,
        uses_udp: false,
        uses_layer_2: false,
        tcp_ports: [8080],
        udp_ports: [8080],
        ethernet_protocol_number: null,
        scopes:
          parser.scope && parser.scope.length > 0 ? [...parser.scope] : ['general'],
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
        scopes: ['general'],
      };
    }
  }

  onTcpIpChange() {
    if (this.formData.uses_tcp_ip) {
      this.formData.uses_layer_2 = false;
      this.formData.ethernet_protocol_number = null;
    }
  }

  onLayer2Change() {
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
    const parserName = this.formData.parser_name?.trim();

    if (!parserName) {
      return;
    }

    const data: ParserFormResult = {
      parser_name: parserName,
      configuration_id: this.parserToEdit()?.configurationId ?? null,
    };

    // In edit mode only the parser_name is editable from this modal; config edits
    // happen in parser-detail. Emit just the name + existing configuration_id.
    if (!this.parserToEdit()) {
      data.configuration = {
        entry_point: this.formData.entry_point?.trim() ?? '',
        uses_tcp: !!this.formData.uses_tcp,
        uses_udp: !!this.formData.uses_udp,
        uses_layer_2: !!this.formData.uses_layer_2,
        ethernet_protocol_number: this.formData.ethernet_protocol_number ?? null,
      };

      const scopes: string[] = (this.formData.scopes ?? [])
        .map((s: string) => s?.trim())
        .filter((s: string) => !!s);
      if (scopes.length > 0) {
        data.scopes = scopes;
      }

      const port_tuples: ParserFormPortTuple[] = [];
      if (this.formData.uses_tcp_ip && this.formData.uses_tcp) {
        for (const p of this.formData.tcp_ports ?? []) {
          const n = Number(p);
          if (Number.isFinite(n) && n > 0) {
            port_tuples.push({ number: n, tcp_or_udp: 'tcp' });
          }
        }
      }
      if (this.formData.uses_tcp_ip && this.formData.uses_udp) {
        for (const p of this.formData.udp_ports ?? []) {
          const n = Number(p);
          if (Number.isFinite(n) && n > 0) {
            port_tuples.push({ number: n, tcp_or_udp: 'udp' });
          }
        }
      }
      if (port_tuples.length > 0) {
        data.port_tuples = port_tuples;
      }
    }

    this.save.emit(data);
  }

  onCancel() {
    this.cancel.emit();
  }

  // TCP/UDP Port Helpers
  getTcpPorts() {
    return this.formData.tcp_ports || [8080];
  }

  getUdpPorts() {
    return this.formData.udp_ports || [8080];
  }

  addTcpPort() {
    this.formData.tcp_ports ??= [];
    this.formData.tcp_ports.push(8080);
  }

  removeTcpPort(index: number) {
    this.formData.tcp_ports.splice(index, 1);
  }

  addUdpPort() {
    this.formData.udp_ports ??= [];
    this.formData.udp_ports.push(8080);
  }

  removeUdpPort(index: number) {
    this.formData.udp_ports.splice(index, 1);
  }

  // Scope Helpers
  getScopes() {
    return this.formData.scopes || ['general'];
  }

  addScope() {
    this.formData.scopes ??= [];
    this.formData.scopes.push('');
  }

  removeScope(index: number) {
    this.formData.scopes.splice(index, 1);
  }
}
