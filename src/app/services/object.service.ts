import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  ConditionalFieldCreatePayload,
  ConditionalFieldDto,
  ConditionalTupleCreatePayload,
  ConditionalTupleDto,
  DependencyCreatePayload,
  DependencyDto,
  InputCreatePayload,
  InputDto,
  ObjectCreatePayload,
  ObjectDto,
  ObjectFieldCreatePayload,
  ObjectFieldDto,
  ObjectFieldUpdatePayload,
  ObjectUpdatePayload,
  ObjectsResponseDto,
  UntilConditionalCreatePayload,
  UntilConditionalDto,
} from '../models/object.model';

@Injectable({ providedIn: 'root' })
export class ObjectService {
  private readonly api = inject(ApiService);

  getObjectsForParser(parserId: number): Observable<ObjectDto[]> {
    return this.api
      .get<ObjectsResponseDto>(`/parsers/${parserId}/objects`)
      .pipe(map((res) => res.objects));
  }

  listObjects(): Observable<ObjectDto[]> {
    return this.api.get<ObjectsResponseDto>('/objects').pipe(map((res) => res.objects));
  }

  getObject(objectId: number): Observable<ObjectDto> {
    return this.api.get<ObjectDto>(`/objects/${objectId}`);
  }

  createObjectForParser(
    parserId: number,
    payload: ObjectCreatePayload,
  ): Observable<{ object_id: number }> {
    return this.api.post<{ object_id: number }>(`/parsers/${parserId}/objects`, payload);
  }

  createObject(payload: ObjectCreatePayload): Observable<{ object_id: number }> {
    return this.api.post<{ object_id: number }>('/objects', payload);
  }

  updateObject(objectId: number, payload: ObjectUpdatePayload): Observable<void> {
    return this.api.put<void>(`/objects/${objectId}`, payload);
  }

  deleteObject(objectId: number): Observable<void> {
    return this.api.delete<void>(`/objects/${objectId}`);
  }

  unlinkObjectFromParser(parserId: number, objectId: number): Observable<void> {
    return this.api.delete<void>(`/parsers/${parserId}/objects`, { object_id: objectId });
  }

  getObjectFields(objectId: number): Observable<ObjectFieldDto[]> {
    return this.api
      .get<{ object_fields: ObjectFieldDto[] }>(`/objects/${objectId}/object_fields`)
      .pipe(map((res) => res.object_fields ?? []));
  }

  getObjectField(fieldId: number): Observable<ObjectFieldDto> {
    return this.api.get<ObjectFieldDto>(`/object_fields/${fieldId}`);
  }

  createObjectFieldForObject(
    objectId: number,
    payload: ObjectFieldCreatePayload,
  ): Observable<{ object_field_id: number }> {
    return this.api.post<{ object_field_id: number }>(
      `/objects/${objectId}/object_fields`,
      payload,
    );
  }

  createObjectField(
    payload: ObjectFieldCreatePayload,
  ): Observable<{ object_field_id: number }> {
    return this.api.post<{ object_field_id: number }>(`/object_fields`, payload);
  }

  updateObjectField(
    fieldId: number,
    payload: ObjectFieldUpdatePayload,
  ): Observable<void> {
    return this.api.put<void>(`/object_fields/${fieldId}`, payload);
  }

  deleteObjectField(fieldId: number): Observable<void> {
    return this.api.delete<void>(`/object_fields/${fieldId}`);
  }

  unlinkObjectFieldFromObject(objectId: number, fieldId: number): Observable<void> {
    return this.api.delete<void>(`/objects/${objectId}/object_fields`, {
      object_field_id: fieldId,
    });
  }

  getInputsForField(fieldId: number): Observable<InputDto[]> {
    return this.api
      .get<{ inputs: InputDto[] }>(`/object_fields/${fieldId}/inputs`)
      .pipe(map((res) => res.inputs ?? []));
  }

  createInputForField(
    fieldId: number,
    payload: InputCreatePayload,
  ): Observable<{ input_id: number }> {
    return this.api.post<{ input_id: number }>(
      `/object_fields/${fieldId}/inputs`,
      payload,
    );
  }

  deleteInput(inputId: number): Observable<void> {
    return this.api.delete<void>(`/inputs/${inputId}`);
  }

  getUntilConditionalsForField(fieldId: number): Observable<UntilConditionalDto[]> {
    return this.api
      .get<{ until_conditionals: UntilConditionalDto[] }>(
        `/object_fields/${fieldId}/until_conditionals`,
      )
      .pipe(map((res) => res.until_conditionals ?? []));
  }

