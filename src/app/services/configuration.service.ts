import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { Configuration, UserType, PortTuple } from '../models/configuration.model';

@Injectable({
  providedIn: 'root'
})
export class ConfigurationService {
  private readonly api = inject(ApiService);
  
  // Signals for reactive state
  readonly configurations = signal<Configuration[]>([]);
  readonly loading = signal(false);

  getConfigurations(): Observable<Configuration[]> {
    this.loading.set(true);
    return this.api.get<Configuration[]>('/configurations').pipe(
      tap(configs => {
        this.configurations.set(configs);
        this.loading.set(false);
      })
    );
  }

  getConfiguration(parserName: string): Observable<Configuration> {
    return this.api.get<Configuration>(`/configurations/${parserName}`);
  }

  createConfiguration(data: Partial<Configuration>): Observable<any> {
    return this.api.put(`/configurations/${data.parser_name}`, data).pipe(
      tap(() => this.getConfigurations().subscribe())
    );
  }

  updateConfiguration(parserName: string, data: Partial<Configuration>): Observable<any> {
    return this.api.put(`/configurations/${parserName}`, data).pipe(
      tap(() => this.getConfigurations().subscribe())
    );
  }

  deleteConfiguration(parserName: string): Observable<any> {
    // Note: Backend doesn't have DELETE endpoint yet, but we'll add it
    return this.api.delete(`/configurations/${parserName}`).pipe(
      tap(() => this.getConfigurations().subscribe())
    );
  }

  downloadConfiguration(parserName: string): Observable<Blob> {
    return this.api.downloadFile(`/configurations/${parserName}/download`);
  }

  // UserType methods
  getUserTypes(): Observable<UserType[]> {
    return this.api.get<UserType[]>('/usertypes');
  }

  createUserType(data: UserType): Observable<any> {
    return this.api.post('/usertypes', data);
  }

  updateUserType(id: number, data: UserType): Observable<any> {
    return this.api.put(`/usertypes/${id}`, data);
  }

  deleteUserType(id: number): Observable<any> {
    return this.api.delete(`/usertypes/${id}`);
  }

  // PortTuple methods
  getPortTuples(): Observable<PortTuple[]> {
    return this.api.get<PortTuple[]>('/porttuples');
  }

  createPortTuple(data: PortTuple): Observable<any> {
    return this.api.post('/porttuples', data);
  }

  updatePortTuple(id: number, data: PortTuple): Observable<any> {
    return this.api.put(`/porttuples/${id}`, data);
  }

  deletePortTuple(id: number): Observable<any> {
    return this.api.delete(`/porttuples/${id}`);
  }
}
