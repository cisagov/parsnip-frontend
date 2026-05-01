import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  ConfigurationCreatePayload,
  ConfigurationDto,
  ConfigurationUpdatePayload,
  ConfigurationsResponseDto,
  CopyrightCreatePayload,
  CopyrightDto,
  CopyrightUpdatePayload,
  PortTupleCreatePayload,
  PortTupleDto,
  PortTupleUpdatePayload,
  ScopeCreatePayload,
  ScopeDto,
  ScopeUpdatePayload,
  UserTypeCreatePayload,
  UserTypeDto,
  UserTypeUpdatePayload,
} from '../models/configuration.model';

@Injectable({ providedIn: 'root' })
export class ConfigurationService {
  private readonly api = inject(ApiService);

  listConfigurations(): Observable<ConfigurationDto[]> {
    return this.api
      .get<ConfigurationsResponseDto>('/configurations')
      .pipe(map((res) => res.configurations));
  }

  getConfiguration(configurationId: number): Observable<ConfigurationDto> {
    return this.api.get<ConfigurationDto>(`/configurations/${configurationId}`);
  }

  createConfiguration(
    payload: ConfigurationCreatePayload,
  ): Observable<{ configuration_id: number }> {
    return this.api.post<{ configuration_id: number }>('/configurations', payload);
  }

