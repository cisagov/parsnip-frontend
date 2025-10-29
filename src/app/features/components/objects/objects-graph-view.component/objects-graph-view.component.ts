import { Component, OnInit, Output, EventEmitter, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectService } from '../../../../services/object.service';
import { SwitchService } from '../../../../services/switch.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { ObjectEntity } from '../../../../models/object.model';
import { IconComponent } from '../../../../shared/icon/icon.component';

interface ConnectionInfo {
  from: ObjectEntity;
  to: ObjectEntity;
  switchName: string;
  switchId: number;
  enumReference?: string;
  optionValue?: string;
}

@Component({
  selector: 'app-objects-graph-view',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './objects-graph-view.component.html',
  styleUrls: ['./objects-graph-view.component.scss'],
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
    const items: Array<{ object: ObjectEntity; connection: ConnectionInfo | null; index: number }> = [];
    const processedObjects = new Set<string>();

    conns.forEach((conn) => {
      if (!processedObjects.has(conn.from.name)) {
        items.push({ object: conn.from, connection: conn, index: items.length });
        processedObjects.add(conn.from.name);
      }

      if (!processedObjects.has(conn.to.name)) {
        items.push({ object: conn.to, connection: null, index: items.length });
        processedObjects.add(conn.to.name);
      }
    });

    objects.forEach((obj) => {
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
      this.objectService.getObjects(parser.parser_name).subscribe({
        next: async (objectNames: string[]) => {
          const objectPromises = objectNames.map(
            (name: string) =>
              new Promise<ObjectEntity>((resolve, reject) => {
                this.objectService.getObject(name).subscribe({
                  next: resolve,
                  error: reject,
                });
              })
          );

          const objects = await Promise.all(objectPromises);
          this.objectsList.set(objects);
          await this.loadSwitchesForObjects(objects);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          console.error('Error loading objects:', err);
          this.error.set('Failed to load objects');
          this.loading.set(false);
        },
      });
    } catch (err) {
      console.error('Error:', err);
      this.error.set('An error occurred');
      this.loading.set(false);
    }
  }

  async loadSwitchesForObjects(objects: ObjectEntity[]) {
    const connectionsFound: ConnectionInfo[] = [];
    const objectNameMap = new Map(objects.map((obj) => [obj.name, obj]));

    for (const obj of objects) {
      if (!obj.id) continue;

      try {
        const switches = await new Promise<any[]>((resolve, reject) => {
          this.switchService.getSwitchesForObject(obj.id!).subscribe({
            next: resolve,
            error: reject,
          });
        });

        for (const sw of switches) {
          if (!sw.id) continue;

          const [dependencies, options] = await Promise.all([
            new Promise<any[]>((resolve) => {
              this.switchService.getSwitchDependencies(sw.id).subscribe({
                next: resolve,
                error: (err) => {
                  console.error(err);
                  resolve([]);
                },
              });
            }),
            new Promise<any[]>((resolve) => {
              this.switchService.getSwitchOptions(sw.id).subscribe({
                next: resolve,
                error: (err) => {
                  console.error(err);
                  resolve([]);
                },
              });
            }),
          ]);

          for (const option of options) {
            if (option.action_name && objectNameMap.has(option.action_name)) {
              const enumRef = dependencies.find((d) => d.type === 'enum')?.reference_type;

              connectionsFound.push({
                from: obj,
                to: objectNameMap.get(option.action_name)!,
                switchName: sw.name,
                switchId: sw.id,
                enumReference: enumRef,
                optionValue: option.value,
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
    this.activeSwitchPopover.set(
      this.activeSwitchPopover() === connection ? null : connection
    );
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
