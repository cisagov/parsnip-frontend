import { Component, OnInit, Output, EventEmitter, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectService } from '../../../services/object.service';
import { SwitchService } from '../../../services/switch.service';
import { ParserContextService } from '../../../services/parser-context.service';
import { ObjectEntity } from '../../../models/object.model';
import { IconComponent } from '../../../shared/icon/icon.component';

interface ConnectionInfo {
  from: ObjectEntity;
  to: ObjectEntity;
  switchName: string;
  switchId: number;
  enumReference?: string;
  optionValue?: string;
}

@Component({
  selector: 'app-objects-graph-view-old',
  standalone: true,
  imports: [CommonModule, IconComponent],
  template: `
    <div class="graph-container">
      <div class="graph-header">
        <h2>Object Connections</h2>
        <p class="help-text">Visual representation of object relationships through switches</p>
      </div>

      @if (loading()) {
        <div class="loading">Loading object connections...</div>
      } @else if (error()) {
        <div class="error">{{ error() }}</div>
      } @else if (objectsList().length === 0) {
        <div class="empty-state">
          <p>No objects with connections found.</p>
          <p class="help-text">Create objects with switches to see their relationships here.</p>
        </div>
      } @else {
        <div class="objects-flow">
          @for (item of flowItems(); track item.object.name + item.index) {
            <!-- Object Card -->
            <div class="object-card">
              <div class="object-header">
                <span class="object-label">Object</span>
                <div class="object-actions">
                  <!-- <button class="btn-icon" (click)="onExpandClick(item.object.name!)" title="Expand">
                    <span>↗</span>
                  </button>
                  <button class="btn-icon" (click)="onEditClick(item.object.name!)" title="Edit">
                    <span>✎</span>
                  </button>
                  <button class="btn-icon danger" (click)="onDeleteClick(item.object.name!)" title="Delete">
                    <span>🗑</span>
                  </button> -->

                  <button class="icon-btn" (click)="onEditClick(item.object.name!)" title="Edit">
                    <app-icon name="pen"></app-icon>
                  </button>
                  <button class="icon-btn" (click)="onExpandClick(item.object.name!)" title="Expand">
                    <app-icon name="expand"></app-icon>
                  </button>
                  <button class="icon-btn danger" (click)="onDeleteClick(item.object.name!)" title="Delete">
                    <app-icon name="trash"></app-icon>
                  </button>
                </div>
              </div>
              <div class="object-body">
                <h3>{{ item.object.name }}</h3>
                <button class="btn-add-component" title="Add component">
                  <span>⊕</span>
                </button>
              </div>
            </div>

            <!-- Connection Line with Switch (if there's a connection from this object) -->
            @if (item.connection) {
              <div class="connection-wrapper">
                <div class="connection-line"></div>
                
                <div class="switch-badge" 
                     (click)="showSwitchPopover(item.connection)"
                     (mouseenter)="hoveredSwitch.set(item.connection)"
                     (mouseleave)="hoveredSwitch.set(null)">
                  <div class="badge-indicator"></div>
                  <div class="badge-label">{{ item.connection.switchName }}</div>
                </div>

                <!-- Switch Popover -->
                @if (activeSwitchPopover() === item.connection) {
                  <div class="switch-popover"
                       (click)="$event.stopPropagation()">
                    <div class="popover-header">
                      <h4>{{ item.connection.switchName }}</h4>
                      <button class="btn-close" (click)="activeSwitchPopover.set(null)">×</button>
                    </div>
                    <div class="popover-body">
                      @if (item.connection.enumReference) {
                        <div class="popover-row">
                          <span class="label">Depends on:</span>
                          <span class="value">{{ item.connection.enumReference }}</span>
                        </div>
                      }
                      @if (item.connection.optionValue) {
                        <div class="popover-row">
                          <span class="label">When:</span>
                          <span class="value">{{ item.connection.optionValue }}</span>
                        </div>
                      }
                      <div class="popover-row">
                        <span class="label">Target:</span>
                        <span class="value">{{ item.connection.to.name }}</span>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .graph-container {
      padding: 24px;
    }

    .graph-header h2 {
      font-size: 24px;
      font-weight: 600;
      color: var(--text-dark);
      margin-bottom: 8px;
    }

    .help-text {
      color: var(--text-muted);
      font-size: 14px;
      margin-bottom: 24px;
    }

    .loading, .error, .empty-state {
      text-align: center;
      padding: 48px 24px;
      color: var(--text-muted);
    }

    .error {
      color: var(--danger-color);
    }

    .empty-state p {
      margin: 8px 0;
    }

    .objects-flow {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0;
      max-width: 600px;
    }

    /* Object Card */
    .object-card {
      width: 100%;
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      padding: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
      transition: box-shadow 0.2s;
    }

    .object-card:hover {
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
    }

    .object-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .object-label {
      font-size: 12px;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .object-actions {
      display: flex;
      gap: 4px;
    }

    .object-body {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .object-body h3 {
      font-size: 18px;
      font-weight: 600;
      color: var(--text-dark);
      margin: 0;
      flex: 1;
    }

    .btn-add-component {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      color: var(--primary-color);
      font-size: 24px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: background-color 0.2s;
    }

    .btn-add-component:hover {
      background-color: #fff3e0;
    }

    .btn-add {
      color: var(--primary-color);
      border: none;
      background: transparent;
      /* padding: 10px 20px; */
      border-radius: 20px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s;
    }

    .btn-add:hover {
      transform: scale(1.1);
    }

    .btn-add span {
      font-size: 18px;
    }

    .icon-btn {
      width: 35px;
      height: 35px;
      border: none;
      background: none;
      cursor: pointer;
      border-radius: 25px;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background-color 0.2s;
      color: var(--text-light);
      font-size: 18px;
    }

    .icon-btn:hover {
      background-color: rgba(0, 0, 0, 0.05);
      color: var(--text-dark);
    }

    .icon-btn.danger {
      color: #ef5350;
    }

    .icon-btn.danger:hover {
      background-color: #ffeeee;
    }

    /* Connection */
    .connection-wrapper {
      position: relative;
      width: 100%;
      height: 80px;
      display: flex;
      justify-content: flex-start;
      padding-left: 24px;
    }

    .connection-line {
      position: absolute;
      left: 24px;
      top: 0;
      width: 3px;
      height: 100%;
      background: var(--primary-color);
    }

    /* Switch Badge */
    .switch-badge {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      z-index: 10;
    }

    .badge-indicator {
      width: 18px;
      height: 18px;
      background: #ff8a80;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
      transition: transform 0.2s;
    }

    .switch-badge:hover .badge-indicator {
      transform: scale(1.2);
    }

    .badge-label {
      background: var(--primary-color);
      color: white;
      padding: 6px 16px;
      border-radius: 12px;
      font-size: 13px;
      font-weight: 500;
      white-space: nowrap;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
      transition: box-shadow 0.2s;
    }

    .switch-badge:hover .badge-label {
      box-shadow: 0 3px 6px rgba(0, 0, 0, 0.2);
    }

    /* Switch Popover */
    .switch-popover {
      position: absolute;
      left: 150px;
      top: 50%;
      transform: translateY(-50%);
      background: #4a4a4a;
      color: white;
      border-radius: 8px;
      padding: 16px;
      min-width: 280px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      z-index: 100;
      animation: fadeIn 0.2s ease-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(-50%) translateX(-8px);
      }
      to {
        opacity: 1;
        transform: translateY(-50%) translateX(0);
      }
    }

    .popover-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    }

    .popover-header h4 {
      font-size: 16px;
      font-weight: 600;
      margin: 0;
    }

    .btn-close {
      background: transparent;
      border: none;
      color: white;
      font-size: 24px;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0.7;
      transition: opacity 0.2s;
    }

    .btn-close:hover {
      opacity: 1;
    }

    .popover-body {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .popover-row {
      display: flex;
      gap: 12px;
      font-size: 14px;
    }

    .popover-row .label {
      color: rgba(255, 255, 255, 0.7);
      min-width: 80px;
    }

    .popover-row .value {
      font-weight: 500;
    }
  `]
})
export class ObjectsGraphViewComponent implements OnInit {
  private readonly objectService = inject(ObjectService);
  private readonly switchService = inject(SwitchService);
  private readonly parserContext = inject(ParserContextService);

