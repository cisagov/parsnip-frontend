import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';

import { CompileResult, ParserApiService } from '../../services/parser-api.service';
import { ToastService } from '../../services/toast.services';

@Component({
  selector: 'app-compile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './compile.component.html',
  styleUrls: ['./compile.component.scss'],
})
export class CompileComponent {
  private readonly parserApi = inject(ParserApiService);
  private readonly toast = inject(ToastService);

  readonly selectedFile = signal<File | null>(null);
  readonly compiling = signal(false);
  readonly dragging = signal(false);
  readonly result = signal<CompileResult | null>(null);
  readonly errorResult = signal<CompileResult | null>(null);
  readonly errorMessage = signal<string | null>(null);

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
    this.errorResult.set(null);
    this.errorMessage.set(null);
  }

  startCompile(): void {
    const file = this.selectedFile();
    if (!file) return;

    this.compiling.set(true);
    this.result.set(null);
    this.errorResult.set(null);
    this.errorMessage.set(null);

    this.parserApi.compileParser(file).subscribe({
      next: (r) => {
        this.compiling.set(false);
        this.result.set(r);
        if (r.artifact_zip_b64) {
          this.triggerArtifactDownload(r.artifact_zip_b64);
        }
        this.toast.success('Compiled — artifacts downloaded');
      },
      error: (err: HttpErrorResponse) => {
        this.compiling.set(false);
        this.handleError(err);
      },
    });
  }

  downloadArtifact(): void {
    const r = this.result();
    if (r?.artifact_zip_b64) this.triggerArtifactDownload(r.artifact_zip_b64);
  }

  private triggerArtifactDownload(b64: string): void {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const baseName = this.selectedFile()?.name?.replace(/\.(pil|zip)$/i, '') || 'parser';
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${baseName}-compiled.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  private handleFile(file: File): void {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pil') && !lower.endsWith('.zip')) {
      this.toast.error('File must be a .pil or .zip archive');
      return;
    }
    this.selectedFile.set(file);
    this.result.set(null);
    this.errorResult.set(null);
    this.errorMessage.set(null);
  }

  private handleError(err: HttpErrorResponse): void {
    const body = (err.error ?? {}) as Partial<CompileResult> & { error?: string; detail?: string };
    if (err.status === 422 && (body.compile_log !== undefined || body.spicyz_log !== undefined)) {
      this.errorResult.set({
        ok: false,
        compile_log: body.compile_log ?? '',
        spicyz_log: body.spicyz_log ?? '',
        stage: body.stage,
        error: body.error,
      });
      const where = body.stage ? ` at ${body.stage}` : '';
      this.errorMessage.set(`Compile failed${where}.`);
      return;
    }
    this.errorMessage.set(body.error || `Compile failed (HTTP ${err.status})`);
    this.toast.error(this.errorMessage()!);
  }
}
