import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import {
  BitfieldDto,
  BitfieldFieldDto,
  BitfieldFieldCreatePayload,
} from '../../../../models/bitfield.model';
import { BitfieldService } from '../../../../services/bitfield.service';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { BitfieldsFieldFormModalComponent } from '../bitfields-field-form-modal.component/bitfields-field-form-modal.component';
import { BitfieldsFieldDeleteModalComponent } from '../bitfields-field-delete-modal.component/bitfields-field-delete-modal.component';
import { BitfieldsFieldsBulkImportModalComponent } from '../bitfields-fields-bulk-import-modal.component/bitfields-fields-bulk-import-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';
import { ToastService } from '../../../../services/toast.services';
import { concat, of } from 'rxjs';
import { catchError, toArray } from 'rxjs/operators';

@Component({
  selector: 'app-bitfields-detail',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    BitfieldsFieldFormModalComponent,
    BitfieldsFieldDeleteModalComponent,
    BitfieldsFieldsBulkImportModalComponent,
  ],
  templateUrl: './bitfields-detail.component.html',
  styleUrls: ['./bitfields-detail.component.scss'],
})
export class BitfieldsDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly parserContext = inject(ParserContextService);

  readonly bitfield = signal<BitfieldDto | null>(null);
  readonly parserName = signal<string>('');
  readonly loading = signal(true);

  readonly fields = signal<BitfieldFieldDto[]>([]);
  readonly showFieldFormModal = signal(false);
  readonly showBulkImportModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingField = signal<BitfieldFieldDto | null>(null);
  readonly deletingField = signal<BitfieldFieldDto | null>(null);

  private readonly toast = inject(ToastService);

  currentParser: string | null = '';

  ngOnInit() {
    const parserIdParam = this.route.snapshot.paramMap.get('parserId');
    if (parserIdParam && !Number.isNaN(Number(parserIdParam))) {
      const existing = this.parserContext.getParser();
      if (!existing || existing.id !== Number(parserIdParam)) {
        this.parserContext.setParser({ id: Number(parserIdParam), name: '', configurationId: null });
      }
    }

    const ctxName = this.parserContext.getParserName();
    this.currentParser = ctxName;
    if (ctxName) {
      this.parserName.set(ctxName);
    }

    const idParam = this.route.snapshot.paramMap.get('bitfieldId');
    if (!idParam) {
      this.loading.set(false);
      return;
    }

    const bitfieldId = Number(idParam);
    if (Number.isNaN(bitfieldId)) {
      this.loading.set(false);
      return;
    }

    this.loading.set(true);

    this.bitfieldService.getBitfield(bitfieldId).subscribe({
      next: (bf) => {
        this.bitfield.set(bf);
        this.loadFields(bitfieldId); // loadFields will flip loading off
      },
      error: (err) => {
        console.error('Error loading bitfield:', err);
        this.loading.set(false);
      },
    });
  }

  goBack() {
    const parserId = this.parserContext.getParserId();
    if (parserId != null) {
      this.router.navigate([`/components/${parserId}`], {
        state: { activeTab: 'bitfields' as const },
      });
      return;
    }
    this.router.navigate(['/components']);
  }

  private loadFields(bitfieldId: number) {
    this.loading.set(true);
    this.bitfieldService.getBitfieldFields(bitfieldId).subscribe({
      next: (fields) => {
        this.fields.set(fields);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  onAddField() {
    this.editingField.set(null);
    this.showFieldFormModal.set(true);
  }

  onBulkImportFields() {
    this.showBulkImportModal.set(true);
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  onBulkImportFieldsSave(fields: BitfieldFieldCreatePayload[]) {
    const bf = this.bitfield();
    if (!bf) return;
    if (fields.length === 0) {
      this.showBulkImportModal.set(false);
      return;
    }

    // Sequential create so DB ids arrive in canonical order and emission
    // (sorted by starting_bit) reflects the posted sequence for easier diffs.
    // Per-op catchError: one aborted POST must not abandon the rest of the queue.
    const ops = fields.map((payload) =>
      this.bitfieldService.createBitfieldFieldForBitfield(bf.bitfield_id, payload).pipe(
        catchError(() => of(null)),
      ),
    );
    concat(...ops)
      .pipe(toArray())
      .subscribe({
        next: (responses) => {
          const succeeded = responses.filter((r) => r !== null).length;
          const failed = responses.length - succeeded;
          this.loadFields(bf.bitfield_id);
          this.showBulkImportModal.set(false);
          if (failed === 0) {
            this.toast.success(`Imported ${succeeded} field(s).`);
          } else {
            this.toast.error(`Imported ${succeeded}/${responses.length} field(s) (${failed} failed — retry to fill gaps).`);
          }
        },
      });
  }

  onEditField(field: BitfieldFieldDto) {
    this.editingField.set(field);
    this.showFieldFormModal.set(true);
  }

  onSaveField(data: BitfieldFieldCreatePayload) {
    const currentBitfield = this.bitfield();
    if (!currentBitfield) return;

    const bitfieldId = currentBitfield.bitfield_id;
    const editing = this.editingField();

    if (editing) {
      this.bitfieldService
        .updateBitfieldField(editing.bitfield_field_id, data)
        .subscribe(() => {
          this.showFieldFormModal.set(false);
          this.editingField.set(null);
          this.loadFields(bitfieldId);
        });
    } else {
      this.bitfieldService
        .createBitfieldFieldForBitfield(bitfieldId, data)
        .subscribe(() => {
          this.showFieldFormModal.set(false);
          this.loadFields(bitfieldId);
        });
    }
  }

  onCancelFieldForm() {
    this.showFieldFormModal.set(false);
    this.editingField.set(null);
  }

  onDeleteField(field: BitfieldFieldDto) {
    this.deletingField.set(field);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const field = this.deletingField();
    const currentBitfield = this.bitfield();
    if (!field || !currentBitfield) return;

    const bitfieldId = currentBitfield.bitfield_id;

    this.bitfieldService.deleteBitfieldField(field.bitfield_field_id).subscribe(() => {
      this.showDeleteModal.set(false);
      this.deletingField.set(null);
      this.loadFields(bitfieldId);
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingField.set(null);
  }
}