  updateConfiguration(
    configurationId: number,
    payload: ConfigurationUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/configurations/${configurationId}`, payload);
  }

  deleteConfiguration(configurationId: number): Observable<void> {
    return this.api.delete<void>(`/configurations/${configurationId}`);
  }

  getParserConfiguration(parserId: number): Observable<ConfigurationDto> {
    return this.api.get<ConfigurationDto>(`/parsers/${parserId}/configuration`);
  }

  createAndLinkConfigurationForParser(
    parserId: number,
    payload: ConfigurationCreatePayload,
  ): Observable<{ configuration_id: number }> {
    return this.api.post<{ configuration_id: number }>(
      `/parsers/${parserId}/configuration`,
      payload,
    );
  }

  linkExistingConfigurationToParser(
    parserId: number,
    configurationId: number,
  ): Observable<void> {
    return this.api.put<void>(`/parsers/${parserId}/configuration`, {
      configuration_id: configurationId,
    });
  }

  unlinkConfigurationFromParser(parserId: number): Observable<void> {
    return this.api.delete<void>(`/parsers/${parserId}/configuration`);
  }

  listPortTuples(): Observable<PortTupleDto[]> {
    return this.api
      .get<{ port_tuples: PortTupleDto[] }>('/port_tuples')
      .pipe(map((res) => res.port_tuples ?? []));
  }

  getPortTuple(portTupleId: number): Observable<PortTupleDto> {
    return this.api.get<PortTupleDto>(`/port_tuples/${portTupleId}`);
  }

  createPortTuple(
    payload: PortTupleCreatePayload,
  ): Observable<{ port_tuple_id: number }> {
    return this.api.post<{ port_tuple_id: number }>('/port_tuples', payload);
  }

  updatePortTuple(
    portTupleId: number,
    payload: PortTupleUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/port_tuples/${portTupleId}`, payload);
  }

  deletePortTuple(portTupleId: number): Observable<void> {
    return this.api.delete<void>(`/port_tuples/${portTupleId}`);
  }

  getPortTuplesForConfiguration(configurationId: number): Observable<PortTupleDto[]> {
    return this.api
      .get<{ port_tuples: PortTupleDto[] }>(
        `/configurations/${configurationId}/port_tuples`,
      )
      .pipe(map((res) => res.port_tuples ?? []));
  }

  createAndLinkPortTuple(
    configurationId: number,
    payload: PortTupleCreatePayload,
  ): Observable<{ port_tuple_id: number }> {
    return this.api.post<{ port_tuple_id: number }>(
      `/configurations/${configurationId}/port_tuples`,
      payload,
    );
  }

  linkExistingPortTuple(
    configurationId: number,
    portTupleId: number,
  ): Observable<void> {
    return this.api.put<void>(`/configurations/${configurationId}/port_tuples`, {
      port_tuple_id: portTupleId,
    });
  }

  unlinkPortTuple(configurationId: number, portTupleId: number): Observable<void> {
    return this.api.delete<void>(
      `/configurations/${configurationId}/port_tuples`,
      { port_tuple_id: portTupleId },
    );
  }

  listScopes(): Observable<ScopeDto[]> {
    return this.api
      .get<{ scopes: ScopeDto[] }>('/scopes')
      .pipe(map((res) => res.scopes ?? []));
  }

  getScope(scopeId: number): Observable<ScopeDto> {
    return this.api.get<ScopeDto>(`/scopes/${scopeId}`);
  }

  createScope(payload: ScopeCreatePayload): Observable<{ scope_id: number }> {
    return this.api.post<{ scope_id: number }>('/scopes', payload);
  }

  updateScope(scopeId: number, payload: ScopeUpdatePayload): Observable<void> {
    return this.api.put<void>(`/scopes/${scopeId}`, payload);
  }

  deleteScope(scopeId: number): Observable<void> {
    return this.api.delete<void>(`/scopes/${scopeId}`);
  }

  getScopesForConfiguration(configurationId: number): Observable<ScopeDto[]> {
    return this.api
      .get<{ scopes: ScopeDto[] }>(`/configurations/${configurationId}/scopes`)
      .pipe(map((res) => res.scopes ?? []));
  }

  createAndLinkScope(
    configurationId: number,
    payload: ScopeCreatePayload,
  ): Observable<{ scope_id: number }> {
    return this.api.post<{ scope_id: number }>(
      `/configurations/${configurationId}/scopes`,
      payload,
    );
  }

  linkExistingScope(configurationId: number, scopeId: number): Observable<void> {
    return this.api.put<void>(`/configurations/${configurationId}/scopes`, {
      scope_id: scopeId,
    });
  }

  unlinkScope(configurationId: number, scopeId: number): Observable<void> {
    return this.api.delete<void>(`/configurations/${configurationId}/scopes`, {
      scope_id: scopeId,
    });
  }

  listUserTypes(): Observable<UserTypeDto[]> {
    return this.api
      .get<{ user_types: UserTypeDto[] }>('/user_types')
      .pipe(map((res) => res.user_types ?? []));
  }

  getUserType(userTypeId: number): Observable<UserTypeDto> {
    return this.api.get<UserTypeDto>(`/user_types/${userTypeId}`);
  }

  createUserType(
    payload: UserTypeCreatePayload,
  ): Observable<{ user_type_id: number }> {
    return this.api.post<{ user_type_id: number }>('/user_types', payload);
  }

  updateUserType(
    userTypeId: number,
    payload: UserTypeUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/user_types/${userTypeId}`, payload);
  }

  deleteUserType(userTypeId: number): Observable<void> {
    return this.api.delete<void>(`/user_types/${userTypeId}`);
  }

  getUserTypesForConfiguration(configurationId: number): Observable<UserTypeDto[]> {
    return this.api
      .get<{ user_types: UserTypeDto[] }>(
        `/configurations/${configurationId}/user_types`,
      )
      .pipe(map((res) => res.user_types ?? []));
  }

  createAndLinkUserType(
    configurationId: number,
    payload: UserTypeCreatePayload,
  ): Observable<{ user_type_id: number }> {
    return this.api.post<{ user_type_id: number }>(
      `/configurations/${configurationId}/user_types`,
      payload,
    );
  }

  linkExistingUserType(
    configurationId: number,
    userTypeId: number,
  ): Observable<void> {
    return this.api.put<void>(
      `/configurations/${configurationId}/user_types`,
      { user_type_id: userTypeId },
    );
  }

  unlinkUserType(configurationId: number, userTypeId: number): Observable<void> {
    return this.api.delete<void>(
      `/configurations/${configurationId}/user_types`,
      { user_type_id: userTypeId },
    );
  }

  listCopyrightEntries(): Observable<CopyrightDto[]> {
    return this.api
      .get<{ copyright_entries: CopyrightDto[] }>('/copyright_entries')
      .pipe(map((res) => res.copyright_entries ?? []));
  }

  getCopyrightEntry(copyrightId: number): Observable<CopyrightDto> {
    return this.api.get<CopyrightDto>(`/copyright_entries/${copyrightId}`);
  }

  createCopyrightEntry(
    payload: CopyrightCreatePayload,
  ): Observable<{ copyright_id: number }> {
    return this.api.post<{ copyright_id: number }>('/copyright_entries', payload);
  }

  updateCopyrightEntry(
    copyrightId: number,
    payload: CopyrightUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/copyright_entries/${copyrightId}`, payload);
  }

  deleteCopyrightEntry(copyrightId: number): Observable<void> {
    return this.api.delete<void>(`/copyright_entries/${copyrightId}`);
  }

  getCopyrightEntriesForConfiguration(
    configurationId: number,
  ): Observable<CopyrightDto[]> {
    return this.api
      .get<{ copyright_entries: CopyrightDto[] }>(
        `/configurations/${configurationId}/copyright_entries`,
      )
      .pipe(map((res) => res.copyright_entries ?? []));
  }

  createAndLinkCopyrightEntry(
    configurationId: number,
    payload: CopyrightCreatePayload,
  ): Observable<{ copyright_id: number }> {
    return this.api.post<{ copyright_id: number }>(
      `/configurations/${configurationId}/copyright_entries`,
      payload,
    );
  }

  linkExistingCopyrightEntry(
    configurationId: number,
    copyrightId: number,
  ): Observable<void> {
    return this.api.put<void>(
      `/configurations/${configurationId}/copyright_entries`,
      { copyright_id: copyrightId },
    );
  }

  unlinkCopyrightEntry(
    configurationId: number,
    copyrightId: number,
  ): Observable<void> {
    return this.api.delete<void>(
      `/configurations/${configurationId}/copyright_entries`,
      { copyright_id: copyrightId },
    );
  }
}
