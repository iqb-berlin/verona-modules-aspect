import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { registerComponents } from 'common/utils/component-registration';

import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatListModule } from '@angular/material/list';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { CdkConnectedOverlay, CdkOverlayOrigin } from '@angular/cdk/overlay';
import { TranslateModule } from '@ngx-translate/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSliderModule } from '@angular/material/slider';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import { HotspotImageComponent } from 'common/components/elements/hotspot-image/hotspot-image.component';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ScrollPagesPipe } from 'common/pipes/scroll-pages.pipe';
import { MathEditorModule } from 'common/modules/math-editor/math-editor.module';
import { DynamicRowsDirective } from 'common/directives/dynamic-rows.directive';
import { DynamicallyPositionedDirective } from 'common/directives/dynamically-positioned.directive';
import { TooltipEventTooltipDirective } from 'common/directives/tooltip-event-tooltip.directive';
import { TooltipComponent } from 'common/components/tooltip/tooltip.component';
import { PointerEventTooltipDirective } from 'common/directives/pointer-event-tooltip.directive';
import {
  ClozeChildErrorMessageComponent
} from 'common/components/cloze-child-error-message/cloze-child-error-message.component';
import { TriggerComponent } from 'common/components/elements/trigger/trigger.component';
import { ImageFullscreenDirective } from 'common/directives/image-fullscreen.directive';
import {
  ImageFullscreenDialog
} from 'common/components/image-fullscreen-dialog/image-fullscreen-dialog.component';
import {
  AreaTextInputComponent
} from 'common/components/area-text-input/area-text-input.component';
import { UnitNavNextComponent } from 'common/components/unit-nav-next/unit-nav-next.component';
import {
  TextMarkingButtonSvgComponent
} from 'common/components/text-marking-button-svg/text-marking-button-svg.component';
import {
  WidgetPeriodicTableComponent
} from 'common/components/elements/widget-periodic-table/widget-periodic-table.component';
import {
  WidgetMoleculeEditorComponent
} from 'common/components/elements/widget-molecule-editor/widget-molecule-editor.component';
import { TetfolioComponent } from 'common/components/elements/tetfolio/tetfolio.component';
import { AreaSegmentComponent } from './components/area-segment/area-segment.component';
import { TextComponent } from './components/elements/text/text.component';
import { ButtonComponent } from './components/elements/button/button.component';
import { TextFieldComponent } from './components/elements/text-field/text-field.component';
import {
  TextFieldSimpleComponent
} from './components/elements/text-field-simple/text-field-simple.component';
import { TextAreaComponent } from './components/elements/text-area/text-area.component';
import { AutoHeightDirective } from './directives/auto-height.directive';
import { CheckboxComponent } from './components/elements/checkbox/checkbox.component';
import { DropdownComponent } from './components/elements/dropdown/dropdown.component';
import {
  RadioButtonGroupComponent
} from './components/elements/radio-button-group/radio-button-group.component';
import { ImageComponent } from './components/elements/image/image.component';
import { VideoComponent } from './components/elements/video/video.component';
import { AudioComponent } from './components/elements/audio/audio.component';
import { SafeResourceUrlPipe } from './pipes/safe-resource-url.pipe';
import { InputBackgroundColorDirective } from './directives/input-background-color.directive';
import { ErrorTransformPipe } from './pipes/error-transform.pipe';
import { SafeResourceHTMLPipe } from './pipes/safe-resource-html.pipe';
import { MathFormulaPipe } from './pipes/math-formula.pipe';
import { MediaPlayerControlBarComponent }
  from './components/media-player-control-bar/media-player-control-bar.component';
