/**
 * How the channels of an imported audio are decided: `auto` lets the signal decide whether it is
 * mono, the other two force the count.
 */
export type AudioChannelMode = 'auto' | 'mono' | 'stereo';

/** The two bitrate tiers of the import; which bitrate each one means is set in `AUDIO_IMPORT_CONFIG`. */
export type AudioQuality = 'standard' | 'high';

/** The part of the decoded audio that is kept, in seconds from its beginning. */
export interface AudioTrimRange {
  start: number;
  end: number;
}

/** What the author decides in the import dialog. */
export interface AudioImportOptions {
  /** Whether the noise floor against swallowed word onsets is laid under the audio. */
  noiseFloor: boolean;
  quality: AudioQuality;
  channelMode: AudioChannelMode;
  trim: AudioTrimRange;
}

/** What the import dialog is opened with. */
export interface AudioImportDialogData {
  /** The file as the browser decoded it, at the sample rate of the target format. */
  decoded: AudioBuffer;
  /** Size of the file the author picked, in bytes. */
  originalSize: number;
}

/** An imported audio after encoding. */
export interface EncodedAudio {
  /** The audio as a base64 data URL, which is what the unit stores as `src`. */
  content: string;
  /** Size of the encoded file in bytes, before the base64 encoding of the data URL. */
  size: number;
  channelCount: 1 | 2;
}
