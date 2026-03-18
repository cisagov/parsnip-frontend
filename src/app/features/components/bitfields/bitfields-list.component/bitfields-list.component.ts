import { Component, inject, signal, OnInit, effect, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BitfieldService } from '../../../../services/bitfield.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { Bitfield } from '../../../../models/bitfield.model';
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

  readonly bitfields = this.bitfieldService.bitfields;
  readonly loading = this.bitfieldService.loading;
  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingBitfield = signal<Bitfield | null>(null);
  readonly deletingBitfield = signal<Bitfield | null>(null);
  readonly parserName = signal<string>('');

  @Output() openDetail = new EventEmitter<Bitfield>();
  @Output() closeDetail = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.parserName.set(parser.parser_name);
        this.loadBitfields();
      } else {
        this.parserName.set('');
        this.bitfieldService.bitfields.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadBitfields();
  }

  loadBitfields() {
    this.bitfieldService.getBitfields().subscribe();
  }

  onAdd() {
    this.editingBitfield.set(null);
    this.showFormModal.set(true);
  }

  onEdit(bitfield: Bitfield) {
    this.editingBitfield.set(bitfield);
    this.showFormModal.set(true);
  }

  // onExpand(bitfield: Bitfield) {
  //   this.openDetail.emit(bitfield);
  // }

  onExpand(bitfield: Bitfield) {
    const parserName = this.parserContext.getParserName();
    if (!parserName || !bitfield.id) {
      this.openDetail.emit(bitfield); // fallback
      return;
    }

    this.router.navigate([`/components/${parserName}/bitfields/${bitfield.id}`]);
  }

  onSaveBitfield(data: Partial<Bitfield>) {
    if (this.editingBitfield()) {
      this.bitfieldService
        .updateBitfield(this.editingBitfield()!.id!, data)
        .subscribe(() => {
          this.showFormModal.set(false);
          this.editingBitfield.set(null);
          this.loadBitfields();
        });
    } else {
      this.bitfieldService.createBitfield(data).subscribe(() => {
        this.showFormModal.set(false);
        this.loadBitfields();
      });
    }
  }

  onSaveAndAddAnotherBitfield(data: Partial<Bitfield>) {
    this.bitfieldService.createBitfield(data).subscribe(() => {
      // keep modal open
      this.editingBitfield.set(null);
      this.loadBitfields();
    });
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingBitfield.set(null);
  }

  onDelete(bitfield: Bitfield) {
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
    const parserName = this.parserContext.getParserName();
    if (!parserName) {
      alert('Please select a parser first.');
      return;
    }

    this.bitfieldService.downloadBitfields().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${parserName}_bitfields.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed:', err);
        alert('Failed to download bitfields. Please try again.');
      },
    });
  }
}
