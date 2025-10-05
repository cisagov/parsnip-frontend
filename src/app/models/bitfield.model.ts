export interface Bitfield {
  id?: number;
  bitfield_name: string;
  bitfield_reference?: string;
  bitfield_note?: string;
  bitfield_size: 8 | 16 | 32 | 64;
  endianness?: 'big' | 'little';
  fields?: BitfieldField[];
}

export interface BitfieldField {
  id?: number;
  bitfield_id?: number;
  field_name: string;
  field_description?: string;
  field_note?: string;
  field_type: 'uint' | 'bool' | 'void' | 'enum';
  reference_type?: string;
  field_scope?: string;
  starting_bit?: number;
  ending_bit?: number;
  bit_range?: string;
}
