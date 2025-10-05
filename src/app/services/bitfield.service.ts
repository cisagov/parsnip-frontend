import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Bitfield, BitfieldField } from '../models/bitfield.model';

@Injectable({
  providedIn: 'root'
})
export class BitfieldService {
  private readonly api = inject(ApiService);
  
  // Signals for reactive state
  readonly bitfields = signal<Bitfield[]>([]);
  readonly loading = signal(false);

  getBitfields(): Observable<Bitfield[]> {
    this.loading.set(true);
    return this.api.get<Bitfield[]>('/bitfields').pipe(
      tap(bitfields => {
        this.bitfields.set(bitfields);
        this.loading.set(false);
      })
    );
  }

  getBitfield(id: number): Observable<Bitfield> {
    return this.api.get<Bitfield>(`/bitfields/${id}`);
  }

  createBitfield(data: Partial<Bitfield>): Observable<any> {
    return this.api.post('/bitfields', data).pipe(
      tap(() => this.getBitfields().subscribe())
    );
  }

  updateBitfield(id: number, data: Partial<Bitfield>): Observable<any> {
    return this.api.put(`/bitfields/${id}`, data).pipe(
      tap(() => this.getBitfields().subscribe())
    );
  }

  deleteBitfield(id: number): Observable<any> {
    return this.api.delete(`/bitfields/${id}`).pipe(
      tap(() => this.getBitfields().subscribe())
    );
  }

  downloadBitfields(): Observable<Blob> {
    return this.api.downloadFile('/bitfields/download');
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
