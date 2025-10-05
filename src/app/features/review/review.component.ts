import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfigurationService } from '../../services/configuration.service';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';

@Component({
  selector: 'app-review',
  imports: [CommonModule],
  template: `
    <div class="container">
      <h1>Review Configuration</h1>
      <p class="subtitle">Overview of all configured components</p>

      <div class="summary-grid">
        <div class="card summary-card">
          <div class="summary-icon">📄</div>
          <div class="summary-content">
            <h3>{{ configurations().length }}</h3>
            <p>Parser Configurations</p>
          </div>
        </div>

        <div class="card summary-card">
          <div class="summary-icon">🔢</div>
          <div class="summary-content">
            <h3>{{ enums().length }}</h3>
            <p>Enumerations</p>
          </div>
        </div>

        <div class="card summary-card">
          <div class="summary-icon">🔲</div>
          <div class="summary-content">
            <h3>{{ bitfields().length }}</h3>
            <p>BitFields</p>
          </div>
        </div>

        <div class="card summary-card">
          <div class="summary-icon">📦</div>
          <div class="summary-content">
            <h3>{{ objects().length }}</h3>
            <p>Objects</p>
          </div>
        </div>
      </div>

      <div class="card details-section">
        <h2>Configurations</h2>
        @if (configurations().length === 0) {
          <p class="empty-text">No configurations defined</p>
        } @else {
          <ul class="item-list">
            @for (config of configurations(); track config.parser_name) {
              <li>
                <strong>{{ config.parser_name }}</strong>
                <span class="item-detail">Entry: {{ config.entry_point }}</span>
              </li>
            }
          </ul>
        }
      </div>

      <div class="card details-section">
        <h2>Enumerations</h2>
        @if (enums().length === 0) {
          <p class="empty-text">No enums defined</p>
        } @else {
          <ul class="item-list">
            @for (enum of enums(); track enum.id) {
              <li>
                <strong>{{ enum.name }}</strong>
                <span class="item-detail">{{ enum.size }} bit, {{ enum.values?.length || 0 }} values</span>
              </li>
            }
          </ul>
        }
      </div>

      <div class="card details-section">
        <h2>BitFields</h2>
        @if (bitfields().length === 0) {
          <p class="empty-text">No bitfields defined</p>
        } @else {
          <ul class="item-list">
            @for (bitfield of bitfields(); track bitfield.id) {
              <li>
                <strong>{{ bitfield.bitfield_name }}</strong>
                <span class="item-detail">{{ bitfield.bitfield_size }} bit, {{ bitfield.fields?.length || 0 }} fields</span>
              </li>
            }
          </ul>
        }
      </div>

      <div class="card details-section">
        <h2>Objects</h2>
        @if (objects().length === 0) {
          <p class="empty-text">No objects defined</p>
        } @else {
          <ul class="item-list">
            @for (objectName of objects(); track objectName) {
              <li>
                <strong>{{ objectName }}</strong>
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
  styles: [`
    h1 {
      font-size: 28px;
      margin-bottom: 8px;
      color: var(--text-dark);
    }

    .subtitle {
      color: var(--text-light);
      margin-bottom: 32px;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .summary-card {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 20px;
    }

    .summary-icon {
      font-size: 32px;
    }

    .summary-content h3 {
      font-size: 32px;
      color: var(--primary-color);
      margin-bottom: 4px;
    }

    .summary-content p {
      color: var(--text-light);
      font-size: 14px;
    }

    .details-section {
      margin-bottom: 16px;
    }

    .details-section h2 {
      font-size: 20px;
      margin-bottom: 16px;
      color: var(--text-dark);
    }

    .item-list {
      list-style: none;
      padding: 0;
    }

    .item-list li {
      padding: 12px;
      border-bottom: 1px solid var(--border-color);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .item-list li:last-child {
      border-bottom: none;
    }

    .item-detail {
      color: var(--text-light);
      font-size: 14px;
    }

    .empty-text {
      color: var(--text-light);
      font-style: italic;
    }
  `]
})
export class ReviewComponent implements OnInit {
  private readonly configService = inject(ConfigurationService);
  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);

  readonly configurations = this.configService.configurations;
  readonly enums = this.enumService.enums;
  readonly bitfields = this.bitfieldService.bitfields;
  readonly objects = this.objectService.objects;

  ngOnInit() {
    // Load all data
    this.configService.getConfigurations().subscribe();
    this.enumService.getEnums().subscribe();
    this.bitfieldService.getBitfields().subscribe();
    this.objectService.getObjects().subscribe();
  }
}
