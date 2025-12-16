import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ConfigurationService } from '../../../../services/configuration.service';
import { Configuration } from '../../../../models/configuration.model';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { ToastService } from '../../../../services/toast.services';
import { ScopeModalComponent } from '../../../../shared/scope-modal/scope-modal.component';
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

  readonly parser = signal<Configuration | null>(null);
  readonly loading = signal(true);
  readonly editMode = signal(false);

  editData: any = {};
  scopeModalOpen = false;

  ngOnInit() {
    const parserName = this.route.snapshot.paramMap.get('name');
    if (parserName) this.loadParser(parserName);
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

    // Update the parser locally
    const updatedParser = {
      ...current,
      scope: updatedScopes,
    };

    // If parser is a signal:
    this.parser.set(updatedParser);

    // If you have a dedicated save/update method, call it here:
    // this.parserService.updateParser(updatedParser).subscribe( ... )

    // For now, at least give feedback:
    this.toast.success('Scope updated');
  }

  saveChanges() {
    const currentParser = this.parser();
    if (!currentParser) return;

    let cleanedPortTuples = this.editData.port_tuples || [];
    if (!this.editData.uses_tcp)
      cleanedPortTuples = cleanedPortTuples.filter((pt: any) => pt.protocol !== 'tcp');
    if (!this.editData.uses_udp)
      cleanedPortTuples = cleanedPortTuples.filter((pt: any) => pt.protocol !== 'udp');

    const updates: Partial<Configuration> = {
      entry_point: this.editData.entry_point,
      uses_tcp_ip: this.editData.uses_tcp_ip,
      uses_layer_2: this.editData.uses_layer_2,
      uses_udp: this.editData.uses_udp,
      port_tuples: cleanedPortTuples,
      ethernet_protocol_number: this.editData.ethernet_protocol_number,
    };

    this.updateParser(updates);
    this.editMode.set(false);

    this.toast.success('Parser updated successfully');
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
      },
    });
  }

  goBack() {
    this.router.navigate(['/files']);
  }

  goToComponents() {
    this.router.navigate(['/components'], {
      state: { selectedParser: this.parser()?.parser_name },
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
        error: (err) => console.error('Download failed:', err),
      });
    }
  }

  copyParser() {
    // alert('Copy functionality coming soon!');
    this.toast.info('Copy functionality coming soon!');
  }

  deleteParser() {
    if (
      confirm(
        `Are you sure you want to delete parser "${this.parser()?.parser_name}"? This will delete all associated enums, bitfields, and objects.`,
      )
    ) {
      const parserName = this.parser()?.parser_name;
      if (parserName) {
        this.configService.deleteConfiguration(parserName).subscribe({
          next: () => this.router.navigate(['/files']),
          error: (err) => console.error('Delete failed:', err),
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
      const updatedScopes = currentParser.scope.filter((s) => s !== scope);
      this.updateParser({ scope: updatedScopes });
    }
  }

  addUserType() {
    // alert('User type management coming soon!');
    this.toast.info('User type management coming soon!');
  }

  deleteUserType(id: number) {
    if (confirm('Are you sure you want to delete this user type?')) {
      this.configService.deleteUserType(id).subscribe({
        next: () => {
          const parserName = this.parser()?.parser_name;
          if (parserName) this.loadParser(parserName);
        },
        error: (err) => console.error('Delete failed:', err),
      });
    }
  }

  private updateParser(updates: Partial<Configuration>) {
    const currentParser = this.parser();
    if (currentParser) {
      this.configService.updateConfiguration(currentParser.parser_name, updates).subscribe({
        next: () => this.loadParser(currentParser.parser_name),
        error: (err) => console.error('Update failed:', err),
      });
    }
  }

  hasPortTuples(protocol: string): boolean {
    return this.parser()?.port_tuples?.some((pt) => pt.protocol === protocol) || false;
  }

  getTcpPorts(): string {
    const ports = this.parser()?.port_tuples
      ?.filter((pt) => pt.protocol === 'tcp')
      .map((pt) => pt.port);
    return ports && ports.length > 0 ? ports.join(', ') : 'Not configured';
  }

  getUdpPorts(): string {
    const ports = this.parser()?.port_tuples
      ?.filter((pt) => pt.protocol === 'udp')
      .map((pt) => pt.port);
    return ports && ports.length > 0 ? ports.join(', ') : 'Not configured';
  }
}
