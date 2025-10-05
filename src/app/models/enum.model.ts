export interface Enum {
  id?: number;
  name: string;
  reference?: string;
  note?: string;
  size: 8 | 16 | 32 | 64;
  values?: EnumValue[];
}

export interface EnumValue {
  id?: number;
  enum_id?: number;
  field_name: string;
  field_value: string;
  log_value: string;
  field_note?: string;
}
