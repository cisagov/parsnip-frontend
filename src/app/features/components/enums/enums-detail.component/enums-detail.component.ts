import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

import { Enum, EnumValue } from '../../../../models/enum.model';
import { EnumService } from '../../../../services/enum.service';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { EnumsValueFormModalComponent } from '../enums-value-form-modal.component/enums-value-form-modal.component';
import { EnumsBulkImportModalComponent } from '../enums-bulk-import-modal.component/enums-bulk-import-modal.component';
import { EnumsValueDeleteModalComponent } from '../enums-value-delete-modal.component/enums-value-delete-modal.component';
import { ParserContextService } from '../../../../services/parser-context.service';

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

  readonly enum = signal<Enum | null>(null);
  readonly parserName = signal<string>('');
  readonly loading = signal(true);

  readonly values = signal<EnumValue[]>([]);
  readonly showValueFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingValue = signal<EnumValue | null>(null);
  readonly deletingValue = signal<EnumValue | null>(null);
  readonly showBulkImportModal = signal(false);
  currentParser: string | null = '';

  ngOnInit() {

    const parserName = this.parserContext.getParserName();
    this.currentParser = parserName;
    console.log("current parser:", parserName);

    // const idParam = this.route.snapshot.paramMap.get('id');
    // const state = history.state as { selectedParser?: string; activeTab?: string };

    // if (state?.selectedParser) {
    //   this.parserName.set(state.selectedParser);
    // }

    // if (!idParam) {
    //   this.loading.set(false);
    //   return;
    // }
    const parserNameParam = this.route.snapshot.paramMap.get('parserName');
    
    if (parserNameParam) {
      this.parserName.set(parserNameParam);
      this.parserContext.setParserName(parserNameParam); // keeps app-wide context in sync
    }

    const idParam = this.route.snapshot.paramMap.get('id');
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

  // goBack() {
  //   this.router.navigate(['/components'], {
  //     state: {
  //       selectedParser: this.parserName(),
  //       activeTab: 'enums' as const,
  //     },
  //   });
  // }
  goBack() {
    const p = this.parserName() ?? this.parserContext.getParserName();
    if (p) {
      this.router.navigate([`/components/${p}`], {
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

  onEditValue(value: EnumValue) {
    this.editingValue.set(value);
    this.showValueFormModal.set(true);
  }

  onSaveValue(data: Partial<EnumValue>) {
    const currentEnum = this.enum();
    if (!currentEnum?.id) return;

    const enumId = currentEnum.id;

    if (this.editingValue()) {
      this.enumService.updateEnumValue(this.editingValue()!.id!, data).subscribe(() => {
        this.showValueFormModal.set(false);
        this.editingValue.set(null);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      });
    } else {
      this.enumService.createEnumValue(enumId, data).subscribe(() => {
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

  onDeleteValue(value: EnumValue) {
    this.deletingValue.set(value);
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const value = this.deletingValue();
    const currentEnum = this.enum();
    if (!value || !currentEnum?.id) return;

    const enumId = currentEnum.id;

    this.enumService.deleteEnumValue(value.id!).subscribe(() => {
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

  onSaveBulkImport(values: Partial<EnumValue>[]) {
    const currentEnum = this.enum();
    if (!currentEnum?.id) return;

    const enumId = currentEnum.id;
    this.loading.set(true);

    this.enumService.bulkCreateEnumValues(enumId, values).subscribe({
      next: (response) => {
        this.showBulkImportModal.set(false);
        alert(`Successfully imported ${response.count} enum values!`);
        this.loadValues(enumId);
        this.reloadParentEnum(enumId);
      },
      error: (error) => {
        this.loading.set(false);
        const errorMsg = error.error?.error || 'Failed to import enum values';
        const details = error.error?.details;
        if (details && Array.isArray(details)) {
          const errorList = details
            .map((d: any) => `Row ${d.index + 1}: ${JSON.stringify(d.error)}`)
            .join('\n');
          alert(`Import failed:\n\n${errorMsg}\n\n${errorList}`);
        } else {
          alert(`Import failed: ${errorMsg}`);
        }
      },
    });
  }

  onCancelBulkImport() {
    this.showBulkImportModal.set(false);
  }

  private reloadParentEnum(enumId: number) {
    this.enumService.getEnum(enumId).subscribe({
      next: (updatedEnum) => {
        const currentEnums = this.enumService.enums();
        const index = currentEnums.findIndex((e) => e.id === enumId);
        if (index !== -1) {
          const updated = [...currentEnums];
          updated[index] = updatedEnum;
          this.enumService.enums.set(updated);
        }
      },
      error: (err) => {
        console.error('Error reloading parent enum:', err);
      },
    });
  }
}
