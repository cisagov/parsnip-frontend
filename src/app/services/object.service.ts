import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { ObjectEntity, ObjectField, ObjectDependency } from '../models/object.model';
import { Switch, SwitchDependency, SwitchOption } from '../models/switch.model';

@Injectable({
  providedIn: 'root'
})
export class ObjectService {
  private readonly api = inject(ApiService);
  
  // Signals for reactive state
  readonly objects = signal<string[]>([]);
  readonly loading = signal(false);

  getObjects(): Observable<string[]> {
    this.loading.set(true);
    return this.api.get<string[]>('/objects').pipe(
      tap(objects => {
        this.objects.set(objects);
        this.loading.set(false);
      })
    );
  }

  getObject(name: string): Observable<ObjectEntity> {
    return this.api.get<ObjectEntity>(`/objects/${name}`);
  }

  createObject(data: ObjectEntity): Observable<any> {
    return this.api.post('/objects', data).pipe(
      tap(() => this.getObjects().subscribe())
    );
  }

  updateObject(name: string, data: ObjectEntity): Observable<any> {
    return this.api.put(`/objects/${name}`, data).pipe(
      tap(() => this.getObjects().subscribe())
    );
  }

  deleteObject(name: string): Observable<any> {
    return this.api.delete(`/objects/${name}`).pipe(
      tap(() => this.getObjects().subscribe())
    );
  }

  downloadObjects(): Observable<Blob> {
    return this.api.downloadFile('/objects/download');
  }

  // Object Fields
  createObjectField(objectId: number, data: ObjectField): Observable<any> {
    return this.api.post(`/objects/${objectId}/fields`, data);
  }

  // Object Dependencies
  createObjectDependency(objectId: number, data: ObjectDependency): Observable<any> {
    return this.api.post(`/objects/${objectId}/dependencies`, data);
  }

  // Switches
  getSwitches(objectId: number): Observable<Switch[]> {
    return this.api.get<Switch[]>(`/objects/${objectId}/switches`);
  }

  getSwitch(switchId: number): Observable<Switch> {
    return this.api.get<Switch>(`/switches/${switchId}`);
  }

  createSwitch(objectId: number, data: Switch): Observable<any> {
    return this.api.post(`/objects/${objectId}/switches`, data);
  }

  updateSwitch(switchId: number, data: Switch): Observable<any> {
    return this.api.put(`/switches/${switchId}`, data);
  }

  deleteSwitch(switchId: number): Observable<any> {
    return this.api.delete(`/switches/${switchId}`);
  }

  downloadSwitches(): Observable<Blob> {
    return this.api.downloadFile('/switches/download');
  }

  // Switch Dependencies
  getSwitchDependencies(switchId: number): Observable<SwitchDependency[]> {
    return this.api.get<SwitchDependency[]>(`/switches/${switchId}/dependencies`);
  }

  createSwitchDependency(switchId: number, data: SwitchDependency): Observable<any> {
    return this.api.post(`/switches/${switchId}/dependencies`, data);
  }

  deleteSwitchDependency(depId: number): Observable<any> {
    return this.api.delete(`/switch-dependencies/${depId}`);
  }

  // Switch Options
  getSwitchOptions(switchId: number): Observable<SwitchOption[]> {
    return this.api.get<SwitchOption[]>(`/switches/${switchId}/options`);
  }

  createSwitchOption(switchId: number, data: SwitchOption): Observable<any> {
    return this.api.post(`/switches/${switchId}/options`, data);
  }

  deleteSwitchOption(optionId: number): Observable<any> {
    return this.api.delete(`/switch-options/${optionId}`);
  }
}
