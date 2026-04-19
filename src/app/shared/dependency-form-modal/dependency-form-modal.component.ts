import { Component, input, output, effect, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalComponent } from '../modal/modal.component';
import { DependencyCreatePayload, DependencyDto } from '../../models/object.model';
import { EnumService } from '../../services/enum.service';
import { BitfieldService } from '../../services/bitfield.service';
import { ObjectService } from '../../services/object.service';
import { SwitchService } from '../../services/switch.service';
import { ParserContextService } from '../../services/parser-context.service';

@Component({
  selector: 'app-dependency-form-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './dependency-form-modal.component.html',
  styleUrls: ['./dependency-form-modal.component.scss'],
})
export class DependencyFormModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly dependencyToEdit = input<DependencyDto | null>(null);
  readonly save = output<DependencyCreatePayload>();
  readonly cancel = output<void>();

  private readonly enumService = inject(EnumService);
  private readonly bitfieldService = inject(BitfieldService);
  private readonly objectService = inject(ObjectService);
  private readonly switchService = inject(SwitchService);
  private readonly parserContext = inject(ParserContextService);

  formData: any = { name: '', type: '', size: null, reference_type: '', scope: '', description: '' };

  availableEnums: string[] = [];
  availableBitfields: string[] = [];
  availableObjects: string[] = [];
  availableSwitches: string[] = [];

  private readonly resetOnOpen = effect(() => {
    if (this.isOpen()) {
      const dep = this.dependencyToEdit();
      this.formData = dep
        ? {
            name: dep.name ?? '',
            type: dep.type ?? '',
            size: dep.size ?? null,
            reference_type: dep.reference_type ?? '',
            scope: dep.scope ?? '',
            description: dep.description ?? '',
          }
        : { name: '', type: '', size: null, reference_type: '', scope: '', description: '' };
      this.loadReferences();
    }
  });

  isEditing(): boolean {
    return this.dependencyToEdit() != null;
  }

  private loadReferences() {
    const parserId = this.parserContext.getParserId();
    if (parserId == null) return;
    this.enumService.getEnumsForParser(parserId).subscribe((enums) => {
      this.availableEnums = enums.map((e) => e.enum_name);
    });
    this.bitfieldService.getBitfieldsForParser(parserId).subscribe((bfs) => {
      this.availableBitfields = bfs.map((b) => b.bitfield_name);
    });
    this.objectService.getObjectsForParser(parserId).subscribe((objs) => {
      this.availableObjects = objs.map((o) => o.object_name);
    });
    this.switchService.getSwitchesForParser(parserId).subscribe((sws) => {
      this.availableSwitches = sws.map((s) => s.switch_name);
    });
  }

  needsReference(): boolean {
    return ['enum', 'object', 'bitfield', 'switch'].includes(this.formData.type);
  }

  needsSize(): boolean {
    return ['uint', 'int'].includes(this.formData.type);
  }

  getReferenceOptions(): string[] {
    if (this.formData.type === 'enum') return this.availableEnums;
    if (this.formData.type === 'object') return this.availableObjects;
    if (this.formData.type === 'bitfield') return this.availableBitfields;
    if (this.formData.type === 'switch') return this.availableSwitches;
    return [];
  }

  onTypeChange() {
    this.formData.size = null;
    this.formData.reference_type = '';
    this.formData.scope = '';
  }

  /** Mirror backend preflight. null means valid. */
  validationError(): string | null {
    if (!this.formData.name?.trim()) return 'Name is required.';
    if (!this.formData.type) return 'Type is required.';
    if (this.needsReference()) {
      const ref = (this.formData.reference_type || '').trim();
      if (!ref) return `Reference is required for ${this.formData.type} dependencies.`;
      if (!this.getReferenceOptions().includes(ref)) {
        return `${this.formData.type} "${ref}" does not exist in this parser.`;
      }
      if (!(this.formData.scope || '').trim()) {
        return `Scope is required for ${this.formData.type} dependencies (e.g. "general").`;
      }
    }
    return null;
  }

  isValid(): boolean {
    return this.validationError() === null;
  }

  onSubmit() {
    if (!this.isValid()) return;
    const payload: DependencyCreatePayload = {
      name: this.formData.name.trim(),
      type: this.formData.type,
    };
    if (this.needsSize() && this.formData.size) payload.size = Number(this.formData.size);
    if (this.needsReference()) {
      payload.reference_type = this.formData.reference_type;
      payload.scope = this.formData.scope.trim();
    }
    if (this.formData.description?.trim()) payload.description = this.formData.description.trim();
    this.save.emit(payload);
  }

  onCancel() {
    this.cancel.emit();
  }
}
