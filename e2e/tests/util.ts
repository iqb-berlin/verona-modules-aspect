export function addPage() {
  cy.contains('add').click();
}

export function addNewPage() {
  cy.contains('button', 'Neue Seite').click();
}

export function navigateToPage(pageIndex: number) {
  cy.contains(`Seite ${pageIndex}`).click();
}

export function addElement(element: string, expansionPanel?: string, id?: string): void {
  // Check if expansion panel is already open; this is important for non-isolated tests
  if (expansionPanel) {
    cy.contains('mat-expansion-panel', expansionPanel).then(expansionPanelElement => {
      if (!expansionPanelElement.hasClass('mat-expanded')) {
        cy.contains(expansionPanel).click();
      }
    });
  }
  cy.contains('button', element).click();
  if (id !== undefined) {
    setID(id);
  }
}

export function addTextField(label: string): void {
  addElement('Eingabefeld');
  setPreferencesElement(label);
}

export function addTextElement(text: string): void {
  addElement('Text');
  cy.get('aspect-ui-element-properties')
    .contains('edit').click();
  cy.get('.ProseMirror p').clear();
  cy.get('.ProseMirror p').type(text);
  cy.contains('Speichern').click();
}

export function setID(id: string): void {
  cy.get('aspect-ui-element-properties')
    .contains('mat-form-field', 'ID').find('input')
    .clear()
    .type(id);
}

export function addOption(optionName: string, fieldsetLabel: string = 'Optionen'): void {
  cy.contains('fieldset', fieldsetLabel)
    .contains('mat-form-field', 'Neue Option')
    .find('textarea')
    .clear()
    .type(`${optionName}{enter}`);
}

export function setLabelText(labelText: string): void {
  cy.contains('fieldset', 'Eingabeelement')
    .contains('div', 'Beschriftung').find('textarea')
    .clear()
    .type(labelText);
}

export function checkboxInput(labelText: string): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy.get('aspect-ui-element-properties')
    .contains('mat-checkbox', labelText)
    .find('[type="checkbox"]');
}

/**
 * Without `checked` this toggles, which is what most callers want. Pass `checked` wherever the
 * test depends on the resulting state rather than on the change: a blind toggle silently inverts
 * its meaning as soon as the element default behind the box moves (#1235).
 */
export function setCheckbox(labelText: string, checked?: boolean): void {
  checkboxInput(labelText).then($box => {
    /* The state is read from a snapshot, so the click has to query again rather than wrap it: the
       properties panel re-renders on every model update, and a click on the detached element of a
       previous render fails. */
    if (checked === undefined || $box.is(':checked') !== checked) checkboxInput(labelText).click();
  });
}

export function selectFromDropdown(dropdownName: string, optionName: string, closeOverlay: boolean = false) {
  cy.get('aspect-ui-element-properties')
    .contains('mat-form-field', dropdownName).find('mat-select').click();
  // Anchored so that 'row' does not match 'rowCount', but tolerant of the whitespace around the
  // option text: whether the mat-option's content sits on its own line is a matter of template
  // formatting, not of what the option says.
  cy.get('.cdk-overlay-container')
    .contains('mat-option', new RegExp(`^\\s*${optionName}\\s*$`)).click({ force: true });
  if (closeOverlay) cy.get('body').click();
}

export function addPostMessageStub() {
  const postMessageStub = cy.stub().as('postMessage');
  cy.window().then(window => {
    window.parent.addEventListener('message', e => {
      postMessageStub(e.data);
    });
  });
}

/* The value goes into a RegExp source as it is written here, which matches how numbers and booleans
   appear in the payload; a string would need its quotes and its escaping. */
export function assertValueChanged(id: string, value: number | boolean): void {
  const regex = new RegExp(
    `\\{"id":"${id}","status":"VALUE_CHANGED","value":${value}\\}`
  );

  cy.get('@postMessage')
    .should('be.calledWithMatch',
            Cypress.sinon.match.has('unitState',
                                    Cypress.sinon.match.has(
                                      'dataParts', Cypress.sinon.match.has('elementCodes',
                                                                           Cypress.sinon.match(regex))
                                    )));
}
// alternative without 'has'
// -------------------------
// cy.get('@postMessage')
//   .should('be.calledWithMatch',
//     Cypress.sinon.match({
//       type: 'vopStateChangedNotification',
//       unitState: Cypress.sinon.match({
//         dataParts: Cypress.sinon.match({
//           elementCodes: Cypress.sinon.match('{"id":"dropdown_2","value":2,"status":"VALUE_CHANGED"}')
//         })
//       })
//     }));

