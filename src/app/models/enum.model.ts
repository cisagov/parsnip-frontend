export interface EnumDto {
  enum_id: number;
  scope_id: number | null;
  enum_name: string;
  enum_reference: string | null;
  enum_notes: string | null;
  enum_size: number;
  enum_endianness: string | null;
  enum_value_ids: number[];
}

export interface EnumsResponseDto {
  num_enums: number;
  enums: EnumDto[];
}

export interface EnumCreatePayload {
  enum_name: string;
  enum_reference?: string | null;
  enum_notes?: string | null;
  enum_size: number;
  enum_endianness?: string | null;
  scope_id?: number | null;
  enum_value_ids?: number[];
}

export type EnumUpdatePayload = EnumCreatePayload;

export interface EnumValueDto {
  enum_value_id: number;
  enum_value_name: string;
  enum_value: string;
  enum_log_value: string;
  enum_value_note: string | null;
}

export interface EnumValueCreatePayload {
  enum_value_name: string;
  enum_value: string;
  enum_log_value: string;
  enum_value_note?: string | null;
}

export type EnumValueUpdatePayload = EnumValueCreatePayload;
