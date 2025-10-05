import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Enum, EnumValue } from '../models/enum.model';

@Injectable({
  providedIn: 'root'
})
export class EnumService {
  private readonly api = inject(ApiService);
  
  // Signals for reactive state
  readonly enums = signal<Enum[]>([]);
  readonly loading = signal(false);

  getEnums(): Observable<Enum[]> {
    this.loading.set(true);
    return this.api.get<Enum[]>('/enums').pipe(
      tap(enums => {
        this.enums.set(enums);
        this.loading.set(false);
      })
    );
  }

  getEnum(id: number): Observable<Enum> {
    return this.api.get<Enum>(`/enums/${id}`);
  }

  createEnum(data: Partial<Enum>): Observable<any> {
    return this.api.post('/enums', data).pipe(
      tap(() => this.getEnums().subscribe())
    );
  }

  updateEnum(id: number, data: Partial<Enum>): Observable<any> {
    return this.api.put(`/enums/${id}`, data).pipe(
      tap(() => this.getEnums().subscribe())
    );
  }

  deleteEnum(id: number): Observable<any> {
    return this.api.delete(`/enums/${id}`).pipe(
      tap(() => this.getEnums().subscribe())
    );
  }

  downloadEnums(): Observable<Blob> {
    return this.api.downloadFile('/enums/download');
  }

  // Enum Values
  getEnumValues(enumId: number): Observable<EnumValue[]> {
    return this.api.get<EnumValue[]>(`/enums/${enumId}/values`);
  }

  createEnumValue(enumId: number, data: Partial<EnumValue>): Observable<any> {
    return this.api.post(`/enums/${enumId}/values`, data);
  }

  updateEnumValue(valueId: number, data: Partial<EnumValue>): Observable<any> {
    return this.api.put(`/enumvalues/${valueId}`, data);
  }

  deleteEnumValue(valueId: number): Observable<any> {
    return this.api.delete(`/enumvalues/${valueId}`);
  }
}
