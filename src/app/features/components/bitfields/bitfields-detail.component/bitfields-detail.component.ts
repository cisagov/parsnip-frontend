import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { Bitfield, BitfieldField } from '../../../../models/bitfield.model';
import { BitfieldService } from '../../../../services/bitfield.service';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { BitfieldsFieldFormModalComponent } from '../bitfields-field-form-modal.component/bitfields-field-form-modal.component';
import { BitfieldsFieldDeleteModalComponent } from '../bitfields-field-delete-modal.component/bitfields-field-delete-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';

@Component({
  selector: 'app-bitfields-detail',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    BitfieldsFieldFormModalComponent,
    BitfieldsFieldDeleteModalComponent,
  ],
  templateUrl: './bitfields-detail.component.html',
  styleUrls: ['./bitfields-detail.component.scss'],
})
export class BitfieldsDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly parserContext = inject(ParserContextService);

  readonly bitfield = signal<Bitfield | null>(null);
  readonly parserName = signal<string>('');
  readonly loading = signal(true);

  readonly fields = signal<BitfieldField[]>([]);
  readonly showFieldFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingField = signal<BitfieldField | null>(null);
  readonly deletingField = signal<BitfieldField | null>(null);

  currentParser: string | null = '';

  ngOnInit() {
    const parserName = this.parserContext.getParserName();
    this.currentParser = parserName;
    console.log("current parser:", parserName);

    const parserNameParam = this.route.snapshot.paramMap.get('parserName');
    if (parserNameParam) {
      this.parserName.set(parserNameParam);
      this.parserContext.setParserName(parserNameParam);
    }

    const idParam = this.route.snapshot.paramMap.get('id');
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


  // goBack() {
  //   this.router.navigate(['/components'], {
  //     state: {
  //       selectedParser: this.parserName(),
  //       activeTab: 'bitfields' as const,
  //     },
  //   });
  // }

  goBack() {
    const p = this.parserName() ?? this.parserContext.getParserName();
    if (p) {
      this.router.navigate([`/components/${p}`], {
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

  onEditField(field: BitfieldField) {
    this.editingField.set(field);
    this.showFieldFormModal.set(true);
  }

  onSaveField(data: Partial<BitfieldField>) {
    const currentBitfield = this.bitfield();
    if (!currentBitfield?.id) return;

    const bitfieldId = currentBitfield.id;

    if (this.editingField()) {
      this.bitfieldService
        .updateBitfieldField(this.editingField()!.id!, data)
        .subscribe(() => {
          this.showFieldFormModal.set(false);
          this.editingField.set(null);
          this.loadFields(bitfieldId);
        });
    } else {
      this.bitfieldService.createBitfieldField(bitfieldId, data).subscribe(() => {
        this.showFieldFormModal.set(false);
        this.loadFields(bitfieldId);
      });
    }
  }

  onCancelFieldForm() {
    this.showFieldFormModal.set(false);
    this.editingField.set(null);
  }

  onDeleteField(field: BitfieldField) {
    this.deletingField.set(field);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const field = this.deletingField();
    const currentBitfield = this.bitfield();
    if (!field || !currentBitfield?.id) return;

    const bitfieldId = currentBitfield.id;

    this.bitfieldService.deleteBitfieldField(field.id!).subscribe(() => {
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
