export interface Switch {
  id?: number;
  name: string;
  object_id: number;
  default_action?: SwitchDefaultAction;
  until_condition?: any;
  dependencies?: SwitchDependency[];
  options?: SwitchOption[];
}

export interface SwitchDependency {
  id?: number;
  switch_id?: number;
  name: string;
  type: string;
  size?: number;
  reference_type?: string;
  reference_scope?: string;
}

export interface SwitchOption {
  id?: number;
  switch_id?: number;
  value: string;
  action_name: string;
  action_description?: string;
  action_type: string;
  action_size?: number;
  action_notes?: string;
  reference_type?: string;
  element_type?: string;
  reference_scope?: string;
  until_condition?: any;
}

export interface SwitchDefaultAction {
  id?: number;
  switch_id?: number;
  type?: string;
  name?: string;
  description?: string;
  size?: number;
  notes?: string;
  reference_type?: string;
  element_type?: string;
  reference_scope?: string;
  until_condition?: any;
}
