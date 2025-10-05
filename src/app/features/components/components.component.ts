import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnumsListComponent } from './enums/enums-list.component';
import { BitfieldsListComponent } from './bitfields/bitfields-list.component';
import { ObjectsListComponent } from './objects/objects-list.component';

@Component({
  selector: 'app-components',
  imports: [CommonModule, EnumsListComponent, BitfieldsListComponent, ObjectsListComponent],
  template: `
    <div class="container">
      <h1>Components</h1>
      
      <div class="tabs">
        <button 
          class="tab" 
          [class.active]="activeTab() === 'enums'"
          (click)="activeTab.set('enums')">
          Enums
        </button>
        <button 
          class="tab" 
          [class.active]="activeTab() === 'bitfields'"
          (click)="activeTab.set('bitfields')">
          BitFields
        </button>
        <button 
          class="tab" 
          [class.active]="activeTab() === 'objects'"
          (click)="activeTab.set('objects')">
          Objects
        </button>
      </div>

      <div class="tab-content">
        @switch (activeTab()) {
          @case ('enums') {
            <app-enums-list />
          }
          @case ('bitfields') {
            <app-bitfields-list />
          }
          @case ('objects') {
            <app-objects-list />
          }
        }
      </div>
    </div>
  `,
  styles: [`
    h1 {
      font-size: 28px;
      margin-bottom: 24px;
      color: var(--text-dark);
    }

    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 24px;
      border-bottom: 2px solid var(--border-color);
    }

    .tab {
      padding: 12px 24px;
      border: none;
      background: none;
      font-size: 16px;
      color: var(--text-light);
      cursor: pointer;
      border-bottom: 3px solid transparent;
      transition: all 0.2s;
      margin-bottom: -2px;
    }

    .tab:hover {
      color: var(--text-dark);
      background-color: rgba(0, 0, 0, 0.02);
    }

    .tab.active {
      color: var(--primary-color);
      border-bottom-color: var(--primary-color);
      font-weight: 500;
    }

    .tab-content {
      min-height: 400px;
    }
  `]
})
export class ComponentsComponent {
  readonly activeTab = signal<'enums' | 'bitfields' | 'objects'>('enums');
}
