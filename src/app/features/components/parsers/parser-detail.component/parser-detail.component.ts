import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfigurationService } from '../../../../services/configuration.service';
import { ObjectService } from '../../../../services/object.service';
import { forkJoin, Observable, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import {
  ConfigurationCreatePayload,
  ConfigurationDto,
  ConfigurationUpdatePayload,
  PortTupleDto,
  ScopeDto,
  UserTypeCreatePayload,
  UserTypeDto,
} from '../../../../models/configuration.model';
import { ObjectDto } from '../../../../models/object.model';
import { ParserApiService } from '../../../../services/parser-api.service';
import { ParserRef } from '../../../../models/parser.model';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { ToastService } from '../../../../services/toast.services';
import { ScopeModalComponent } from '../../../../shared/scope-modal/scope-modal.component';
import { UserTypeFormModalComponent } from '../user-type-form-modal.component/user-type-form-modal.component';
import { ParserDeleteModalComponent } from '../parser-delete-modal.component/parser-delete-modal.component';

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
  port_tuples: Array<{ id?: number; protocol: string; port: number }>;
  scope: string[];
  user_types: Array<{
    id: number;
    type_name: string;
    func_name: string | null;
    return_type: string | null;
  }>;
  short_description: string;
  long_description: string;
  conversion_file: string | null;
  signature_file: string | null;
}

interface ExportPreflightDiagnostic {
  kind: string;
  reason: string;
  object?: string;
  field?: string;
  switch?: string;
  action?: string;
  entry_point?: string;
  reference_type?: string;
  reference_scope?: string;
  referenced_kind?: string;
  dependencies?: string[];
}

interface ExportPreflightErrorPayload {
  error?: string;
  diagnostics: ExportPreflightDiagnostic[];
}

@Component({
  selector: 'app-parser-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent, ScopeModalComponent, UserTypeFormModalComponent, ParserDeleteModalComponent],
  templateUrl: './parser-detail.component.html',
  styleUrls: ['./parser-detail.component.scss'],
})
export class ParserDetailComponent implements OnInit {
  private toast = inject(ToastService);

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly configService = inject(ConfigurationService);
  private readonly objectService = inject(ObjectService);
  private readonly parserApi = inject(ParserApiService);

  readonly parser = signal<ParserDetailViewModel | null>(null);
  readonly loading = signal(true);
  readonly editMode = signal(false);
  readonly exporting = signal(false);
  readonly showDeleteModal = signal(false);
  readonly parserScopes = signal<ScopeDto[]>([]);
  readonly parserPortTuples = signal<PortTupleDto[]>([]);
  readonly parserObjects = signal<ObjectDto[]>([]);
  readonly exportErrorMessage = signal<string | null>(null);
  readonly exportDiagnostics = signal<ExportPreflightDiagnostic[]>([]);