import {
  MediaPlayerTimeFormatPipe
} from './pipes/media-player-time-format.pipe';
import { LikertComponent } from './components/elements/likert/likert.component';
import { LikertRowBackgroundColorPipe } from './pipes/likert-row-background-color.pipe';
import {
  LikertRadioButtonGroupComponent
} from './components/likert-radio-button-group/likert-radio-button-group.component';
import {
  ImageMagnifierComponent
} from './components/image-magnifier/image-magnifier.component';
import {
  RadioGroupImagesComponent
} from './components/elements/radio-group-images/radio-group-images.component';
import { DropListComponent } from './components/elements/drop-list/drop-list.component';
import { ClozeComponent } from './components/elements/cloze/cloze.component';
import { SliderComponent } from './components/elements/slider/slider.component';
import { SpellCorrectComponent } from './components/elements/spell-correct/spell-correct.component';
import { FrameComponent } from './components/elements/frame/frame.component';
import {
  ToggleButtonComponent
} from './components/elements/toggle-button/toggle-button.component';
import { TextMarkingBarComponent } from './components/text-marking-bar/text-marking-bar.component';
import { StyleMarksPipe } from './pipes/style-marks.pipe';
import {
  TextMarkingButtonComponent
} from './components/text-marking-button/text-marking-button.component';
import {
  ClozeChildOverlayComponent
} from './components/cloze-child-overlay/cloze-child-overlay.component';
import { MarkListPipe } from './pipes/mark-list.pipe';
import { ClozeLinePartsPipe } from './pipes/cloze-line-parts.pipe';
import { IsDisabledDirective } from './directives/is-disabled.directive';
import { ReadOnlyGuardDirective } from './directives/read-only-guard.directive';
import { GeometryComponent } from './components/elements/geometry/geometry.component';
import { MathAtanPipe } from './pipes/math-atan.pipe';
import { MathDegreesPipe } from './pipes/math-degrees.pipe';
import { ArrayIncludesPipe } from './pipes/array-includes.pipe';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { GetValuePipe } from './pipes/get-value.pipe';
import { AreaRowHeightPipe } from './pipes/area-row-height.pipe';
import { MathFieldRowsHeightPipe } from './pipes/math-field-rows-height.pipe';
import { MathFieldComponent } from './components/elements/math-field/math-field.component';
import { SplitPipe } from './pipes/split.pipe';
import { TextImagePanelComponent } from './components/text-image-panel/text-image-panel.component';
import { UnitDefErrorDialogComponent } from './components/unit-def-error-dialog/unit-def-error-dialog.component';
import { MathTableComponent } from './components/elements/math-table/math-table.component';

import { TextAreaMathComponent } from './components/elements/text-area-math/text-area-math.component';
import { DragImageComponent } from './components/drag-image/drag-image.component';
import { DraggableDirective } from './directives/draggable.directive';
import { ImageSrcPipe } from './pipes/image-src.pipe';
import { TableComponent } from './components/elements/table/table.component';
import {
  TableChildOverlay
} from './components/table-child-overlay/table-child-overlay.component';
import { MeasurePipe } from './pipes/measure.pipe';
import { TableGridRowsPipe } from './pipes/table-grid-rows.pipe';
import { MarkingPanelComponent } from './components/elements/marking-panel/marking-panel.component';
import { HasTextContentPipe } from './pipes/has-text-content.pipe';
import { HasRenderableContentPipe } from './pipes/has-renderable-content.pipe';
import { FirstLineAlignedControlDirective } from './directives/first-line-aligned-control.directive';

