import { Component, input, output, effect, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ObjectEntity } from '../../../../models/object.model';
import { ParserContextService } from '../../../../services/parser-context.service';

@Component({
  selector: 'app-objects-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './objects-form-modal.component.html',
  styleUrls: ['./objects-form-modal.component.scss'],
})
export class ObjectsFormModalComponent implements OnInit {
  readonly isOpen = input.required<boolean>();
  readonly objectToEdit = input<ObjectEntity | null>(null);

  readonly save = output<{ type: 'object' | 'direct-field'; data: any }>();
  readonly saveAndAddAnother = output<{ type: 'object' | 'direct-field'; data: any }>();
  readonly cancel = output<void>();

  private readonly parserContext = inject(ParserContextService);
  readonly activeTab = signal<'object' | 'direct-field'>('object');

  formData: any = {
    name: '',
    reference: '',
    note: '',
    scope: 'general',
    log_independently: false,
    log_with_parent: false,
    endianness: '',
  };

  directFieldData: any = {
    reference: '',
    note: '',
    type: '',
  };

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.resetForm();
      }
    });
  }

  ngOnInit() {
    this.resetForm();
  }

  resetForm() {
    const object = this.objectToEdit();

    if (object) {
      this.formData = {
        name: object.name || '',
        reference: object.reference || '',
        note: object.note || '',
        scope: object.scope || 'general',
        log_independently: object.log_independently ?? false,
        log_with_parent: object.log_with_parent ?? false,
        endianness: object.endianness || '',
      };
      this.activeTab.set('object');
    } else {
      this.formData = {
        name: '',
        reference: '',
        note: '',
        scope: 'general',
        log_independently: false,
        log_with_parent: false,
        endianness: '',
      };
      this.directFieldData = {
        reference: '',
        note: '',
        type: '',
      };
    }
  }

  private buildPayload(): { type: 'object' | 'direct-field'; data: any } {
    if (this.activeTab() === 'object') {
      const data: Partial<ObjectEntity> = {
        name: this.formData.name?.trim(),
        scope: this.formData.scope,
        log_independently: this.formData.log_independently,
        log_with_parent: this.formData.log_with_parent,
      };

      if (this.formData.reference?.trim()) data.reference = this.formData.reference.trim();
      if (this.formData.note?.trim()) data.note = this.formData.note.trim();
      if (this.formData.endianness) data.endianness = this.formData.endianness as 'big' | 'little';

      return { type: 'object', data };
    }

    const data: any = {
      reference: this.directFieldData.reference?.trim(),
      type: this.directFieldData.type,
    };

    if (this.directFieldData.note?.trim()) {
      data.note = this.directFieldData.note.trim();
    }

    return { type: 'direct-field', data };
  }

  onSubmit() {
    this.save.emit(this.buildPayload());
  }

  onSaveAndAddAnother(form: NgForm) {
    if (this.activeTab() === 'object' && this.objectToEdit()) return;

    const currentTab = this.activeTab();
    this.saveAndAddAnother.emit(this.buildPayload());

    if (currentTab === 'object') {
      this.formData = {
        name: '',
        reference: '',
        note: '',
        scope: 'general',
        log_independently: false,
        log_with_parent: false,
        endianness: '',
      };

      form.resetForm({
        name: '',
        reference: '',
        note: '',
        scope: 'general',
        log_independently: false,
        log_with_parent: false,
        endianness: '',
      });

      queueMicrotask(() => {
        const el = document.getElementById('name') as HTMLInputElement | null;
        el?.focus();
      });
      return;
    }

    this.directFieldData = {
      reference: '',
      note: '',
      type: '',
    };

    form.resetForm({
      reference: '',
      note: '',
      type: '',
    });

    queueMicrotask(() => {
      const el = document.getElementById('field_reference') as HTMLInputElement | null;
      el?.focus();
    });
  }

  onCancel() {
    this.cancel.emit();
  }

  getAvailableScopes(): string[] {
    const parser = this.parserContext.getParser();
    return parser?.scope && parser.scope.length > 0 ? parser.scope : ['general'];
  }
}