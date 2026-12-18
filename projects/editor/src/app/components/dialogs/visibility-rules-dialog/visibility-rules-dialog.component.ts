import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { VisibilityRule } from 'common/models/visibility-rule';
import { MessageService } from 'editor/src/app/services/message.service';
import { VisibilityRuleTarget } from 'editor/src/app/utils/visibility-rule-targets';

@Component({
  templateUrl: './visibility-rules-dialog.component.html',
  styleUrls: ['./visibility-rules-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class VisibilityRulesDialogComponent {
  visibilityRules!: VisibilityRule[];
  logicalConnectiveOfRules!: 'disjunction' | 'conjunction';
  controlIds!: VisibilityRuleTarget[];
  visibilityDelay!: number;
  animatedVisibility!: boolean;
  enableReHide!: boolean;
  /** Whether the help with what each element is compared by is open (#1718). */
  showHelp: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) private data: {
      visibilityRules: VisibilityRule[],
      logicalConnectiveOfRules: 'disjunction' | 'conjunction',
      visibilityDelay: number,
      animatedVisibility: boolean,
      controlIds: VisibilityRuleTarget[],
      enableReHide: boolean,
    },
    private messageService: MessageService,
    private translateService: TranslateService
  ) {
    /* Copies of the rules, not only of the list: the rule editors write into the rule they are given while the user
       types, and a cancelled dialog left that edit in the section, unreported to the host (#1633, §15). */
    this.visibilityRules = data.visibilityRules.map(rule => ({ ...rule }));
    this.logicalConnectiveOfRules = data.logicalConnectiveOfRules;
    this.visibilityDelay = data.visibilityDelay;
    this.animatedVisibility = data.animatedVisibility;
    this.enableReHide = data.enableReHide;
    this.controlIds = data.controlIds;
  }

  /**
   * What `aspectNumberField` worked out for the delay box.
   *
   * It carried the old rule in its last hand-written form - `(change)="visibilityDelay =
   * visibilityDelay || 0"` on a two-way binding, so an emptied box became a 0 and nothing stopped a
   * negative delay, which the player would treat as no delay at all (#1164).
   */
  commitDelay(update: { value: number | null; isInputValid: boolean }): void {
    if (!update.isInputValid || update.value === null) {
      this.messageService.showWarning(this.translateService.instant('inputInvalid'));
      return;
    }
    this.visibilityDelay = update.value;
  }

  /** A new rule starts out asking whether there is an answer at all, which needs no value (#1718). */
  addVisibilityRule(): void {
    this.visibilityRules.push({ id: '', operator: 'answered', value: '' });
  }

  deleteVisibilityRule(index: number): void {
    this.visibilityRules.splice(index, 1);
  }
}