  @Output() expand = new EventEmitter<string>();
  @Output() edit = new EventEmitter<string>();
  @Output() deleteObject = new EventEmitter<string>();

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly objectsList = signal<ObjectEntity[]>([]);
  readonly connections = signal<ConnectionInfo[]>([]);
  readonly hoveredSwitch = signal<ConnectionInfo | null>(null);
  readonly activeSwitchPopover = signal<ConnectionInfo | null>(null);

  readonly flowItems = computed(() => {
    const objects = this.objectsList();
    const conns = this.connections();
    const items: Array<{object: ObjectEntity; connection: ConnectionInfo | null; index: number}> = [];

    // Build flow: for each connection, add source object, connection, then target object
    const processedObjects = new Set<string>();
    
    conns.forEach(conn => {
      if (!processedObjects.has(conn.from.name)) {
        items.push({ object: conn.from, connection: conn, index: items.length });
        processedObjects.add(conn.from.name);
      }
      
      if (!processedObjects.has(conn.to.name)) {
        items.push({ object: conn.to, connection: null, index: items.length });
        processedObjects.add(conn.to.name);
      }
    });

    // Add objects without connections
    objects.forEach(obj => {
      if (!processedObjects.has(obj.name!)) {
        items.push({ object: obj, connection: null, index: items.length });
        processedObjects.add(obj.name!);
      }
    });

    return items;
  });

