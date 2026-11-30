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

/**
 * What decided the bitrate of an imported audio: the quality `tier` as configured, the tighter
 * `source` it was lowered to, or the `minimum` a still tighter source was raised to.
 */
export type AudioBitrateLimit = 'tier' | 'source' | 'minimum';

/** What `AudioTranscoder.encode` needs besides the author's options: facts about the file, and control. */
export interface AudioEncodeContext {
  /** The bitrate of the source file in bits per second. Lowers the tier when given, see `AudioBitrate`. */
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
  /** The bitrate the encoder aimed at, in bits per second -- an average, since it encodes with a variable one. */
  bitrate: number;
  /** What decided `bitrate`, which the import dialog tells the author when it was not the tier. */
  bitrateLimit: AudioBitrateLimit;
}
