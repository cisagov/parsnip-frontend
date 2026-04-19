import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { ParserApiService, ParserImportResult } from '../../services/parser-api.service';
import { ToastService } from '../../services/toast.services';

type ConflictMode = 'error' | 'rename' | 'replace';

@Component({
  selector: 'app-import',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './import.component.html',
  styleUrls: ['./import.component.scss'],
})
export class ImportComponent {
  private readonly router = inject(Router);
  private readonly parserApi = inject(ParserApiService);
  private readonly toast = inject(ToastService);

  readonly selectedFile = signal<File | null>(null);
  readonly uploading = signal(false);
  readonly dragging = signal(false);
  readonly result = signal<ParserImportResult | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly errorDetails = signal<unknown>(null);
  readonly conflictExisting = signal<{ id: number; name: string } | null>(null);

  conflictMode: ConflictMode = 'error';
  parserNameOverride = '';

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.handleFile(file);
  }

  onFilePicked(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) this.handleFile(file);
    input.value = '';
  }

  clearSelection(): void {
    this.selectedFile.set(null);
    this.result.set(null);
    this.errorMessage.set(null);
    this.errorDetails.set(null);
    this.conflictExisting.set(null);
  }

  startUpload(): void {
    const file = this.selectedFile();
    if (!file) return;

    this.uploading.set(true);
    this.errorMessage.set(null);
    this.errorDetails.set(null);
    this.conflictExisting.set(null);
    this.result.set(null);

    this.parserApi
      .importParser(file, {
        onConflict: this.conflictMode,
        parserName: this.parserNameOverride.trim() || undefined,
      })
      .subscribe({
        next: (result) => {
          this.uploading.set(false);
          this.result.set(result);
          this.toast.success(`Imported parser '${result.parser_name}'`);
        },
        error: (err: HttpErrorResponse) => {
          this.uploading.set(false);
          this.handleError(err);
        },
      });
  }

  goToParser(): void {
    const r = this.result();
    if (r) this.router.navigate(['/parsers', r.parser_id]);
  }

  private handleFile(file: File): void {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pil') && !lower.endsWith('.zip')) {
      this.toast.error('File must be a .pil or .zip archive');
      return;
    }
    this.selectedFile.set(file);
    this.result.set(null);
    this.errorMessage.set(null);
    this.errorDetails.set(null);
    this.conflictExisting.set(null);
  }

  private handleError(err: HttpErrorResponse): void {
    const body = err.error ?? {};
    if (err.status === 409 && body.details?.parser_name) {
      this.conflictExisting.set({
        id: body.details.existing_parser_id,
        name: body.details.parser_name,
      });
      this.errorMessage.set(
        `A parser named '${body.details.parser_name}' already exists. Choose a conflict strategy and retry.`
      );
      return;
    }
    this.errorMessage.set(body.error || `Import failed (HTTP ${err.status})`);
    if (body.diagnostics) {
      this.errorDetails.set(body.diagnostics);
    } else if (body.details) {
      this.errorDetails.set(body.details);
    }
  }
}