  ngOnInit() {
    this.loadObjectsAndConnections();
  }

  async loadObjectsAndConnections() {
    const parser = this.parserContext.selectedParser();
    if (!parser || !parser.parser_name) {
      this.error.set('No parser selected');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    try {
      // Load all objects
      this.objectService.getObjects(parser.parser_name).subscribe({
        next: async (objectNames: string[]) => {
          // Fetch full object details
          const objectPromises = objectNames.map((name: string) =>
            new Promise<ObjectEntity>((resolve, reject) => {
              this.objectService.getObject(name).subscribe({
                next: resolve,
                error: reject
              });
            })
          );

          const objects = await Promise.all(objectPromises);
          this.objectsList.set(objects);

          // Fetch switches for each object
          await this.loadSwitchesForObjects(objects);

          this.loading.set(false);
        },
        error: (err: unknown) => {
          console.error('Error loading objects:', err);
          this.error.set('Failed to load objects');
          this.loading.set(false);
        }
      });
    } catch (err) {
      console.error('Error:', err);
      this.error.set('An error occurred');
      this.loading.set(false);
    }
  }

  async loadSwitchesForObjects(objects: ObjectEntity[]) {
    const connectionsFound: ConnectionInfo[] = [];
    const objectNameMap = new Map(objects.map(obj => [obj.name, obj]));

    for (const obj of objects) {
      if (!obj.id) continue;

      try {
        // Get switches for this object
        const switches = await new Promise<any[]>((resolve, reject) => {
          this.switchService.getSwitchesForObject(obj.id!).subscribe({
            next: resolve,
            error: reject
          });
        });

        // For each switch, get its options and dependencies
        for (const sw of switches) {
          if (!sw.id) continue;

          const [dependencies, options] = await Promise.all([
            new Promise<any[]>((resolve, reject) => {
              this.switchService.getSwitchDependencies(sw.id).subscribe({
                next: resolve,
                error: (err) => { console.error(err); resolve([]); }
              });
            }),
            new Promise<any[]>((resolve, reject) => {
              this.switchService.getSwitchOptions(sw.id).subscribe({
                next: resolve,
                error: (err) => { console.error(err); resolve([]); }
              });
            })
          ]);

          // Check if any option points to another object
          for (const option of options) {
            if (option.action_name && objectNameMap.has(option.action_name)) {
              const enumRef = dependencies.find(d => d.type === 'enum')?.reference_type;
              
              connectionsFound.push({
                from: obj,
                to: objectNameMap.get(option.action_name)!,
                switchName: sw.name,
                switchId: sw.id,
                enumReference: enumRef,
                optionValue: option.value
              });
            }
          }
        }
      } catch (err) {
        console.error('Error loading switches for object:', obj.name, err);
      }
    }

    this.connections.set(connectionsFound);
  }

  showSwitchPopover(connection: ConnectionInfo) {
    if (this.activeSwitchPopover() === connection) {
      this.activeSwitchPopover.set(null);
    } else {
      this.activeSwitchPopover.set(connection);
    }
  }

  onExpandClick(objectName: string) {
    this.expand.emit(objectName);
  }

  onEditClick(objectName: string) {
    this.edit.emit(objectName);
  }

  onDeleteClick(objectName: string) {
    this.deleteObject.emit(objectName);
  }
}
