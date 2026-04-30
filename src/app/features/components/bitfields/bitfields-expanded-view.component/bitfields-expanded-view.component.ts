import { Component, input, output, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  BitfieldDto,
  BitfieldFieldDto,
  BitfieldFieldCreatePayload,
} from '../../../../models/bitfield.model';
import { BitfieldService } from '../../../../services/bitfield.service';
import { BitfieldsFieldFormModalComponent } from '../bitfields-field-form-modal.component/bitfields-field-form-modal.component';
import { BitfieldsFieldDeleteModalComponent } from '../bitfields-field-delete-modal.component/bitfields-field-delete-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { ToastService } from '../../../../services/toast.services';
import { apiErrorMessage } from '../../../../shared/api-error.util';

@Component({
  selector: 'app-bitfields-expanded-view',
  standalone: true,
  imports: [CommonModule, IconComponent, BitfieldsFieldFormModalComponent, BitfieldsFieldDeleteModalComponent],
  templateUrl: './bitfields-expanded-view.component.html',
  styleUrls: ['./bitfields-expanded-view.component.scss'],
})
export class BitfieldsExpandedViewComponent {
  private readonly bitfieldService = inject(BitfieldService);
  private readonly toast = inject(ToastService);

  readonly isOpen = input.required<boolean>();
  readonly bitfield = input<BitfieldDto | null>(null);
  readonly parserName = input.required<string>();
  readonly close = output<void>();

  readonly fields = signal<BitfieldFieldDto[]>([]);
  readonly loading = signal(false);
  readonly showFieldFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingField = signal<BitfieldFieldDto | null>(null);
  readonly deletingField = signal<BitfieldFieldDto | null>(null);

  constructor() {
    effect(() => {
      const bitfield = this.bitfield();
      if (bitfield && this.isOpen()) {
        this.loadFields(bitfield.bitfield_id);
      }
    });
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

  onClose() {
    this.close.emit();
  }

  onAddField() {
    this.editingField.set(null);
    this.showFieldFormModal.set(true);
  }

  onEditField(field: BitfieldFieldDto) {
    this.editingField.set(field);
    this.showFieldFormModal.set(true);
  }

  onSaveField(data: BitfieldFieldCreatePayload) {
    const bf = this.bitfield();
    if (!bf) return;
    const bitfieldId = bf.bitfield_id;
    const editing = this.editingField();

    if (editing) {
      this.bitfieldService.updateBitfieldField(editing.bitfield_field_id, data).subscribe({
        next: () => {
          this.showFieldFormModal.set(false);
          this.editingField.set(null);
          this.loadFields(bitfieldId);
        },
        error: (err) => {
          this.toast.error(apiErrorMessage(err, 'Failed to update bitfield field.'));
        },
      });
    } else {
      this.bitfieldService.createBitfieldFieldForBitfield(bitfieldId, data).subscribe({
        next: () => {
          this.showFieldFormModal.set(false);
          this.loadFields(bitfieldId);
        },
        error: (err) => {
          this.toast.error(apiErrorMessage(err, 'Failed to create bitfield field.'));
        },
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
    const bf = this.bitfield();
    if (!field || !bf) return;

    const bitfieldId = bf.bitfield_id;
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
