import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  BitfieldCreatePayload,
  BitfieldDto,
  BitfieldFieldCreatePayload,
  BitfieldFieldDto,
  BitfieldFieldUpdatePayload,
  BitfieldUpdatePayload,
  BitfieldsResponseDto,
} from '../models/bitfield.model';

@Injectable({ providedIn: 'root' })
export class BitfieldService {
  private readonly api = inject(ApiService);

  getBitfieldsForParser(parserId: number): Observable<BitfieldDto[]> {
    return this.api
      .get<BitfieldsResponseDto>(`/parsers/${parserId}/bitfields`)
      .pipe(map((res) => res.bitfields));
  }

  listBitfields(): Observable<BitfieldDto[]> {
    return this.api
      .get<BitfieldsResponseDto>('/bitfields')
      .pipe(map((res) => res.bitfields));
  }

  getBitfield(bitfieldId: number): Observable<BitfieldDto> {
    return this.api.get<BitfieldDto>(`/bitfields/${bitfieldId}`);
  }

  createBitfieldForParser(
    parserId: number,
    payload: BitfieldCreatePayload,
  ): Observable<{ bitfield_id: number }> {
    return this.api.post<{ bitfield_id: number }>(
      `/parsers/${parserId}/bitfields`,
      payload,
    );
  }

  createBitfield(payload: BitfieldCreatePayload): Observable<{ bitfield_id: number }> {
    return this.api.post<{ bitfield_id: number }>('/bitfields', payload);
  }

  updateBitfield(
    bitfieldId: number,
    payload: BitfieldUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/bitfields/${bitfieldId}`, payload);
  }

  deleteBitfield(bitfieldId: number): Observable<void> {
    return this.api.delete<void>(`/bitfields/${bitfieldId}`);
  }

  unlinkBitfieldFromParser(parserId: number, bitfieldId: number): Observable<void> {
    return this.api.delete<void>(`/parsers/${parserId}/bitfields`, {
      bitfield_id: bitfieldId,
    });
  }

  getBitfieldFields(bitfieldId: number): Observable<BitfieldFieldDto[]> {
    return this.api
      .get<{ bitfield_fields: BitfieldFieldDto[] }>(
        `/bitfields/${bitfieldId}/bitfield_fields`,
      )
      .pipe(map((res) => res.bitfield_fields ?? []));
  }

  getBitfieldField(fieldId: number): Observable<BitfieldFieldDto> {
    return this.api.get<BitfieldFieldDto>(`/bitfield_fields/${fieldId}`);
  }

  createBitfieldFieldForBitfield(
    bitfieldId: number,
    payload: BitfieldFieldCreatePayload,
  ): Observable<{ bitfield_field_id: number }> {
    return this.api.post<{ bitfield_field_id: number }>(
      `/bitfields/${bitfieldId}/bitfield_fields`,
      payload,
    );
  }

  updateBitfieldField(
    fieldId: number,
    payload: BitfieldFieldUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/bitfield_fields/${fieldId}`, payload);
  }

  deleteBitfieldField(fieldId: number): Observable<void> {
    return this.api.delete<void>(`/bitfield_fields/${fieldId}`);
  }

  unlinkBitfieldFieldFromBitfield(
    bitfieldId: number,
    fieldId: number,
  ): Observable<void> {
    return this.api.delete<void>(`/bitfields/${bitfieldId}/bitfield_fields`, {
      bitfield_field_id: fieldId,
    });
  }
}
