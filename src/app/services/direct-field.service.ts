import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap, throwError } from 'rxjs';
import { ApiService } from './api.service';
import { ParserContextService } from './parser-context.service';

export interface DirectField {
  id?: number;
  reference: string;
  type: string;
  note?: string;
  objectName?: string; // optional link to parent object
}

@Injectable({
  providedIn: 'root'
})
export class DirectFieldService {
  private readonly api = inject(ApiService);
  private readonly parserContext = inject(ParserContextService);

  // Reactive state signals
  readonly directFields = signal<DirectField[]>([]);
  readonly loading = signal(false);

  // --- Mock Storage (temporary for local testing) ---
  private mockStore: DirectField[] = [];

  // Simulated delay
  private mockDelay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // --- Mock get ---
  getDirectFields(): Observable<DirectField[]> {
    this.loading.set(true);
    return new Observable(observer => {
      this.mockDelay(300).then(() => {
        this.directFields.set(this.mockStore);
        this.loading.set(false);
        observer.next(this.mockStore);
        observer.complete();
      });
    });
  }

  // --- Mock create ---
  createDirectField(data: DirectField): Observable<any> {
    return new Observable(observer => {
      this.mockDelay(300).then(() => {
        const newField = { ...data, id: Date.now() };
        this.mockStore.push(newField);
        this.directFields.set([...this.mockStore]);
        observer.next(newField);
        observer.complete();
      });
    });
  }

  // --- Optional delete ---
  deleteDirectField(reference: string): Observable<any> {
    return new Observable(observer => {
      this.mockStore = this.mockStore.filter(f => f.reference !== reference);
      this.directFields.set([...this.mockStore]);
      observer.next(true);
      observer.complete();
    });
  }

//  // --- Get all direct fields for a parser ---
//   getDirectFields(parserName?: string): Observable<DirectField[]> {
//     const parser = parserName || this.parserContext.getParserName();
//     if (!parser) {
//       console.error('No parser selected - cannot get direct fields');
//       return throwError(() => new Error('No parser selected'));
//     }

//     this.loading.set(true);
//     return this.api.get<DirectField[]>(`/configurations/${parser}/direct-fields`).pipe(
//       tap(fields => {
//         this.directFields.set(fields);
//         this.loading.set(false);
//       })
//     );
//   }

//   // --- Get single direct field ---
//   getDirectField(reference: string): Observable<DirectField> {
//     return this.api.get<DirectField>(`/direct-fields/${reference}`);
//   }

//   // --- Create new direct field ---
//   createDirectField(data: DirectField, parserName?: string): Observable<any> {
//     const parser = parserName || this.parserContext.getParserName();
//     if (!parser) {
//       console.error('No parser selected - cannot create direct field');
//       return throwError(() => new Error('No parser selected'));
//     }

//     return this.api.post(`/configurations/${parser}/direct-fields`, data).pipe(
//       tap(() => this.getDirectFields(parser).subscribe())
//     );
//   }

//   // --- Update direct field ---
//   updateDirectField(reference: string, data: DirectField): Observable<any> {
//     return this.api.put(`/direct-fields/${reference}`, data).pipe(
//       tap(() => {
//         const parser = this.parserContext.getParserName();
//         if (parser) this.getDirectFields(parser).subscribe();
//       })
//     );
//   }

//   // --- Delete direct field ---
//   deleteDirectField(reference: string): Observable<any> {
//     return this.api.delete(`/direct-fields/${reference}`).pipe(
//       tap(() => {
//         const parser = this.parserContext.getParserName();
//         if (parser) this.getDirectFields(parser).subscribe();
//       })
//     );
//   }

//   // --- Download all fields ---
//   downloadDirectFields(parserName?: string): Observable<Blob> {
//     const parser = parserName || this.parserContext.getParserName();
//     if (!parser) {
//       console.error('No parser selected - cannot download direct fields');
//       return throwError(() => new Error('No parser selected'));
//     }

//     return this.api.downloadFile(`/configurations/${parser}/direct-fields/download`);
//   }
}
