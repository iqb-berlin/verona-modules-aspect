import {
  AfterViewInit, Component, Input, OnDestroy, OnInit, ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import { MediaPlayerElementComponent } from 'common/directives/media-player-element-component.directive';
import { AudioElement } from 'common/models/elements/audio';
import { VideoElement } from 'common/models/elements/video';
import { UIElement } from 'common/models/elements/element';
import { ValueChangeElement } from 'common/models/input-element-interfaces';
import { StateVariableStateService } from 'player/src/app/services/state-variable-state.service';
import { TimerManager } from 'player/src/app/classes/timer.manager';
import { MediaPlayerService } from '../../../services/media-player.service';
import { UnitStateService } from '../../../services/unit-state.service';
import { ElementGroupDirective } from '../../../directives/element-group.directive';
import { ElementModelElementCodeMappingService } from '../../../services/element-model-element-code-mapping.service';

@Component({
  selector: 'aspect-media-player-group-element',
  templateUrl: './media-player-group-element.component.html',
  styleUrls: ['./media-player-group-element.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class MediaPlayerGroupElementComponent extends ElementGroupDirective
  implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('elementComponent') elementComponent!: MediaPlayerElementComponent;
  @Input() elementModel!: UIElement;
  @Input() pageIndex!: number;

  timerManager!: TimerManager;
  initialValue: number = 0;

  AudioElement!: AudioElement;
  VideoElement!: VideoElement;

  constructor(
    private stateVariableStateService: StateVariableStateService,
    public mediaPlayerService: MediaPlayerService,
    public unitStateService: UnitStateService,
    private elementModelElementCodeMappingService: ElementModelElementCodeMappingService
  ) {
    super();
  }

  ngOnInit(): void {
    this.initialValue = this.elementModelElementCodeMappingService.mapToElementModelValue(
      this.unitStateService.getElementCodeById(this.elementModel.id)?.value, this.elementModel) as number;
    this.mediaPlayerService.registerMediaElement(
      this.elementModel.id,
      this.elementModel.player?.minRuns as number === 0
    );
    if (this.elementModel.player?.showHint) {
      this.initHintDelay();
    }
  }

  ngAfterViewInit(): void {
    this.registerAtUnitStateService(
      this.elementModel.id,
      this.elementModel.alias,
      ElementModelElementCodeMappingService.mapToElementCodeValue(this.initialValue, this.elementModel.type),
      this.elementComponent,
      this.pageIndex);
  }

  changeElementCodeValue(value: ValueChangeElement): void {
    this.unitStateService.changeElementCodeValue({
      id: value.id,
      value: ElementModelElementCodeMappingService
        .mapToElementCodeValue(value.value, this.elementModel.type)
    });
  }

  private get timerStateVariableId(): string {
    return `${this.elementModel.id}-${this.elementModel.player?.hintDelay}-timer}`;
  }

  onHintDelayInitialized(): void {
    this.timerManager?.runTimer();
  }

  private initHintDelay(): void {
    this.timerManager = new TimerManager(this.stateVariableStateService);
    this.timerManager
      .initTimer(
        this.timerStateVariableId,
        this.elementModel.player?.hintDelay as number
      );
  }

  ngOnDestroy(): void {
    this.timerManager?.reset();
  }
}
