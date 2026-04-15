import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfigurationService } from '../../../../services/configuration.service';
import { forkJoin, Observable } from 'rxjs';
import {
  ConfigurationCreatePayload,
  ConfigurationDto,
  ConfigurationUpdatePayload,
  ScopeDto,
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
  readonly parserScopes = signal<ScopeDto[]>([]);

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
    const current = this.parser();
    if (!current) return;

    if (current.configuration_id == null) {
      const goEdit = confirm(
        'This parser has no configuration yet. Save a configuration first so scopes can be attached.\n\nClick OK to open the Edit Configuration form.',
      );
      if (goEdit) this.enterEditMode();
      return;
    }

    this.scopeModalOpen = true;
  }

  onScopeModalClose(): void {
    this.scopeModalOpen = false;
  }

  onScopesSaved(updatedScopeNames: string[]): void {
    this.scopeModalOpen = false;

    const current = this.parser();
    if (!current || current.configuration_id == null) return;

    const configurationId = current.configuration_id;
    const existing = this.parserScopes();
    const existingNames = new Set(existing.map((s) => s.name));
    const desiredNames = new Set(updatedScopeNames.map((n) => n.trim()).filter((n) => !!n));

    const toAdd = [...desiredNames].filter((name) => !existingNames.has(name));
    const toRemove = existing.filter((s) => !desiredNames.has(s.name));

    const ops = [
      ...toAdd.map((name) =>
        this.configService.createAndLinkScope(configurationId, { name }),
      ),
      ...toRemove.map((s) =>
        this.configService.unlinkScope(configurationId, s.scope_id),
      ),
    ];

    if (ops.length === 0) return;

    forkJoin(ops).subscribe({
      next: () => {
        this.loadParser(current.id);
        this.toast.success('Scope updated');
      },
      error: (err) => {
        console.error('Scope save failed:', err);
        this.toast.error('Failed to save scopes');
      },
    });
  }

  saveChanges() {
    const currentParser = this.parser();
    if (!currentParser) return;

    const payload: ConfigurationCreatePayload = {
      entry_point: this.editData.entry_point ?? '',
      uses_tcp: !!this.editData.uses_tcp,
      uses_udp: !!this.editData.uses_udp,
      uses_layer_2: !!this.editData.uses_layer_2,
      ethernet_protocol_number: this.editData.ethernet_protocol_number ?? null,
      version: '1.0',
    };

    const configurationId = currentParser.configuration_id;
    const save$: Observable<unknown> =
      configurationId == null
        ? this.configService.createAndLinkConfigurationForParser(
            currentParser.id,
            payload,
          )
        : this.configService.updateConfiguration(
            configurationId,
            payload as ConfigurationUpdatePayload,
          );

    save$.subscribe({
      next: () => {
        this.loadParser(currentParser.id);
        this.editMode.set(false);
        this.toast.success(
          configurationId == null
            ? 'Configuration created'
            : 'Configuration updated',
        );
      },
      error: (err: unknown) => {
        console.error('Save failed:', err);
        this.toast.error('Failed to save configuration');
      },
    });
  }

  loadParser(parserId: number) {
    this.loading.set(true);
    this.parserApi.getParser(parserId).subscribe({
      next: (parserRef: ParserRef) => {
        const cid = parserRef.configurationId;
        if (cid != null) {
          forkJoin({
            config: this.configService.getParserConfiguration(parserRef.id),
            scopes: this.configService.getScopesForConfiguration(cid),
          }).subscribe({
            next: ({ config, scopes }) => {
              this.parser.set(this.toViewModel(parserRef, config, scopes));
              this.parserScopes.set(scopes);
              this.loading.set(false);
            },
            error: (err) => {
              console.error('Error loading configuration or scopes:', err);
              this.parser.set(this.toViewModel(parserRef, null, []));
              this.parserScopes.set([]);
              this.loading.set(false);
            },
          });
        } else {
          this.parser.set(this.toViewModel(parserRef, null, []));
          this.parserScopes.set([]);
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
    this.router.navigate(['/parsers']);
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
        next: () => this.router.navigate(['/parsers']),
        error: (err) => console.error('Delete failed:', err),
      });
    }
  }

  addScope() {
    // Route through the unified scope modal so every add hits the backend.
    this.openScopeModal();
  }

  removeScope(scope: string) {
    const current = this.parser();
    if (!current || current.configuration_id == null) return;

    const scopeObj = this.parserScopes().find((s) => s.name === scope);
    if (!scopeObj) {
      this.toast.error('Scope not found in loaded list');
      return;
    }

    this.configService
      .unlinkScope(current.configuration_id, scopeObj.scope_id)
      .subscribe({
        next: () => {
          this.loadParser(current.id);
          this.toast.success('Scope removed');
        },
        error: (err) => {
          console.error('Scope remove failed:', err);
          this.toast.error('Failed to remove scope');
        },
      });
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
    scopes: ScopeDto[],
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
      scope: scopes.map((s) => s.name),
      user_types: [],
    };
  }
}