export function setPreferencesElement(
  label: string, settings?: { readOnly?: boolean, required?: boolean, id?: string }
): void {
  cy.contains('mat-form-field', 'Beschriftung')
    .find('textarea')
    .clear()
    .type(label);
  if (settings?.readOnly) setCheckbox('Schreibschutz');
  if (settings?.required) setCheckbox('Pflichtfeld');
  if (settings?.id) setID(settings.id);
}

export function addElementHover(element: string, option: string, expansionPanel?: string) {
  if (expansionPanel) {
    cy.contains('mat-expansion-panel', expansionPanel).then(expansionPanelElement => {
      if (!expansionPanelElement.hasClass('mat-expanded')) {
        cy.contains(expansionPanel).click();
      }
    });
  }
  cy.get('aspect-ui-element-toolbox').within(() => {
    cy.get('button').then($buttons => {
      const optionButton = $buttons
        .filter((i, btn) => btn.innerText.trim() === option && (btn as HTMLElement).offsetParent !== null);
      if (optionButton.length > 0) {
        cy.wrap(optionButton).click();
      } else {
        cy.contains('button', element).trigger('mouseover');
        cy.contains('button', option).click();
      }
    });
  });
  cy.get('aspect-ui-element-toolbox').trigger('mouseleave');
}

export function setPageConfig(pageNumber: number, settings?: Record<string, boolean>) {
  cy.get('button:contains("more_vert")').eq(pageNumber - 1).click();
  if (settings?.alwaysVisible) {
    cy.contains('label', 'Seite dauerhaft sichtbar').click();
  }

  if (settings?.appareancePartial) cy.contains('mat-checkbox', 'Seitenbreite begrenzen').click({ force: true });
}

export function clickTabAssistant() {
  cy.contains('mat-icon', 'bookmarks').click();
}

export function submitDialog() {
  cy.get('mat-dialog-container').contains('button', 'Bestätigen').click();
}

export function clickButtonDialog(buttonName: string) {
  cy.get('mat-dialog-container').contains('button', buttonName).click();
  cy.get('mat-dialog-container').should('not.exist');
}

export function editText(newText: string) {
  cy.get('mat-dialog-container').find('.input1 .ProseMirror p').first().type(`{selectall}{backspace}${newText}`);
  clickButtonDialog('Bestätigen');
}

export function selectRadioOption(option: string) {
  cy.contains('mat-radio-button', option).find('input').click();
}

export function addNewSection() {
  cy.contains('button', 'Neuer Abschnitt').click();
}

export function setExpertMode(enable: boolean) {
  cy.get('[data-cy="extras-menu"]').click();
  cy.get('.cdk-overlay-container').should('be.visible');
  cy.contains('mat-checkbox', 'Erweiterter Modus').then($checkbox => {
    const isChecked = $checkbox.hasClass('mat-mdc-checkbox-checked') ||
                      $checkbox.hasClass('mat-checkbox-checked') ||
                      $checkbox.find('input').is(':checked');
    if (isChecked !== enable) {
      cy.wrap($checkbox).click();
    }
  });
  cy.get('body').type('{esc}');
  cy.get('.cdk-overlay-backdrop').should('not.exist');
}

export function setSectionDynamicLayout(enable: boolean, which: 'first' | 'last' = 'first') {
  const sectionView = () => (which === 'last' ?
    cy.get('aspect-editor-section-view').last() :
    cy.get('aspect-editor-section-view').first());

  sectionView().scrollIntoView().click({ force: true });
  sectionView()
    .find('mat-icon').contains('space_dashboard')
    .click({ force: true });

  cy.get('.cdk-overlay-container').should('be.visible');
  cy.wait(500);
  cy.contains('mat-checkbox', 'dynamisches Layout').then($checkbox => {
    const isChecked = $checkbox.hasClass('mat-mdc-checkbox-checked') ||
                      $checkbox.hasClass('mat-checkbox-checked') ||
                      $checkbox.find('input').is(':checked');
    if (isChecked !== enable) {
      cy.log(`Toggling dynamic layout to ${enable}`);
      cy.wrap($checkbox).find('input').click({ force: true });
    }
  });
  cy.get('body').type('{esc}');
  cy.wait(500);
  cy.get('.cdk-overlay-backdrop').should('not.exist');
}

