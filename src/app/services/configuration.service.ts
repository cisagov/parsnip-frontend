import { Injectable, inject, signal } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Configuration, UserType, PortTuple } from '../models/configuration.model';

@Injectable({
  providedIn: 'root'
})
export class ConfigurationService {
  private readonly api = inject(ApiService);

  readonly configurations = signal<Configuration[]>([]);
  readonly loading = signal(false);

  getConfigurations(): Observable<Configuration[]> {
    this.loading.set(true);

    return this.api.get<Configuration[]>('/configurations').pipe(
      tap({
        next: (configs) => {
          this.configurations.set(configs);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        }
      })
    );
  }

  getConfiguration(parserName: string): Observable<Configuration> {
    return this.api.get<Configuration>(`/configurations/${parserName}`);
  }

  createConfiguration(data: Partial<Configuration>): Observable<Configuration[]> {
    return this.api.put(`/configurations/${data.parser_name}`, data).pipe(
      switchMap(() => this.getConfigurations())
    );
  }

  updateConfiguration(parserName: string, data: Partial<Configuration>): Observable<Configuration[]> {
    return this.api.put(`/configurations/${parserName}`, data).pipe(
      switchMap(() => this.getConfigurations())
    );
  }

  deleteConfiguration(parserName: string): Observable<Configuration[]> {
    return this.api.delete(`/configurations/${parserName}`).pipe(
      switchMap(() => this.getConfigurations())
    );
  }

  downloadConfiguration(parserName: string): Observable<Blob> {
    return this.api.downloadFile(`/configurations/${parserName}/download`);
  }

  getUserTypes(): Observable<UserType[]> {
    return this.api.get<UserType[]>('/usertypes');
  }

  createUserType(data: UserType): Observable<UserType> {
    return this.api.post<UserType>('/usertypes', data);
  }

  updateUserType(id: number, data: UserType): Observable<UserType> {
    return this.api.put<UserType>(`/usertypes/${id}`, data);
  }

  deleteUserType(id: number): Observable<void> {
    return this.api.delete<void>(`/usertypes/${id}`);
  }

  getPortTuples(): Observable<PortTuple[]> {
    return this.api.get<PortTuple[]>('/porttuples');
  }

  createPortTuple(data: PortTuple): Observable<PortTuple> {
    return this.api.post<PortTuple>('/porttuples', data);
  }

  updatePortTuple(id: number, data: PortTuple): Observable<PortTuple> {
    return this.api.put<PortTuple>(`/porttuples/${id}`, data);
  }

  deletePortTuple(id: number): Observable<void> {
    return this.api.delete<void>(`/porttuples/${id}`);
  }
}