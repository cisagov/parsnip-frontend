import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { ParserContextService } from './parser-context.service';
import { Bitfield, BitfieldField } from '../models/bitfield.model';

@Injectable({
  providedIn: 'root'
})
export class BitfieldService {
  private readonly api = inject(ApiService);
  private readonly parserContext = inject(ParserContextService);
  
  // Signals for reactive state
  readonly bitfields = signal<Bitfield[]>([]);
  readonly loading = signal(false);

  getBitfields(parserName?: string): Observable<Bitfield[]> {
    const parser = parserName || this.parserContext.getParserName();
    if (!parser) {
      console.error('No parser selected - cannot get bitfields');
      return throwError(() => new Error('No parser selected'));
    }

    this.loading.set(true);
    return this.api.get<Bitfield[]>(`/configurations/${parser}/bitfields`).pipe(
      tap(bitfields => {
        this.bitfields.set(bitfields);
        this.loading.set(false);
      })
    );
  }

  getBitfield(id: number): Observable<Bitfield> {
    return this.api.get<Bitfield>(`/bitfields/${id}`);
  }

  createBitfield(data: Partial<Bitfield>, parserName?: string): Observable<any> {
    const parser = parserName || this.parserContext.getParserName();
    if (!parser) {
      console.error('No parser selected - cannot create bitfield');
      return throwError(() => new Error('No parser selected'));
    }

    return this.api.post(`/configurations/${parser}/bitfields`, data).pipe(
      tap(() => this.getBitfields(parser).subscribe())
    );
  }

  updateBitfield(id: number, data: Partial<Bitfield>): Observable<any> {
    return this.api.put(`/bitfields/${id}`, data).pipe(
      tap(() => {
        const parser = this.parserContext.getParserName();
        if (parser) {
          this.getBitfields(parser).subscribe();
        }
      })
    );
  }

  deleteBitfield(id: number): Observable<any> {
    return this.api.delete(`/bitfields/${id}`).pipe(
      tap(() => {
        const parser = this.parserContext.getParserName();
        if (parser) {
          this.getBitfields(parser).subscribe();
        }
      })
    );
  }

  downloadBitfields(parserName?: string): Observable<Blob> {
    const parser = parserName || this.parserContext.getParserName();
    if (!parser) {
      console.error('No parser selected - cannot download bitfields');
      return throwError(() => new Error('No parser selected'));
    }
    return this.api.downloadFile(`/configurations/${parser}/bitfields/download`);
  }

  // Bitfield Fields
  getBitfieldFields(bitfieldId: number): Observable<BitfieldField[]> {
    return this.api.get<BitfieldField[]>(`/bitfields/${bitfieldId}/fields`);
  }

  createBitfieldField(bitfieldId: number, data: Partial<BitfieldField>): Observable<any> {
    return this.api.post(`/bitfields/${bitfieldId}/fields`, data);
  }

  updateBitfieldField(fieldId: number, data: Partial<BitfieldField>): Observable<any> {
    return this.api.put(`/bitfield-fields/${fieldId}`, data);
  }

  deleteBitfieldField(fieldId: number): Observable<any> {
    return this.api.delete(`/bitfield-fields/${fieldId}`);
  }
}