export function switchToElementTab() {
  cy.get('.mat-mdc-tab').contains('mat-icon', 'bookmark').click({ force: true });
}

export function switchToPositionTab() {
  cy.get('aspect-element-properties')
    .contains('.mat-mdc-tab', 'format_shapes')
    .click();
  cy.get('aspect-element-properties')
    .contains('.mat-mdc-tab', 'format_shapes')
    .should('have.attr', 'aria-selected', 'true');
  cy.get('aspect-position-and-dimension-properties').should('be.visible');
}

export function setDimensionValue(label: string, value: number | string) {
  cy.contains('mat-form-field', label).find('input').clear().type(`${value}{enter}`);
}

export function selectElement(text: string) {
  cy.get('aspect-editor-page-view').contains(text).click({ force: true });
}

export function uploadFile(fileName: string) {
  // Use .last() because each stubFileInput call and click might append a new input to the body
  cy.get('input[type=file]', { timeout: 5000 }).last()
    .selectFile(`example_data/media/${fileName}`, {
      action: 'select',
      force: true
    });
}

/**
 * Uploads an audio file and saves it from the import dialog that every audio upload opens (#1688). The
 * save button is enabled once the first conversion is done, which takes a moment in the browser.
 * Addressed by the dialog's own selector: in the drop list and the assistant, it opens over a dialog
 * that has a save button of its own.
 */
export function uploadAudio(fileName: string) {
  uploadFile(fileName);
  cy.get('aspect-audio-import-dialog .save-button', { timeout: 15000 }).should('not.be.disabled').click();
  cy.get('aspect-audio-import-dialog').should('not.exist');
}

export function addMediaElement(type: 'Audio' | 'Video', title: string, filename: string, id: string): void {
  addTextElement(title);
  cy.stubFileInput();
  addElement(type, 'Medium');
  if (type === 'Audio') {
    uploadAudio(filename);
  } else {
    uploadFile(filename);
  }
  // Wait for the element to be added to the canvas
  cy.get('aspect-ui-element-properties').should('be.visible');
  setID(id);
}

export function selectPageEditor(page: string) {
  cy.get('mat-tab-group').contains(`Seite ${page}`).click({ force: true });
}

/* `invoke('attr', ...)` is typed `string | undefined`, and every caller here needs the value. A list
   without its alias is a spec looking at the wrong element, so it says so instead of handing
   `undefined` on to a drag helper. */
export function requireAttr(value: string | undefined): string {
  if (value === undefined) throw new Error('Das erwartete Attribut fehlt am Element');
  return value;
}

/**
 * Selects the paragraph `$p` in a text editor, as a drag across it would. It waits for the next animation
 * frame first: a toolbar button that hands the focus back to the editor, such as a list, does so in a frame
 * of tiptap's, and ProseMirror then writes the selection it still holds into the page. A selection made
 * before that frame was overwritten by the previous one (#1813). Frames run in the order they were asked
 * for, so the one asked for here, once the commands before it have run, comes after the editor's.
 */
export function selectParagraphElement($p: JQuery<HTMLElement>): void {
  const win = $p[0].ownerDocument.defaultView;
  if (!win) throw new Error('Das Element gehört zu keinem Fenster');
  cy.wrap(null, { log: false })
    .then(() => new Cypress.Promise<void>(resolve => {
      win.requestAnimationFrame(() => resolve());
    }))
    .then(() => selectParagraphNow($p[0], win));
}

