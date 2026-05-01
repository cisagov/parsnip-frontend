import { Component, inject, signal, OnInit, effect, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BitfieldService } from '../../../../services/bitfield.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { BitfieldDto, BitfieldCreatePayload } from '../../../../models/bitfield.model';
import { BitfieldsFormModalComponent } from '../bitfields-form-modal.component/bitfields-form-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { BitfieldsDeleteModalComponent } from '../bitfields-delete-modal.component/bitfields-delete-modal.component';
import { Router } from '@angular/router';
import { ToastService } from '../../../../services/toast.services';
import { apiErrorMessage } from '../../../../shared/api-error.util';

@Component({
  selector: 'app-bitfields-list',
  standalone: true,
  imports: [CommonModule, BitfieldsDeleteModalComponent, BitfieldsFormModalComponent, IconComponent],
  templateUrl: './bitfields-list.component.html',
  styleUrls: ['./bitfields-list.component.scss'],
})
export class BitfieldsListComponent implements OnInit {
  private readonly router = inject(Router);

  private readonly bitfieldService = inject(BitfieldService);
  private readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly bitfields = signal<BitfieldDto[]>([]);
  readonly loading = signal(false);
  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingBitfield = signal<BitfieldDto | null>(null);
  readonly deletingBitfield = signal<BitfieldDto | null>(null);
  readonly parserName = signal<string>('');

  @Output() openDetail = new EventEmitter<BitfieldDto>();
  @Output() closeDetail = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.parserName.set(parser.name);
        this.loadBitfields();
      } else {
        this.parserName.set('');
        this.bitfields.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadBitfields();
  }

  loadBitfields() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) {
      this.bitfields.set([]);
      return;
    }
    this.loading.set(true);
    this.bitfieldService.getBitfieldsForParser(parserId).subscribe({
      next: (bfs) => {
        this.bitfields.set(bfs);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onAdd() {
    this.editingBitfield.set(null);
    this.showFormModal.set(true);
  }

  onEdit(bitfield: BitfieldDto) {
    this.editingBitfield.set(bitfield);
    this.showFormModal.set(true);
  }

  onExpand(bitfield: BitfieldDto) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null || bitfield.bitfield_id == null) {
      this.openDetail.emit(bitfield); // fallback
      return;
    }

    this.router.navigate([`/components/${parserId}/bitfields/${bitfield.bitfield_id}`]);
  }

  onSaveBitfield(data: BitfieldCreatePayload) {
    const editing = this.editingBitfield();
    if (editing) {
      this.bitfieldService
        .updateBitfield(editing.bitfield_id, data)
        .subscribe({
          next: () => {
            this.showFormModal.set(false);
            this.editingBitfield.set(null);
            this.loadBitfields();
          },
          error: (err) => {
            this.toast.error(apiErrorMessage(err, 'Failed to update bitfield.'));
          },
        });
    } else {
      const parserId = this.parserContext.getParserId();
      if (parserId == null) {
        this.bitfieldService.createBitfield(data).subscribe({
          next: () => {
            this.showFormModal.set(false);
            this.loadBitfields();
          },
          error: (err) => {
            this.toast.error(apiErrorMessage(err, 'Failed to create bitfield.'));
          },
        });
      } else {
        this.bitfieldService.createBitfieldForParser(parserId, data).subscribe({
          next: () => {
            this.showFormModal.set(false);
            this.loadBitfields();
          },
          error: (err) => {
            this.toast.error(apiErrorMessage(err, 'Failed to create bitfield.'));
          },
        });
      }
    }
  }

  onSaveAndAddAnotherBitfield(data: BitfieldCreatePayload) {
    const parserId = this.parserContext.getParserId();
    const obs = parserId == null
      ? this.bitfieldService.createBitfield(data)
      : this.bitfieldService.createBitfieldForParser(parserId, data);
    obs.subscribe({
      next: () => {
        // keep modal open
        this.editingBitfield.set(null);
        this.loadBitfields();
      },
      error: (err) => {
        this.toast.error(apiErrorMessage(err, 'Failed to create bitfield.'));
      },
    });
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingBitfield.set(null);
  }

  onDelete(bitfield: BitfieldDto) {
    this.deletingBitfield.set(bitfield);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete(bitfieldId: number) {
    this.bitfieldService.deleteBitfield(bitfieldId).subscribe(() => {
      this.loadBitfields();
      this.showDeleteModal.set(false);
      this.deletingBitfield.set(null);
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingBitfield.set(null);
  }
}
