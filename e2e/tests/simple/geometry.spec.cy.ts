import {
  addNewPage, addPostMessageStub, selectFromDropdown, setCheckbox, setExpertMode
} from '../util';
import {
  addGeometryElement,
  interceptDeployGGB,
  visibleAppletParams,
  waitForVisibleGeometry
} from '../helpers/geometry-util';
import { selectOnPage, setDimension } from '../helpers/standard-dimension-properties-util';

describe('Geometry element', { testIsolation: false }, () => {
  beforeEach(() => {
    interceptDeployGGB();
  });

  context('editor', () => {
    before('opens editor', () => {
      cy.openEditor();
      setExpertMode(true);
    });

    it('creates a geometry element with default options (Page 1)', () => {
      addGeometryElement('Normales Geometrie-Element', 'kurven2.ggb', 'geo_default');
    });

    it('creates a geometry element with reset button hidden (Page 2)', () => {
      addNewPage();
      addGeometryElement('Geometrie ohne Reset', 'kurven2.ggb', 'geo_no_reset');
      setCheckbox('Zurücksetzen-Knopf anzeigen');
    });

    it('creates a geometry element with toolbar hidden (Page 3)', () => {
      addNewPage();
      addGeometryElement('Geometrie ohne Toolbar', 'kurven2.ggb', 'geo_toolbar_hidden');
      setCheckbox('Werkzeugleiste anzeigen', false);
    });

    it('creates a geometry element with custom buttons (Page 4)', () => {
      addNewPage();
      addGeometryElement('Geometrie mit Custom Einstellungen', 'kurven2.ggb', 'geo_custom_settings');
      setCheckbox('Zoom-Knöpfe anzeigen', true);
      setCheckbox('Vollbild-Knopf anzeigen', true);
      setCheckbox('Bewegen und Zoom erlauben', true);
    });

    it('creates a geometry element with the input bar shown (Page 5)', () => {
      addNewPage();
      addGeometryElement('Geometrie mit Eingabezeile', 'kurven2.ggb', 'geo_input_bar');
      setCheckbox('Eingabezeile anzeigen', true);
    });

    it('creates a geometry element with a tracked truth value taking over the element\'s status (Page 6)', () => {
      addNewPage();
      addGeometryElement('Geometrie mit Wahrheitswert', 'kurven2.ggb', 'geo_truth_value');
      selectFromDropdown('Bekannte Variablen', 'correct', true);
      cy.get('aspect-ui-element-properties')
        .contains('mat-form-field', 'Bekannte Variablen')
        .should('contain.text', '(1)');
      setCheckbox('„Wert geändert“ des Elements für die Variablen übernehmen', true);
    });

    it('creates a geometry element with a tracked truth value, each variable its own answer (Page 7)', () => {
      addNewPage();
      addGeometryElement('Geometrie mit Wahrheitswert ohne Schalter', 'kurven2.ggb', 'geo_truth_value_plain');
      selectFromDropdown('Bekannte Variablen', 'correct', true);
      cy.get('aspect-ui-element-properties')
        .contains('mat-form-field', 'Bekannte Variablen')
        .should('contain.text', '(1)');
    });

    it('creates a geometry element taller than the window (Page 8)', () => {
      addNewPage();
      addGeometryElement('Hohe Geometrie', 'kurven2.ggb', 'geo_tall');
      // The size fields are only there outside the expert mode. The editor renders every page, so the
      // element of this page is the eighth.
      setExpertMode(false);
      selectOnPage('aspect-geometry', 7);
      setDimension('Höhe', 1200);
      setExpertMode(true);
    });

    after('saves unit definition', () => {
      cy.saveUnit('e2e/downloads/geometry.json');
    });
  });

  context('player', () => {
    before('opens player and loads test unit', () => {
      interceptDeployGGB();
      cy.openPlayer();
      cy.loadUnit('../downloads/geometry.json');
    });

    /** Switches to the page and waits until the geometry element with the given alias is the only one
     * visible. The player slides the new page in while the previous one stays visible. A fixed wait was
     * shorter than that on a busy machine, and the tests then checked the previous page's element (#1789). */
    const goToGeometryPage = (pageIndex: number, alias: string) => {
      cy.goToPlayerPage(pageIndex);
      cy.get(`[data-element-alias="${alias}"] aspect-geometry`, { timeout: 10000 }).should('be.visible');
      cy.get('aspect-geometry:visible').should('have.length', 1);
      waitForVisibleGeometry();
    };

    it('renders a geometry element and has a reset button (Page 1)', () => {
      waitForVisibleGeometry();
      cy.get('aspect-geometry:visible').first().then($el => {
        expect($el.find('button.reset-button').length).to.be.at.least(1);
        expect($el.find('button.reset-button').prop('disabled')).to.equal(false);
      });
      visibleAppletParams().its('showAlgebraInput').should('equal', false);
    });

    it('keeps GeoGebra\'s keyboard inside the applet (Page 1)', () => {
      visibleAppletParams().its('detachKeyboard').should('equal', false);
    });

    // The other way round from pages 3 and 4, so that each setting is checked in both of its values.
    it('hands the default toolbar, buttons and zoom settings to GeoGebra (Page 1)', () => {
      visibleAppletParams().should('include', {
        showToolBar: true, showZoomButtons: false, showFullscreenButton: false, enableShiftDragZoom: false
      });
    });

    it('renders a geometry element without a reset button (Page 2)', () => {
      goToGeometryPage(2, 'geo_no_reset');
      cy.get('aspect-geometry:visible').first().then($el => {
        expect($el.find('button.reset-button').length).to.equal(0);
      });
    });

    it('hands the hidden toolbar to GeoGebra (Page 3)', () => {
      goToGeometryPage(3, 'geo_toolbar_hidden');
      visibleAppletParams().its('showToolBar').should('equal', false);
    });

    it('hands the zoom and fullscreen buttons and shift-drag zoom to GeoGebra (Page 4)', () => {
      goToGeometryPage(4, 'geo_custom_settings');
      visibleAppletParams().should('include', {
        showZoomButtons: true, showFullscreenButton: true, enableShiftDragZoom: true
      });
    });

    it('hands the input bar setting to GeoGebra (Page 5)', () => {
      goToGeometryPage(5, 'geo_input_bar');
      visibleAppletParams().its('showAlgebraInput').should('equal', true);
    });

    const elementWorkedOn = (elementId: string) => Cypress.sinon.match.has(
      'unitState',
      Cypress.sinon.match.has(
        'dataParts',
        Cypress.sinon.match.has('elementCodes', Cypress.sinon.match(`{"id":"${elementId}","status":"VALUE_CHANGED"`))
      )
    );

    // Both parts from one notification: the element has been worked on, and the truth value is in the
    // given status. Without the first part, the notification sent on entering the page would satisfy
    // the check for DISPLAYED on its own.
    const variableCode = (elementId: string, status: string) => Cypress.sinon.match.has(
      'unitState',
      Cypress.sinon.match.has(
        'dataParts',
        Cypress.sinon.match.has('elementCodes', Cypress.sinon.match(`{"id":"${elementId}","status":"VALUE_CHANGED"`))
          .and(Cypress.sinon.match.has('geometryVariableCodes', Cypress.sinon.match(
            `{"id":"${elementId}_correct","status":"${status}","value":"correct = false"}`
          )))
      )
    );

    it('counts no click and no zoom, but an edit for the element and every variable (Page 6)', () => {
      goToGeometryPage(6, 'geo_truth_value');
      addPostMessageStub();
      cy.get('aspect-geometry:visible').first().trigger('pointerdown');
      cy.get('aspect-geometry:visible .geogebra-applet').first().invoke('attr', 'id').then(id => {
        // A click, and a zoom that recomputes only what follows the view: no edit, nothing worked on.
        cy.window().its(`ggbListeners.${id}.client`).then(listener => listener());
        cy.window().its(`ggbListeners.${id}.update`).then(listener => listener('viewText'));
        cy.wait(1000);
        cy.get('@postMessage').should('not.be.calledWithMatch', elementWorkedOn('geo_truth_value'));

        // A point moved: the element is worked on, and with the switch the truth value as well,
        // although it stayed false.
        cy.window().its(`ggbListeners.${id}.update`).then(listener => listener('A'));
        cy.get('@postMessage').should('be.calledWithMatch', variableCode('geo_truth_value', 'VALUE_CHANGED'));
      });
    });

    it('leaves a truth value that stayed false displayed without the switch (Page 7)', () => {
      goToGeometryPage(7, 'geo_truth_value_plain');
      addPostMessageStub();
      cy.get('aspect-geometry:visible').first().trigger('pointerdown');
      cy.get('aspect-geometry:visible .geogebra-applet').first().invoke('attr', 'id').then(id => {
        // The same edit as on page 6. The element is worked on, the truth value is an answer of its own.
        cy.window().its(`ggbListeners.${id}.update`).then(listener => listener('A'));
        cy.get('@postMessage').should('be.calledWithMatch', variableCode('geo_truth_value_plain', 'DISPLAYED'));
      });
    });

    it('keeps the page where it is when the drawing is tapped (Page 8)', () => {
      goToGeometryPage(8, 'geo_tall');
      // The element sizes the applet once the page has slid in; until then there is nothing to scroll.
      cy.get('aspect-geometry:visible .geogebra-applet').first().should($applet => {
        const windowHeight = $applet.closest('.page-container')[0].clientHeight;
        expect($applet[0].offsetHeight, 'applet taller than the window').to.be.greaterThan(windowHeight);
      });
      // The top of the applet in view, its bottom far below the window.
      cy.get('aspect-geometry:visible .geogebra-applet').first().scrollIntoView();
      cy.get('aspect-geometry:visible .geogebra-applet').first().closest('.page-container').then($page => {
        const scrollTop = $page.scrollTop();
        expect(scrollTop, 'page scrolled to the applet').to.be.greaterThan(0);
        // Near the top, inside the visible part: the centre of the canvas lies below the window.
        cy.get('aspect-geometry:visible canvas').first().trigger('pointerdown', 'top', { scrollBehavior: false });
        cy.focused().should('match', 'canvas');
        cy.wrap($page).invoke('scrollTop').should('equal', scrollTop);
      });
    });
  });

  context('player without the GeoGebra package', () => {
    it('tells the host which address GeoGebra could not be loaded from', () => {
      // What a host answers when it does not provide the package: a 404 with a JSON body. Defined
      // after the mock of the beforeEach hook, so it is the one that answers.
      cy.intercept('**/deployggb.js', {
        statusCode: 404,
        headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff' },
        body: { message: 'Not Found' }
      });
      // A fresh page: GeoGebra is loaded once per application, and the previous context has loaded it.
      cy.openPlayer();
      addPostMessageStub();
      cy.loadUnit('../downloads/geometry.json');
      cy.get('@postMessage').should('be.calledWithMatch', {
        type: 'vopRuntimeErrorNotification',
        code: 'GEOGEBRA_NOT_LOADING',
        message: Cypress.sinon.match(/could not be loaded from ".*\/GeoGebra\/GeoGebra\/deployggb\.js"/)
      });
    });
  });
});
