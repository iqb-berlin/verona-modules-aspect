import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeDe from '@angular/common/locales/de';
import { TranslateService } from '@ngx-translate/core';
import { VeronaPostService } from 'player/modules/verona/services/verona-post.service';
import { MetaDataService } from './services/meta-data.service';
import { WakeLockService } from './services/wake-lock.service';

@Component({
  selector: 'aspect-player',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class AppComponent implements OnInit {
  isStandalone: boolean;

  constructor(private translateService: TranslateService,
              private veronaPostService: VeronaPostService,
              private metaDataService: MetaDataService,
              private wakeLockService: WakeLockService) {
    this.isStandalone = window === window.parent;
  }

  ngOnInit(): void {
    this.setLocales();
    this.wakeLockService.start();
    this.veronaPostService.sendReadyNotification(this.metaDataService.playerMetadata);
  }

  private setLocales(): void {
    this.translateService.addLangs(['de']);
    this.translateService.setDefaultLang('de');
    registerLocaleData(localeDe);
  }
}
