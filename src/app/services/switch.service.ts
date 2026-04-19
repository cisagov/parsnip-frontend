import { Injectable, inject } from '@angular/core';
import { forkJoin, map, Observable, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ApiService } from './api.service';
import {
  SwitchActionCreatePayload,
  SwitchActionDto,
  SwitchActionUpdatePayload,
  SwitchActionsResponseDto,
  SwitchCreatePayload,
  SwitchDto,
  SwitchFormResult,
  SwitchOptionCreatePayload,
  SwitchOptionDto,
  SwitchOptionUpdatePayload,
  SwitchUpdatePayload,
  SwitchesResponseDto,
} from '../models/switch.model';
import { DependencyDto, InputCreatePayload, InputDto } from '../models/object.model';
import { ObjectService } from './object.service';

@Injectable({ providedIn: 'root' })
export class SwitchService {
  private readonly api = inject(ApiService);
  private readonly objectService = inject(ObjectService);

  getSwitchesForParser(parserId: number): Observable<SwitchDto[]> {
    return this.api
      .get<SwitchesResponseDto>(`/parsers/${parserId}/switches`)
      .pipe(map((res) => res.switches));
  }

  listSwitches(): Observable<SwitchDto[]> {
    return this.api
      .get<SwitchesResponseDto>('/switches')
      .pipe(map((res) => res.switches));
  }

  getSwitch(switchId: number): Observable<SwitchDto> {
    return this.api.get<SwitchDto>(`/switches/${switchId}`);
  }

  createSwitchForParser(
    parserId: number,
    payload: SwitchCreatePayload,
  ): Observable<{ switch_id: number }> {
    return this.api.post<{ switch_id: number }>(
      `/parsers/${parserId}/switches`,
      payload,
    );
  }

  createSwitch(payload: SwitchCreatePayload): Observable<{ switch_id: number }> {
    return this.api.post<{ switch_id: number }>('/switches', payload);
  }

  updateSwitch(switchId: number, payload: SwitchUpdatePayload): Observable<void> {
    return this.api.put<void>(`/switches/${switchId}`, payload);
  }

  deleteSwitch(switchId: number): Observable<void> {
    return this.api.delete<void>(`/switches/${switchId}`);
  }

  unlinkSwitchFromParser(parserId: number, switchId: number): Observable<void> {
    return this.api.delete<void>(`/parsers/${parserId}/switches`, {
      switch_id: switchId,
    });
  }

  getSwitchOptions(switchId: number): Observable<SwitchOptionDto[]> {
    return this.api
      .get<{ switch_options: SwitchOptionDto[] }>(
        `/switches/${switchId}/switch_options`,
      )
      .pipe(map((res) => res.switch_options ?? []));
  }

  getSwitchOption(optionId: number): Observable<SwitchOptionDto> {
    return this.api.get<SwitchOptionDto>(`/switch_options/${optionId}`);
  }

  createSwitchOptionForSwitch(
    switchId: number,
    payload: SwitchOptionCreatePayload,
  ): Observable<{ switch_option_id: number }> {
    return this.api.post<{ switch_option_id: number }>(
      `/switches/${switchId}/switch_options`,
      payload,
    );
  }

