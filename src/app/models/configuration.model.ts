export interface ConfigurationDto {
  configuration_id: number;
  entry_point: string;
  uses_tcp: boolean;
  uses_udp: boolean;
  uses_layer_2: boolean;
  ethernet_protocol_number: number | null;
  version: string | null;
  short_description: string | null;
  long_description: string | null;
  conversion_file: string | null;
  signature_file: string | null;
  gitignore: string | null;
  copyright_id: number | null;
  user_type_ids: number[];
  port_tuple_ids: number[];
}

export interface ConfigurationsResponseDto {
  num_configurations: number;
  configurations: ConfigurationDto[];
}

export interface ConfigurationCreatePayload {
  entry_point: string;
  uses_tcp?: boolean;
  uses_udp?: boolean;
  uses_layer_2?: boolean;
  ethernet_protocol_number?: number | null;
  version?: string | null;
  short_description?: string | null;
  long_description?: string | null;
  conversion_file?: string | null;
  signature_file?: string | null;
  gitignore?: string | null;
  copyright_id?: number | null;
  user_type_ids?: number[];
  port_tuple_ids?: number[];
}

export type ConfigurationUpdatePayload = ConfigurationCreatePayload;

export interface PortTupleDto {
  port_tuple_id: number;
  number: number;
  tcp_or_udp: string;
  configuration_id: number | null;
}

export interface PortTupleCreatePayload {
  number: number;
  tcp_or_udp: string;
}

export type PortTupleUpdatePayload = PortTupleCreatePayload;

export interface ScopeDto {
  scope_id: number;
  name: string;
  configuration_id: number | null;
}

export interface ScopeCreatePayload {
  name: string;
}

export type ScopeUpdatePayload = ScopeCreatePayload;

export interface UserTypeDto {
  user_type_id: number;
  type_name: string;
  function_name: string | null;
  return_type: string | null;
  configuration_id: number | null;
}

export interface UserTypeCreatePayload {
  type_name: string;
  function_name?: string | null;
  return_type?: string | null;
}

export type UserTypeUpdatePayload = UserTypeCreatePayload;

export interface CopyrightDto {
  copyright_id: number;
  copyright_holder_name: string;
  copyright_contact_email: string;
  license: string;
  configuration_id: number | null;
}

export interface CopyrightCreatePayload {
  copyright_holder_name: string;
  copyright_contact_email: string;
  license: string;
}

export type CopyrightUpdatePayload = CopyrightCreatePayload;
