import { Component, ChangeDetectionStrategy } from '@angular/core';
import { FileService } from 'common/services/file.service';
import { UnitService } from 'editor/src/app/services/unit.service';
import { VeronaAPIService } from 'editor/src/app/services/verona-api.service';

@Component({
  selector: 'aspect-toolbar',
  templateUrl: './toolbar.component.html',
  styleUrls: ['./toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class ToolbarComponent {
  constructor(private unitService: UnitService,
              private veronaApiService: VeronaAPIService) { }

  save(): void {
    this.unitService.saveUnit();
  }

  async load(): Promise<void> {
    const unitFile = await FileService.loadFile(['.json', '.voud']);
    // Use the same load path as hosted mode by dispatching a start command message.
    window.postMessage({
      type: 'voeStartCommand',
      sessionId: this.veronaApiService.sessionID || 'dev',
      unitDefinition: unitFile.content,
      unitDefinitionType: 'aspect-unit-definition',
      editorConfig: {
        directDownloadUrl: this.veronaApiService.resourceURL || 'assets',
        role: 'MAINTAINER'
      }
    }, '*');
  }
}
