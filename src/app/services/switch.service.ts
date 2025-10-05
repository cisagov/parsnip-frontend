import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Switch {
  id?: number;
  name: string;
  object_id: number;
  default_action?: SwitchDefaultAction;
  until_condition?: any;
  dependencies?: SwitchDependency[];
  options?: SwitchOption[];
}

export interface SwitchDefaultAction {
  type: string;
  name: string;
  description?: string;
  size?: number;
  notes?: string;
  reference_type?: string;
  element_type?: string;
  reference_scope?: string;
  until_condition?: any;
}

export interface SwitchDependency {
  id?: number;
  switch_id: number;
  name: string;
  type: string;
  size?: number;
  reference_type?: string;
  reference_scope?: string;
}

export interface SwitchOption {
  id?: number;
  switch_id: number;
  value: string;
  action_name: string;
  action_description?: string;
  action_type: string;
  action_size?: number;
  action_notes?: string;
  reference_type?: string;
  element_type?: string;
  reference_scope?: string;
  until_condition?: any;
}

@Injectable({
  providedIn: 'root'
})
export class SwitchService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}`;

  readonly switches = signal<Switch[]>([]);

  // Get all switches for an object
  getSwitchesForObject(objectId: number): Observable<Switch[]> {
    return this.http.get<Switch[]>(`${this.apiUrl}/objects/${objectId}/switches`).pipe(
      tap(switches => {
        // Could update a signal here if needed
      })
    );
  }

  // Get a single switch
  getSwitch(switchId: number): Observable<Switch> {
    return this.http.get<Switch>(`${this.apiUrl}/switches/${switchId}`);
  }

  // Create a new switch
  createSwitch(objectId: number, switchData: Partial<Switch>): Observable<any> {
    return this.http.post(`${this.apiUrl}/objects/${objectId}/switches`, switchData);
  }

  // Update a switch
  updateSwitch(switchId: number, switchData: Partial<Switch>): Observable<any> {
    return this.http.put(`${this.apiUrl}/switches/${switchId}`, switchData);
  }

  // Delete a switch
  deleteSwitch(switchId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/switches/${switchId}`);
  }

  // Switch Dependencies
  getSwitchDependencies(switchId: number): Observable<SwitchDependency[]> {
    return this.http.get<SwitchDependency[]>(`${this.apiUrl}/switches/${switchId}/dependencies`);
  }

  createSwitchDependency(switchId: number, depData: Partial<SwitchDependency>): Observable<any> {
    return this.http.post(`${this.apiUrl}/switches/${switchId}/dependencies`, depData);
  }

  deleteSwitchDependency(depId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/switch-dependencies/${depId}`);
  }

  // Switch Options
  getSwitchOptions(switchId: number): Observable<SwitchOption[]> {
    return this.http.get<SwitchOption[]>(`${this.apiUrl}/switches/${switchId}/options`);
  }

  createSwitchOption(switchId: number, optionData: Partial<SwitchOption>): Observable<any> {
    return this.http.post(`${this.apiUrl}/switches/${switchId}/options`, optionData);
  }

  updateSwitchOption(optionId: number, optionData: Partial<SwitchOption>): Observable<any> {
    return this.http.put(`${this.apiUrl}/switch-options/${optionId}`, optionData);
  }

  deleteSwitchOption(optionId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/switch-options/${optionId}`);
  }

  // Download switches
  downloadSwitches(): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/switches/download`, {
      responseType: 'blob'
    });
  }

  // Helper method to get enum values
  getEnumValues(enumId: number): Observable<any[]> {
    return this.http.get<any[]>(`${environment.apiUrl}/enums/${enumId}/values`);
  }
}

