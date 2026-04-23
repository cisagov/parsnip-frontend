import { Injectable, inject, signal } from '@angular/core';

import {
  CompileEvent,
  CompileResult,
  ParserApiService,
} from '../../services/parser-api.service';
import { ToastService } from '../../services/toast.services';

// Root-provided so an in-flight compile (5+ min) survives navigating away
// from the Compile page and back. Only one compile at a time — callers must
// check `compiling()` before starting another.
@Injectable({ providedIn: 'root' })
export class CompileStateService {
  private readonly parserApi = inject(ParserApiService);
  private readonly toast = inject(ToastService);

  readonly selectedFile = signal<File | null>(null);
  readonly compiling = signal(false);
  readonly result = signal<CompileResult | null>(null);
  readonly errorResult = signal<CompileResult | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly stage = signal<'parsnip-compiler' | 'spicyz' | null>(null);
  readonly compilerLog = signal<string>('');

  handleFile(file: File): boolean {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pil') && !lower.endsWith('.zip')) {
      this.toast.error('File must be a .pil or .zip archive');
      return false;
    }
    this.selectedFile.set(file);
    this.result.set(null);
    this.errorResult.set(null);
    this.errorMessage.set(null);
    this.stage.set(null);
    this.compilerLog.set('');
    return true;
  }

  clearSelection(): void {
    if (this.compiling()) return;
    this.selectedFile.set(null);
    this.result.set(null);
    this.errorResult.set(null);
    this.errorMessage.set(null);
    this.stage.set(null);
    this.compilerLog.set('');
  }

  async startCompile(): Promise<void> {
    if (this.compiling()) return;
    const file = this.selectedFile();
    if (!file) return;

    this.compiling.set(true);
    this.result.set(null);
    this.errorResult.set(null);
    this.errorMessage.set(null);
    this.stage.set('parsnip-compiler');
    this.compilerLog.set('');

    try {
      for await (const ev of this.parserApi.compileParserStreamed(file)) {
        this.handleEvent(ev);
      }
    } catch (err) {
      console.error('compile stream aborted', err);
      this.errorMessage.set(
        err instanceof Error ? `Compile stream aborted: ${err.message}` : 'Compile stream aborted',
      );
      this.toast.error(this.errorMessage()!);
    } finally {
      this.compiling.set(false);
    }
  }

  downloadArtifact(): void {
    const r = this.result();
    if (r?.artifact_zip_b64) this.triggerArtifactDownload(r.artifact_zip_b64);
  }

  stageLabel(): string {
    const s = this.stage();
    if (s === 'parsnip-compiler') return 'parsnip compiler';
    if (s === 'spicyz') return 'spicyz';
    return '';
  }

  private handleEvent(ev: CompileEvent): void {
    switch (ev.type) {
      case 'stage':
        this.stage.set(ev.stage === 'parsnip-compiler' ? 'parsnip-compiler' : 'spicyz');
        return;
      case 'log':
        if (ev.stream === 'compiler') {
          this.compilerLog.update((s) => s + ev.line);
        }
        return;
      case 'done':
        if (ev.compile_log && ev.compile_log.length > this.compilerLog().length) {
          this.compilerLog.set(ev.compile_log);
        }
        this.result.set({
          ok: true,
          artifact_zip_b64: ev.artifact_zip_b64,
          compile_log: this.compilerLog(),
        });
        if (ev.artifact_zip_b64) {
          this.triggerArtifactDownload(ev.artifact_zip_b64);
        }
        this.toast.success('Compiled — artifacts downloaded');
        return;
      case 'error': {
        if (ev.compile_log && ev.compile_log.length > this.compilerLog().length) {
          this.compilerLog.set(ev.compile_log);
        }
        this.errorResult.set({
          ok: false,
          compile_log: this.compilerLog(),
          stage: ev.stage,
          error: ev.error,
        });
        const where = ev.stage ? ` at ${ev.stage}` : '';
        const detail = ev.error ? `: ${ev.error}` : '';
        this.errorMessage.set(`Compile failed${where}${detail}`);
        this.toast.error(this.errorMessage()!);
        return;
      }
    }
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
}
