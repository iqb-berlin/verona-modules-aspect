import {
  addMediaElement,
  addNewPage, clickButtonDialog, editElementConfigDialog, setDialogCheckbox, setDialogField
} from '../util';

describe('Audio element', { testIsolation: false }, () => {
  context('editor', () => {
    before('opens editor', () => {
      cy.openEditor();
    });

    // ── Page 1: audio with default player options ─────────────────────────
    it('creates an audio element with default player options (Page 1)', () => {
      addMediaElement('Audio', 'Normales Audio', 'bird-sound.mp3', 'audio_default');
    });

    it('shows the uploaded filename in the properties panel (Page 1)', () => {
      cy.get('aspect-ui-element-properties')
        .contains('bird-sound.mp3')
        .should('exist');
    });

    // ── Page 2: audio with pause control enabled ──────────────────────────
    it('creates an audio element with pause control enabled (Page 2)', () => {
      addNewPage();
      // 6 s long: the player tests pause it before its end.
      addMediaElement('Audio', 'Audio mit Pause', 'Example.ogg', 'audio_pause');
      editElementConfigDialog();
      setDialogCheckbox('Pausieren erlauben', true);
      clickButtonDialog('Speichern');
    });

    // ── Page 3: audio with maxRuns = 2 and remaining-runs counter ─────────
    it('creates an audio element with maxRuns = 2 and visible run counter (Page 3)', () => {
      addNewPage();
      addMediaElement('Audio', 'Audio mit 2 Mal Durchläufe', 'bird-sound.mp3', 'audio_runs');
      editElementConfigDialog();
      cy.get('mat-dialog-container').contains('.mat-mdc-tab', 'Verhalten').click();
      cy.wait(500); // Wait for tab animation to finish
      setDialogField('Maximale Anzahl der Durchläufe', 2);
      setDialogCheckbox('Verbleibende Durchläufe anzeigen', true);
      clickButtonDialog('Speichern');
      cy.clickOutside();
    });

    // ── Page 4: audio with progress bar, volume control, and mute control disabled ──
    it('creates an audio element with disabled controls (Page 4)', () => {
      addNewPage();
      addMediaElement('Audio', 'Audio ohne Kontrollen', 'bird-sound.mp3', 'audio_no_controls');
      editElementConfigDialog();
      setDialogCheckbox('Fortschrittsbalken anzeigen', false);
      setDialogCheckbox('Lautstärkeregelung anzeigen', false);
      setDialogCheckbox('Stummschaltung anzeigen', false);
      clickButtonDialog('Speichern');
      cy.clickOutside();
    });

    after('saves unit definition', () => {
      cy.saveUnit('e2e/downloads/audio.json');
    });
  });

  context('player', () => {
    before('opens player and loads test unit', () => {
      cy.openPlayer();
      cy.loadUnit('../downloads/audio.json');
    });

    // ── Page 1 tests ──────────────────────────────────────────────────────
    it('renders an audio element with a control bar (Page 1)', () => {
      cy.get('aspect-audio').should('have.length.at.least', 1);
      cy.get('aspect-audio').first()
        .find('aspect-media-player-control-bar')
        .should('exist');
    });

    it('has an enabled play button (Page 1)', () => {
      cy.get('aspect-audio').first()
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .should('not.be.disabled');
    });

    it('has a progress bar (Page 1)', () => {
      cy.get('aspect-audio').first()
        .find('mat-slider')
        .should('exist');
    });

    it('has a mute/volume icon (Page 1)', () => {
      cy.get('aspect-audio').first()
        .find('mat-icon').contains('volume_up')
        .should('exist');
    });

    // The audio lasts 1.54 s. Counted in steps of 0.6 s its dot stopped at 78 % (#1831); after its last run
    // it rests at the end with nothing left to play (#1835).
    it('moves the progress bar to the end and keeps it there after the last run (Page 1)', () => {
      cy.get('aspect-audio').first()
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .click({ force: true });
      cy.get('aspect-audio').first()
        .find('aspect-media-player-control-bar button.control-button')
        .first({ timeout: 15000 })
        .should('be.disabled');

      cy.get('aspect-audio').first()
        .find('mat-slider.duration input')
        .should($input => expect($input.val()).to.equal($input.attr('max')));
      cy.get('aspect-audio').first()
        .find('aspect-media-player-control-bar .time')
        .should($time => expect($time.text().trim()).to.equal('00:00'));
    });

    // ── Page 2 tests ──────────────────────────────────────────────────────
    // The pages stay in the DOM once shown, with the audio of page 1 first: from here on the audio of the
    // page is the visible one.
    it('starts to play and checks that the audio can pause (Page 2)', () => {
      cy.goToPlayerPage(2);
      // Wait for tab animation/switching
      cy.wait(500);
      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .click({ force: true });

      cy.get('aspect-audio:visible')
        .find('mat-icon').contains('pause')
        .click({ force: true });
      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .should('not.have.class', 'active-control')
        .and('not.be.disabled');
    });

    it('plays the audio until it finishes (Page 2)', () => {
      // Play again after pausing
      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .click({ force: true });

      // With default maxRuns=1 the play button is disabled once the run is over.
      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first({ timeout: 15000 })
        .should('be.disabled');
    });

    it('checks that that pause button is unavailable (Page 2)', () => {
      cy.get('aspect-audio:visible')
        .find('mat-icon').contains('pause')
        .should('not.exist');
    });

    // ── Page 3 tests ──────────────────────────────────────────────────────
    it('plays the audio until it finishes (Page 3)', () => {
      cy.goToPlayerPage(3);
      // Wait for tab animation/switching
      cy.wait(500);

      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .click({ force: true });
      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .should('have.class', 'active-control');

      // Wait for the first run to finish
      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first({ timeout: 15000 })
        .should('not.have.class', 'active-control')
        .and('not.be.disabled');
    });

    it('plays the audio a second time and then not again (Page 3)', () => {
      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first()
        .click({ force: true });

      cy.get('aspect-audio:visible')
        .find('aspect-media-player-control-bar button.control-button')
        .first({ timeout: 15000 })
        .should('be.disabled');
    });

    // ── Page 4 tests ──────────────────────────────────────────────────────
    it('verifies disabled control elements (Page 4)', () => {
      cy.goToPlayerPage(4);
      // Wait for page animation/switching
      cy.wait(500);
      cy.get('aspect-audio:visible').should('exist');

      // Progress bar should not exist
      cy.get('aspect-audio:visible')
        .find('mat-slider')
        .should('not.exist');

      // Volume/mute icons/buttons should not exist
      cy.get('aspect-audio:visible')
        .find('mat-icon')
        .contains('volume_up')
        .should('not.exist');
      cy.get('aspect-audio:visible')
        .find('mat-icon')
        .contains('volume_off')
        .should('not.exist');
    });

    // The next unit takes this one down, and its state goes to the host a last time. The audio of page 3 then
    // reported one run less than it had played, and back in the unit it could be played a third time (#1835).
    it('keeps both runs of the audio of page 3 when the next unit starts', () => {
      const reports: { sessionId?: string; runs?: unknown }[] = [];
      cy.window().then(win => {
        const collect = ({ source, data }: MessageEvent): void => {
          const elementCodes = data?.unitState?.dataParts?.elementCodes;
          if (source !== win || data?.type !== 'vopStateChangedNotification' || !elementCodes) return;
          const codes: { id: string, value: unknown }[] = JSON.parse(elementCodes);
          reports.push({ sessionId: data.sessionId, runs: codes.find(code => code.id === 'audio_runs')?.value });
        };
        win.parent.addEventListener('message', collect);
        win.addEventListener('pagehide', () => win.parent.removeEventListener('message', collect));
      });

      cy.fixture('../downloads/audio.json').then(unit => {
        cy.sendStartCommand({ unitDefinition: JSON.stringify(unit), sessionId: 'next-unit' });
      });

      cy.wrap(reports).should(allReports => {
        // The unit left reports while it is taken down, before the next unit reports for the first time.
        expect(allReports.some(report => report.sessionId === 'next-unit'), 'state of the next unit').to.equal(true);
        const unitLeft = allReports.filter(report => report.sessionId !== 'next-unit');
        expect(unitLeft, 'state of the unit left').to.have.length.greaterThan(0);
        expect(unitLeft[unitLeft.length - 1].runs).to.equal(2);
      });
    });
  });
});
