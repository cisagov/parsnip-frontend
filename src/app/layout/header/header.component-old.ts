import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-header-old',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <div class="app-logo">
        <a routerLink="/" class="app-name">{{ appName }}</a>
      </div>
      
      <nav class="nav-links">
        <a routerLink="/instructions" routerLinkActive="active" class="nav-link">
          Instructions
        </a>
        <a routerLink="/files" routerLinkActive="active" class="nav-link">
          Files
        </a>
        <a routerLink="/components" routerLinkActive="active" class="nav-link">
          Components
        </a>
        <a routerLink="/review" routerLinkActive="active" class="nav-link">
          Review
        </a>
        <a routerLink="/export" routerLinkActive="active" class="nav-link">
          Export Files
        </a>
      </nav>
    </header>
  `,
  styles: [`
    .app-header {
      background-color: #2C3034;
      color: white;
      height: 64px;
      display: flex;
      align-items: center;
      padding: 0 24px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    .app-logo {
      display: flex;
      align-items: center;
      margin-right: 48px;
    }
    
    .app-name {
      font-size: 20px;
      font-weight: 500;
      letter-spacing: 2px;
      color: white;
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 4px;
      transition: all 0.2s;
      cursor: pointer;
    }

    .app-name:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }
    
    .nav-links {
      display: flex;
      gap: 8px;
      flex: 1;
    }
    
    .nav-link {
      display: flex;
      align-items: center;
      padding: 8px 16px;
      border-radius: 4px;
      color: rgba(255, 255, 255, 0.8);
      text-decoration: none;
      transition: all 0.2s;
      font-size: 14px;
    }
    
    .nav-link:hover {
      background-color: rgba(255, 255, 255, 0.1);
      color: white;
    }
    
    .nav-link.active {
      background-color: rgba(255, 255, 255, 0.15);
      color: white;
      font-weight: 500;
    }
  `]
})
export class HeaderComponentOld {
  readonly appName = environment.appName;
}
