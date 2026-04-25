import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';
import { ParserDto, ParserRef, ParsersResponseDto } from '../models/parser.model';
import { mapParserDto } from '../models/parser.mapper';

@Injectable({
  providedIn: 'root'
})
export class ParserApiService {
  private readonly api = inject(ApiService);

  getParsers(): Observable<ParserRef[]> {
    return this.api.get<{ num_parsers: number; parsers: ParserDto[] }>('/parsers').pipe(
      map(res => res.parsers.map(mapParserDto))
    );
  }

  getParser(parserId: number): Observable<ParserRef> {
    return this.api.get<ParserDto>(`/parsers/${parserId}`).pipe(
      map(mapParserDto)
    );
  }

  createParser(payload: { parser_name: string; configuration_id?: number | null }) {
    return this.api.post<{ parser_id: number }>('/parsers', payload);
  }

  updateParser(parserId: number, payload: { parser_name: string; configuration_id?: number | null }) {
    return this.api.put<{ parser_id: number }>(`/parsers/${parserId}`, payload);
  }

  deleteParser(parserId: number) {
    return this.api.delete<void>(`/parsers/${parserId}`);
  }

  generateIL(parserId: number): Observable<Blob> {
    return this.api.downloadFile(`/parsers/${parserId}/generate_il`);
  }

  importParser(
    file: File,
    options: { onConflict?: 'error' | 'rename' | 'replace'; parserName?: string } = {}
  ): Observable<ParserImportResult> {
    const form = new FormData();
    form.append('file', file);
    if (options.onConflict) form.append('on_conflict', options.onConflict);
    if (options.parserName) form.append('parser_name', options.parserName);
    return this.api.postMultipart<ParserImportResult>('/parsers/import', form);
  }

  compileParser(file: File): Observable<CompileResult> {
    const form = new FormData();
    form.append('file', file);
    return this.api.postMultipart<CompileResult>('/parsers/compile', form);
  }

  /**
   * Stream a .pil file upload through the compiler. Yields one {@link CompileEvent}
   * per NDJSON line. Pass skipSpicyz=true to get raw source instead of .hlto.
   */
  async *compileParserStreamed(file: File, skipSpicyz = false): AsyncGenerator<CompileEvent, void, void> {
    const form = new FormData();
    form.append('file', file);
    form.append('skip_spicyz', skipSpicyz ? 'true' : 'false');
    yield* this._streamCompile('/api/parsers/compile', form);
  }

  /**
   * Compile a parser that already exists in the DB by ID, skipping the manual
   * IL export/re-upload step. Pass skipSpicyz=true to get raw source instead of .hlto.
   */
  async *compileParserByIdStreamed(parserId: number, skipSpicyz = false): AsyncGenerator<CompileEvent, void, void> {
    const form = new FormData();
    form.append('skip_spicyz', skipSpicyz ? 'true' : 'false');
    yield* this._streamCompile(`/api/parsers/${parserId}/compile`, form);
  }

  private async *_streamCompile(url: string, form: FormData): AsyncGenerator<CompileEvent, void, void> {
    const resp = await fetch(url, { method: 'POST', body: form });
    if (!resp.body) throw new Error('compile response had no body stream');

    const reader = resp.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buffer.indexOf('\n')) >= 0) {
          const line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (!line.trim()) continue;
          try { yield JSON.parse(line) as CompileEvent; }
          catch (e) { console.warn('compile stream: ignoring unparseable line', line, e); }
        }
      }
      buffer += decoder.decode();
      if (buffer.trim()) {
        try { yield JSON.parse(buffer) as CompileEvent; }
        catch (e) { console.warn('compile stream: ignoring trailing fragment', buffer, e); }
      }
    } finally {
      reader.releaseLock();
    }
  }
}

export type CompileEvent =
  | { type: 'log'; stream: 'compiler' | 'spicyz'; line: string }
  | { type: 'stage'; stage: 'parsnip-compiler' | 'spicyz' }
  | { type: 'done'; artifact_zip_b64: string; compile_log: string; spicyz_log: string }
  | { type: 'error'; stage?: string; error?: string; compile_log: string; spicyz_log: string };

export interface CompileResult {
  ok: boolean;
  artifact_zip_b64?: string;
  compile_log: string;
  stage?: string;
  error?: string;
}

export interface ParserImportResult {
  parser_id: number;
  parser_name: string;
  configuration_id: number;
  counts: {
    enums: number;
    enum_values: number;
    bitfields: number;
    bitfield_fields: number;
    objects: number;
    object_fields: number;
    dependencies: number;
    switches: number;
    user_types: number;
    scopes: number;
  };
}