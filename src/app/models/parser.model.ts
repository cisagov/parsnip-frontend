export interface ParserDto {
  parser_id: number;
  parser_name: string;
  configuration_id: number | null;
  object_ids: number[];
  enum_ids: number[];
  switch_ids: number[];
  bitfield_ids: number[];
}

export interface ParsersResponseDto {
  num_parsers: number;
  parsers: ParserDto[];
}

export interface ParserRef {
  id: number;
  name: string;
  configurationId: number | null;

  // optional extras if you want them later
  scope?: string[];
  objectIds?: number[];
  enumIds?: number[];
  switchIds?: number[];
  bitfieldIds?: number[];
}