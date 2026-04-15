import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  EnumCreatePayload,
  EnumDto,
  EnumUpdatePayload,
  EnumValueCreatePayload,
  EnumValueDto,
  EnumValueUpdatePayload,
  EnumsResponseDto,
} from '../models/enum.model';

@Injectable({ providedIn: 'root' })
export class EnumService {
  private readonly api = inject(ApiService);

  getEnumsForParser(parserId: number): Observable<EnumDto[]> {
    return this.api
      .get<EnumsResponseDto>(`/parsers/${parserId}/enums`)
      .pipe(map((res) => res.enums));
  }

  listEnums(): Observable<EnumDto[]> {
    return this.api.get<EnumsResponseDto>('/enums').pipe(map((res) => res.enums));
  }

  getEnum(enumId: number): Observable<EnumDto> {
    return this.api.get<EnumDto>(`/enums/${enumId}`);
  }

  createEnumForParser(
    parserId: number,
    payload: EnumCreatePayload,
  ): Observable<{ enum_id: number }> {
    return this.api.post<{ enum_id: number }>(`/parsers/${parserId}/enums`, payload);
  }

  createEnum(payload: EnumCreatePayload): Observable<{ enum_id: number }> {
    return this.api.post<{ enum_id: number }>('/enums', payload);
  }

  updateEnum(enumId: number, payload: EnumUpdatePayload): Observable<void> {
    return this.api.put<void>(`/enums/${enumId}`, payload);
  }

  deleteEnum(enumId: number): Observable<void> {
    return this.api.delete<void>(`/enums/${enumId}`);
  }

  unlinkEnumFromParser(parserId: number, enumId: number): Observable<void> {
    return this.api.delete<void>(`/parsers/${parserId}/enums`, { enum_id: enumId });
  }

  getEnumValues(enumId: number): Observable<EnumValueDto[]> {
    return this.api
      .get<{ enum_values: EnumValueDto[] }>(`/enums/${enumId}/enum_values`)
      .pipe(map((res) => res.enum_values ?? []));
  }

  getEnumValue(valueId: number): Observable<EnumValueDto> {
    return this.api.get<EnumValueDto>(`/enum_values/${valueId}`);
  }

  createEnumValueForEnum(
    enumId: number,
    payload: EnumValueCreatePayload,
  ): Observable<{ enum_value_id: number }> {
    return this.api.post<{ enum_value_id: number }>(
      `/enums/${enumId}/enum_values`,
      payload,
    );
  }

  updateEnumValue(
    valueId: number,
    payload: EnumValueUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/enum_values/${valueId}`, payload);
  }

  deleteEnumValue(valueId: number): Observable<void> {
    return this.api.delete<void>(`/enum_values/${valueId}`);
  }

  unlinkEnumValueFromEnum(enumId: number, valueId: number): Observable<void> {
    return this.api.delete<void>(`/enums/${enumId}/enum_values`, {
      enum_value_id: valueId,
    });
  }
}
