import { Injectable, signal } from '@angular/core';

type Theme = 'light' | 'dark';
const THEME_KEY = 'appTheme';

// Root-provided so the theme is set once on boot and every page observes
// the same signal. localStorage (not sessionStorage) — a dark-mode choice
// should persist across browser restarts.
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>('light');

  restoreTheme(): void {
    const stored = localStorage.getItem(THEME_KEY);
    const initial: Theme = stored === 'dark' || stored === 'light' ? stored : 'light';
    this.applyTheme(initial);
  }

  toggleTheme(): void {
    this.applyTheme(this.theme() === 'dark' ? 'light' : 'dark');
  }

  setTheme(next: Theme): void {
    this.applyTheme(next);
  }

  private applyTheme(next: Theme): void {
    this.theme.set(next);
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  }
}
