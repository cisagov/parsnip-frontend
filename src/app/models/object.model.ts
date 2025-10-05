export interface ObjectEntity {
  id?: number;
  name: string;
  reference?: string;
  note?: string;
  log_independently: boolean;
  log_with_parent: boolean;
  endianness?: 'big' | 'little';
  scope: string;
  depends_on?: ObjectDependency[];
  fields?: ObjectField[];
}

export interface ObjectDependency {
  id?: number;
  object_id?: number;
  name: string;
  type: string;
  description?: string;
  notes?: string;
  endianness?: string;
  size?: number;
  reference_type?: string;
  reference_scope?: string;
}

export interface ObjectField {
  id?: number;
  object_id?: number;
  offset: number;
  name: string;
  description?: string;
  type: string;
  size?: number;
  notes?: string;
  reference_type?: string;
  element_type?: string;
  reference_scope?: string;
  inputs?: any;
  additional_inputs?: any;
  conditional_fields?: any;
  until_condition?: any;
}
