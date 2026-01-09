import { Injectable, signal, effect } from '@angular/core';
import { Configuration } from '../models/configuration.model';

@Injectable({
  providedIn: 'root'
})
export class ParserContextService {
  // Currently selected parser
  readonly selectedParser = signal<Configuration | null>(null);
  readonly selectedParserName = signal<string | null>(null);
  
  // Set the selected parser
  setParser(parser: Configuration | null) {
    this.selectedParser.set(parser);
    // Store in sessionStorage for persistence across page refreshes
    if (parser) {
      sessionStorage.setItem('selectedParser', JSON.stringify(parser));
      sessionStorage.setItem('selectedParserName', parser.parser_name);
    } else {
      sessionStorage.removeItem('selectedParser');
      sessionStorage.removeItem('selectedParserName');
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
    this.selectedParserName.set(parserName);

    if (parserName) {
      sessionStorage.setItem('selectedParserName', parserName);
    } else {
      sessionStorage.removeItem('selectedParserName');
    }
  }

  // Clear selection
  clearParser() {
    this.selectedParser.set(null);
    this.selectedParserName.set(null);
    sessionStorage.removeItem('selectedParser');
    sessionStorage.removeItem('selectedParserName');
  }

  // Restore parser from sessionStorage on init
  restoreParser() {
    const storedName = sessionStorage.getItem('selectedParserName');
    if (storedName) this.selectedParserName.set(storedName);

    const stored = sessionStorage.getItem('selectedParser');
    if (stored) {
      try {
        const parser = JSON.parse(stored) as Configuration;
        this.selectedParser.set(parser);
        this.selectedParserName.set(parser.parser_name);
      } catch (e) {
        console.error('Failed to restore parser from storage', e);
      }
    }
  }
}