  createUntilConditionalForField(
    fieldId: number,
    payload: UntilConditionalCreatePayload,
  ): Observable<{ until_conditional_id: number }> {
    return this.api.post<{ until_conditional_id: number }>(
      `/object_fields/${fieldId}/until_conditionals`,
      payload,
    );
  }

  deleteUntilConditional(untilId: number): Observable<void> {
    return this.api.delete<void>(`/until_conditionals/${untilId}`);
  }

  getConditionalFieldsForField(fieldId: number): Observable<ConditionalFieldDto[]> {
    return this.api
      .get<{ conditional_fields: ConditionalFieldDto[] }>(
        `/object_fields/${fieldId}/conditional_fields`,
      )
      .pipe(map((res) => res.conditional_fields ?? []));
  }

  createConditionalFieldForField(
    fieldId: number,
    payload: ConditionalFieldCreatePayload,
  ): Observable<{ conditional_field_id: number }> {
    return this.api.post<{ conditional_field_id: number }>(
      `/object_fields/${fieldId}/conditional_fields`,
      payload,
    );
  }

  deleteConditionalField(conditionalId: number): Observable<void> {
    return this.api.delete<void>(`/conditional_fields/${conditionalId}`);
  }

  getConditionalTuplesForField(conditionalId: number): Observable<ConditionalTupleDto[]> {
    return this.api
      .get<{ conditional_tuples: ConditionalTupleDto[] }>(
        `/conditional_fields/${conditionalId}/conditional_tuples`,
      )
      .pipe(map((res) => res.conditional_tuples ?? []));
  }

  createConditionalTupleForField(
    conditionalId: number,
    payload: ConditionalTupleCreatePayload,
  ): Observable<{ conditional_tuple_id: number }> {
    return this.api.post<{ conditional_tuple_id: number }>(
      `/conditional_fields/${conditionalId}/conditional_tuples`,
      payload,
    );
  }

  deleteConditionalTuple(tupleId: number): Observable<void> {
    return this.api.delete<void>(`/conditional_tuples/${tupleId}`);
  }

  createDependency(payload: DependencyCreatePayload): Observable<{ dependency_id: number }> {
    return this.api.post<{ dependency_id: number }>('/dependencies', payload);
  }

  getDependency(dependencyId: number): Observable<DependencyDto> {
    return this.api.get<DependencyDto>(`/dependencies/${dependencyId}`);
  }

  updateDependency(dependencyId: number, payload: DependencyCreatePayload): Observable<void> {
    return this.api.put<void>(`/dependencies/${dependencyId}`, payload);
  }

  deleteDependency(dependencyId: number): Observable<void> {
    return this.api.delete<void>(`/dependencies/${dependencyId}`);
  }

  getDependenciesForObject(objectId: number): Observable<DependencyDto[]> {
    return this.api
      .get<{ dependencies: DependencyDto[] }>(`/objects/${objectId}/dependencies`)
      .pipe(map((res) => res.dependencies ?? []));
  }

  listDependencies(): Observable<DependencyDto[]> {
    return this.api
      .get<{ dependencies: DependencyDto[]; number_of_dependencies?: number }>(
        '/dependencies',
      )
      .pipe(map((res) => res.dependencies ?? []));
  }

  upsertObjectFieldAdvanced(
    fieldId: number,
    body: {
      inputs: Array<{ source: string; is_additional?: boolean; minus?: number | null }>;
      conditional: {
        logic: 'AND' | 'OR' | null;
        tuples: Array<{ indicator: string; operator: string; value: string | number | null }>;
      } | null;
      until: { condition_type: string; indicator?: string | null; minus?: number | null } | null;
    },
  ): Observable<{
    object_field_id: number;
    input_count: number;
    conditional_field_count: number;
    until_conditional_count: number;
  }> {
    return this.api.post(`/object_fields/${fieldId}/upsert-advanced`, body);
  }

  linkDependencyToObject(objectId: number, dependencyId: number): Observable<void> {
    return this.api.put<void>(`/objects/${objectId}/dependencies`, {
      dependency_id: dependencyId,
    });
  }

  unlinkDependencyFromObject(objectId: number, dependencyId: number): Observable<void> {
    return this.api.delete<void>(`/objects/${objectId}/dependencies`, {
      dependency_id: dependencyId,
    });
  }
}
