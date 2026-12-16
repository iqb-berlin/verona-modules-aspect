import { ResponseStatusType } from '@iqbspecs/response/response.interface';

export type NavigationTarget = 'FIRST' | 'LAST' | 'PREVIOUS' | 'NEXT' | 'END';
export type Progress = 'NONE' | 'SOME' | 'COMPLETE';
export type PagingMode = 'SEPARATE' | 'BUTTONS' | 'CONCAT_SCROLL' | 'CONCAT_SCROLL_SNAP';
export type PrintMode = 'OFF' | 'ON' | 'ON_WITH_IDS';
export type LogPolicy = 'LEAN' | 'RICH' | 'DEBUG' | 'DISABLED';
export type NavigationDeniedReason = 'PRESENTATION_INCOMPLETE' | 'RESPONSES_INCOMPLETE';
export enum ElementCodeStatusValue {
  UNSET = 0, NOT_REACHED = 1, DISPLAYED = 2, VALUE_CHANGED = 3, INVALID = 4,
  DERIVE_ERROR = 5, CODING_COMPLETE = 6, NO_CODING = 7, CODING_INCOMPLETE = 8,
  CODING_ERROR = 9, PARTLY_DISPLAYED = 10, DERIVE_PENDING = 11, INTENDED_INCOMPLETE = 12
}

export interface StatusChangeElement {
  id: string;
  status: ResponseStatusType;
}

export interface PlayerConfig {
  printMode?: PrintMode;
  unitNumber?: number;
  unitTitle?: number;
  unitId?: number;
  pagingMode?: PagingMode;
  logPolicy?: LogPolicy;
  startPage?: string;
  enabledNavigationTargets?: NavigationTarget[];
  directDownloadUrl?: string;
  sharedParameters?: SharedParameter[];
}

export interface UnitState {
  dataParts?: Record<string, string>;
  presentationProgress?: Progress;
  responseProgress?: Progress;
  unitStateDataType?: string;
}

export interface PlayerState {
  validPages?: ValidPage[];
  currentPage?: string;
  sharedParameters?: SharedParameter[];
}

/** Data the host may collect from all modules and hand to every one of them. The player needs none of it. */
export interface SharedParameter {
  key: string;
  value?: string;
}

export interface ValidPage {
  id: string;
  label?: string;
}

export interface LogData {
  /** ISO 8601 date and time, as `Date.prototype.toISOString` writes it. */
  timeStamp: string,
  key: string,
  content?: string
}

export interface VopStartCommand {
  type: 'vopStartCommand';
  sessionId: string;
  unitDefinition?: string;
  unitDefinitionType?: string;
  unitState?: UnitState;
  playerConfig?: PlayerConfig;
}

export interface VopRuntimeErrorNotification {
  type: 'vopRuntimeErrorNotification';
  sessionId: string;
  code: string;
  message?: string;
}

export interface VopNavigationDeniedNotification {
  type: 'vopNavigationDeniedNotification';
  sessionId: string;
  reason?: NavigationDeniedReason[]
}

export interface VopPlayerConfigChangedNotification {
  type: 'vopPlayerConfigChangedNotification'
  sessionId: string;
  playerConfig: PlayerConfig;
}

export interface VopPageNavigationCommand {
  type: 'vopPageNavigationCommand';
  sessionId: string;
  target: string;
}

export interface VopReadyNotification {
  type: 'vopReadyNotification';
  /** The player's metadata block as the text it is in the HTML file, not the object it describes. */
  metadata: string;
}

export interface VopError {
  code: string;
  message?: string;
}

export interface VopStateChangedNotification {
  type: 'vopStateChangedNotification';
  sessionId: string;
  /** ISO 8601 date and time, as `Date.prototype.toISOString` writes it. */
  timeStamp: string;
  unitState?: UnitState;
  playerState?: PlayerState;
  log?: LogData[];
}

export interface VopUnitNavigationRequestedNotification {
  type: 'vopUnitNavigationRequestedNotification';
  sessionId: string;
  target: NavigationTarget;
}

export type WidgetType = 'PERIODIC_TABLE' | 'MOLECULE_EDITOR';

export interface WidgetParameter {
  key: string;
  value?: string;
}

export interface VopWidgetCall {
  type: 'vopWidgetCall';
  sessionId: string;
  callId?: string;
  widgetType: WidgetType;
  parameters?: WidgetParameter[];
  state?: string;
}

export interface VopWidgetReturn {
  type: 'vopWidgetReturn';
  sessionId: string;
  callId?: string;
  state?: string;
}

export type VopMessage =
  VopStartCommand |
  VopPlayerConfigChangedNotification |
  VopRuntimeErrorNotification |
  VopNavigationDeniedNotification |
  VopPageNavigationCommand |
  VopReadyNotification |
  VopStateChangedNotification |
  VopUnitNavigationRequestedNotification |
  VopWidgetCall |
  VopWidgetReturn;
