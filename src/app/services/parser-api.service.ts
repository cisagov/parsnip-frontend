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
    if (options.onConflict) {
      form.append('on_conflict', options.onConflict);
    }
    if (options.parserName) {
      form.append('parser_name', options.parserName);
    }
    return this.api.postMultipart<ParserImportResult>('/parsers/import', form);
  }

  compileParser(file: File): Observable<CompileResult> {
    const form = new FormData();
    form.append('file', file);
    return this.api.postMultipart<CompileResult>('/parsers/compile', form);
  }
}

export interface CompileResult {
  ok: boolean;
  artifact_zip_b64?: string;
  compile_log: string;
  spicyz_log: string;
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