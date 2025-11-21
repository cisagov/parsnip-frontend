import { Component, input, output, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Bitfield, BitfieldField } from '../../../../models/bitfield.model';
import { BitfieldService } from '../../../../services/bitfield.service';
import { BitfieldsFieldFormModalComponent } from '../bitfields-field-form-modal.component/bitfields-field-form-modal.component';
import { BitfieldsFieldDeleteModalComponent } from '../bitfields-field-delete-modal.component/bitfields-field-delete-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';

@Component({
  selector: 'app-bitfields-expanded-view',
  standalone: true,
  imports: [CommonModule, IconComponent, BitfieldsFieldFormModalComponent, BitfieldsFieldDeleteModalComponent],
  templateUrl: './bitfields-expanded-view.component.html',
  styleUrls: ['./bitfields-expanded-view.component.scss'],
})
export class BitfieldsExpandedViewComponent {
  private readonly bitfieldService = inject(BitfieldService);

  readonly isOpen = input.required<boolean>();
  readonly bitfield = input<Bitfield | null>(null);
  readonly parserName = input.required<string>();
  readonly close = output<void>();

  readonly fields = signal<BitfieldField[]>([]);
  readonly loading = signal(false);
  readonly showFieldFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingField = signal<BitfieldField | null>(null);
  readonly deletingField = signal<BitfieldField | null>(null);

  constructor() {
    effect(() => {
      const bitfield = this.bitfield();
      if (bitfield && this.isOpen()) {
        this.loadFields(bitfield.id!);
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

  onEditField(field: BitfieldField) {
    this.editingField.set(field);
    this.showFieldFormModal.set(true);
  }

  onSaveField(data: Partial<BitfieldField>) {
    const bitfieldId = this.bitfield()!.id!;

    if (this.editingField()) {
      this.bitfieldService.updateBitfieldField(this.editingField()!.id!, data).subscribe(() => {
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

  // onDeleteField(field: BitfieldField) {
  //   if (confirm('Are you sure you want to delete this bitfield field?')) {
  //     this.bitfieldService.deleteBitfieldField(field.id!).subscribe(() => {
  //       this.loadFields(this.bitfield()!.id!);
  //     });
  //   }
  // }

  onDeleteField(field: BitfieldField) {
    this.deletingField.set(field);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const field = this.deletingField();
    if (!field) return;

    const fieldId = this.bitfield()!.id!;
    this.bitfieldService.deleteBitfieldField(field.id!).subscribe(() => {
      this.showDeleteModal.set(false);
      this.deletingField.set(null);
      this.loadFields(fieldId);
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingField.set(null);
  }
}