  editData: any = {};
  scopeModalOpen = false;
  userTypeModalOpen = false;
  editingUserType: UserTypeDto | null = null;
  readonly parserUserTypes = signal<UserTypeDto[]>([]);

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
      this.clearExportDiagnostics();
      const raw = current.entry_point || '';
      const dotIndex = raw.indexOf('.');
      const entry_point_scope = dotIndex > 0 ? raw.slice(0, dotIndex) : '';
      const entry_point_object = dotIndex > 0 ? raw.slice(dotIndex + 1) : '';
      this.editData = {
        entry_point_raw: raw,
        entry_point_scope,
        entry_point_object,
        uses_tcp_ip: current.uses_tcp_ip || false,
        uses_layer_2: current.uses_layer_2 || false,
        uses_tcp: current.uses_tcp || false,
        uses_udp: current.uses_udp || false,
        port_tuples: (current.port_tuples || []).map((pt) => ({ ...pt })),
        ethernet_protocol_number: current.ethernet_protocol_number || null,
        short_description: current.short_description || '',
        long_description: current.long_description || '',
        conversion_file: current.conversion_file || null,
        signature_file: current.signature_file || null,
      };
      this.editMode.set(true);
      this.objectService.getObjectsForParser(current.id).subscribe({
        next: (objs) => this.parserObjects.set(objs),
        error: () => this.parserObjects.set([]),
      });
    }
  }

  objectsInSelectedScope(): ObjectDto[] {
    const scopeName = this.editData?.entry_point_scope;
    if (!scopeName) return [];
    const scopeId = this.parserScopes().find((s) => s.name === scopeName)?.scope_id;
    if (scopeId == null) return [];
    return this.parserObjects().filter((o) => o.scope_id === scopeId);
  }

  onEntryPointScopeChange() {
    this.editData.entry_point_object = '';
  }

  composedEntryPoint(): string {
    const s = (this.editData?.entry_point_scope || '').trim();
    const o = (this.editData?.entry_point_object || '').trim();
    return s && o ? `${s}.${o}` : '';
  }

  cancelEdit() {
    this.editMode.set(false);
    this.editData = {};
  }

  downloadPackage() {
    const current = this.parser();
    if (!current) return;

    this.exporting.set(true);
    this.clearExportDiagnostics();

    this.parserApi.generateIL(current.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${current.parser_name}.pil`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
        this.exporting.set(false);
        this.toast.success(`Downloaded ${current.parser_name}.pil`);
      },
      error: (err: unknown) => {
        void this.handleExportError(err);
      },
    });
  }

  dismissExportDiagnostics() {
    this.clearExportDiagnostics();
  }

  formatDiagnosticTitle(diagnostic: ExportPreflightDiagnostic): string {
    if (diagnostic.object && diagnostic.field) {
      return `${diagnostic.object}.${diagnostic.field}`;
    }

    if (diagnostic.switch && diagnostic.action) {
      return `${diagnostic.switch}.${diagnostic.action}`;
    }

    if (diagnostic.entry_point) {
      return diagnostic.entry_point;
    }

    if (diagnostic.object) {
      return diagnostic.object;
    }

    if (diagnostic.switch) {
      return diagnostic.switch;
    }

    return diagnostic.kind.replaceAll('_', ' ');
  }

  formatDiagnosticMeta(diagnostic: ExportPreflightDiagnostic): string[] {
    const meta: string[] = [];
    if (diagnostic.referenced_kind) {
      meta.push(`reference kind: ${diagnostic.referenced_kind}`);
    }
    if (diagnostic.reference_type) {
      meta.push(`reference: ${diagnostic.reference_type}`);
    }
    if (diagnostic.reference_scope) {
      meta.push(`scope: ${diagnostic.reference_scope}`);
    }
    if (diagnostic.dependencies?.length) {
      meta.push(`dependencies: ${diagnostic.dependencies.join(', ')}`);
    }
    return meta;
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

  removePort(port: { id?: number; protocol: string; port: number }) {
    const idx = this.editData.port_tuples?.indexOf(port) ?? -1;
    if (idx >= 0) this.editData.port_tuples.splice(idx, 1);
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

    const composed = this.composedEntryPoint();
    const entryPoint = composed || (this.editData.entry_point_raw ?? '');

    const payload: ConfigurationCreatePayload = {
      entry_point: entryPoint,
      uses_tcp: !!this.editData.uses_tcp,
      uses_udp: !!this.editData.uses_udp,
      uses_layer_2: !!this.editData.uses_layer_2,
      ethernet_protocol_number: this.editData.ethernet_protocol_number ?? null,
      version: '1.0',
      short_description: this.editData.short_description ?? '',
      long_description: this.editData.long_description ?? '',
      conversion_file: this.editData.conversion_file || null,
      signature_file: this.editData.signature_file || null,
    };

    const configurationId = currentParser.configuration_id;
    const configSave$: Observable<number | null> =
      configurationId == null
        ? this.configService
            .createAndLinkConfigurationForParser(currentParser.id, payload)
            .pipe(switchMap((res) => of(res.configuration_id ?? null)))
        : this.configService
            .updateConfiguration(configurationId, payload as ConfigurationUpdatePayload)
            .pipe(switchMap(() => of<number | null>(configurationId)));

    let configSaved = false;

    configSave$
      .pipe(
        switchMap((cid) => {
          configSaved = true;
          return this.reconcilePortTuples(cid).pipe(switchMap(() => of(cid)));
        }),
      )
      .subscribe({
        next: () => {
          this.loadParser(currentParser.id);
          this.editMode.set(false);
          this.clearExportDiagnostics();
          this.toast.success(
            configurationId == null
              ? 'Configuration created'
              : 'Configuration updated',
          );
        },
        error: (err: unknown) => {
          console.error('Save failed:', err);
          if (configSaved) {
            this.loadParser(currentParser.id);
            this.editMode.set(false);
            this.toast.error(
              'Configuration saved, but port-tuple updates did not fully persist. Re-open edit mode to review actual ports and retry.',
            );
          } else {
            this.toast.error('Failed to save configuration');
          }
        },
      });
  }

  // Errors propagate — a port op failure is config drift, not a batch abort.
  private reconcilePortTuples(configurationId: number | null): Observable<unknown> {
    if (configurationId == null) return of(null);

    const edited = (this.editData.port_tuples || []) as Array<{
      id?: number;
      protocol: string;
      port: number;
    }>;
    const existing = this.parserPortTuples();
    const editedIds = new Set(
      edited.map((pt) => pt.id).filter((id): id is number => id != null),
    );

    const ops: Observable<unknown>[] = [];

    for (const pt of edited) {
      if (pt.id == null) {
        ops.push(
          this.configService.createAndLinkPortTuple(configurationId, {
            number: pt.port,
            tcp_or_udp: pt.protocol,
          }),
        );
        continue;
      }
      const prev = existing.find((e) => e.port_tuple_id === pt.id);
      if (prev && (prev.number !== pt.port || prev.tcp_or_udp !== pt.protocol)) {
        ops.push(
          this.configService.updatePortTuple(pt.id, {
            number: pt.port,
            tcp_or_udp: pt.protocol,
          }),
        );
      }
    }

    for (const prev of existing) {
      if (!editedIds.has(prev.port_tuple_id)) {
        ops.push(this.configService.unlinkPortTuple(configurationId, prev.port_tuple_id));
      }
    }

    return ops.length > 0 ? forkJoin(ops) : of(null);
  }

  loadParser(parserId: number) {
    this.loading.set(true);
    this.clearExportDiagnostics();
    this.parserApi.getParser(parserId).subscribe({
      next: (parserRef: ParserRef) => {
        const cid = parserRef.configurationId;
        if (cid != null) {
          forkJoin({
            config: this.configService.getParserConfiguration(parserRef.id),
            scopes: this.configService.getScopesForConfiguration(cid),
            portTuples: this.configService.getPortTuplesForConfiguration(cid),
            userTypes: this.configService.getUserTypesForConfiguration(cid),
          }).subscribe({
            next: ({ config, scopes, portTuples, userTypes }) => {
              this.parser.set(this.toViewModel(parserRef, config, scopes, portTuples, userTypes));
              this.parserScopes.set(scopes);
              this.parserPortTuples.set(portTuples);
              this.parserUserTypes.set(userTypes);
              this.loading.set(false);
            },
            error: (err) => {
              console.error('Error loading configuration or scopes:', err);
              this.parser.set(this.toViewModel(parserRef, null, [], []));
              this.parserScopes.set([]);
              this.parserPortTuples.set([]);
              this.parserUserTypes.set([]);
              this.loading.set(false);
            },
          });
        } else {
          this.parser.set(this.toViewModel(parserRef, null, [], []));
          this.parserScopes.set([]);
          this.parserPortTuples.set([]);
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

  deleteParser() {
    if (!this.parser()) return;
    this.showDeleteModal.set(true);
  }

  onConfirmDelete(parserId: number) {
    this.parserApi.deleteParser(parserId).subscribe({
      next: () => {
        this.showDeleteModal.set(false);
        this.router.navigate(['/parsers']);
      },
      error: (err) => {
        console.error('Delete failed:', err);
        this.toast.error('Failed to delete parser.');
      },
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
  }

  get deletingParserRef(): ParserRef | null {
    const p = this.parser();
    if (!p) return null;
    return { id: p.id, name: p.parser_name, configurationId: p.configuration_id };
  }

  addScope() {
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
    portTuples: PortTupleDto[] = [],
    userTypes: UserTypeDto[] = [],
  ): ParserDetailViewModel {
    return {
      id: parserRef.id,
      parser_name: parserRef.name,
      configuration_id: parserRef.configurationId ?? null,
      entry_point: config?.entry_point ?? '',
      uses_tcp_ip: !!(config && (config.uses_tcp || config.uses_udp)),
      uses_tcp: !!config?.uses_tcp,
      uses_udp: !!config?.uses_udp,
      uses_layer_2: !!config?.uses_layer_2,
      ethernet_protocol_number: config?.ethernet_protocol_number ?? null,
      port_tuples: portTuples.map((pt) => ({
        id: pt.port_tuple_id,
        protocol: pt.tcp_or_udp,
        port: pt.number,
      })),
      scope: scopes.map((s) => s.name),
      user_types: userTypes.map((ut) => ({
        id: ut.user_type_id,
        type_name: ut.type_name,
        func_name: ut.function_name,
        return_type: ut.return_type,
      })),
      short_description: config?.short_description ?? '',
      long_description: config?.long_description ?? '',
      conversion_file: config?.conversion_file ?? null,
      signature_file: config?.signature_file ?? null,
    };
  }

  addUserType() {
    this.editingUserType = null;
    this.userTypeModalOpen = true;
  }

  onEditUserType(ut: { id: number; type_name: string; func_name: string | null; return_type: string | null }) {
    const dto = this.parserUserTypes().find((u) => u.user_type_id === ut.id);
    if (dto) {
      this.editingUserType = dto;
      this.userTypeModalOpen = true;
    }
  }

  onSaveUserType(payload: UserTypeCreatePayload) {
    const current = this.parser();
    if (!current) return;

    if (this.editingUserType) {
      this.configService.updateUserType(this.editingUserType.user_type_id, payload).subscribe({
        next: () => {
          this.userTypeModalOpen = false;
          this.editingUserType = null;
          this.loadParser(current.id);
          this.toast.success('User type updated');
        },
        error: (err) => {
          console.error('User type update failed:', err);
          this.toast.error('Failed to update user type');
        },
      });
    } else if (current.configuration_id != null) {
      this.configService.createAndLinkUserType(current.configuration_id, payload).subscribe({
        next: () => {
          this.userTypeModalOpen = false;
          this.loadParser(current.id);
          this.toast.success('User type created');
        },
        error: (err) => {
          console.error('User type creation failed:', err);
          this.toast.error('Failed to create user type');
        },
      });
    } else {
      this.toast.error('Save a configuration first before adding user types');
    }
  }

  onFileUpload(event: Event, field: 'conversion_file' | 'signature_file') {
    const input = event.target as HTMLInputElement;
    const file = input?.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1] ?? reader.result;
      this.editData[field] = base64;
    };
    reader.readAsDataURL(file);
  }

  clearFile(field: 'conversion_file' | 'signature_file') {
    this.editData[field] = null;
  }

  onCancelUserType() {
    this.userTypeModalOpen = false;
    this.editingUserType = null;
  }

  private clearExportDiagnostics() {
    this.exportErrorMessage.set(null);
    this.exportDiagnostics.set([]);
  }

  private async handleExportError(err: unknown): Promise<void> {
    this.exporting.set(false);

    const preflight = await this.parsePreflightError(err);
    if (preflight) {
      this.exportErrorMessage.set(preflight.error ?? 'IL preflight failed');
      this.exportDiagnostics.set(preflight.diagnostics);
      this.toast.error(`Export blocked by ${preflight.diagnostics.length} preflight issue(s).`);
      return;
    }

    console.error('Failed to generate PIL package:', err);
    this.toast.error(
      err instanceof HttpErrorResponse && err.status === 404
        ? 'generate_il endpoint not available on the backend yet'
        : 'Failed to generate PIL package',
    );
  }

  private async parsePreflightError(
    err: unknown,
  ): Promise<ExportPreflightErrorPayload | null> {
    if (!(err instanceof HttpErrorResponse) || err.status !== 422) {
      return null;
    }

    const parsed = await this.parseErrorBody(err.error);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray((parsed as ExportPreflightErrorPayload).diagnostics)
    ) {
      return null;
    }

    return parsed as ExportPreflightErrorPayload;
  }

  private async parseErrorBody(body: unknown): Promise<unknown> {
    if (body instanceof Blob) {
      const text = await body.text();
      if (!text) return null;
      try {
        return JSON.parse(text);
      } catch {
        return text;
      }
    }

    if (typeof body === 'string') {
      try {
        return JSON.parse(body);
      } catch {
        return body;
      }
    }

    return body;
  }
}
