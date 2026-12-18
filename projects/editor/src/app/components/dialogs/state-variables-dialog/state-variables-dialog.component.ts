import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { StateVariable } from 'common/models/state-variable';
import { IDService } from 'editor/src/app/services/id.service';

@Component({
  templateUrl: './state-variables-dialog.component.html',
  styleUrls: ['./state-variables-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class StateVariablesDialogComponent {
  stateVariables: StateVariable[];

  constructor(
    private idService: IDService,
    @Inject(MAT_DIALOG_DATA) private data: { stateVariables: StateVariable[] }) {
    /* Copies of the variables, not only of the list: the editor writes an alias into the variable it is given, and
       a cancelled dialog left that alias in the unit, unreported and still listed as a finding (#1129, §15). */
    this.stateVariables = data.stateVariables
      .map(stateVariable => new StateVariable(stateVariable.id, stateVariable.alias, stateVariable.value));
  }

  addStateVariable() {
    const aliasID = this.idService.getAndRegisterNewIDs('state-variable');
    this.stateVariables.push(new StateVariable(aliasID.id, aliasID.alias, ''));
  }

  deleteStateVariable(index: number) {
    this.idService.unregister(this.stateVariables[index].id, true, false);
    this.idService.unregister(this.stateVariables[index].alias, false, true);
    this.stateVariables.splice(index, 1);
  }
}
