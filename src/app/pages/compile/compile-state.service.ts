import { Injectable, inject, signal } from '@angular/core';

import {
  CompileEvent,
  CompileResult,
  ParserApiService,
} from '../../services/parser-api.service';
import { ParserContextService } from '../../services/parser-context.service';
import { ParserRef } from '../../models/parser.model';
import { ToastService } from '../../services/toast.services';

export type InputMode = 'upload' | 'parser';
export type CompileMode = 'full' | 'source';

@Injectable({ providedIn: 'root' })
export class CompileStateService {
  private readonly parserApi = inject(ParserApiService);
  private readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  // --- input mode ---
  readonly inputMode = signal<InputMode>('parser');

  // --- upload path ---
  readonly selectedFile = signal<File | null>(null);

  // --- parser-select path ---
  readonly parsers = signal<ParserRef[]>([]);
  readonly parsersLoading = signal(false);
  readonly selectedParserId = signal<number | null>(null);

  // --- compile options ---
  readonly compileMode = signal<CompileMode>('source');

  // --- compile state ---
  readonly compiling = signal(false);
  readonly result = signal<CompileResult | null>(null);
  readonly errorResult = signal<CompileResult | null>(null);
  readonly errorMessage = signal<string | null>(null);
  readonly stage = signal<'parsnip-compiler' | 'spicyz' | null>(null);
  readonly compilerLog = signal<string>('');

  /** Returns the display name of the currently selected parser, or null. */
  selectedParserName(): string | null {
    const id = this.selectedParserId();
    return this.parsers().find(p => p.id === id)?.name ?? null;
  }

  loadParsers(): void {
    this.parsersLoading.set(true);
    this.parserApi.getParsers().subscribe({
      next: (list) => { this.parsers.set(list); this.parsersLoading.set(false); },
      error: () => {
        this.toast.error('Failed to load parsers');
        this.parsersLoading.set(false);
      },
    });
  }

  setInputMode(mode: InputMode): void {
    if (this.compiling()) return;
    this.inputMode.set(mode);
    this._clearResults();
    if (mode === 'parser' && this.parsers().length === 0) {
      this.loadParsers();
      // Pre-select the parser already active in the rest of the UI, if any.
      const ctx = this.parserContext.selectedParser();
      if (ctx) this.selectedParserId.set(ctx.id);
    }
  }

  handleFile(file: File): boolean {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pil') && !lower.endsWith('.zip')) {
      this.toast.error('File must be a .pil or .zip archive');
      return false;
    }
    this.selectedFile.set(file);
    this._clearResults();
    return true;
  }

  clearSelection(): void {
    if (this.compiling()) return;
    this.selectedFile.set(null);
    this.selectedParserId.set(null);
    this._clearResults();
  }

  async startCompile(): Promise<void> {
    if (this.compiling()) return;

    const skipSpicyz = this.compileMode() === 'source';
    this.compiling.set(true);
    this._clearResults();
    this.stage.set('parsnip-compiler');

    try {
      if (this.inputMode() === 'upload') {
        const file = this.selectedFile();
        if (!file) { this.compiling.set(false); return; }
        for await (const ev of this.parserApi.compileParserStreamed(file, skipSpicyz)) {
          this.handleEvent(ev);
        }
      } else {
        const id = this.selectedParserId();
        if (id == null) { this.compiling.set(false); return; }
        for await (const ev of this.parserApi.compileParserByIdStreamed(id, skipSpicyz)) {
          this.handleEvent(ev);
        }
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

  handleEvent(ev: CompileEvent): void {
    switch (ev.type) {
      case 'stage':
        this.stage.set(ev.stage === 'parsnip-compiler' ? 'parsnip-compiler' : 'spicyz');
        return;
      case 'log':
        if (ev.stream === 'compiler' || ev.stream === 'spicyz') {
          this.compilerLog.update(s => s + ev.line);
        }
        return;
      case 'done':
        if (ev.compile_log && ev.compile_log.length > this.compilerLog().length) {
          this.compilerLog.set(ev.compile_log);
        }
        this.result.set({ ok: true, artifact_zip_b64: ev.artifact_zip_b64, compile_log: this.compilerLog() });
        if (ev.artifact_zip_b64) this.triggerArtifactDownload(ev.artifact_zip_b64);
        this.toast.success('Compiled — artifacts downloaded');
        return;
      case 'error': {
        if (ev.compile_log && ev.compile_log.length > this.compilerLog().length) {
          this.compilerLog.set(ev.compile_log);
        }
        this.errorResult.set({ ok: false, compile_log: this.compilerLog(), stage: ev.stage, error: ev.error });
        const where = ev.stage ? ` at ${ev.stage}` : '';
        const detail = ev.error ? `: ${ev.error}` : '';
        this.errorMessage.set(`Compile failed${where}${detail}`);
        this.toast.error(this.errorMessage()!);
        return;
      }
    }
  }

  private _clearResults(): void {
    this.result.set(null);
    this.errorResult.set(null);
    this.errorMessage.set(null);
    this.stage.set(null);
    this.compilerLog.set('');
  }

  private triggerArtifactDownload(b64: string): void {
    const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const blob = new Blob([bytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);

    let baseName = 'parser';
    if (this.inputMode() === 'upload') {
      baseName = this.selectedFile()?.name?.replace(/\.(pil|zip)$/i, '') || 'parser';
    } else {
      baseName = this.selectedParserName() || 'parser';
    }
    const suffix = this.compileMode() === 'source' ? '-source' : '-compiled';

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${baseName}${suffix}.zip`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }
}