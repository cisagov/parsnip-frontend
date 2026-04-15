import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfigurationService } from '../../../../services/configuration.service';
import {
  ConfigurationDto,
  ConfigurationUpdatePayload,
} from '../../../../models/configuration.model';
import { ParserApiService } from '../../../../services/parser-api.service';
import { ParserRef } from '../../../../models/parser.model';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { ToastService } from '../../../../services/toast.services';
import { ScopeModalComponent } from '../../../../shared/scope-modal/scope-modal.component';

interface ParserDetailViewModel {
  id: number;
  parser_name: string;
  configuration_id: number | null;
  entry_point: string;
  uses_tcp_ip: boolean;
  uses_tcp: boolean;
  uses_udp: boolean;
  uses_layer_2: boolean;
  ethernet_protocol_number: number | null;
  port_tuples: Array<{ protocol: string; port: number }>;
  scope: string[];
  user_types: Array<{
    id: number;
    type_name: string;
    func_name: string | null;
    return_type: string | null;
  }>;
}

@Component({
  selector: 'app-parser-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent, ScopeModalComponent],
  templateUrl: './parser-detail.component.html',
  styleUrls: ['./parser-detail.component.scss'],
})
export class ParserDetailComponent implements OnInit {
  private toast = inject(ToastService);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly configService = inject(ConfigurationService);
  private readonly parserApi = inject(ParserApiService);

  readonly parser = signal<ParserDetailViewModel | null>(null);
  readonly loading = signal(true);
  readonly editMode = signal(false);

  editData: any = {};
  scopeModalOpen = false;

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('parserId');
    const parserId = idParam != null ? Number(idParam) : NaN;
    if (!Number.isNaN(parserId)) {
      this.loadParser(parserId);
    } else {
      this.loading.set(false);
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
        ethernet_protocol_number: current.ethernet_protocol_number || null,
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
    this.editData.port_tuples ??= [];
    this.editData.port_tuples.push({ protocol: 'tcp', port: 8080 });
  }

  addUdpPort() {
    this.editData.port_tuples ??= [];
    this.editData.port_tuples.push({ protocol: 'udp', port: 8080 });
  }

  removePort(index: number) {
    this.editData.port_tuples.splice(index, 1);
  }

  openScopeModal(): void {
    this.scopeModalOpen = true;
  }

  onScopeModalClose(): void {
    this.scopeModalOpen = false;
  }

  onScopesSaved(updatedScopes: string[]): void {
    this.scopeModalOpen = false;

    const current = this.parser();
    if (!current) {
      return;
    }

    const updatedParser: ParserDetailViewModel = {
      ...current,
      scope: updatedScopes,
    };

    this.parser.set(updatedParser);

    this.toast.success('Scope updated');
  }

  saveChanges() {
    const currentParser = this.parser();
    if (!currentParser) return;

    const configurationId = currentParser.configuration_id;
    if (configurationId == null) {
      this.toast.error('No configuration linked to this parser');
      return;
    }

    const updates: ConfigurationUpdatePayload = {
      entry_point: this.editData.entry_point,
      uses_tcp: !!this.editData.uses_tcp,
      uses_udp: !!this.editData.uses_udp,
      uses_layer_2: !!this.editData.uses_layer_2,
      ethernet_protocol_number: this.editData.ethernet_protocol_number ?? null,
    };

    this.configService.updateConfiguration(configurationId, updates).subscribe({
      next: () => {
        this.loadParser(currentParser.id);
        this.editMode.set(false);
        this.toast.success('Parser updated successfully');
      },
      error: (err) => console.error('Update failed:', err),
    });
  }

