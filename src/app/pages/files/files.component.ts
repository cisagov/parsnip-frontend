import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { ConfigurationService } from '../../services/configuration.service';
import { ParserApiService } from '../../services/parser-api.service';
import { ParserRef } from '../../models/parser.model';
import { ParserFormModalComponent } from '../../features/components/parsers/parser-form-modal.component/parser-form-modal.component';
import { ParserDeleteModalComponent } from '../../features/components/parsers/parser-delete-modal.component/parser-delete-modal.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { Configuration } from '../../models/configuration.model';

@Component({
  selector: 'app-files',
  standalone: true,
  imports: [CommonModule, IconComponent, ParserFormModalComponent, ParserDeleteModalComponent],
  templateUrl: './files.component.html',
  styleUrls: ['./files.component.scss'],
})
export class FilesComponent implements OnInit {
  private readonly parserApi = inject(ParserApiService);
  private readonly configService = inject(ConfigurationService);
  private readonly router = inject(Router);

  readonly parsers = signal<ParserRef[]>([]);
  readonly loading = signal(false);
  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingParser = signal<ParserRef | null>(null);
  readonly deletingParser = signal<ParserRef | null>(null);

  ngOnInit(): void {
    this.loadParsers();
  }

  loadParsers(): void {
    this.loading.set(true);

    this.parserApi.getParsers().subscribe({
      next: (parsers) => {
        this.parsers.set(parsers);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load parsers', err);
        this.loading.set(false);
      },
    });
  }

  onAddConfiguration(): void {
    this.editingParser.set(null);
    this.showFormModal.set(true);
  }

  onEdit(parser: ParserRef): void {
    this.router.navigate(['/files', parser.name]);
  }

  onSaveParser(data: Partial<Configuration>): void {
    const parser_name = data.parser_name?.trim();

    if (!parser_name) {
      console.error('parser_name is required');
      return;
    }

    const payload = {
      parser_name,
      configuration_id: data.id ?? null,
    };

    const editing = this.editingParser();

    if (editing) {
      this.parserApi.updateParser(editing.id, payload).subscribe({
        next: () => {
          this.showFormModal.set(false);
          this.editingParser.set(null);
          this.loadParsers();
        },
        error: (err) => {
          console.error('Failed to update parser', err);
        },
      });
    } else {
      this.parserApi.createParser(payload).subscribe({
        next: () => {
          this.showFormModal.set(false);
          this.loadParsers();
        },
        error: (err) => {
          console.error('Failed to create parser', err);
        },
      });
    }
  }

  onCancelForm(): void {
    this.showFormModal.set(false);
    this.editingParser.set(null);
  }

  onDelete(parser: ParserRef): void {
    this.deletingParser.set(parser);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete(_parserName?: number): void {
    const parser = this.deletingParser();
    if (!parser) return;

    this.parserApi.deleteParser(parser.id).subscribe({
      next: () => {
        this.showDeleteModal.set(false);
        this.deletingParser.set(null);
        this.loadParsers();
      },
      error: (err) => {
        console.error('Failed to delete parser', err);
        this.showDeleteModal.set(false);
        this.deletingParser.set(null);
      },
    });
  }

  onCancelDelete(): void {
    this.showDeleteModal.set(false);
    this.deletingParser.set(null);
  }

  onDownload(parser: ParserRef): void {
    this.configService.downloadConfiguration(parser.name).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${parser.name}.zip`;
        a.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Failed to download configuration', err);
      },
    });
  }
}