import {
  addElement, addTextElement, setID, setPreferencesElement
} from '../util';

// ─────────────────────────────────────────────────────────────────────────────
// Print module – E2E tests
//
// Three printMode values are tested:
//   'OFF'          → normal interactive player layout (regression check)
//   'ON'           → static print layout, NO element alias labels
//   'ON_WITH_IDS'  → static print layout WITH floating alias labels
// ─────────────────────────────────────────────────────────────────────────────

describe('Print module', { testIsolation: false }, () => {
  // ── Editor ──────────────────────────────────────────────────────────────────
  context('editor', () => {
    before('opens the editor', () => {
      cy.openEditor();
    });

    it('adds a Text element (print-text)', () => {
      addTextElement('Drucktext Beispiel');
      setID('print-text');
    });

    it('adds a Text-field element (print-field)', () => {
      addElement('Eingabefeld');
      setPreferencesElement('Druckfeld');
      setID('print-field');
    });

    it('adds a Checkbox element (print-checkbox)', () => {
      addElement('Kontrollkästchen');
      setID('print-checkbox');
    });

    after('saves the unit definition', () => {
      cy.saveUnit('e2e/downloads/print.json');
    });
  });

  // ── Player: printMode 'OFF' (regression – normal interactive layout) ────────
  context("player: printMode 'OFF' (normal layout)", () => {
    before("opens player and loads unit with printMode 'OFF'", () => {
      cy.openPlayer();
      cy.loadUnitWithPrintMode('../downloads/print.json', 'OFF');
    });

    it('does NOT render the print layout', () => {
      cy.get('aspect-print-layout').should('not.exist');
    });

    it('renders the normal player layout', () => {
      cy.get('aspect-player-layout').should('exist');
    });

    it('renders the text-field in interactive form (mat-form-field)', () => {
      cy.contains('mat-form-field', 'Druckfeld').should('exist');
    });

    it('renders the text content', () => {
      cy.contains('aspect-text', 'Drucktext Beispiel').should('exist');
    });
  });

  // ── Player: printMode 'ON' ───────────────────────────────────────────────────
  context("player: printMode 'ON'", () => {
    before("opens player and loads unit with printMode 'ON'", () => {
      cy.openPlayer();
      cy.loadUnitWithPrintMode('../downloads/print.json', 'ON');
    });

    it('renders the print layout', () => {
      cy.get('aspect-print-layout').should('exist');
    });

    it('does NOT render the interactive player layout', () => {
      cy.get('aspect-player-layout').should('not.exist');
    });

    it('renders at least one print page', () => {
      cy.get('aspect-print-page').should('have.length.at.least', 1);
    });

    it('renders at least one print section', () => {
      cy.get('aspect-print-section').should('have.length.at.least', 1);
    });

    it('renders at least one print element', () => {
      cy.get('aspect-print-element').should('have.length.at.least', 1);
    });

    it('does NOT show floating alias labels (no aspect-print-label)', () => {
      // In mode 'ON' the elementComponents array stays empty, so no labels are emitted
      cy.get('aspect-print-label').should('not.exist');
    });

    it('renders the text content inside the print layout', () => {
      cy.get('aspect-print-layout').contains('Drucktext Beispiel').should('exist');
    });

    it('renders the text-field inside the print layout', () => {
      cy.get('aspect-print-layout').find('aspect-text-field').should('exist');
    });

    it('renders the checkbox inside the print layout', () => {
      cy.get('aspect-print-layout').find('aspect-checkbox').should('exist');
    });

    it('print-element wrappers carry data-element-alias attributes', () => {
      cy.get('aspect-print-element [data-element-alias="print-text"]').should('exist');
      cy.get('aspect-print-element [data-element-alias="print-field"]').should('exist');
      cy.get('aspect-print-element [data-element-alias="print-checkbox"]').should('exist');
    });
  });

  // ── Player: printMode 'ON_WITH_IDS' ─────────────────────────────────────────
  context("player: printMode 'ON_WITH_IDS'", () => {
    before("opens player and loads unit with printMode 'ON_WITH_IDS'", () => {
      cy.openPlayer();
      cy.loadUnitWithPrintMode('../downloads/print.json', 'ON_WITH_IDS');
    });

    it('renders the print layout', () => {
      cy.get('aspect-print-layout').should('exist');
    });

    it('does NOT render the interactive player layout', () => {
      cy.get('aspect-player-layout').should('not.exist');
    });

    it('renders at least one print page', () => {
      cy.get('aspect-print-page').should('have.length.at.least', 1);
    });

    it('shows floating alias labels (aspect-print-label exists)', () => {
      // Labels are rendered via CdkConnectedOverlay and land in .cdk-overlay-container
      cy.get('aspect-print-label', { timeout: 5000 }).should('exist');
    });

    it('floating labels show the alias of the text element', () => {
      cy.get('.cdk-overlay-container').contains('.element-label', 'print-text').should('exist');
    });

    it('floating labels show the alias of the text-field element', () => {
      cy.get('.cdk-overlay-container').contains('.element-label', 'print-field').should('exist');
    });

    it('floating labels show the alias of the checkbox element', () => {
      cy.get('.cdk-overlay-container').contains('.element-label', 'print-checkbox').should('exist');
    });

    it('print-element wrappers carry data-element-alias attributes', () => {
      cy.get('aspect-print-element [data-element-alias="print-text"]').should('exist');
      cy.get('aspect-print-element [data-element-alias="print-field"]').should('exist');
      cy.get('aspect-print-element [data-element-alias="print-checkbox"]').should('exist');
    });

    it('print-element wrappers carry data-element-id attributes', () => {
      cy.get('aspect-print-element [data-element-id]')
        .should('have.length.at.least', 3);
    });
  });
});
