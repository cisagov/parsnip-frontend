import { Injectable, signal } from '@angular/core';
import { ParserRef } from '../models/parser.model';

const SELECTED_PARSER_KEY = 'selectedParser';

@Injectable({
  providedIn: 'root'
})
export class ParserContextService {
  readonly selectedParser = signal<ParserRef | null>(null);

  setParser(parser: ParserRef | null): void {
    this.selectedParser.set(parser);

    if (parser) {
      sessionStorage.setItem(SELECTED_PARSER_KEY, JSON.stringify(parser));
    } else {
      sessionStorage.removeItem(SELECTED_PARSER_KEY);
    }
  }

  setParserById(parser: ParserRef | null): void {
    if (!parser) {
      this.clearParser();
      return;
    }

    const current = this.selectedParser();
    if (current?.id === parser.id) return;

    this.setParser(parser);
  }

  /** @deprecated — use setParser(ref) with a real ParserRef (resolve id via ParserApiService first). */
  setParserName(_parserName: string | null): void {
    console.warn('ParserContextService.setParserName is deprecated; use setParser(ref) with a real id.');
  }

  getParser(): ParserRef | null {
    return this.selectedParser();
  }

  getParserId(): number | null {
    return this.selectedParser()?.id ?? null;
  }

  getParserName(): string | null {
    return this.selectedParser()?.name ?? null;
  }

  getConfigurationId(): number | null {
    return this.selectedParser()?.configurationId ?? null;
  }

  clearParser(): void {
    this.selectedParser.set(null);
    sessionStorage.removeItem(SELECTED_PARSER_KEY);
  }

  restoreParser(): void {
    const stored = sessionStorage.getItem(SELECTED_PARSER_KEY);

    if (!stored) {
      this.selectedParser.set(null);
      return;
    }

    try {
      const parser = JSON.parse(stored) as ParserRef;
      this.selectedParser.set(parser);
    } catch (error) {
      console.error('Failed to restore parser from storage', error);
      this.clearParser();
    }
  }
}