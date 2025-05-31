export interface Parser {
  id: string;
  name: string;
  usesTcpIp: boolean;
  tcpPort?: string;
  usesUdp: boolean;
  udpPort?: string;
  usesLayer2: boolean;
  scopes: Scope[];
  userTypes: UserType[];
}

export interface Scope {
  id: string;
  name: string;
  color: string;
  isDefault: boolean;
}

export interface UserType {
  id: string;
  typeName: string;
  interpretationFunctionName: string;
  functionReturnType: string;
} 