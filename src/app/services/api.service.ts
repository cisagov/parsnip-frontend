import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(`${this.apiUrl}${endpoint}`);
  }

  post<T>(endpoint: string, data: any): Observable<T> {
    return this.http.post<T>(`${this.apiUrl}${endpoint}`, data);
  }

  put<T>(endpoint: string, data: any): Observable<T> {
    return this.http.put<T>(`${this.apiUrl}${endpoint}`, data);
  }

  delete<T>(endpoint: string, body?: any): Observable<T> {
    return this.http.delete<T>(`${this.apiUrl}${endpoint}`, body !== undefined ? { body } : {});
  }

  downloadFile(endpoint: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}${endpoint}`, {
      responseType: 'blob'
    });
  }

  postMultipart<T>(endpoint: string, formData: FormData): Observable<T> {
    // Do NOT set Content-Type — the browser must build the multipart boundary.
    return this.http.post<T>(`${this.apiUrl}${endpoint}`, formData);
  }
}
