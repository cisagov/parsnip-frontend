import { Component, EventEmitter, OnInit, Output, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';

import { IconComponent } from '../../../../shared/icon/icon.component';
import { ParserContextService } from '../../../../services/parser-context.service';
import { SwitchService } from '../../../../services/switch.service';
import { ToastService } from '../../../../services/toast.services';
import { SwitchDto, SwitchFormResult } from '../../../../models/switch.model';

import { SwitchFormModalComponent } from '../switch-form-modal.component/switch-form-modal.component';
import { SwitchDeleteModalComponent } from '../switch-delete-modal.component/switch-delete-modal.component';
import { SwitchesBulkImportModalComponent } from '../switches-bulk-import-modal.component/switches-bulk-import-modal.component';

@Component({
  selector: 'app-switches-list',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    SwitchFormModalComponent,
    SwitchDeleteModalComponent,
    SwitchesBulkImportModalComponent,
  ],
  templateUrl: './switches-list.component.html',
  styleUrls: ['./switches-list.component.scss'],
})
export class SwitchesListComponent implements OnInit {
  private readonly router = inject(Router);
  private readonly switchService = inject(SwitchService);
  readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly switches = signal<SwitchDto[]>([]);
  readonly loading = signal(false);
  readonly parserName = signal<string>('');

  readonly showFormModal = signal(false);
  readonly showBulkImportModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingSwitch = signal<SwitchDto | null>(null);
  readonly deletingSwitch = signal<SwitchDto | null>(null);

  @Output() openDetail = new EventEmitter<SwitchDto>();
  @Output() closeDetail = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.parserName.set(parser.name);
        this.loadSwitches();
      } else {
        this.parserName.set('');
        this.switches.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadSwitches();
  }

  loadSwitches() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null || parserId < 0) {
      this.switches.set([]);
      return;
    }

    this.loading.set(true);
    this.switchService.getSwitchesForParser(parserId).subscribe({
      next: (list) => {
        this.switches.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load switches:', err);
        this.loading.set(false);
      },
    });
  }

  onAdd() {
    this.editingSwitch.set(null);
    this.showFormModal.set(true);
  }

  onEdit(sw: SwitchDto) {
    this.editingSwitch.set(sw);
    this.showFormModal.set(true);
  }

  onExpand(sw: SwitchDto) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null || parserId < 0 || sw.switch_id == null) {
      this.openDetail.emit(sw);
      return;
    }
    this.router.navigate([`/components/${parserId}/switches/${sw.switch_id}`]);
  }

  onBulkImport() {
    this.showBulkImportModal.set(true);
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  onBulkImportSave(switches: SwitchFormResult[]) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.toast.error('No parser selected.');
      return;
    }
    if (switches.length === 0) {
      this.showBulkImportModal.set(false);
      return;
    }

    const chain = switches.reduce<Observable<unknown>>(
      (acc, data) => acc.pipe(switchMap(() => this.switchService.saveSwitchTree(parserId, data))),
      of(null),
    );

    chain.subscribe({
      next: () => {
        this.loadSwitches();
        this.showBulkImportModal.set(false);
        this.toast.success(`Imported ${switches.length} switch(es).`);
      },
      error: (err: unknown) => {
        console.error('Bulk switch import failed:', err);
        this.loadSwitches();
        this.toast.error('Bulk switch import failed; some switches may not have persisted.');
      },
    });
  }

  onSaveSwitch(data: SwitchFormResult) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.toast.error('No parser selected.');
      return;
    }

    const editing = this.editingSwitch();
    this.switchService.saveSwitchTree(parserId, data, editing?.switch_id ?? null).subscribe({
      next: () => {
        this.loadSwitches();
        this.showFormModal.set(false);
        this.editingSwitch.set(null);
      },
      error: (err: unknown) => {
        console.error('Failed to save switch:', err);
        this.toast.error('Failed to save switch.');
      },
    });
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingSwitch.set(null);
  }

  onDelete(sw: SwitchDto) {
    this.deletingSwitch.set(sw);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const sw = this.deletingSwitch();
    if (!sw) return;
    this.switchService.deleteSwitch(sw.switch_id).subscribe({
      next: () => {
        this.loadSwitches();
        this.showDeleteModal.set(false);
        this.deletingSwitch.set(null);
      },
      error: (err) => {
        console.error('Failed to delete switch:', err);
        this.toast.error('Failed to delete switch.');
      },
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingSwitch.set(null);
  }
}
