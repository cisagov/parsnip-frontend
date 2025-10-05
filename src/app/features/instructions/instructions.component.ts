import { Component } from '@angular/core';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-instructions',
  imports: [],
  template: `
    <div class="instructions-container">
      <div class="hero-section">
        <div class="logo-circle"></div>
        <h1 class="app-title">{{ appName }}</h1>
        <p class="app-description">
          A powerful tool for configuring binary protocol parsers. Define parsers, bit fields, 
          enumerations, and complex objects with various field types, switches, and conditional logic.
        </p>
      </div>
      
      <div class="quick-start">
        <h2>Quick Start Guide</h2>
        <ol>
          <li>Navigate to <strong>Files</strong> to create and configure parsers</li>
          <li>Use <strong>Components</strong> to define BitFields, Enums, and Objects</li>
          <li>Review your configuration in the <strong>Review</strong> tab</li>
          <li>Export your configuration using <strong>Export Files</strong></li>
        </ol>
      </div>
    </div>
  `,
  styles: [`
    .instructions-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    
    .hero-section {
      text-align: center;
      padding: 60px 20px;
    }
    
    .logo-circle {
      width: 120px;
      height: 120px;
      border-radius: 50%;
      background-color: #D3D3D3;
      margin: 0 auto 32px;
    }
    
    .app-title {
      font-size: 48px;
      font-weight: 400;
      letter-spacing: 4px;
      margin-bottom: 24px;
      color: #333333;
    }
    
    .app-description {
      font-size: 16px;
      line-height: 1.6;
      color: #666666;
      max-width: 600px;
      margin: 0 auto;
    }
    
    .quick-start {
      background: white;
      padding: 32px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      margin-top: 40px;
    }
    
    .quick-start h2 {
      font-size: 24px;
      margin-bottom: 20px;
      color: #333333;
    }
    
    .quick-start ol {
      padding-left: 20px;
    }
    
    .quick-start li {
      margin-bottom: 12px;
      font-size: 16px;
      line-height: 1.6;
      color: #666666;
    }
  `]
})
export class InstructionsComponent {
  readonly appName = environment.appName;
}
