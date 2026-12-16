export { };

/* The player options the suite passes to a vopStartCommand. e2e holds no imports from projects/,
   so the ones it sets are named here. */
export interface PlayerConfigOptions {
  pagingMode?: 'SEPARATE' | 'BUTTONS' | 'CONCAT_SCROLL' | 'CONCAT_SCROLL_SNAP';
  printMode?: 'OFF' | 'ON' | 'ON_WITH_IDS';
  logPolicy?: 'LEAN' | 'RICH' | 'DEBUG' | 'DISABLED';
  enabledNavigationTargets?: ('NEXT' | 'PREVIOUS' | 'FIRST' | 'LAST' | 'END')[];
}

/** The members of a vopStartCommand the suite sends; `sendStartCommand` adds the type. */
export interface VopStartCommandMessage {
  unitDefinition: string;
  sessionId?: string;
  playerConfig?: PlayerConfigOptions;
  unitState?: { dataParts: Record<string, string> };
}

declare global {
  // Cypress declares Chainable inside a namespace, so augmenting it needs one too.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Cypress {
    interface Chainable {
      loadUnit(value: string): Chainable<JQuery<HTMLElement>>;
      sendStartCommand(startCommand: VopStartCommandMessage): Chainable<void>;
      sendEditorStartCommand(unitDefinition: string): Chainable<void>;
      saveUnit(filepath?: string): Chainable<JQuery<HTMLElement>>;
      openPlayer(): Chainable<JQuery<HTMLElement>>;
      openEditor(): Chainable<JQuery<HTMLElement>>;
      switchToTabbedViewMode(): Chainable<JQuery<HTMLElement>>;
      getByAlias(alias: string): Chainable<JQuery<HTMLElement>>;
      getElementByAlias(alias: string): Chainable<JQuery<HTMLElement>>;
      clickOutside(): Chainable<JQuery<HTMLElement>>;
      getElement(elementType: string, label?: string): Chainable<JQuery<HTMLElement>>;
      goToPlayerPage(pageIndex: number): Chainable<JQuery<HTMLElement>>;
      stubFileInput(): Chainable<void>;
      loadUnitWithPrintMode(filename: string, printMode: 'OFF' | 'ON' | 'ON_WITH_IDS'): Chainable<void>;
      loadUnitWithOptions(filename: string, playerConfig: PlayerConfigOptions): Chainable<void>;
    }
  }
}
