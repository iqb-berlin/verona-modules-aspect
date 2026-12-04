import { AudioCodec, OutputFormat, WebMOutputFormat } from 'mediabunny';
import { AudioTier } from 'editor/modules/audio-import/models/audio-import';

/** Everything that changes when the target format of the audio import changes. */
export interface AudioImportFormat {
  codec: AudioCodec;
  /** The MIME type of the data URL, which has to match the container. */
  mimeType: string;
  /** A new container format for every encoding: an output may not share one with another. */
  createOutputFormat: () => OutputFormat;
  sampleRate: number;
  /**
   * Bits per second, by quality tier and channel count. The lower tier is the default and has to carry
   * speech with room to spare without spoiling music left on it; the higher one is where Opus, by
   * Xiph's recommendations, stops being audibly different from the original for music. Above it lies
   * only `max`, which advises against itself.
   */
  bitrates: Record<AudioTier, Record<1 | 2, number>>;
  /**
   * The lowest bitrate of the quality `source`, by channel count. Measured in Chromium, the noise
   * floor keeps its level from 16 kbit/s mono and 24 kbit/s stereo on; these leave room for speech.
   */
  minBitrates: Record<1 | 2, number>;
  /**
   * The highest bitrate of the format, by channel count, which the quality `max` reaches for a source
   * wide enough. Opus ends at 510 kbit/s; measured in Chromium, the encoder accepts any bitrate but
   * delivers no more than 256 kbit/s for one channel and 510 for two. Not part of
   * `AudioTranscoder.isSupported`: a browser refusing it loses that one quality and not the whole
   * import.
   */
  maxBitrates: Record<1 | 2, number>;
  /**
   * How much of the source's bitrate the qualities `source` and `max` aim at, see
   * `AudioBitrate.source`. Below one so that the lead-in, the noise floor and the encoder's overshoot
   * still leave the result no larger than the file it came from. Measured in Chromium: 91-95 % of the
   * source for clips of ten seconds; a clip of three seconds stays a few percent above, since half a
   * second of lead-in is a sixth of it.
   */
  sourceBitrateFactor: number;
  /**
   * The same for an audio that is already in the unit (#1784). One, because the share above would
   * take a fifth off every time an audio is adjusted: one imported at Standard would no longer reach
   * Standard, and lose a fifth more with each further adjustment. The price is the encoder's
   * overshoot, which can leave the new file a few percent larger than the one it replaces.
   */
  embeddedSourceBitrateFactor: number;
}

export interface AudioImportConfig {
  format: AudioImportFormat;
  /** The lead-in in seconds and the level of the noise in dBFS RMS, see `AudioNoiseFloor`. */
  noiseFloor: { leadInSeconds: number; levelDb: number };
  /**
   * How far below the signal a part of it has to be to count as nothing a listener hears: the difference
   * of two channels, for them to be the same, and the quieter of two, for it to be silent. Either makes
   * the audio mono, see `AudioChannelCount`.
   */
  monoThresholdDb: number;
  /** The shortest part of an audio the import dialog lets be kept, in seconds. */
  minTrimSeconds: number;
  /** How far a thumb of the trim slider moves in one step, in seconds. */
  trimStepSeconds: number;
}

/**
 * The settings of the audio import.
 *
 * `format` is the one place that decides what imported audios become: Opus in a WebM container, at
 * 48 kHz, with the bitrate of the quality and channel count chosen.
 */
export const AUDIO_IMPORT_CONFIG: AudioImportConfig = {
  format: {
    codec: 'opus',
    mimeType: 'audio/webm',
    createOutputFormat: () => new WebMOutputFormat(),
    sampleRate: 48000,
    bitrates: {
      standard: { 1: 48000, 2: 96000 },
      high: { 1: 64000, 2: 128000 }
    },
    minBitrates: { 1: 24000, 2: 48000 },
    maxBitrates: { 1: 256000, 2: 510000 },
    sourceBitrateFactor: 0.8,
    embeddedSourceBitrateFactor: 1
  },
  noiseFloor: { leadInSeconds: 0.5, levelDb: -70 },
  monoThresholdDb: -40,
  minTrimSeconds: 0.1,
  trimStepSeconds: 0.01
};
