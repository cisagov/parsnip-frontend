export interface BitfieldDto {
  bitfield_id: number;
  scope_id: number | null;
  bitfield_name: string;
  bitfield_reference: string | null;
  bitfield_note: string | null;
  bitfield_size: number;
  bitfield_endianness: string | null;
  bitfield_field_ids: number[];
}

export interface BitfieldsResponseDto {
  num_bitfields: number;
  bitfields: BitfieldDto[];
}

export interface BitfieldCreatePayload {
  bitfield_name: string;
  bitfield_reference?: string | null;
  bitfield_note?: string | null;
  bitfield_size: number;
  bitfield_endianness?: string | null;
  scope_id?: number | null;
  bitfield_field_ids?: number[];
}

export type BitfieldUpdatePayload = BitfieldCreatePayload;

export interface BitfieldFieldDto {
  bitfield_field_id: number;
  bitfield_field_name: string;
  bitfield_field_description: string | null;
  bitfield_field_note: string | null;
  bitfield_field_type: string;
  bitfield_field_reference_type: string | null;
  bitfield_field_starting_bit: number;
  bitfield_field_ending_bit: number;
}

export interface BitfieldFieldCreatePayload {
  field_name: string;
  field_description?: string | null;
  field_note?: string | null;
  field_type: string;
  reference_type?: string | null;
  starting_bit: number;
  ending_bit: number;
}

export type BitfieldFieldUpdatePayload = BitfieldFieldCreatePayload;
