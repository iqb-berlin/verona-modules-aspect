/** The file inside a base64 data URL, which is how a unit carries an audio. */
export abstract class DataUrl {
  /**
   * The bytes of a base64 data URL. Decoded here rather than fetched: `fetch` on a data URL is subject
   * to the `connect-src` of the page the editor runs in, and that page is the host's.
   *
   * A loop rather than `Uint8Array.from` with a mapping function, as in `GeoGebraResponse`: the mapping
   * function would be called for every byte of a file that can run to megabytes.
   *
   * Throws for anything that is not a base64 data URL, as `atob` does for a payload that is not base64.
   */
  static bytes(dataUrl: string): ArrayBuffer {
    const header = /^data:[^,]*;base64,/.exec(dataUrl);
    if (!header) throw new Error('Not a base64 data URL.');
    const binary = atob(dataUrl.slice(header[0].length));
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes.buffer;
  }
}
