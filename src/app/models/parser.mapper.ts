import { ParserDto, ParserRef } from './parser.model';

export function mapParserDto(dto: ParserDto): ParserRef {
  return {
    id: dto.parser_id,
    name: dto.parser_name,
    configurationId: dto.configuration_id ?? null,
    objectIds: dto.object_ids,
    enumIds: dto.enum_ids,
    switchIds: dto.switch_ids,
    bitfieldIds: dto.bitfield_ids,
  };
}