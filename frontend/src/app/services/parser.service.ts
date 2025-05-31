import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Parser, Scope, UserType } from '../models/parser.model';

@Injectable({
  providedIn: 'root'
})
export class ParserService {
  private parsersSubject = new BehaviorSubject<Parser[]>([]);
  public parsers$ = this.parsersSubject.asObservable();

  constructor() {
    this.initializeMockData();
  }

  private initializeMockData(): void {
    const mockParsers: Parser[] = [
      {
        id: '1',
        name: 'Parser 1',
        usesTcpIp: true,
        tcpPort: 'List of Units',
        usesUdp: false,
        usesLayer2: true,
        scopes: [
          { id: '1', name: 'Default Scope', color: 'gray', isDefault: true }
        ],
        userTypes: [
          { id: '1', typeName: 'Placeholder', interpretationFunctionName: 'Placeholder', functionReturnType: 'Placeholder' }
        ]
      },
      {
        id: '2',
        name: 'Parser 2',
        usesTcpIp: true,
        tcpPort: 'List of Units',
        usesUdp: false,
        usesLayer2: true,
        scopes: [
          { id: '2', name: 'Default Scope', color: 'gray', isDefault: true }
        ],
        userTypes: [
          { id: '2', typeName: 'Placeholder', interpretationFunctionName: 'Placeholder', functionReturnType: 'Placeholder' }
        ]
      },
      {
        id: '3',
        name: 'My New Parser',
        usesTcpIp: true,
        tcpPort: 'List of Units',
        usesUdp: false,
        usesLayer2: true,
        scopes: [
          { id: '3', name: 'Default Scope', color: 'gray', isDefault: true },
          { id: '4', name: 'Scope 1', color: 'blue', isDefault: false }
        ],
        userTypes: [
          { id: '3', typeName: 'Placeholder', interpretationFunctionName: 'Placeholder', functionReturnType: 'Placeholder' },
          { id: '4', typeName: 'Placeholder', interpretationFunctionName: 'Placeholder', functionReturnType: 'Placeholder' },
          { id: '5', typeName: 'Longer Placeholder to show space', interpretationFunctionName: 'Longer Placeholder to show space', functionReturnType: 'Placeholder' }
        ]
      }
    ];

    this.parsersSubject.next(mockParsers);
  }

  getParsers(): Observable<Parser[]> {
    return this.parsers$;
  }

  getParser(id: string): Observable<Parser | undefined> {
    return new BehaviorSubject(
      this.parsersSubject.value.find(parser => parser.id === id)
    ).asObservable();
  }

  addParser(parser: Omit<Parser, 'id'>): void {
    const newParser: Parser = {
      ...parser,
      id: Date.now().toString()
    };
    const currentParsers = this.parsersSubject.value;
    this.parsersSubject.next([...currentParsers, newParser]);
  }

  updateParser(id: string, updates: Partial<Parser>): void {
    const currentParsers = this.parsersSubject.value;
    const parserIndex = currentParsers.findIndex(p => p.id === id);
    if (parserIndex !== -1) {
      currentParsers[parserIndex] = { ...currentParsers[parserIndex], ...updates };
      this.parsersSubject.next([...currentParsers]);
    }
  }

  deleteParser(id: string): void {
    const currentParsers = this.parsersSubject.value.filter(p => p.id !== id);
    this.parsersSubject.next(currentParsers);
  }

  addScope(parserId: string, scope: Omit<Scope, 'id'>): void {
    const currentParsers = this.parsersSubject.value;
    const parserIndex = currentParsers.findIndex(p => p.id === parserId);
    if (parserIndex !== -1) {
      const newScope: Scope = {
        ...scope,
        id: Date.now().toString()
      };
      currentParsers[parserIndex].scopes.push(newScope);
      this.parsersSubject.next([...currentParsers]);
    }
  }

  removeScope(parserId: string, scopeId: string): void {
    const currentParsers = this.parsersSubject.value;
    const parserIndex = currentParsers.findIndex(p => p.id === parserId);
    if (parserIndex !== -1) {
      currentParsers[parserIndex].scopes = currentParsers[parserIndex].scopes.filter(s => s.id !== scopeId);
      this.parsersSubject.next([...currentParsers]);
    }
  }
} 