@NgModule({
  declarations: [
    ButtonComponent,
    TriggerComponent,
    TextComponent,
    TextFieldComponent,
    TextFieldSimpleComponent,
    TextAreaComponent,
    TextAreaMathComponent,
    ImageComponent,
    AudioComponent,
    VideoComponent,
    RadioButtonGroupComponent,
    CheckboxComponent,
    DropdownComponent,
    SafeResourceUrlPipe,
    InputBackgroundColorDirective,
    ErrorTransformPipe,
    SafeResourceHTMLPipe,
    MathFormulaPipe,
    ScrollPagesPipe,
    MediaPlayerControlBarComponent,
    MediaPlayerTimeFormatPipe,
    LikertComponent,
    LikertRadioButtonGroupComponent,
    ImageMagnifierComponent,
    RadioGroupImagesComponent,
    DropListComponent,
    ClozeComponent,
    HotspotImageComponent,
    SliderComponent,
    SpellCorrectComponent,
    FrameComponent,
    ToggleButtonComponent,
    TextMarkingBarComponent,
    StyleMarksPipe,
    TextMarkingButtonComponent,
    ClozeChildOverlayComponent,
    MarkListPipe,
    ClozeLinePartsPipe,
    IsDisabledDirective,
    ReadOnlyGuardDirective,
    GeometryComponent,
    MathAtanPipe,
    MathDegreesPipe,
    ArrayIncludesPipe,
    SpinnerComponent,
    GetValuePipe,
    SplitPipe,
    MathFieldComponent,
    DynamicRowsDirective,
    DynamicallyPositionedDirective,
    TextImagePanelComponent,
    UnitDefErrorDialogComponent,
    TooltipComponent,
    TooltipEventTooltipDirective,
    PointerEventTooltipDirective,
    ClozeChildErrorMessageComponent,
    AutoHeightDirective,
    LikertRowBackgroundColorPipe,
    MathTableComponent,
    DragImageComponent,
    WidgetPeriodicTableComponent,
    WidgetMoleculeEditorComponent,
    TetfolioComponent,
    ImageSrcPipe,
    TableComponent,
    TableChildOverlay,
    MarkingPanelComponent,
    MeasurePipe,
    TableGridRowsPipe,
    HasTextContentPipe,
    HasRenderableContentPipe,
    DraggableDirective,
    FirstLineAlignedControlDirective,
    ImageFullscreenDirective,
    ImageFullscreenDialog,
    AreaSegmentComponent,
    AreaTextInputComponent,
    AreaRowHeightPipe,
    MathFieldRowsHeightPipe,
    TextMarkingButtonSvgComponent,
    UnitNavNextComponent
  ],
  exports: [
    CommonModule,
    MatIconModule,
    MatTabsModule,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    DragDropModule,
    MatFormFieldModule,
    MatSnackBarModule,
    MatTooltipModule,
    MatDialogModule,
    TranslateModule,
    SafeResourceHTMLPipe,
    MathFormulaPipe,
    HasTextContentPipe,
    HasRenderableContentPipe,
    ScrollPagesPipe,
    TextMarkingBarComponent,
    ToggleButtonComponent,
    TextFieldComponent,
    TextFieldSimpleComponent,
    TextAreaComponent,
    AudioComponent,
    VideoComponent,
    TextComponent,
    CheckboxComponent,
    SpellCorrectComponent,
    SliderComponent,
    DropdownComponent,
    RadioButtonGroupComponent,
    RadioGroupImagesComponent,
    DropListComponent,
    ClozeComponent,
    HotspotImageComponent,
    LikertComponent,
    ButtonComponent,
    TriggerComponent,
    FrameComponent,
    ImageComponent,
    GeometryComponent,
    MathFieldComponent,
    TextImagePanelComponent,
    TextAreaMathComponent,
    MathTableComponent,
    WidgetPeriodicTableComponent,
    WidgetMoleculeEditorComponent,
    TetfolioComponent,
    ImageSrcPipe,
    TableComponent,
    TableChildOverlay,
    MarkingPanelComponent,
    MeasurePipe,
    TableGridRowsPipe,
    UnitNavNextComponent,
    DynamicallyPositionedDirective
  ],
  imports: [
    CommonModule,
    DragDropModule,
    MatSelectModule,
    MatRadioModule,
    MatCheckboxModule,
    ReactiveFormsModule,
    FormsModule,
    MatTooltipModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
    MatButtonModule,
    TranslateModule,
    MatSliderModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MathEditorModule,
    MatListModule,
    CdkConnectedOverlay,
    CdkOverlayOrigin
  ],
  providers: [
    provideHttpClient(withXhr(), withInterceptorsFromDi())
  ]
})

export class SharedModule {
  constructor() {
    registerComponents();
  }
}

export { APIService } from './services/api.service';
