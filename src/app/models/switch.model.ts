export interface SwitchDto {
  switch_id: number;
  scope_id: number | null;
  switch_name: string;
  switch_option_ids: number[];
  default_action_id: number | null;
}

export interface SwitchesResponseDto {
  num_switches: number;
  switches: SwitchDto[];
}

export interface SwitchCreatePayload {
  switch_name: string;
  scope_id?: number | null;
  switch_option_ids?: number[];
  default_action_id?: number | null;
}

export type SwitchUpdatePayload = SwitchCreatePayload;

export interface SwitchOptionDto {
  switch_option_id: number;
  switch_option_value: string;
  action_id: number | null;
}

export interface SwitchOptionCreatePayload {
  switch_option_value: string;
  action_id?: number | null;
}

export type SwitchOptionUpdatePayload = SwitchOptionCreatePayload;

export interface SwitchActionDto {
  switch_action_id: number;
  switch_action_name: string;
  switch_action_type: string;
  switch_action_reference_type: string | null;
  switch_action_scope: string | null;
  switch_action_size: number | null;
  switch_action_element_type: string | null;
  switch_action_until_condition_type: string | null;
  switch_action_until_indicator: string | null;
  switch_action_until_minus: number | null;
  input_ids: number[];
}

export interface SwitchActionsResponseDto {
  num_switch_actions: number;
  switch_actions: SwitchActionDto[];
}

export interface SwitchActionCreatePayload {
  switch_action_name: string;
  switch_action_type: string;
  switch_action_reference_type?: string | null;
  switch_action_scope?: string | null;
  switch_action_size?: number | null;
  switch_action_element_type?: string | null;
  switch_action_until_condition_type?: string | null;
  switch_action_until_indicator?: string | null;
  switch_action_until_minus?: number | null;
}

export type SwitchActionUpdatePayload = SwitchActionCreatePayload;
