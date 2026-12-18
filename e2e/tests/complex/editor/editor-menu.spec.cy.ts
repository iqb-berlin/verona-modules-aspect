import { addRadioElement } from '../../helpers/radio-util';
import {
  addOption, setPreferencesElement, setExpertMode, addElement, addNewPage, selectPageEditor
} from '../../util';

describe('Editor menu tests', { testIsolation: false }, () => {
  context('editor', () => {
    before('opens an editor and add a basic element', () => {
      cy.openEditor();
      addRadioElement();
      setPreferencesElement('Optionsfelder');
      addOption('Ja');
      addOption('Nein');
      setExpertMode(true);
    });

    it('section-menu: checks the element list', () => {
      cy.get('aspect-section-menu').first().find('mat-icon').contains('list').click({ force: true });
      cy.get('.cdk-overlay-pane').should('be.visible').find('mat-list-item').should('have.length.at.least', 1);
      cy.get('.cdk-overlay-backdrop').click({ force: true, multiple: true });
      cy.wait(500); // wait for menu animation
    });

    it('section-menu: duplicate section', () => {
      cy.get('aspect-section-menu').first().find('mat-icon').contains('control_point_duplicate').click({ force: true });
      cy.get('aspect-editor-section-view').should('have.length', 2);
    });

    it('section-menu: delete section', () => {
      cy.get('aspect-section-menu').eq(1).find('mat-icon').contains('clear').click({ force: true });
      cy.get('mat-dialog-container').contains('button', 'Löschen').click();
      cy.get('aspect-editor-section-view').should('have.length', 1);
    });

    it('section-menu: copy and paste section', () => {
      cy.get('aspect-section-menu').first().find('mat-icon').contains('content_copy').click({ force: true });
      cy.get('aspect-section-menu').first().find('mat-icon').contains('content_paste').click({ force: true });
      cy.get('mat-dialog-container').contains('button', 'Bestätigen').click();
      cy.get('aspect-editor-section-view').should('have.length', 2);
    });

    it('section-menu: move section up', () => {
      cy.contains('button', 'Neuer Abschnitt').click();
      addElement('Kontrollkästchen');
      setPreferencesElement('Käschtle', {});

      cy.get('aspect-editor-section-view')
        .last().should('contain', 'Käschtle');

      cy.get('aspect-section-menu').last().find('mat-icon').contains('north').click({ force: true });

      cy.get('aspect-editor-section-view')
        .last().should('not.contain', 'Käschtle');
      cy.get('aspect-editor-section-view')
        .eq(-2).should('contain', 'Käschtle');
    });

    it('section-menu: manual layout config ', () => {
      cy.get('aspect-section-menu').first().find('mat-icon').contains('space_dashboard').click({ force: true });
      cy.get('.cdk-overlay-pane').should('be.visible').contains('dynamisches Layout');
      cy.get('.cdk-overlay-backdrop').click({ force: true, multiple: true });
      cy.wait(500);
    });

    it('state variable: creates a state variable 1 to value 1', () => {
      cy.contains('Zustandsvariable').click({ force: true });
      cy.get('mat-dialog-container').contains('button', 'add').click();
      cy.get('aspect-state-variable-editor').contains('div', 'Wert').find('input').type('1');
      cy.contains('Speichern').click();
    });

    it('setting-button and menu-button: name their menus in a tooltip', () => {
      cy.get('.mat-mdc-tooltip').should('not.exist');
      cy.get('.unit-settings-button').trigger('mouseenter');
      cy.get('.mat-mdc-tooltip').should('contain.text', 'Aufgaben-Einstellungen');
      cy.get('.unit-settings-button').trigger('mouseleave');
      cy.get('.mat-mdc-tooltip').should('not.exist');
      cy.get('.editor-settings-button').trigger('mouseenter');
      cy.get('.mat-mdc-tooltip').should('contain.text', 'Arbeitsmodus');
      cy.get('.editor-settings-button').trigger('mouseleave');
      cy.get('.mat-mdc-tooltip').should('not.exist');
    });

    it('setting-button: activate the numbering', () => {
      cy.get('button').find('mat-icon').contains('settings').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('Nummerierung aktivieren').click({ force: true });
      cy.get('.numbering-box').should('exist');
      cy.get('.cdk-overlay-backdrop').click({ force: true, multiple: true });
      cy.wait(500);
      // checks that numberings goes until 3
    });

    it('section-menu: deactivate numbering for the first section', () => {
      cy.get('aspect-editor-section-view').eq(0).click();
      cy.get('aspect-section-menu > button').eq(2).click(); // The third button is omit numbering
      // checks that numberings goes until 2
    });

    it('setting-button: line them vertically', () => {
      cy.get('button').find('mat-icon').contains('settings').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('mat-checkbox', 'Nummerierung aktivieren').then($cb => {
        if (!$cb.find('input').is(':checked')) {
          cy.wrap($cb).click();
        }
      });
      cy.get('.cdk-overlay-pane').contains('mat-checkbox', 'vertikale Ausrichtung').then($cb => {
        if (!$cb.find('input').is(':checked')) {
          cy.wrap($cb).click();
        }
      });
      cy.get('.section-wrapper').first().should('have.class', 'column-align');
      cy.get('.cdk-overlay-backdrop').click({ force: true, multiple: true });
      cy.wait(500);
    });

    it('setting-button: show the navigation button to next unit', () => {
      cy.get('button').find('mat-icon').contains('settings').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('Navigationsknopf').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('mat-checkbox', 'Navigationsknopf').find('input').should('be.checked');
      cy.get('.cdk-overlay-backdrop').click({ force: true, multiple: true });
      cy.wait(500);
    });

    it('setting-button: open the list with the element list and check that we four section and two page', () => {
      cy.get('button').filter(':has(mat-icon:contains("add"))').first().click({ force: true });
      addNewPage();
      addElement('Kontrollkästchen');
      setPreferencesElement('Käschtle 2');
      cy.get('button').find('mat-icon').contains('settings').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('Elementliste öffnen').click({ force: true });

      cy.get('mat-dialog-container').should('be.visible').contains('Übersicht Elemente');
      cy.get('mat-dialog-container').contains('th', 'Seite').closest('table').find('td').contains('1');
      cy.get('mat-dialog-container').contains('th', 'Seite').closest('table').find('td').contains('2');

      // Click "ID ändern" button on the row containing "checkbox_2"
      cy.get('mat-dialog-container').contains('checkbox_2')
        .closest('tr')
        .contains('button', 'ID ändern')
        .click();

      cy.get('aspect-id-edit-dialog').should('exist');

      // Type duplicate ID to test validation
      cy.get('aspect-id-edit-dialog').find('input').clear().type('radio_2').blur();
      cy.get('aspect-id-edit-dialog').contains('ID ist bereits vergeben').should('be.visible');
      cy.get('aspect-id-edit-dialog').contains('button', 'Speichern').should('be.disabled');

      // Type valid unique ID and save
      cy.get('aspect-id-edit-dialog').find('input').clear().type('Kaeschtle_unique');
      cy.get('aspect-id-edit-dialog').contains('ID ist bereits vergeben').should('not.exist');
      cy.get('aspect-id-edit-dialog').contains('button', 'Speichern').click();

      // Dialog should be closed and table updated
      cy.get('aspect-id-edit-dialog').should('not.exist');
      cy.get('mat-dialog-container').contains('Kaeschtle_unique').should('exist');

      cy.get('mat-dialog-container').contains('button', 'Schließen').click();
      cy.wait(500);
    });

    it('setting-button: bulk edit, filtering and deleting in OverviewDialogComponent', () => {
      cy.get('button').find('mat-icon').contains('settings').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('Elementliste öffnen').click({ force: true });
      cy.get('mat-dialog-container').should('be.visible').contains('Übersicht Elemente');

      cy.get('mat-dialog-container').contains('mat-form-field', 'Seiten').find('mat-select').click();
      cy.get('.cdk-overlay-container').contains('mat-option', '1').click({ force: true });
      cy.get('body').type('{esc}');

      cy.get('mat-dialog-container').contains('mat-form-field', 'Seiten').find('mat-select').click();
      cy.get('.cdk-overlay-container').contains('button', 'Filter zurücksetzen').click({ force: true });
      cy.get('body').type('{esc}');

      cy.get('mat-dialog-container').contains('mat-form-field', 'Eigenschaft').find('mat-select').click();
      cy.get('.cdk-overlay-container').contains('mat-option', 'Presentation Complete').click({ force: true });

      cy.get('mat-dialog-container').find('.property-edit-control-area mat-checkbox').click();
      cy.get('mat-dialog-container').find('table th mat-checkbox').first().click();
      cy.get('mat-dialog-container').find('fieldset.editable-property-panel button').click();

      cy.get('mat-dialog-container').find('td.mat-column-isRelevantForPresentationComplete mat-icon').first()
        .should('contain.text', 'check');

      // Each label lies within its button: a round icon button cut "Löschen" off (#1869).
      cy.get('mat-dialog-container').find('td.mat-column-actions button').each($button => {
        const button = $button[0];
        const page = button.ownerDocument;
        const label = page.createTreeWalker(button, NodeFilter.SHOW_TEXT, {
          acceptNode: node => (node.textContent?.trim() && !node.parentElement?.closest('mat-icon') ?
            NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
        }).nextNode() as Text;
        const range = page.createRange();
        range.selectNodeContents(label);
        const text = range.getBoundingClientRect();
        const frame = button.getBoundingClientRect();
        expect(text.right, label.textContent ?? '').to.be.at.most(frame.right);
        expect(text.bottom, label.textContent ?? '').to.be.at.most(frame.bottom);
      });
      cy.get('mat-dialog-container').find('td.mat-column-actions button').contains('Löschen').first().click();
      cy.get('aspect-confirmation-dialog').contains('button', 'Löschen').click();

      cy.get('mat-dialog-container').contains('button', 'Schließen').click();
      cy.get('mat-dialog-container').should('not.exist');
    });

    /* The second page has one section only. Filtered on the second section of the first page, the table stayed
       empty when the second page was chosen (#1943); a click on a row left the header checkbox at "all" (#1944). */
    it('setting-button: drops a section the chosen page does not have from the filter, and selects by row', () => {
      cy.get('button').find('mat-icon').contains('settings').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('Elementliste öffnen').click({ force: true });
      cy.get('mat-dialog-container').should('be.visible').contains('Übersicht Elemente');

      cy.get('mat-dialog-container').contains('mat-form-field', 'Abschnitte').find('mat-select').click();
      cy.get('.cdk-overlay-container').contains('mat-option', '2').click({ force: true });
      cy.get('body').type('{esc}');
      cy.get('mat-dialog-container').contains('mat-form-field', 'Seiten').find('mat-select').click();
      cy.get('.cdk-overlay-container').contains('mat-option', '2').click({ force: true });
      cy.get('body').type('{esc}');

      cy.get('mat-dialog-container').contains('Keine Daten vorhanden').should('not.exist');
      cy.get('mat-dialog-container').find('tr.mat-mdc-row').should('have.length', 1);

      cy.get('mat-dialog-container').find('table th mat-checkbox').first().click();
      cy.get('mat-dialog-container').find('table th mat-checkbox input').should('be.checked');
      cy.get('mat-dialog-container').find('tr.mat-mdc-row').first().click();
      cy.get('mat-dialog-container').find('table th mat-checkbox input').should('not.be.checked');

      cy.get('mat-dialog-container').contains('button', 'Schließen').click();
      cy.get('mat-dialog-container').should('not.exist');
    });

    it('section-menu: section insert dialog paste verification', () => {
      cy.get('aspect-section-menu').first().find('mat-icon').contains('content_paste').click({ force: true });
      cy.get('mat-dialog-container').should('be.visible').contains('Seitenabschnitt einfügen');

      cy.contains('mat-radio-button', 'Abschnitt über Zwischenablage einfügen').click({ force: true });

      cy.get('.paste-area').trigger('paste', {
        clipboardData: {
          getData: (type: string) => (type === 'Text' ? 'invalid-json' : '')
        }
      });
      // The state is the symbol in front of the line, not the colour of the text (#1520).
      cy.get('.message-area').should('contain.text', 'Fehler beim Lesen des Abschnitts')
        .find('.message-icon-error').should('exist');

      const validSectionWithDuplicates = {
        gridColumnSizes: [{ value: 1, unit: 'fr' }],
        gridRowSizes: [{ value: 1, unit: 'fr' }],
        height: 400,
        backgroundColor: '#ffffff',
        dynamicPositioning: true,
        autoColumnSize: true,
        autoRowSize: true,
        ignoreNumbering: false,
        visibilityRules: [],
        logicalConnectiveOfRules: 'disjunction',
        visibilityDelay: 0,
        animatedVisibility: false,
        enableReHide: false,
        elements: [
          {
            type: 'radio',
            id: 'radio_1',
            alias: 'radio_1',
            options: []
          }
        ]
      };

      cy.get('.paste-area').trigger('paste', {
        clipboardData: {
          getData: (type: string) => (type === 'Text' ? JSON.stringify(validSectionWithDuplicates) : '')
        }
      });

      cy.get('.message-area').should('contain.text', 'Doppelte IDs festgestellt')
        .find('.message-icon-warning').should('exist');

      cy.get('mat-dialog-container').contains('mat-checkbox', 'Bestehenden Abschnitt ersetzen').find('input')
        .uncheck({ force: true });
      cy.get('mat-dialog-container').contains('button', 'Bestätigen').click();
      cy.get('mat-dialog-container').should('not.exist');
    });

    it('menu-button: deselect side by side view and checks that the tab header has changed', () => {
      // Ensure we are in a known state (Tabbed view)
      cy.get('[data-cy="extras-menu"]').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('mat-checkbox', 'Seitenansicht untereinander').then($cb => {
        if ($cb.find('input').is(':checked')) {
          cy.wrap($cb).click();
        }
      });
      cy.get('body').type('{esc}');
      cy.get('.mat-mdc-tab-labels').find('.mdc-tab').should('contain', 'Seite 1');

      // Toggle to Stacked view
      cy.get('[data-cy="extras-menu"]').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('Seitenansicht untereinander').click({ force: true });
      cy.get('.mat-mdc-tab-labels').find('.mdc-tab').should('contain', 'Seiten'); // Matches "2 Seiten"

      // Revert to Tabbed view for subsequent tests
      cy.get('[data-cy="extras-menu"]').click({ force: true });
      cy.get('.cdk-overlay-pane').contains('Seitenansicht untereinander').click({ force: true });
      cy.get('.mat-mdc-tab-labels').find('.mdc-tab').should('contain', 'Seite 1');

      cy.wait(500);
    });

    it('section-menu: make the first section invisible due to state variable', () => {
      selectPageEditor('1');
      cy.get('aspect-editor-section-view').first().click();
      cy.get('aspect-section-menu').first().find('mat-icon').contains('disabled_visible').click({ force: true });
      cy.get('mat-dialog-container').should('be.visible').find('.add-button').click();
      cy.get('aspect-visibility-rule-editor').find('mat-select').first().click();

      cy.get('.cdk-overlay-pane').contains('mat-option', 'state-variable_1').click();
      // A new rule asks whether there is an answer, without a value (#1718)
      cy.get('aspect-visibility-rule-editor').find('mat-select').eq(1).click();
      cy.get('.cdk-overlay-pane').contains('mat-option', '=').click();
      cy.get('aspect-visibility-rule-editor').contains('mat-form-field', 'Wert').find('input').clear().type('0');

      cy.get('mat-dialog-container').contains('button', 'Speichern').click();
    });

    after('saves unit definition', () => {
      cy.saveUnit('e2e/downloads/section-menu.json');
    });
  });
});
