import { Component, inject, signal, OnInit, effect, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BitfieldService } from '../../../../services/bitfield.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { BitfieldDto, BitfieldCreatePayload } from '../../../../models/bitfield.model';
import { BitfieldsFormModalComponent } from '../bitfields-form-modal.component/bitfields-form-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { BitfieldsDeleteModalComponent } from '../bitfields-delete-modal.component/bitfields-delete-modal.component';
import { Router } from '@angular/router';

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
        .subscribe(() => {
          this.showFormModal.set(false);
          this.editingBitfield.set(null);
          this.loadBitfields();
        });
    } else {
      const parserId = this.parserContext.getParserId();
      if (parserId == null) {
        this.bitfieldService.createBitfield(data).subscribe(() => {
          this.showFormModal.set(false);
          this.loadBitfields();
        });
      } else {
        this.bitfieldService.createBitfieldForParser(parserId, data).subscribe(() => {
          this.showFormModal.set(false);
          this.loadBitfields();
        });
      }
    }
  }

  onSaveAndAddAnotherBitfield(data: BitfieldCreatePayload) {
    const parserId = this.parserContext.getParserId();
    const obs = parserId == null
      ? this.bitfieldService.createBitfield(data)
      : this.bitfieldService.createBitfieldForParser(parserId, data);
    obs.subscribe(() => {
      // keep modal open
      this.editingBitfield.set(null);
      this.loadBitfields();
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

  onDownload() {
    console.warn('downloadBitfields is no longer supported by BitfieldService');
  }
}
