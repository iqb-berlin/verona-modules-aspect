// eslint-disable-next-line max-classes-per-file
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { ElementComponent } from 'common/directives/element-component.directive';
import { CastPipe } from 'player/src/app/pipes/cast.pipe';
import { WidgetPeriodicTableElement } from 'common/models/elements/widget-periodic-table';
import { WidgetPeriodicTableCall } from 'common/models/widget-interfaces';
import { VeronaPostService } from 'player/modules/verona/services/verona-post.service';
import { VeronaSubscriptionService } from 'player/modules/verona/services/verona-subscription.service';
import { UnitStateService } from 'player/src/app/services/unit-state.service';
import { Subject } from 'rxjs';
import { WidgetGroupElementComponent } from './widget-group-element.component';

describe('WidgetGroupElementComponent', () => {
  let component: WidgetGroupElementComponent;
  let fixture: ComponentFixture<WidgetGroupElementComponent>;

  @Component({
    selector: 'aspect-widget-periodic-table',
    template: '{{ elementModel.state }}',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
  })
  class WidgetPeriodicTableStubComponent extends ElementComponent {
    @Input() elementModel!: WidgetPeriodicTableElement;
  }

  class MockVeronaSubscriptionService {
    vopWidgetReturn = new Subject<{ state?: string, sessionId: string, callId?: string, type: 'vopWidgetReturn' }>();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        WidgetPeriodicTableStubComponent,
        WidgetGroupElementComponent,
        CastPipe
      ],
      providers: [
        { provide: VeronaSubscriptionService, useClass: MockVeronaSubscriptionService }
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WidgetGroupElementComponent);
    component = fixture.componentInstance;
    component.elementModel = new WidgetPeriodicTableElement({ id: 'id', alias: 'alias' });
    fixture.detectChanges();
  });

  it('should call sendVopWidgetCall with mapped parameters when applyWidgetCall is triggered', () => {
    const veronaPostService = TestBed.inject(VeronaPostService);
    vi.spyOn(veronaPostService, 'sendVopWidgetCall');

    component.applyWidgetCall({
      showInfoOrder: true,
      showInfoENeg: false,
      showInfoAMass: true,
      showInfoName: false,
      showInfoSymbol: true,
      highlightBlocks: true,
      closeOnSelection: true,
      maxNumberOfSelections: 3
    }, 'PERIODIC_TABLE');

    expect(veronaPostService.sendVopWidgetCall).toHaveBeenCalledWith(expect.objectContaining({
      callId: expect.any(String),
      widgetType: 'PERIODIC_TABLE',
      parameters: [
        { key: 'SHOW_INFO_ORDER', value: '1' },
        { key: 'SHOW_INFO_E_NEG', value: '0' },
        { key: 'SHOW_INFO_A_MASS', value: '1' },
        { key: 'SHOW_INFO_NAME', value: '0' },
        { key: 'SHOW_INFO_SYMBOL', value: '1' },
        { key: 'HIGHLIGHT_BLOCKS', value: '1' },
        { key: 'CLOSE_ON_SELECTION', value: '1' },
        { key: 'MAX_NUMBER_OF_SELECTIONS', value: '3' }
      ]
    }));
  });

  it('should send the bonding type as a call parameter and nothing besides', () => {
    const veronaPostService = TestBed.inject(VeronaPostService);
    vi.spyOn(veronaPostService, 'sendVopWidgetCall');

    component.applyWidgetCall({ bondingType: 'ELECTRONS' }, 'MOLECULE_EDITOR');

    expect(veronaPostService.sendVopWidgetCall).toHaveBeenCalledWith({
      callId: expect.any(String),
      widgetType: 'MOLECULE_EDITOR',
      parameters: [{ key: 'BONDING_TYPE', value: 'ELECTRONS' }]
    });
  });

  it('should update elementModel state and call changeElementCodeValue on vopWidgetReturn', () => {
    const veronaSubscriptionService = TestBed.inject(VeronaSubscriptionService);
    const veronaPostService = TestBed.inject(VeronaPostService);
    const sendVopWidgetCallSpy = vi.spyOn(veronaPostService, 'sendVopWidgetCall');
    vi.spyOn(component, 'changeElementCodeValue');

    component.applyWidgetCall({
      showInfoOrder: true,
      showInfoENeg: false,
      showInfoAMass: true,
      showInfoName: true,
      showInfoSymbol: true,
      highlightBlocks: false,
      closeOnSelection: true,
      maxNumberOfSelections: 3
    }, 'PERIODIC_TABLE');

    const lastWidgetCall = sendVopWidgetCallSpy.mock.lastCall;
    if (!lastWidgetCall) throw new Error('sendVopWidgetCall was not called');
    const sentCallId = lastWidgetCall[0].callId;
    const mockReturnEvent = {
      type: 'vopWidgetReturn' as const, sessionId: '1', callId: sentCallId, state: 'newState'
    };
    (veronaSubscriptionService as unknown as MockVeronaSubscriptionService).vopWidgetReturn.next(mockReturnEvent);

    expect((component.elementModel as WidgetPeriodicTableElement).state).toEqual('newState');
    expect(component.changeElementCodeValue).toHaveBeenCalledWith({ id: 'id', value: 'newState' });
    // The widget's component is `OnPush` and keeps the model it has (#1903)
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('newState');
  });

  it('should ignore vopWidgetReturn messages with a non-matching callId', () => {
    const veronaSubscriptionService = TestBed.inject(VeronaSubscriptionService);
    vi.spyOn(component, 'changeElementCodeValue');

    component.applyWidgetCall({
      showInfoOrder: true,
      showInfoENeg: false,
      showInfoAMass: true,
      showInfoName: true,
      showInfoSymbol: true,
      highlightBlocks: false,
      closeOnSelection: true,
      maxNumberOfSelections: 3
    }, 'PERIODIC_TABLE');

    const mockReturnEvent = {
      type: 'vopWidgetReturn' as const, sessionId: '1', callId: 'other-widget-call', state: 'base64FromOtherWidget'
    };
    (veronaSubscriptionService as unknown as MockVeronaSubscriptionService).vopWidgetReturn.next(mockReturnEvent);

    expect((component.elementModel as WidgetPeriodicTableElement).state).toBeNull();
    expect(component.changeElementCodeValue).not.toHaveBeenCalled();
  });

  /* The test center shows the widget without a modal since 19.1, so the button can be pressed again while
     the widget is open, and the answer comes to the call that opened it. */
  it('should take the answer to the first call when the widget was called twice (#1938)', () => {
    const veronaSubscriptionService = TestBed.inject(VeronaSubscriptionService);
    const sendVopWidgetCallSpy = vi.spyOn(TestBed.inject(VeronaPostService), 'sendVopWidgetCall');
    const call = { maxNumberOfSelections: 3 } as WidgetPeriodicTableCall;

    component.applyWidgetCall(call, 'PERIODIC_TABLE');
    const firstCallId = sendVopWidgetCallSpy.mock.calls[0][0].callId;
    component.applyWidgetCall(call, 'PERIODIC_TABLE');
    (veronaSubscriptionService as unknown as MockVeronaSubscriptionService).vopWidgetReturn.next({
      type: 'vopWidgetReturn', sessionId: '1', callId: firstCallId, state: 'Na'
    });
    component.applyWidgetCall(call, 'PERIODIC_TABLE');

    expect(sendVopWidgetCallSpy.mock.calls[1][0].callId).toBe(firstCallId);
    expect((component.elementModel as WidgetPeriodicTableElement).state).toBe('Na');
    expect(sendVopWidgetCallSpy.mock.calls[2][0].callId).not.toBe(firstCallId);
  });

  describe('a return that clears or keeps the answer (#1465)', () => {
    const returnFromWidget = (state?: string | null): void => {
      const veronaSubscriptionService = TestBed.inject(VeronaSubscriptionService);
      const sendVopWidgetCallSpy = vi.spyOn(TestBed.inject(VeronaPostService), 'sendVopWidgetCall');
      component.applyWidgetCall({
        showInfoOrder: true,
        showInfoENeg: false,
        showInfoAMass: true,
        showInfoName: true,
        showInfoSymbol: true,
        highlightBlocks: false,
        closeOnSelection: false,
        maxNumberOfSelections: 3
      }, 'PERIODIC_TABLE');
      const callId = sendVopWidgetCallSpy.mock.lastCall?.[0].callId;
      /* The message comes in by postMessage, so a `null` the type rules out can still arrive. */
      (veronaSubscriptionService as unknown as MockVeronaSubscriptionService).vopWidgetReturn.next({
        type: 'vopWidgetReturn', sessionId: '1', callId, ...(state !== undefined ? { state: state as string } : {})
      });
    };

    beforeEach(() => {
      (component.elementModel as WidgetPeriodicTableElement).state = 'Na Cl';
      vi.spyOn(component, 'changeElementCodeValue');
    });

    /* The periodic table sends '' once every symbol is deselected. That is the answer the unit state
       has to report, as a changed value -- '' and not null, which is why the variable is not nullable. */
    it('should take an empty state as the new answer', () => {
      returnFromWidget('');

      expect((component.elementModel as WidgetPeriodicTableElement).state).toBe('');
      expect(TestBed.inject(UnitStateService).getElementCodeById('id'))
        .toEqual(expect.objectContaining({ value: '', status: 'VALUE_CHANGED' }));
    });

    it('should leave the answer as it was when the return carries no state', () => {
      returnFromWidget();

      expect((component.elementModel as WidgetPeriodicTableElement).state).toBe('Na Cl');
      expect(component.changeElementCodeValue).not.toHaveBeenCalled();
    });

    it('should leave the answer as it was when the return carries null', () => {
      returnFromWidget(null);

      expect((component.elementModel as WidgetPeriodicTableElement).state).toBe('Na Cl');
      expect(component.changeElementCodeValue).not.toHaveBeenCalled();
    });

    /* Its variable is NO_VALUE, so an answer has nowhere to go -- and a widget that still reads 0 as
       unlimited sends one all the same (#1488). */
    it('should take no answer from a periodic table that is only there to look at', () => {
      (component.elementModel as WidgetPeriodicTableElement).maxNumberOfSelections = 0;

      returnFromWidget('H He');

      expect((component.elementModel as WidgetPeriodicTableElement).state).toBe('Na Cl');
      expect(component.changeElementCodeValue).not.toHaveBeenCalled();
    });

    it('should keep an unanswered widget unanswered when it is confirmed without a choice', () => {
      (component.elementModel as WidgetPeriodicTableElement).state = null;

      returnFromWidget('');

      expect((component.elementModel as WidgetPeriodicTableElement).state).toBeNull();
      expect(component.changeElementCodeValue).not.toHaveBeenCalled();
    });
  });
});
