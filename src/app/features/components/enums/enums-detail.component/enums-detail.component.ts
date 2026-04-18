import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';

import {
  EnumDto,
  EnumValueCreatePayload,
  EnumValueDto,
  EnumValueUpdatePayload,
} from '../../../../models/enum.model';
import { EnumService } from '../../../../services/enum.service';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { EnumsValueFormModalComponent } from '../enums-value-form-modal.component/enums-value-form-modal.component';
import { EnumsBulkImportModalComponent } from '../enums-bulk-import-modal.component/enums-bulk-import-modal.component';
import { EnumsValueDeleteModalComponent } from '../enums-value-delete-modal.component/enums-value-delete-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';
import { ToastService } from '../../../../services/toast.services';

@Component({
  selector: 'app-enums-detail',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    EnumsValueFormModalComponent,
    EnumsValueDeleteModalComponent,
    EnumsBulkImportModalComponent,
  ],
  templateUrl: './enums-detail.component.html',
  styleUrls: ['./enums-detail.component.scss'],
})
export class EnumsDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly enumService = inject(EnumService);
  private readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly enum = signal<EnumDto | null>(null);
  readonly parserName = signal<string>('');
  readonly loading = signal(true);

  readonly values = signal<EnumValueDto[]>([]);
  readonly showValueFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingValue = signal<EnumValueDto | null>(null);
  readonly deletingValue = signal<EnumValueDto | null>(null);
  readonly showBulkImportModal = signal(false);
  currentParser: string | null = '';

  ngOnInit() {
    const parserName = this.parserContext.getParserName();
    this.currentParser = parserName;
    console.log('current parser:', parserName);

    const parserIdParam = this.route.snapshot.paramMap.get('parserId');
    if (parserIdParam) {
      // best-effort: if context still has this parser, re-use; otherwise leave name blank.
      const ctxName = this.parserContext.getParserName();
      if (ctxName) {
        this.parserName.set(ctxName);
      }
    }

    const idParam = this.route.snapshot.paramMap.get('enumId');
    if (!idParam) {
      this.loading.set(false);
      return;
    }

    const enumId = Number(idParam);

    this.enumService.getEnum(enumId).subscribe({
      next: (e) => {
        this.enum.set(e);
        this.loadValues(enumId);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading enum:', err);
        this.loading.set(false);
      },
    });
  }

  goBack() {
    const parserId = this.parserContext.getParserId();
    if (parserId != null && parserId >= 0) {
      this.router.navigate([`/components/${parserId}`], {
        state: { activeTab: 'enums' as const },
      });
      return;
    }

    // fallback
    this.router.navigate(['/components']);
  }

  loadValues(enumId: number) {
    this.loading.set(true);
    this.enumService.getEnumValues(enumId).subscribe({
      next: (values) => {
        this.values.set(values);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  onAddValue() {
    this.editingValue.set(null);
    this.showValueFormModal.set(true);
  }

  onEditValue(value: EnumValueDto) {
    this.editingValue.set(value);
    this.showValueFormModal.set(true);
  }

  onSaveValue(data: EnumValueCreatePayload) {
    const currentEnum = this.enum();
    if (!currentEnum?.enum_id) return;

    const enumId = currentEnum.enum_id;
    const editing = this.editingValue();

    if (editing) {
      const payload: EnumValueUpdatePayload = data;
      this.enumService.updateEnumValue(editing.enum_value_id, payload).subscribe(() => {
        this.showValueFormModal.set(false);
        this.editingValue.set(null);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      });
    } else {
      this.enumService.createEnumValueForEnum(enumId, data).subscribe(() => {
        this.showValueFormModal.set(false);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      });
    }
  }

  onCancelValueForm() {
    this.showValueFormModal.set(false);
    this.editingValue.set(null);
  }

  onDeleteValue(value: EnumValueDto) {
    this.deletingValue.set(value);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const value = this.deletingValue();
    const currentEnum = this.enum();
    if (!value || !currentEnum?.enum_id) return;

    const enumId = currentEnum.enum_id;

    this.enumService.deleteEnumValue(value.enum_value_id).subscribe(() => {
      this.showDeleteModal.set(false);
      this.deletingValue.set(null);
      this.loadValues(enumId);
      this.reloadParentEnum(enumId);
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
    this.deletingValue.set(null);
  }

  onBulkImport() {
    this.showBulkImportModal.set(true);
  }

  onSaveBulkImport(values: EnumValueCreatePayload[]) {
    const currentEnum = this.enum();
    if (!currentEnum?.enum_id) return;

    const enumId = currentEnum.enum_id;
    if (values.length === 0) {
      this.showBulkImportModal.set(false);
      return;
    }

    this.loading.set(true);

    forkJoin(
      values.map((v) => this.enumService.createEnumValueForEnum(enumId, v)),
    ).subscribe({
      next: (responses) => {
        this.showBulkImportModal.set(false);
        this.toast.success(`Imported ${responses.length} enum values`);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      },
      error: (error) => {
        this.loading.set(false);
        const errorMsg = error?.error?.error || 'Failed to import enum values';
        this.toast.error(`Import failed: ${errorMsg}`);
      },
    });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadParentEnum(enumId: number) {
    this.enumService.getEnum(enumId).subscribe({
      error: (err) => {
        console.error('Error reloading parent enum:', err);
      },
      next: (updatedEnum) => {
        this.enum.set(updatedEnum);
      },
    });
  }
}
