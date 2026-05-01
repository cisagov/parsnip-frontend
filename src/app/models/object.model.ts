export interface ObjectDto {
  object_id: number;
  scope_id: number | null;
  object_name: string;
  object_reference: string | null;
  object_note: string | null;
  log_independently: boolean;
  log_with_parent: boolean;
  object_field_ids: number[];
}

export interface ObjectsResponseDto {
  num_objects: number;
  objects: ObjectDto[];
}

export interface ObjectCreatePayload {
  object_name: string;
  object_reference?: string | null;
  object_note?: string | null;
  log_independently?: boolean;
  log_with_parent?: boolean;
  scope_id?: number | null;
  object_field_ids?: number[];
}

export type ObjectUpdatePayload = ObjectCreatePayload;

export interface ObjectFieldDto {
  object_field_id: number;
  object_field_offset: number;
  object_field_name: string;
  object_field_description: string | null;
  object_field_type: string;
  object_field_size: number | null;
  object_field_notes: string | null;
  object_field_reference_type: string | null;
  object_field_element_type: string | null;
  object_field_reference_scope: string | null;
  object_field_endianness: string | null;
  input_ids: number[];
  conditional_field_ids: number[];
  until_conditional_ids: number[];
}

export interface ObjectFieldCreatePayload {
  object_field_offset: number;
  object_field_name: string;
  object_field_description?: string | null;
  object_field_type: string;
  object_field_size?: number | null;
  object_field_notes?: string | null;
  object_field_reference_type?: string | null;
  object_field_element_type?: string | null;
  object_field_reference_scope?: string | null;
  object_field_endianness?: string | null;
}

export type ObjectFieldUpdatePayload = ObjectFieldCreatePayload;

export interface InputDto {
  input_id: number;
  source: string;
  is_additional: boolean;
  minus: number | null;
}

export interface InputCreatePayload {
  source: string;
  is_additional?: boolean;
  minus?: number | null;
}

export interface UntilConditionalDto {
  until_conditional_id: number;
  condition_type: string;
  indicator: string;
  minus: number;
}

export interface UntilConditionalCreatePayload {
  condition_type: string;
  indicator: string;
  minus?: number;
}

export interface ConditionalFieldDto {
  conditional_field_id: number;
  conditional_and: boolean;
  conditional_or: boolean;
  conditional_tuple_ids: number[];
}

export interface ConditionalFieldCreatePayload {
  conditional_and?: boolean;
  conditional_or?: boolean;
  conditional_tuple_ids?: number[];
}

export interface ConditionalTupleDto {
  conditional_tuple_id: number;
  indicator: string;
  operator: string;
  value: string;
}

export interface ConditionalTupleCreatePayload {
  indicator: string;
  operator: string;
  value: string;
}

export interface DependencyDto {
  dependency_id: number;
  name: string;
  type: string;
  size: number | null;
  reference_type: string | null;
  scope: string | null;
  description: string | null;
  notes: string | null;
  endianness: string | null;
  object_ids: number[];
  switch_ids: number[];
}

export interface DependencyCreatePayload {
  name: string;
  type: string;
  size?: number | null;
  reference_type?: string | null;
  scope?: string | null;
  description?: string | null;
  notes?: string | null;
  endianness?: string | null;
}
