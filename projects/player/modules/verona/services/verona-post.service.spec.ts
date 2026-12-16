import { TestBed } from '@angular/core/testing';
import { Mock } from 'vitest';
import { VopMessage } from 'player/modules/verona/models/verona';
import { AspectError } from 'common/classes/aspect-error';
import { UnitNavParam } from 'common/models/elements/button';
import { VeronaPostService } from './verona-post.service';

describe('VeronaPostService', () => {
  let service: VeronaPostService;
  let postMessage: Mock<(message: VopMessage, targetOrigin: string) => void>;

  const sentMessages = (): VopMessage[] => postMessage.mock.calls.map(call => call[0]);

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VeronaPostService);
    service.sessionID = 'test';
    postMessage = vi.fn();
    service.postTarget = { postMessage } as unknown as Window;
  });

  it('should stamp a VopStateChangedNotification with the date and time as text (#1623)', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-15T10:22:25.123Z'));
    try {
      service.sendVopStateChangedNotification({ playerState: { currentPage: '1' } });
    } finally {
      vi.useRealTimers();
    }

    expect(sentMessages()).toEqual([{
      type: 'vopStateChangedNotification',
      sessionId: 'test',
      timeStamp: '2027-01-15T10:22:25.123Z',
      playerState: { currentPage: '1' }
    }]);
  });

  it('should post the metadata of a VopReadyNotification as the text it was given (#1623)', () => {
    const metadata = '{ "id": "iqb-player-aspect", "specVersion": "7.0" }';

    service.sendReadyNotification(metadata);

    expect(sentMessages()).toEqual([{ type: 'vopReadyNotification', metadata }]);
  });

  it('should post no VopReadyNotification without metadata', () => {
    service.sendReadyNotification(undefined);

    expect(postMessage).not.toHaveBeenCalled();
  });

  it('should ask for the unit navigation target in capitals (#1623)', () => {
    service.sendVopUnitNavigationRequestedNotification('next');
    service.sendVopUnitNavigationRequestedNotification('end');

    expect(sentMessages()).toEqual([
      { type: 'vopUnitNavigationRequestedNotification', sessionId: 'test', target: 'NEXT' },
      { type: 'vopUnitNavigationRequestedNotification', sessionId: 'test', target: 'END' }
    ]);
  });

  it('should post no VopUnitNavigationRequestedNotification for a param that names no target', () => {
    service.sendVopUnitNavigationRequestedNotification('somewhere' as UnitNavParam);

    expect(postMessage).not.toHaveBeenCalled();
  });

  /* The element id an AspectError carries is for the editor's own list (#1537); the host gets what it always got. */
  it('should post a VopRuntimeErrorNotification with code and message only', () => {
    service.sendVopRuntimeErrorNotification(new AspectError('IMAGE_NOT_LOADING', 'Failed to load image', 'image_1'));

    expect(sentMessages()).toEqual([{
      type: 'vopRuntimeErrorNotification',
      sessionId: 'test',
      code: 'IMAGE_NOT_LOADING',
      message: 'Failed to load image'
    }]);
  });
});
