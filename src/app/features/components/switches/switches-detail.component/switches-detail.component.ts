import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { IconComponent } from '../../../../shared/icon/icon.component';
import { ParserContextService } from '../../../../services/parser-context.service';
import { SwitchService } from '../../../../services/switch.service';
import { ToastService } from '../../../../services/toast.services';
import {
  SwitchActionDto,
  SwitchDto,
  SwitchFormResult,
  SwitchOptionDto,
} from '../../../../models/switch.model';
import { DependencyDto } from '../../../../models/object.model';

import { SwitchFormModalComponent } from '../switch-form-modal.component/switch-form-modal.component';
import { SwitchDeleteModalComponent } from '../switch-delete-modal.component/switch-delete-modal.component';

interface OptionRow {
  option: SwitchOptionDto;
  action: SwitchActionDto | null;
}

@Component({
  selector: 'app-switches-detail',
  standalone: true,
  imports: [
    CommonModule,
    IconComponent,
    SwitchFormModalComponent,
    SwitchDeleteModalComponent,
  ],
  templateUrl: './switches-detail.component.html',
  styleUrls: ['./switches-detail.component.scss'],
})
export class SwitchesDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly switchService = inject(SwitchService);
  readonly parserContext = inject(ParserContextService);
  private readonly toast = inject(ToastService);

  readonly switch = signal<SwitchDto | null>(null);
  readonly loading = signal(true);
  readonly options = signal<OptionRow[]>([]);
  readonly dependencies = signal<DependencyDto[]>([]);
  readonly defaultAction = signal<SwitchActionDto | null>(null);

  readonly showFormModal = signal(false);
  readonly showDeleteModal = signal(false);

  currentParser: string | null = '';

  ngOnInit() {
    const parserIdParam = this.route.snapshot.paramMap.get('parserId');
    if (parserIdParam && !Number.isNaN(Number(parserIdParam))) {
      const routeParserId = Number(parserIdParam);
      const existing = this.parserContext.getParser();
      if (!existing || existing.id !== routeParserId) {
        this.parserContext.setParser({ id: routeParserId, name: '', configurationId: null });
      }
    }

    this.currentParser = this.parserContext.getParserName();

    const idParam = this.route.snapshot.paramMap.get('switchId');
    if (!idParam) {
      this.loading.set(false);
      return;
    }

    const editDepParam = this.route.snapshot.queryParamMap.get('editDep');
    const hasEditDep = editDepParam != null && !Number.isNaN(Number(editDepParam));

    this.loadSwitch(Number(idParam), hasEditDep);
  }

  private loadSwitch(switchId: number, openEditAfterLoad = false) {
    this.loading.set(true);
    this.switchService.getSwitch(switchId).subscribe({
      next: (sw) => {
        this.switch.set(sw);
        this.loadDetails(sw);
        if (openEditAfterLoad) {
          this.showFormModal.set(true);
        }
      },
      error: (err) => {
        console.error('Failed to load switch:', err);
        this.loading.set(false);
      },
    });
  }

  private loadDetails(sw: SwitchDto) {
    forkJoin({
      options: this.switchService.getSwitchOptions(sw.switch_id),
      deps: this.switchService.getDependenciesForSwitch(sw.switch_id),
      defaultAction: sw.default_action_id != null
        ? this.switchService.getSwitchAction(sw.default_action_id)
        : of(null),
    })
      .pipe(
        switchMap(({ options, deps, defaultAction }) => {
          const actionFetches = options.map((opt) =>
            opt.action_id != null
              ? this.switchService.getSwitchAction(opt.action_id)
              : of<SwitchActionDto | null>(null),
          );
          const actions$ = actionFetches.length > 0 ? forkJoin(actionFetches) : of([]);
          return actions$.pipe(
            switchMap((actions) =>
              of({
                rows: options.map((opt, i) => ({ option: opt, action: actions[i] ?? null })),
                deps,
                defaultAction,
              }),
            ),
          );
        }),
      )
      .subscribe({
        next: ({ rows, deps, defaultAction }) => {
          this.options.set(rows);
          this.dependencies.set(deps);
          this.defaultAction.set(defaultAction);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Failed to load switch details:', err);
          this.loading.set(false);
        },
      });
  }

  goBack() {
    const parserId = this.parserContext.getParserId();
    if (parserId != null) {
      this.router.navigate([`/components/${parserId}`], {
        state: { activeTab: 'switches' as const },
      });
      return;
    }
    this.router.navigate(['/components']);
  }

  onEdit() {
    this.showFormModal.set(true);
  }

  onSaveSwitch(data: SwitchFormResult) {
    const parserId = this.parserContext.getParserId();
    const current = this.switch();
    if (parserId == null || current == null) return;

    this.switchService.saveSwitchTree(parserId, data, current.switch_id).subscribe({
      next: () => {
        this.showFormModal.set(false);
        this.loadSwitch(current.switch_id);
      },
      error: (err: unknown) => {
        console.error('Failed to save switch:', err);
        this.toast.error('Failed to save switch.');
      },
    });
  }

  onCancelForm() {
    this.showFormModal.set(false);
  }

  onDelete() {
    this.showDeleteModal.set(true);
  }

  onConfirmDelete() {
    const sw = this.switch();
    if (!sw) return;
    this.switchService.deleteSwitch(sw.switch_id).subscribe({
      next: () => {
        this.showDeleteModal.set(false);
        this.goBack();
      },
      error: (err) => {
        console.error('Failed to delete switch:', err);
        this.toast.error('Failed to delete switch.');
      },
    });
  }

  onCancelDelete() {
    this.showDeleteModal.set(false);
  }
}
