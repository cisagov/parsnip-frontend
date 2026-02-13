import { Component, inject, signal, OnInit, effect, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnumService } from '../../../../services/enum.service';
import { ParserContextService } from '../../../../services/parser-context.service';
import { Enum } from '../../../../models/enum.model';
import { EnumsFormModalComponent } from '../enums-form-modal.component/enums-form-modal.component';
import { IconComponent } from '../../../../shared/icon/icon.component';
import { EnumsDeleteModalComponent } from '../enums-delete-modal.component/enums-delete-modal.component';
import { Router } from '@angular/router';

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

  readonly enums = this.enumService.enums;
  readonly loading = this.enumService.loading;
  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);
  readonly editingEnum = signal<Enum | null>(null);
  readonly deletingEnum = signal<Enum | null>(null);
  readonly parserName = signal<string>('');

  @Output() openDetail = new EventEmitter<Enum>();
  @Output() closeDetail = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const parser = this.parserContext.selectedParser();
      if (parser) {
        this.parserName.set(parser.parser_name);
        this.loadEnums();
      } else {
        this.parserName.set('');
        this.enumService.enums.set([]);
      }
    });
  }

  ngOnInit() {
    this.loadEnums();
  }

  loadEnums() {
    this.enumService.getEnums().subscribe();
  }

  onAdd() {
    this.editingEnum.set(null);
    this.showFormModal.set(true);
  }

  onEdit(enumItem: Enum) {
    this.editingEnum.set(enumItem);
    this.showFormModal.set(true);
  }

  // onExpand(enumItem: Enum) {
  //   this.openDetail.emit(enumItem);
  // }

  onExpand(enumItem: Enum) {
    const parserName = this.parserContext.getParserName();
    if (!parserName || !enumItem.id) {
      this.openDetail.emit(enumItem); // fallback
      return;
    }

    this.router.navigate([`/components/${parserName}/enums/${enumItem.id}`]);
  }

  onSaveEnum(data: Partial<Enum>) {
    if (this.editingEnum()) {
      this.enumService.updateEnum(this.editingEnum()!.id!, data).subscribe(() => {
        this.showFormModal.set(false);
        this.editingEnum.set(null);
        this.loadEnums();
      });
    } else {
      this.enumService.createEnum(data).subscribe(() => {
        this.showFormModal.set(false);
        this.loadEnums();
      });
    }
  }

  onSaveAndAddAnotherEnum(data: Partial<Enum>) {
    this.enumService.createEnum(data).subscribe(() => {
      // this.showFormModal.set(false);
      this.editingEnum.set(null);
      this.loadEnums();
    });
  }

  onCancelForm() {
    this.showFormModal.set(false);
    this.editingEnum.set(null);
  }

  onDelete(enumItem: Enum) {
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

  onDownload() {
    const parserName = this.parserContext.getParserName();
    if (!parserName) {
      alert('Please select a parser first.');
      return;
    }

    this.enumService.downloadEnums().subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${parserName}_enums.zip`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed:', err);
        alert('Failed to download enums. Please try again.');
      },
    });
  }
}
