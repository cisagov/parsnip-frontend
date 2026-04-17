import { Component, input, output, effect, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ObjectCreatePayload, ObjectDto } from '../../../../models/object.model';
import { ScopeDto } from '../../../../models/configuration.model';
import { ConfigurationService } from '../../../../services/configuration.service';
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
  readonly objectToEdit = input<ObjectDto | null>(null);

  readonly save = output<{ type: 'object' | 'direct-field'; data: any }>();
  readonly saveAndAddAnother = output<{ type: 'object' | 'direct-field'; data: any }>();
  readonly cancel = output<void>();

  private readonly parserContext = inject(ParserContextService);
  private readonly configService = inject(ConfigurationService);
  readonly activeTab = signal<'object' | 'direct-field'>('object');
  readonly availableScopes = signal<ScopeDto[]>([]);

  formData: any = {
    name: '',
    reference: '',
    note: '',
    scope_id: null,
    log_independently: false,
    log_with_parent: false,
  };

  directFieldData: any = {
    reference: '',
    note: '',
    type: '',
  };

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        this.loadScopes();
        this.resetForm();
      }
    });
  }

  ngOnInit() {
    this.loadScopes();
    this.resetForm();
  }

  private loadScopes() {
    const configId = this.parserContext.getConfigurationId();
    if (configId == null) {
      this.availableScopes.set([]);
      return;
    }
    this.configService.getScopesForConfiguration(configId).subscribe({
      next: (scopes) => {
        this.availableScopes.set(scopes);
        if (this.formData.scope_id == null) {
          const general = scopes.find((s) => s.name === 'general');
          if (general) this.formData.scope_id = general.scope_id;
        }
      },
    });
  }

  resetForm() {
    const object = this.objectToEdit();

    if (object) {
      this.formData = {
        name: object.object_name || '',
        reference: object.object_reference || '',
        note: object.object_note || '',
        scope_id: object.scope_id ?? null,
        log_independently: object.log_independently ?? false,
        log_with_parent: object.log_with_parent ?? false,
      };
      this.activeTab.set('object');
    } else {
      this.formData = {
        name: '',
        reference: '',
        note: '',
        scope_id: null,
        log_independently: false,
        log_with_parent: false,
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
      const data: ObjectCreatePayload = {
        object_name: this.formData.name?.trim(),
        object_reference: this.formData.reference?.trim() || '',
        object_note: this.formData.note?.trim() || '',
        log_independently: this.formData.log_independently,
        log_with_parent: this.formData.log_with_parent,
      };

      if (this.formData.scope_id != null) {
        data.scope_id = Number(this.formData.scope_id);
      }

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
      const general = this.availableScopes().find((s) => s.name === 'general');
      const defaultScopeId = general?.scope_id ?? null;
      this.formData = {
        name: '',
        reference: '',
        note: '',
        scope_id: defaultScopeId,
        log_independently: false,
        log_with_parent: false,
      };

      form.resetForm({
        name: '',
        reference: '',
        note: '',
        scope_id: defaultScopeId,
        log_independently: false,
        log_with_parent: false,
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

  getAvailableScopes(): ScopeDto[] {
    return this.availableScopes();
  }
}
