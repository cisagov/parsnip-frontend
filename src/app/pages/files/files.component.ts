import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ConfigurationService } from '../../services/configuration.service';
import { Configuration } from '../../models/configuration.model';
import { ParserFormModalComponent } from '../../features/components/parsers/parser-form-modal.component/parser-form-modal.component';
import { ParserDeleteModalComponent } from '../../features/components/parsers/parser-delete-modal.component/parser-delete-modal.component';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-files',
  standalone: true,
  imports: [CommonModule, IconComponent, ParserFormModalComponent, ParserDeleteModalComponent],
  templateUrl: './files.component.html',
  styleUrls: ['./files.component.scss'],
})
export class FilesComponent implements OnInit {
  private readonly configService = inject(ConfigurationService);
  private readonly router = inject(Router);

  readonly configurations = this.configService.configurations;
  readonly loading = this.configService.loading;
  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingParser = signal<Configuration | null>(null);
  readonly deletingParser = signal<Configuration | null>(null);

  ngOnInit() {
    this.loadConfigurations();
  }

  loadConfigurations() {
    this.configService.getConfigurations().subscribe();
  }

  onAddConfiguration() {
    this.editingParser.set(null);
    this.showFormModal.set(true);
  }

  onEdit(config: Configuration) {
    this.router.navigate(['/files', config.parser_name]);
  }

  onSaveParser(data: Partial<Configuration>) {
    if (this.editingParser()) {
      // Update existing parser
      this.configService
        .updateConfiguration(this.editingParser()!.parser_name, data)
        .subscribe(() => {
          this.showFormModal.set(false);
          this.editingParser.set(null);
          this.loadConfigurations();
        });
    } else {
      // Create new parser
      this.configService.createConfiguration(data).subscribe(() => {
        this.showFormModal.set(false);
        this.loadConfigurations();
      });
    }
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingParser.set(null);
  }

  onDelete(config: Configuration) {
    this.deletingParser.set(config);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete(parserName: string) {
    this.configService.deleteConfiguration(parserName).subscribe({
      next: () => {
        this.showDeleteModal.set(false);
        this.deletingParser.set(null);
        this.loadConfigurations();
      },
      error: (err: unknown) => {
        alert('Delete endpoint not yet implemented in backend');
        console.error(err);
        this.showDeleteModal.set(false);
        this.deletingParser.set(null);
      },
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingParser.set(null);
  }

  onDownload(config: Configuration) {
    this.configService.downloadConfiguration(config.parser_name).subscribe((blob: Blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${config.parser_name}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
