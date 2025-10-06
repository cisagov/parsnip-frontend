import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { ParserContextService } from './parser-context.service';
import { Enum, EnumValue } from '../models/enum.model';

@Injectable({
  providedIn: 'root'
})
export class EnumService {
  private readonly api = inject(ApiService);
  private readonly parserContext = inject(ParserContextService);
  
  // Signals for reactive state
  readonly enums = signal<Enum[]>([]);
  readonly loading = signal(false);

  getEnums(parserName?: string): Observable<Enum[]> {
    const parser = parserName || this.parserContext.getParserName();
    if (!parser) {
      console.error('No parser selected - cannot get enums');
      return throwError(() => new Error('No parser selected'));
    }

    this.loading.set(true);
    return this.api.get<Enum[]>(`/configurations/${parser}/enums`).pipe(
      tap(enums => {
        this.enums.set(enums);
        this.loading.set(false);
      })
    );
  }

  getEnum(id: number): Observable<Enum> {
    return this.api.get<Enum>(`/enums/${id}`);
  }

  createEnum(data: Partial<Enum>, parserName?: string): Observable<any> {
    const parser = parserName || this.parserContext.getParserName();
    if (!parser) {
      console.error('No parser selected - cannot create enum');
      return throwError(() => new Error('No parser selected'));
    }

    return this.api.post(`/configurations/${parser}/enums`, data).pipe(
      tap(() => this.getEnums(parser).subscribe())
    );
  }

  updateEnum(id: number, data: Partial<Enum>): Observable<any> {
    return this.api.put(`/enums/${id}`, data).pipe(
      tap(() => {
        const parser = this.parserContext.getParserName();
        if (parser) {
          this.getEnums(parser).subscribe();
        }
      })
    );
  }

  deleteEnum(id: number): Observable<any> {
    return this.api.delete(`/enums/${id}`).pipe(
      tap(() => {
        const parser = this.parserContext.getParserName();
        if (parser) {
          this.getEnums(parser).subscribe();
        }
      })
    );
  }

  downloadEnums(parserName?: string): Observable<Blob> {
    const parser = parserName || this.parserContext.getParserName();
    if (!parser) {
      console.error('No parser selected - cannot download enums');
      return throwError(() => new Error('No parser selected'));
    }
    return this.api.downloadFile(`/configurations/${parser}/enums/download`);
  }

  // Enum Values
  getEnumValues(enumId: number): Observable<EnumValue[]> {
    return this.api.get<EnumValue[]>(`/enums/${enumId}/values`);
  }

  createEnumValue(enumId: number, data: Partial<EnumValue>): Observable<any> {
    return this.api.post(`/enums/${enumId}/values`, data);
  }

  bulkCreateEnumValues(enumId: number, values: Partial<EnumValue>[]): Observable<any> {
    return this.api.post(`/enums/${enumId}/values/bulk`, { values });
  }

  updateEnumValue(valueId: number, data: Partial<EnumValue>): Observable<any> {
    return this.api.put(`/enumvalues/${valueId}`, data);
  }

  deleteEnumValue(valueId: number): Observable<any> {
    return this.api.delete(`/enumvalues/${valueId}`);
  }
}