function selectParagraphNow(el: HTMLElement, win: Window): void {
  const doc = el.ownerDocument;
  const rect = el.getBoundingClientRect();

  const startX = rect.left + 1;
  const startY = rect.top + rect.height / 2;
  const endX = rect.right - 1;
  const endY = rect.top + rect.height / 2;

  const eventOpts = (x: number, y: number) => ({
    bubbles: true,
    cancelable: true,
    view: win,
    clientX: x,
    clientY: y,
    buttons: 1
  });

  el.dispatchEvent(new PointerEvent('pointerdown', eventOpts(startX, startY)));
  el.dispatchEvent(new MouseEvent('mousedown', eventOpts(startX, startY)));

  const range = doc.createRange();
  range.selectNodeContents(el);
  const sel = win.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);

  el.dispatchEvent(new PointerEvent('pointermove', eventOpts(endX, endY)));
  el.dispatchEvent(new MouseEvent('mousemove', eventOpts(endX, endY)));
  el.dispatchEvent(new PointerEvent('pointerup', eventOpts(endX, endY)));
  el.dispatchEvent(new MouseEvent('mouseup', eventOpts(endX, endY)));
}

/**
 * Tab on the list item with this text in the open text editor. `type` has no key for it, a `\t` in the
 * text arrives as a character, so the keydown goes straight to ProseMirror, where its keymap listens.
 */
export function pressTabInListItem(text: string): void {
  cy.contains('mat-dialog-container .ProseMirror li p', text)
    .type('{end}')
    .trigger('keydown', { key: 'Tab', keyCode: 9 });
}

export function editElementConfigDialog(): void {
  cy.get('aspect-ui-element-properties')
    .contains('button', 'Medienoptionen anpassen')
    .click();
  cy.get('mat-dialog-container').should('be.visible');
}

export function setDialogField(label: string, value: number): void {
  cy.get('mat-dialog-container')
    .contains('mat-form-field', label)
    .find('input')
    .clear()
    .type(`${value}{enter}`)
    .blur();
}

export function setDialogCheckbox(label: string, checked?: boolean): void {
  cy.get('mat-dialog-container')
    .contains('mat-checkbox', label)
    .then($matCheckbox => {
      const isChecked = $matCheckbox.hasClass('mat-mdc-checkbox-checked') ||
                        $matCheckbox.hasClass('mat-checkbox-checked') ||
                        $matCheckbox.find('input').is(':checked');
      if (checked === undefined || isChecked !== checked) {
        cy.wrap($matCheckbox).find('input').click({ force: true });
      }
    });
}

/** The visible layer of the formula keyboard. */
export const VISIBLE_KEYBOARD_LAYER = '.math-keyboard-container .MLK__layer.is-visible';

/** What mathlive keeps of a key's definition, as far as the tests ask for it. */
export interface KeycapDefinition {
  label?: string;
  latex?: string;
  insert?: string;
  command?: unknown;
}

/**
 * The key of the visible layer of the formula keyboard whose definition matches, waited for like any other
 * element. Found through mathlive's keycap definitions, because the rendered key carries only a generated id.
 * Keys with a command, such as backspace, are drawn as `.action`, the others as `.MLK__keycap`.
 */
export function keycapWith(
  description: string, matches: (definition: KeycapDefinition) => boolean
): Cypress.Chainable<JQuery<HTMLElement>> {
  return cy.window().then(win => {
    const keyboard = (win as unknown as {
      mathVirtualKeyboard: { getKeycap(id: string): KeycapDefinition | undefined }
    }).mathVirtualKeyboard;
    const isMatch = (element: HTMLElement): boolean => {
      const definition = keyboard.getKeycap(element.id);
      return definition !== undefined && matches(definition);
    };
    return cy.get<HTMLElement>(`${VISIBLE_KEYBOARD_LAYER} :is(.MLK__keycap, .action)[id]`)
      .should($keycaps => {
        expect(Array.from($keycaps).some(isMatch), description).to.equal(true);
      })
      .then($keycaps => Cypress.$(Array.from($keycaps).find(isMatch) as HTMLElement));
  });
}

/** Presses a key of the formula keyboard as a finger or the mouse does. */
export function pressKeycap(keycap: Cypress.Chainable<JQuery<HTMLElement>>): void {
  keycap
    .trigger('pointerdown', { button: 0 })
    .trigger('pointerup', { button: 0 });
}
