import { Inject, Injectable, DOCUMENT } from '@angular/core';

/**
 * The player's own Verona metadata, read once from the `meta_data` script block in its HTML file, plus
 * where the player looks for the files a unit refers to.
 */
@Injectable({
  providedIn: 'root'
})
export class MetaDataService {
  /**
   * The block's text, read in the constructor: the player API wants it as it is, not the object it
   * describes. Stays undefined if the document carries no such block.
   */
  playerMetadata: string | undefined;
  /** What the host offered as `directDownloadUrl` in the player config, if it offered one. */
  resourceURL: string | undefined;

  constructor(@Inject(DOCUMENT) private document: Document) {
    this.playerMetadata = document.getElementById('meta_data')?.textContent || undefined;
  }

  /** Where to load a unit's files from: what the host named, or the player's own `assets` folder. */
  getResourceURL(): string {
    return this.resourceURL || 'assets';
  }
}
