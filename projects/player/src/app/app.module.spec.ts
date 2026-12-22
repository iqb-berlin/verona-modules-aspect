import { TestBed } from '@angular/core/testing';
import { ErrorHandler } from '@angular/core';
import { OVERLAY_DEFAULT_CONFIG } from '@angular/cdk/overlay';
import { ErrorService } from 'player/src/app/services/error.service';
import { ELEMENT_PROJECT } from 'common/directives/element-component.directive';
import { AppModule } from './app.module';

/**
 * What this module hands over, asked of the module itself.
 */
describe('AppModule', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [AppModule] }).compileComponents();
  });

  /* `overlay-placement.spec.ts` in common shows what the token does to CDK, but it provides the token
     itself - it would stay green if this module stopped handing it over. Only the e2e suite would
     notice that, and the e2e suite is not part of `npm test` (#986). */
  it('keeps the overlays out of the popover top layer', () => {
    expect(TestBed.inject(OVERLAY_DEFAULT_CONFIG)).toEqual({ usePopover: false });
  });

  /* Without it the elements of a page that is not open yet take themselves for elements of the editor: they stand
     outside the document, and the OnPush page does not check them again when it opens. Only the e2e suite would see
     a magnifier glass or a media hint shown too early (#1903). */
  it('tells the elements that they stand in the player', () => {
    expect(TestBed.inject(ELEMENT_PROJECT)).toBe('player');
  });

  /* One instance, not two: the service is `providedIn: 'root'`, so registering it as the ErrorHandler
     with `useClass` gave Angular an instance of its own. This one holds no state yet, which is what
     made the two indistinguishable -- the first field on it would end that quietly (#1206). */
  it('hands Angular the same error service that is injected elsewhere', () => {
    expect(TestBed.inject(ErrorHandler)).toBe(TestBed.inject(ErrorService));
  });
});
