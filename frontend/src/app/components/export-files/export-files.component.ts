import { Component } from '@angular/core';

@Component({
  selector: 'app-export-files',
  standalone: true,
  template: `
    <div class="page-container">
      <h1>Export Files</h1>
      <p>File export functionality will go here.</p>
    </div>
  `,
  styles: [`
    .page-container {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    h1 {
      color: #2c3e50;
      margin-bottom: 1rem;
    }
  `]
})
export class ExportFilesComponent { } 