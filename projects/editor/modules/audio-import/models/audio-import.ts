/**
 * How the channels of an imported audio are decided: `auto` lets the signal decide whether it is
 * mono, the other two force the count.
 */
export type AudioChannelMode = 'auto' | 'mono' | 'stereo';

/**
 * The qualities of the import, from the lowest bitrate to the highest: two tiers of a fixed bitrate
 * each, set in `AUDIO_IMPORT_CONFIG`, and two that follow the bitrate of the source file -- `source`
 * below the lower tier, `max` above the higher one, see `AudioBitrate`.
 */
export type AudioQuality = 'source' | 'standard' | 'high' | 'max';

/** The qualities in their order, from the lowest bitrate to the highest. */
export const AUDIO_QUALITIES: readonly AudioQuality[] = ['source', 'standard', 'high', 'max'];

/**
 * Whether an audio already in the unit can go through the import dialog again, see
 * `AudioTranscoder.adjustability`: it can, it is already in the format of the import, or it is not a base64
 * data URL whose bytes could be read.
 */
export type AudioAdjustability = 'adjustable' | 'converted' | 'unreadable';

/** The qualities of a fixed bitrate. */
export type AudioTier = 'standard' | 'high';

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
  /** Size of the file the author picked, or of the audio already in the unit, in bytes. */
  originalSize: number;
  /**
   * Whether the audio is already in the unit rather than picked from disk (#1784). Saving then replaces
   * it, and the dialog says what that costs.
   */
  isEmbedded: boolean;
}

/** What `AudioTranscoder.encode` needs besides the author's options: facts about the file, and control. */
export interface AudioEncodeContext {
  /**
   * The bitrate of the source file in bits per second. Without it every tier is open, `source` is not
   * offered and `max` is the ceiling of the format.
   */
  sourceBitrate?: number;
  /** Stops an encoding nobody waits for any more. */
  signal?: AbortSignal;
}

/** An imported audio after encoding. */
export interface EncodedAudio {
  /** The audio as a base64 data URL, which is what the unit stores as `src`. */
  content: string;
  channelCount: 1 | 2;
  /**
   * The quality the audio was encoded with, which is the requested one only where that was open: one
   * that is not gives way, see `AudioBitrate.choose`.
   */
  quality: AudioQuality;
  /**
   * The bitrate of every quality for this source at this channel count, `null` for one that is not open:
   * the import dialog locks those, shows `source` only where it is offered, and works out the sizes of
   * the others from this one.
   */
  bitrates: Record<AudioQuality, number | null>;
  /** The bitrate the encoder aimed at, in bits per second -- an average, since it encodes with a variable one. */
  bitrate: number;
  /**
   * Whether `source` was encoded and the source was so tight that the minimum of the format was taken,
   * which the dialog tells the author.
   */
  bitrateAtMinimum: boolean;
}
