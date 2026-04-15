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
}