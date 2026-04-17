import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  SwitchActionCreatePayload,
  SwitchActionDto,
  SwitchActionUpdatePayload,
  SwitchActionsResponseDto,
  SwitchCreatePayload,
  SwitchDto,
  SwitchOptionCreatePayload,
  SwitchOptionDto,
  SwitchOptionUpdatePayload,
  SwitchUpdatePayload,
  SwitchesResponseDto,
} from '../models/switch.model';
import { DependencyDto, InputCreatePayload, InputDto } from '../models/object.model';

@Injectable({ providedIn: 'root' })
export class SwitchService {
  private readonly api = inject(ApiService);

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
}
