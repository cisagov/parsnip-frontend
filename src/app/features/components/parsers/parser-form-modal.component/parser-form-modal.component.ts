import { Component, input, output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { Configuration } from '../../../../models/configuration.model';
import { ParserRef } from '../../../../models/parser.model';

@Component({
  selector: 'app-parser-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './parser-form-modal.component.html',
  styleUrls: ['./parser-form-modal.component.scss']
})
export class ParserFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly parserToEdit = input<Configuration | ParserRef | null>(null);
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
    const tcpPorts =
      'port_tuples' in parser
        ? parser.port_tuples?.filter((pt: any) => pt.protocol === 'tcp').map((pt: any) => pt.port) || []
        : [];

    const udpPorts =
      'port_tuples' in parser
        ? parser.port_tuples?.filter((pt: any) => pt.protocol === 'udp').map((pt: any) => pt.port) || []
        : [];

    this.formData = {
      parser_name: 'parser_name' in parser ? parser.parser_name : parser.name,
      entry_point: 'entry_point' in parser ? parser.entry_point || '' : '',
      uses_tcp_ip: 'uses_tcp_ip' in parser ? (parser.uses_tcp_ip ?? true) : true,
      uses_tcp: tcpPorts.length > 0,
      uses_udp: 'uses_udp' in parser ? (parser.uses_udp ?? false) : false,
      uses_layer_2: 'uses_layer_2' in parser ? (parser.uses_layer_2 ?? false) : false,
      tcp_ports: tcpPorts.length > 0 ? tcpPorts : [8080],
      udp_ports: udpPorts.length > 0 ? udpPorts : [8080],
      ethernet_protocol_number:
        'ethernet_protocol_number' in parser ? (parser.ethernet_protocol_number || null) : null,
      scopes:
        'scope' in parser && parser.scope && parser.scope.length > 0
          ? parser.scope
          : ['general']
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

  // onSubmit() {
  //   const filteredScopes = this.formData.scopes.filter((s: string) => s.trim() !== '');

  //   const data: Partial<Configuration> = {
  //     parser_name: this.formData.parser_name,
  //     uses_tcp_ip: this.formData.uses_tcp_ip,
  //     uses_udp: this.formData.uses_udp,
  //     uses_layer_2: this.formData.uses_layer_2,
  //     entry_point: this.formData.entry_point || '',
  //     scope: filteredScopes.length > 0 ? filteredScopes : ['general']
  //   };

  //   if (this.formData.uses_tcp_ip) {
  //     data.port_tuples = [];
  //     if (this.formData.uses_tcp) {
  //       this.formData.tcp_ports.forEach((port: number) => {
  //         if (port > 0 && port <= 65535) {
  //           data.port_tuples!.push({ protocol: 'tcp', port });
  //         }
  //       });
  //     }
  //     if (this.formData.uses_udp) {
  //       this.formData.udp_ports.forEach((port: number) => {
  //         if (port > 0 && port <= 65535) {
  //           data.port_tuples!.push({ protocol: 'udp', port });
  //         }
  //       });
  //     }
  //   }

  //   if (this.formData.uses_layer_2 && this.formData.ethernet_protocol_number) {
  //     data.ethernet_protocol_number = this.formData.ethernet_protocol_number;
  //   }

  //   this.save.emit(data);
  // }

  onSubmit() {
    const parserName = this.formData.parser_name?.trim();

    if (!parserName) {
      return;
    }

    const data = {
      parser_name: parserName,
      configuration_id: null // or keep if you want to wire it later
    };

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
