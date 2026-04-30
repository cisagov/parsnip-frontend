import { Component, inject, signal, OnInit, effect, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnumService } from '../../../../services/enum.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { EnumCreatePayload, EnumDto, EnumUpdatePayload } from '../../../../models/enum.model';
import { EnumsFormModalComponent } from '../enums-form-modal.component/enums-form-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { EnumsDeleteModalComponent } from '../enums-delete-modal.component/enums-delete-modal.component';
import { Router } from '@angular/router';
import { ToastService } from '../../../../services/toast.services';
import { apiErrorMessage } from '../../../../shared/api-error.util';

@Component({
  selector: 'app-enums-list',
  standalone: true,
  imports: [CommonModule, EnumsFormModalComponent, EnumsDeleteModalComponent, IconComponent],
  templateUrl: './enums-list.component.html',
  styleUrls: ['./enums-list.component.scss'],
})
export class EnumsListComponent implements OnInit {
  private readonly router = inject(Router);

  private readonly enumService = inject(EnumService);
  private readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly enums = signal<EnumDto[]>([]);
  readonly loading = signal(false);
  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingEnum = signal<EnumDto | null>(null);
  readonly deletingEnum = signal<EnumDto | null>(null);
  readonly parserName = signal<string>('');

  @Output() openDetail = new EventEmitter<EnumDto>();
  @Output() closeDetail = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.parserName.set(parser.name);
        this.loadEnums();
      } else {
        this.parserName.set('');
        this.enums.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadEnums();
  }

  loadEnums() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null || parserId < 0) {
      this.enums.set([]);
      return;
    }

    this.loading.set(true);
    this.enumService.getEnumsForParser(parserId).subscribe({
      next: (list) => {
        this.enums.set(list);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load enums:', err);
        this.loading.set(false);
      },
    });
  }

  onAdd() {
    this.editingEnum.set(null);
    this.showFormModal.set(true);
  }

  onEdit(enumItem: EnumDto) {
    this.editingEnum.set(enumItem);
    this.showFormModal.set(true);
  }

  onExpand(enumItem: EnumDto) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null || parserId < 0 || enumItem.enum_id == null) {
      this.openDetail.emit(enumItem); // fallback
      return;
    }

    this.router.navigate([`/components/${parserId}/enums/${enumItem.enum_id}`]);
  }

  onSaveEnum(data: EnumCreatePayload) {
    const editing = this.editingEnum();
    if (editing) {
      const payload: EnumUpdatePayload = data;
      this.enumService.updateEnum(editing.enum_id, payload).subscribe({
        next: () => {
          this.showFormModal.set(false);
          this.editingEnum.set(null);
          this.loadEnums();
        },
        error: (err) => {
          this.toast.error(apiErrorMessage(err, 'Failed to update enum.'));
        },
      });
    } else {
      const parserId = this.parserContext.getParserId();
      if (parserId == null || parserId < 0) {
        console.warn('Cannot create enum: no parser selected');
        return;
      }
      this.enumService.createEnumForParser(parserId, data).subscribe({
        next: () => {
          this.showFormModal.set(false);
          this.loadEnums();
        },
        error: (err) => {
          this.toast.error(apiErrorMessage(err, 'Failed to create enum.'));
        },
      });
    }
  }

  onSaveAndAddAnotherEnum(data: EnumCreatePayload) {
    const parserId = this.parserContext.getParserId();
    if (parserId == null || parserId < 0) {
      console.warn('Cannot create enum: no parser selected');
      return;
    }
    this.enumService.createEnumForParser(parserId, data).subscribe({
      next: () => {
        this.editingEnum.set(null);
        this.loadEnums();
      },
      error: (err) => {
        this.toast.error(apiErrorMessage(err, 'Failed to create enum.'));
      },
    });
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingEnum.set(null);
  }

  onDelete(enumItem: EnumDto) {
    this.deletingEnum.set(enumItem);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete(enumId: number) {
    this.enumService.deleteEnum(enumId).subscribe(() => {
      this.loadEnums();
      this.showDeleteModal.set(false);
      this.deletingEnum.set(null);
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingEnum.set(null);
  }

}
