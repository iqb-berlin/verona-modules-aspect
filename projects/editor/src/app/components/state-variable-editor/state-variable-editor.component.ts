import {
  Component, EventEmitter, Input, OnInit, Output,
  ChangeDetectionStrategy
} from '@angular/core';
import { StateVariable } from 'common/models/state-variable';
import { VariableAlias } from 'common/utils/variable-alias';
import { IDService } from 'editor/src/app/services/id.service';

@Component({
  selector: 'aspect-state-variable-editor',
  templateUrl: './state-variable-editor.component.html',
  styleUrls: ['./state-variable-editor.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class StateVariableEditorComponent implements OnInit {
  error: boolean = false;
  errorMessage: string = '';
  @Input() stateVariable!: StateVariable;
  @Output() stateVariableChange = new EventEmitter<StateVariable>();
  /** Whether the alias typed last is refused. Not for an alias stored that way, which is only marked (#1939). */
  @Output() aliasRejected = new EventEmitter<boolean>();

  constructor(private idService: IDService) { }

  /** Says at once what is wrong with an alias stored that way, rather than only once something is typed: the
      validation area sends the author here to correct it (#1129). */
  ngOnInit(): void {
    const { alias } = this.stateVariable;
    this.errorMessage = this.findProblem(alias, alias);
    this.error = !!this.errorMessage;
  }

  checkId(alias: string): void {
    if (alias !== this.stateVariable.alias) {
      this.errorMessage = this.findProblem(alias, this.stateVariable.alias);
      this.error = !!this.errorMessage;
      if (!this.error) {
        this.idService.unregister(this.stateVariable.alias, false, true);
        this.idService.register(alias, false, true);
        this.stateVariable.alias = alias;
        this.stateVariableChange.emit(this.stateVariable);
      }
    } else {
      this.error = false;
      this.errorMessage = '';
    }
    this.aliasRejected.emit(this.error);
  }

  /** The translation key of what is wrong with the alias, or an empty string. */
  private findProblem(alias: string, currentAlias: string): string {
    if (!VariableAlias.isValid(alias)) return 'idContainsInvalidCharacters';
    if (StateVariable.isReservedAlias(alias)) return 'stateVariableIdReserved';
    if (!this.idService.isAliasAvailable(alias, currentAlias)) return 'idTaken';
    return '';
  }
}
