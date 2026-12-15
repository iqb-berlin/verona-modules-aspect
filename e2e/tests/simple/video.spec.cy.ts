import {
  addMediaElement,
  addNewPage, addPostMessageStub, clickButtonDialog, editElementConfigDialog, setDialogCheckbox, setDialogField
} from '../util';

// ─────────────────────────────────────────────────────────────────────────────
// Test suite
// ─────────────────────────────────────────────────────────────────────────────

describe('Video element', { testIsolation: false }, () => {
  context('editor', () => {
    before('opens editor', () => {
      cy.openEditor();
    });

    // ── Page 1: video with default player options ─────────────────────────
    it('creates a video element with default player options (Page 1)', () => {
      addMediaElement('Video', 'Normales Video', 'mov_bbb.mp4', 'video_default');
    });

    it('shows the uploaded filename in the properties panel (Page 1)', () => {
      cy.get('aspect-ui-element-properties')
        .contains('mov_bbb.mp4')
        .should('exist');
    });

    // ── Page 2: video with pause control enabled ──────────────────────────
    it('creates a video element with pause control enabled (Page 2)', () => {
      addNewPage();
      addMediaElement('Video', 'Video mit Pause', 'mov_bbb.mp4', 'video_pause');
      editElementConfigDialog();
      setDialogCheckbox('Pausieren erlauben');
      clickButtonDialog('Speichern');
    });

    // ── Page 3: video with maxRuns = 2 and remaining-runs counter ─────────
    it('creates a video element with maxRuns = 2 and visible run counter (Page 3)', () => {
      addNewPage();
      addMediaElement('Video', 'Video mit 2 Mal Durchläufe', 'mov_bbb.mp4', 'video_runs');
      editElementConfigDialog();
      cy.get('mat-dialog-container').contains('.mat-mdc-tab', 'Verhalten').click();
      cy.wait(500); // Wait for tab animation to finish
      setDialogField('Maximale Anzahl der Durchläufe', 2);
      setDialogCheckbox('Verbleibende Durchläufe anzeigen');
      clickButtonDialog('Speichern');
      cy.clickOutside();
    });

    after('saves unit definition', () => {
      cy.saveUnit('e2e/downloads/video.json');
    });
  });

  context('player', () => {
    before('opens player and loads test unit', () => {
      cy.openPlayer();
      cy.loadUnit('../downloads/video.json');
    });

    // ── Page 1 tests ──────────────────────────────────────────────────────
    it('renders a video element with a control bar (Page 1)', () => {
      cy.get('aspect-video').should('have.length.at.least', 1);
      cy.get('aspect-video').first()
        .find('aspect-media-player-control-bar')
        .should('exist');
    });

    it('has an enabled play button (Page 1)', () => {
      cy.get('aspect-video').first()
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .should('not.be.disabled');
    });

    it('has a progress bar (Page 1)', () => {
      cy.get('aspect-video').first()
        .find('mat-slider')
        .should('exist');
    });

    it('has a mute/volume icon (Page 1)', () => {
      cy.get('aspect-video').first()
        .find('mat-icon').contains('volume_up')
        .should('exist');
    });

    // A video is not emptied after its run as an audio is; its dot jumped back to the start (#1835).
    it('moves the progress bar to the end and keeps it there after the last run (Page 1)', () => {
      cy.get('aspect-video').first()
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .click({ force: true });
      cy.get('aspect-video').first()
        .find('aspect-media-player-control-bar button.control-button')
        .first({ timeout: 20000 })
        .should('be.disabled');

      cy.get('aspect-video').first()
        .find('mat-slider.duration input')
        .should($input => expect($input.val()).to.equal($input.attr('max')));
      cy.get('aspect-video').first()
        .find('aspect-media-player-control-bar .time')
        .should($time => expect($time.text().trim()).to.equal('00:00'));
    });
  });

  context('player with a video that does not load', () => {
    it('tells the host after 20 seconds, with the code shared by audio and video', () => {
      cy.readFile('e2e/downloads/video.json').then(unit => {
        const video = unit.pages[0].sections[0].elements.find((element: { type: string }) => element.type === 'video');
        video.src = 'data:video/mp4;base64,AAAA';
        cy.writeFile('e2e/downloads/video-broken.json', unit);
        cy.openPlayer();
        addPostMessageStub();
        cy.loadUnit('../downloads/video-broken.json');
        cy.get('@postMessage', { timeout: 30000 }).should('be.calledWithMatch', {
          type: 'vopRuntimeErrorNotification',
          code: 'MEDIA_TIMEOUT',
          message: `Failed to load media element with alias "${video.alias}" and filename "${video.fileName}" in time`
        });
      });
    });
  });
});
