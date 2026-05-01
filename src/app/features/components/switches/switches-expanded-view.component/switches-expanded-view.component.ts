import { Component, effect, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';

import { IconComponent } from '../../../../shared/icon/icon.component';
import { SwitchService } from '../../../../services/switch.service';
import {
  SwitchActionDto,
  SwitchDto,
  SwitchOptionDto,
} from '../../../../models/switch.model';
import { DependencyDto } from '../../../../models/object.model';

interface OptionRow {
  option: SwitchOptionDto;
  action: SwitchActionDto | null;
}

@Component({
  selector: 'app-switches-expanded-view',
  standalone: true,
  imports: [CommonModule, IconComponent],
  templateUrl: './switches-expanded-view.component.html',
  styleUrls: ['./switches-expanded-view.component.scss'],
})
export class SwitchesExpandedViewComponent {
  private readonly switchService = inject(SwitchService);

  readonly isOpen = input.required<boolean>();
  readonly switch = input<SwitchDto | null>(null);
  readonly parserName = input.required<string>();
  readonly close = output<void>();

  readonly loading = signal(false);
  readonly options = signal<OptionRow[]>([]);
  readonly dependencies = signal<DependencyDto[]>([]);
  readonly defaultAction = signal<SwitchActionDto | null>(null);

  constructor() {
    effect(() => {
      const sw = this.switch();
      if (sw && this.isOpen()) {
        this.loadDetails(sw);
      } else {
        this.options.set([]);
        this.dependencies.set([]);
        this.defaultAction.set(null);
      }
    });
  }

  onClose() {
    this.close.emit();
  }

  private loadDetails(sw: SwitchDto) {
    this.loading.set(true);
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
}
