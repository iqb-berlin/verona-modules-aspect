import { Injectable } from '@angular/core';
import { LogService } from 'player/modules/logging/services/log.service';
import { UnitNavParam } from 'common/models/elements/button';
import { NavigationTargetRule } from 'common/utils/navigation-target-rule';
import {
  LogData,
  PlayerState,
  UnitState, VopError,
  VopMessage,
  VopStateChangedNotification,
  WidgetType,
  WidgetParameter
} from '../models/verona';

@Injectable({
  providedIn: 'root'
})
export class VeronaPostService {
  sessionID: string | undefined;
  postTarget: Window = window.parent;

  private sendMessage(message: VopMessage): void {
    this.postTarget.postMessage(message, '*');
  }

  sendVopStateChangedNotification(values: {
    unitState?: UnitState,
    playerState?: PlayerState,
    log?: LogData[]
  }): void {
    this.sendMessage(this.createVopStateChangedNotification(values));
  }

  private createVopStateChangedNotification(values: {
    unitState?: UnitState,
    playerState?: PlayerState,
    log?: LogData[]
  }): VopStateChangedNotification {
    return {
      type: 'vopStateChangedNotification',
      sessionId: this.sessionID as string,
      timeStamp: new Date().toISOString(),
      ...(values)
    };
  }

  /** Sends the metadata block as the text it is in the HTML file, as the player API asks for since 6.0. */
  sendReadyNotification(playerMetadata: string | undefined): void {
    if (playerMetadata) {
      LogService.debug('player: sendVopReadyNotification', playerMetadata);
      this.sendMessage({
        type: 'vopReadyNotification',
        metadata: playerMetadata
      });
    } else {
      LogService.warn('player: no playerMetadata defined');
    }
  }

  sendVopRuntimeErrorNotification(error: VopError): void {
    this.sendMessage({
      type: 'vopRuntimeErrorNotification',
      sessionId: this.sessionID as string,
      code: error.code,
      message: error.message
    });
  }

  /** Asks the host for the unit a navigation button names; a param that names no target sends nothing. */
  sendVopUnitNavigationRequestedNotification(param: UnitNavParam): void {
    const target = NavigationTargetRule.toNavigationTarget(param);
    if (!target) {
      LogService.warn(`player: no unit navigation target for ${param}`);
      return;
    }
    this.sendMessage({
      type: 'vopUnitNavigationRequestedNotification',
      sessionId: this.sessionID as string,
      target: target
    });
  }

  sendVopWidgetCall(values: {
    callId?: string;
    widgetType: WidgetType;
    parameters?: WidgetParameter[];
    state?: string;
  }): void {
    this.sendMessage({
      type: 'vopWidgetCall',
      sessionId: this.sessionID as string,
      ...(values)
    });
  }
}