  updateSwitchOption(
    optionId: number,
    payload: SwitchOptionUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/switch_options/${optionId}`, payload);
  }

  deleteSwitchOption(optionId: number): Observable<void> {
    return this.api.delete<void>(`/switch_options/${optionId}`);
  }

  getSwitchActionForOption(optionId: number): Observable<SwitchActionDto | null> {
    return this.api.get<SwitchActionDto | null>(
      `/switch_options/${optionId}/switch_action`,
    );
  }

  linkSwitchActionToOption(optionId: number, actionId: number): Observable<void> {
    return this.api.put<void>(`/switch_options/${optionId}/switch_action`, {
      switch_action_id: actionId,
    });
  }

  unlinkSwitchActionFromOption(optionId: number): Observable<void> {
    return this.api.delete<void>(`/switch_options/${optionId}/switch_action`);
  }

  listSwitchActions(): Observable<SwitchActionDto[]> {
    return this.api
      .get<SwitchActionsResponseDto>('/switch_actions')
      .pipe(map((res) => res.switch_actions));
  }

  getSwitchAction(actionId: number): Observable<SwitchActionDto> {
    return this.api.get<SwitchActionDto>(`/switch_actions/${actionId}`);
  }

  createSwitchAction(
    payload: SwitchActionCreatePayload,
  ): Observable<{ switch_action_id: number }> {
    return this.api.post<{ switch_action_id: number }>(
      '/switch_actions',
      payload,
    );
  }

  updateSwitchAction(
    actionId: number,
    payload: SwitchActionUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/switch_actions/${actionId}`, payload);
  }

  deleteSwitchAction(actionId: number): Observable<void> {
    return this.api.delete<void>(`/switch_actions/${actionId}`);
  }

  getDependenciesForSwitch(switchId: number): Observable<DependencyDto[]> {
    return this.api
      .get<{ dependencies: DependencyDto[] }>(`/switches/${switchId}/dependencies`)
      .pipe(map((res) => res.dependencies ?? []));
  }

  linkDependencyToSwitch(switchId: number, dependencyId: number): Observable<void> {
    return this.api.put<void>(`/switches/${switchId}/dependencies`, {
      dependency_id: dependencyId,
    });
  }

  unlinkDependencyFromSwitch(switchId: number, dependencyId: number): Observable<void> {
    return this.api.delete<void>(`/switches/${switchId}/dependencies`, {
      dependency_id: dependencyId,
    });
  }

  getInputsForAction(actionId: number): Observable<InputDto[]> {
    return this.api
      .get<{ inputs: InputDto[] }>(`/switch_actions/${actionId}/inputs`)
      .pipe(map((res) => res.inputs ?? []));
  }

  createInputForAction(
    actionId: number,
    payload: InputCreatePayload,
  ): Observable<{ input_id: number }> {
    return this.api.post<{ input_id: number }>(
      `/switch_actions/${actionId}/inputs`,
      payload,
    );
  }

  /**
   * Materialize a SwitchFormResult (user-authored switch tree) against the
   * backend. Creates a new switch when `existingSwitchId` is null; otherwise
   * clears the existing children first. Returns the switch_id.
   */
  saveSwitchTree(
    parserId: number,
    data: SwitchFormResult,
    existingSwitchId: number | null = null,
  ): Observable<number> {
    const switchId$: Observable<number> = existingSwitchId != null
      ? this.clearSwitchChildren(existingSwitchId, data.switch_name).pipe(map(() => existingSwitchId))
      : this.createSwitchForParser(parserId, {
          switch_name: data.switch_name,
          switch_option_ids: [],
        }).pipe(map(({ switch_id }) => switch_id));

    return switchId$.pipe(
      switchMap((switch_id) => this.buildSwitchChildren(switch_id, data)),
    );
  }

  private buildSwitchChildren(switch_id: number, data: SwitchFormResult): Observable<number> {
    const ops: Observable<unknown>[] = [];

    if (data.selected_enum_name) {
      ops.push(
        this.objectService.createDependency({
          name: data.selected_dependency_name || data.selected_enum_name,
          type: 'enum',
          reference_type: data.selected_enum_name,
          scope: 'general',
        }).pipe(
          switchMap(({ dependency_id }) => this.linkDependencyToSwitch(switch_id, dependency_id)),
        ),
      );
    }

    for (const dep of data.additional_dependencies) {
      ops.push(
        this.objectService.createDependency(dep).pipe(
          switchMap(({ dependency_id }) => this.linkDependencyToSwitch(switch_id, dependency_id)),
        ),
      );
    }

    const optionChains = data.options.map((opt) =>
      this.createSwitchAction({
        switch_action_name: opt.action_name,
        switch_action_type: opt.action_type,
        ...(opt.reference_type ? { switch_action_reference_type: opt.reference_type } : {}),
        ...(opt.reference_type && opt.reference_scope
          ? { switch_action_scope: opt.reference_scope }
          : opt.reference_type
            ? { switch_action_scope: 'general' }
            : {}),
        ...(opt.action_size != null ? { switch_action_size: opt.action_size } : {}),
        ...(opt.element_type ? { switch_action_element_type: opt.element_type } : {}),
      }).pipe(
        switchMap(({ switch_action_id }) => {
          const inputOps = (opt.inputs || [])
            .filter((i) => i.source?.trim())
            .map((i) =>
              this.createInputForAction(switch_action_id, {
                source: i.source,
                is_additional: i.is_additional,
                ...(i.minus != null ? { minus: Number(i.minus) } : {}),
              }),
            );
          const createOption$ = this.createSwitchOptionForSwitch(switch_id, {
            switch_option_value: opt.switch_option_value,
            action_id: switch_action_id,
          });
          // Serialize inputs so DB-assigned IDs match authoring order (forkJoin is concurrent).
          const serialInputs$ = inputOps.reduce(
            (acc, op) => acc.pipe(switchMap(() => op)),
            of(null as unknown),
          );
          return forkJoin([createOption$, serialInputs$]);
        }),
      ),
    );
    if (optionChains.length > 0) ops.push(forkJoin(optionChains));

    if (data.default_action) {
      const da = data.default_action;
      ops.push(
        this.createSwitchAction({
          switch_action_name: da.action_name,
          switch_action_type: da.action_type,
          ...(da.reference_type
            ? { switch_action_reference_type: da.reference_type, switch_action_scope: 'general' }
            : {}),
          ...(da.action_size != null ? { switch_action_size: da.action_size } : {}),
          ...(da.element_type ? { switch_action_element_type: da.element_type } : {}),
          ...(da.until_condition_type ? { switch_action_until_condition_type: da.until_condition_type } : {}),
          ...(da.until_indicator ? { switch_action_until_indicator: da.until_indicator } : {}),
          ...(da.until_minus != null ? { switch_action_until_minus: da.until_minus } : {}),
        }).pipe(
          switchMap(({ switch_action_id }) =>
            this.updateSwitch(switch_id, {
              switch_name: data.switch_name,
              default_action_id: switch_action_id,
            }),
          ),
        ),
      );
    }

    return ops.length > 0 ? forkJoin(ops).pipe(map(() => switch_id)) : of(switch_id);
  }

  private clearSwitchChildren(switchId: number, newName: string): Observable<unknown> {
    return forkJoin({
      options: this.getSwitchOptions(switchId),
      deps: this.getDependenciesForSwitch(switchId),
      sw: this.getSwitch(switchId),
    }).pipe(
      switchMap(({ options, deps, sw }) =>
        this.updateSwitch(switchId, { switch_name: newName, default_action_id: null }).pipe(
          switchMap(() => {
            const optionDeletes = options.map((opt) =>
              this.deleteSwitchOption(opt.switch_option_id).pipe(
                switchMap(() =>
                  opt.action_id != null ? this.deleteSwitchAction(opt.action_id) : of(null),
                ),
              ),
            );
            const defaultActionDelete$ = sw.default_action_id
              ? this.deleteSwitchAction(sw.default_action_id)
              : of(null);
            const depUnlinks = deps.map((d) =>
              this.unlinkDependencyFromSwitch(switchId, d.dependency_id),
            );
            const all = [...optionDeletes, defaultActionDelete$, ...depUnlinks];
            return all.length > 0 ? forkJoin(all) : of(null);
          }),
        ),
      ),
    );
  }
}
