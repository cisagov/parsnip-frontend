export interface Configuration {
  id?: number;
  parser_name: string;
  entry_point: string;
  uses_tcp_ip: boolean;
  uses_layer_2: boolean;
  uses_udp: boolean;
  ethernet_protocol_number?: number;
  port_tuples?: PortTuple[];
  scope: string[];
  short_description?: string;
  long_description?: string;
  user_types?: UserType[];
}

export interface UserType {
  id?: number;
  type_name: string;
  func_name?: string;
  return_type?: string;
  configuration_id?: number;
}

export interface PortTuple {
  id?: number;
  protocol: string;
  port: number;
  configuration_id?: number;
}