  loadParser(parserId: number) {
    this.loading.set(true);
    this.parserApi.getParser(parserId).subscribe({
      next: (parserRef: ParserRef) => {
        if (parserRef.configurationId != null) {
          this.configService.getParserConfiguration(parserRef.id).subscribe({
            next: (config) => {
              this.parser.set(this.toViewModel(parserRef, config));
              this.loading.set(false);
            },
            error: (err) => {
              console.error('Error loading configuration:', err);
              this.parser.set(this.toViewModel(parserRef, null));
              this.loading.set(false);
            },
          });
        } else {
          this.parser.set(this.toViewModel(parserRef, null));
          this.loading.set(false);
        }
      },
      error: (err) => {
        console.error('Error loading parser:', err);
        this.loading.set(false);
      },
    });
  }

  goBack() {
    this.router.navigate(['/files']);
  }

  goToComponents() {
    const current = this.parser();
    if (current) {
      this.router.navigate(['/components', current.id]);
    } else {
      this.router.navigate(['/components']);
    }
  }

  downloadParser() {
    this.toast.info('Download not yet wired to new API');
  }

  copyParser() {
    this.toast.info('Copy functionality coming soon!');
  }

  deleteParser() {
    const current = this.parser();
    if (!current) return;
    if (
      confirm(
        `Are you sure you want to delete parser "${current.parser_name}"? This will delete all associated enums, bitfields, and objects.`,
      )
    ) {
      this.parserApi.deleteParser(current.id).subscribe({
        next: () => this.router.navigate(['/files']),
        error: (err) => console.error('Delete failed:', err),
      });
    }
  }

  addScope() {
    const scope = prompt('Enter new scope name:');
    if (scope && scope.trim()) {
      const currentParser = this.parser();
      if (currentParser) {
        const updatedScopes = [...(currentParser.scope || []), scope.trim()];
        this.parser.set({ ...currentParser, scope: updatedScopes });
      }
    }
  }

  removeScope(scope: string) {
    const currentParser = this.parser();
    if (currentParser) {
      const updatedScopes = currentParser.scope.filter((s) => s !== scope);
      this.parser.set({ ...currentParser, scope: updatedScopes });
    }
  }

  addUserType() {
    this.toast.info('User type management coming soon!');
  }

  deleteUserType(id: number) {
    if (confirm('Are you sure you want to delete this user type?')) {
      this.configService.deleteUserType(id).subscribe({
        next: () => {
          const current = this.parser();
          if (current) this.loadParser(current.id);
        },
        error: (err) => console.error('Delete failed:', err),
      });
    }
  }

  hasPortTuples(protocol: string): boolean {
    return this.parser()?.port_tuples?.some((pt) => pt.protocol === protocol) || false;
  }

  getTcpPorts(): string {
    const ports = this.parser()
      ?.port_tuples?.filter((pt) => pt.protocol === 'tcp')
      .map((pt) => pt.port);
    return ports && ports.length > 0 ? ports.join(', ') : 'Not configured';
  }

  getUdpPorts(): string {
    const ports = this.parser()
      ?.port_tuples?.filter((pt) => pt.protocol === 'udp')
      .map((pt) => pt.port);
    return ports && ports.length > 0 ? ports.join(', ') : 'Not configured';
  }

  private toViewModel(
    parserRef: ParserRef,
    config: ConfigurationDto | null,
  ): ParserDetailViewModel {
    return {
      id: parserRef.id,
      parser_name: parserRef.name,
      configuration_id: parserRef.configurationId ?? null,
      entry_point: config?.entry_point ?? '',
      // The old "uses_tcp_ip" flag does not exist on the new DTO; derive it
      // from whether tcp/udp transports are enabled.
      uses_tcp_ip: !!(config && (config.uses_tcp || config.uses_udp)),
      uses_tcp: !!config?.uses_tcp,
      uses_udp: !!config?.uses_udp,
      uses_layer_2: !!config?.uses_layer_2,
      ethernet_protocol_number: config?.ethernet_protocol_number ?? null,
      port_tuples: [],
      scope: parserRef.scope ?? [],
      user_types: [],
    };
  }
}
