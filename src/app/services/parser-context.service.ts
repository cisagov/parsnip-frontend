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

  setParserName(parserName: string | null): void {
    if (!parserName) {
      this.clearParser();
      return;
    }

    const current = this.selectedParser();

    // if already matches, do nothing
    if (current?.name === parserName) return;

    // fallback minimal parser object
    this.setParser({
      id: -1, // temporary placeholder
      name: parserName,
      configurationId: null
    });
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