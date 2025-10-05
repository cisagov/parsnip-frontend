import { Injectable, signal, effect } from '@angular/core';
import { Configuration } from '../models/configuration.model';

@Injectable({
  providedIn: 'root'
})
export class ParserContextService {
  // Currently selected parser
  readonly selectedParser = signal<Configuration | null>(null);
  
  // Set the selected parser
  setParser(parser: Configuration | null) {
    this.selectedParser.set(parser);
    // Store in sessionStorage for persistence across page refreshes
    if (parser) {
      sessionStorage.setItem('selectedParser', JSON.stringify(parser));
    } else {
      sessionStorage.removeItem('selectedParser');
    }
  }

  // Get the selected parser
  getParser(): Configuration | null {
    return this.selectedParser();
  }

  // Get parser name (convenience method)
  getParserName(): string | null {
    // Try to get from signal first
    const parserName = this.selectedParser()?.parser_name;
    if (parserName) {
      return parserName;
    }
    // Fall back to session storage
    return sessionStorage.getItem('selectedParserName');
  }

  // Set parser by name (convenience method)
  setParserName(parserName: string | null) {
    if (!parserName) {
      this.clearParser();
      return;
    }
    // Store just the parser name in session storage
    sessionStorage.setItem('selectedParserName', parserName);
  }

  // Clear selection
  clearParser() {
    this.selectedParser.set(null);
    sessionStorage.removeItem('selectedParser');
    sessionStorage.removeItem('selectedParserName');
  }

  // Restore parser from sessionStorage on init
  restoreParser() {
    const stored = sessionStorage.getItem('selectedParser');
    if (stored) {
      try {
        const parser = JSON.parse(stored);
        this.selectedParser.set(parser);
      } catch (e) {
        console.error('Failed to restore parser from storage', e);
      }
    }
  }
}

