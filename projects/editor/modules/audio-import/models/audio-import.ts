/**
 * How the channels of an imported audio are decided: `auto` lets the signal decide whether it is
 * mono, the other two force the count.
 */
export type AudioChannelMode = 'auto' | 'mono' | 'stereo';

/**
 * The qualities of the import: two tiers of a fixed bitrate each, set in `AUDIO_IMPORT_CONFIG`, and
 * `original`, which follows the bitrate of the source file, see `AudioBitrate`.
 */
export type AudioQuality = 'standard' | 'high' | 'original';

/** The qualities of a fixed bitrate. */
export type AudioTier = Exclude<AudioQuality, 'original'>;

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

/** What `AudioTranscoder.encode` needs besides the author's options: facts about the file, and control. */
export interface AudioEncodeContext {
  /** The bitrate of the source file in bits per second. Without it there is no quality `original`. */
  sourceBitrate?: number;
  /** Stops an encoding nobody waits for any more. */
  signal?: AbortSignal;
}

/** An imported audio after encoding. */
export interface EncodedAudio {
  /** The audio as a base64 data URL, which is what the unit stores as `src`. */
  content: string;
  /** Size of the encoded file in bytes, before the base64 encoding of the data URL. */
  size: number;
  channelCount: 1 | 2;
  /**
   * The quality the audio was encoded with, which is the requested one only where that was open: one
   * that is not gives way, see `AudioBitrate.choose`.
   */
  quality: AudioQuality;
  /** Which qualities were open for this source at this channel count, so the import dialog can lock the others. */
  qualities: Record<AudioQuality, boolean>;
  /** The bitrate the encoder aimed at, in bits per second -- an average, since it encodes with a variable one. */
  bitrate: number;
  /** Whether a source tighter than the minimum of the format was raised to it, which the dialog tells the author. */
  bitrateAtMinimum: boolean;
}
