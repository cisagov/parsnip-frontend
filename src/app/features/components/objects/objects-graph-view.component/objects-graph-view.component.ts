import { Component, OnInit, Output, EventEmitter, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ObjectService } from '../../../../services/object.service';
import { SwitchService } from '../../../../services/switch.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { ObjectDto } from '../../../../models/object.model';
import { IconComponent } from '../../../../shared/icon/icon.component';

interface ConnectionInfo {
  from: ObjectDto;
  to: ObjectDto;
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

  @Output() expand = new EventEmitter<number>();
  @Output() edit = new EventEmitter<number>();
  @Output() deleteObject = new EventEmitter<number>();

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly objectsList = signal<ObjectDto[]>([]);
  readonly connections = signal<ConnectionInfo[]>([]);
  readonly hoveredSwitch = signal<ConnectionInfo | null>(null);
  readonly activeSwitchPopover = signal<ConnectionInfo | null>(null);

  readonly flowItems = computed(() => {
    const objects = this.objectsList();
    const conns = this.connections();
    const items: Array<{ object: ObjectDto; connection: ConnectionInfo | null; index: number }> = [];
    const processedObjects = new Set<number>();

    conns.forEach((conn) => {
      if (!processedObjects.has(conn.from.object_id)) {
        items.push({ object: conn.from, connection: conn, index: items.length });
        processedObjects.add(conn.from.object_id);
      }

      if (!processedObjects.has(conn.to.object_id)) {
        items.push({ object: conn.to, connection: null, index: items.length });
        processedObjects.add(conn.to.object_id);
      }
    });

    objects.forEach((obj) => {
      if (!processedObjects.has(obj.object_id)) {
        items.push({ object: obj, connection: null, index: items.length });
        processedObjects.add(obj.object_id);
      }
    });

    return items;
  });

  ngOnInit() {
    this.loadObjectsAndConnections();
  }

  async loadObjectsAndConnections() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.error.set('No parser selected');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.objectService.getObjectsForParser(parserId).subscribe({
      next: async (objects: ObjectDto[]) => {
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
  }

  async loadSwitchesForObjects(_objects: ObjectDto[]) {
    // Switch <-> object connections are not yet wired up to the new switch API.
    // Leaving as no-op until the new switch model exposes object-level relationships.
    void this.switchService;
    this.connections.set([]);
  }

  showSwitchPopover(connection: ConnectionInfo) {
    this.activeSwitchPopover.set(
      this.activeSwitchPopover() === connection ? null : connection
    );
  }

  onExpandClick(objectId: number) {
    this.expand.emit(objectId);
  }

  onEditClick(objectId: number) {
    this.edit.emit(objectId);
  }

  onDeleteClick(objectId: number) {
    this.deleteObject.emit(objectId);
  }
}
