import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  CompileEvent,
  CompileResult,
  ParserApiService,
} from '../../services/parser-api.service';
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

  /** Stage the compiler microservice is currently in. `null` outside of a run. */
  readonly stage = signal<'parsnip-compiler' | 'spicyz' | null>(null);
  /** Live-accumulated parsnip-compiler stdout/stderr. Persists into the success/failure view. */
  readonly compilerLog = signal<string>('');
  /** Live-accumulated spicyz stdout/stderr. Persists into the success/failure view. */
  readonly spicyzLog = signal<string>('');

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
    this.stage.set(null);
    this.compilerLog.set('');
    this.spicyzLog.set('');
  }

  async startCompile(): Promise<void> {
    const file = this.selectedFile();
    if (!file) return;

    this.compiling.set(true);
    this.result.set(null);
    this.errorResult.set(null);
    this.errorMessage.set(null);
    this.stage.set('parsnip-compiler');
    this.compilerLog.set('');
    this.spicyzLog.set('');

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

  private handleEvent(ev: CompileEvent): void {
    switch (ev.type) {
      case 'stage':
        this.stage.set(ev.stage === 'parsnip-compiler' ? 'parsnip-compiler' : 'spicyz');
        return;
      case 'log':
        if (ev.stream === 'compiler') {
          this.compilerLog.update((s) => s + ev.line);
        } else {
          this.spicyzLog.update((s) => s + ev.line);
        }
        return;
      case 'done':
        // Keep the live signals as the canonical source; the terminator is a
        // consistency check only. If they drifted (shouldn't happen), prefer
        // the terminator's complete log.
        if (ev.compile_log && ev.compile_log.length > this.compilerLog().length) {
          this.compilerLog.set(ev.compile_log);
        }
        if (ev.spicyz_log && ev.spicyz_log.length > this.spicyzLog().length) {
          this.spicyzLog.set(ev.spicyz_log);
        }
        this.result.set({
          ok: true,
          artifact_zip_b64: ev.artifact_zip_b64,
          compile_log: this.compilerLog(),
          spicyz_log: this.spicyzLog(),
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
        if (ev.spicyz_log && ev.spicyz_log.length > this.spicyzLog().length) {
          this.spicyzLog.set(ev.spicyz_log);
        }
        this.errorResult.set({
          ok: false,
          compile_log: this.compilerLog(),
          spicyz_log: this.spicyzLog(),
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

  downloadArtifact(): void {
    const r = this.result();
    if (r?.artifact_zip_b64) this.triggerArtifactDownload(r.artifact_zip_b64);
  }

  /** Human-readable label for the current stage, used in the compile-progress banner. */
  stageLabel(): string {
    const s = this.stage();
    if (s === 'parsnip-compiler') return 'parsnip compiler';
    if (s === 'spicyz') return 'spicyz';
    return '';
  }

  /**
   * Spicyz typically produces no stdout during a successful JIT link — hide
   * the panel on clean success so users don't wonder why it's empty. Keep it
   * visible while spicyz is actively running and whenever spicyz reported
   * output or a failure there.
   */
  shouldShowSpicyzPanel(): boolean {
    if (this.spicyzLog()) return true;
    if (this.stage() === 'spicyz' && this.compiling()) return true;
    const err = this.errorResult();
    if (err && err.stage === 'spicyz') return true;
    return false;
  }

  /** Body text for the spicyz panel, accounting for the silent-JIT case. */
  spicyzLogDisplay(): string {
    const log = this.spicyzLog();
    if (log) return log;
    if (this.stage() === 'spicyz' && this.compiling()) {
      return 'spicyz is running — no intermediate output until it completes.';
    }
    return '(no output)';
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
    this.stage.set(null);
    this.compilerLog.set('');
    this.spicyzLog.set('');
  }
}
