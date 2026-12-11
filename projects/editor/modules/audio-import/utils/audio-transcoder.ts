import {
  AudioBufferSource, BufferTarget, canEncodeAudio, Output, Quality
} from 'mediabunny';
import { FileService } from 'common/services/file.service';
import {
  AudioAdjustability, AudioEncodeContext, AudioImportOptions, EncodedAudio
} from 'editor/modules/audio-import/models/audio-import';
import { AUDIO_IMPORT_CONFIG } from 'editor/modules/audio-import/audio-import-config';
import { AudioChannelCount } from 'editor/modules/audio-import/utils/audio-channel-count';
import { AudioNoiseFloor } from 'editor/modules/audio-import/utils/audio-noise-floor';
import { AudioTrim } from 'editor/modules/audio-import/utils/audio-trim';
import { AudioBitrate } from 'editor/modules/audio-import/utils/audio-bitrate';

/**
 * Turns an audio file of whatever format into the one format units store: decoded by the browser,
 * cut to the part the author keeps, mixed to the channel count it needs, given its noise floor and
 * encoded anew.
 *
 * Every file is encoded anew, also one that is already in the target format: the header of the
 * result is then the encoder's and not whatever an author's tools wrote, and the player cannot play
 * an audio whose duration it cannot read.
 *
 * The browser does the decoding, resampling, mixing and the encoding itself; Mediabunny writes the
 * container, which no browser API does.
 */
export abstract class AudioTranscoder {
  /**
   * Whether the browser can encode the target format at all, which not every browser's WebCodecs can.
   * Asked at the higher tier, which every import can fall back to; the ceiling of `max` is left out,
   * so that a browser refusing it loses that one quality and not the whole import.
   */
  static async isSupported(): Promise<boolean> {
    const { codec, sampleRate, bitrates } = AUDIO_IMPORT_CONFIG.format;
    const checks = ([1, 2] as const).map(numberOfChannels => canEncodeAudio(codec, {
      numberOfChannels, sampleRate, quality: new Quality({ bitrate: bitrates.high[numberOfChannels] })
    }));
    return (await Promise.all(checks)).every(supported => supported);
  }

  /**
   * Whether an audio that is already in the unit can be put through the import dialog again (#1784): a
   * base64 data URL whose type is not the target format. An audio in the target format came out of this
   * import, as a rule, and encoding it again would only lose quality -- and add a second noise floor and
   * lead-in where the first import gave it one. The type is all that is asked, so a WebM from elsewhere
   * counts as converted too. Anything that is not a base64 data URL with a type, an address among them,
   * carries no bytes to read.
   */
  static adjustability(dataUrl: string | null | undefined): AudioAdjustability {
    const type = dataUrl?.match(/^data:([^;,]+)[^,]*;base64,/)?.[1];
    if (type === undefined) return 'unreadable';
    return type.toLowerCase() === AUDIO_IMPORT_CONFIG.format.mimeType ? 'converted' : 'adjustable';
  }

  /**
   * Whether stereo is worth keeping for this audio. `encode` cannot make stereo of a single channel, nor
   * of a channel count Web Audio has no speaker layout for: those are averaged into mono whatever the
   * options say. And two channels that carry the same signal, as `AudioChannelCount` judges it, would
   * only cost twice the bitrate for nothing a listener can hear; two of which one is silent would reach
   * only one ear. The import dialog asks this to offer stereo only where choosing it changes something
   * a listener wants.
   */
  static offersStereo(audio: AudioBuffer): boolean {
    return audio.numberOfChannels >= 2 && AudioTranscoder.hasSpeakerLayout(audio) &&
      AudioChannelCount.resolve(AudioTranscoder.channelData(audio), 'auto', AUDIO_IMPORT_CONFIG.monoThresholdDb) === 2;
  }

  /**
   * The file decoded and resampled to the sample rate of the target format. Rejects what the browser
   * cannot decode, and a file without samples.
   *
   * The browser detaches `data` while decoding it, so its size has to be read before.
   */
  static async decode(data: ArrayBuffer): Promise<AudioBuffer> {
    const { sampleRate } = AUDIO_IMPORT_CONFIG.format;
    const decoded = await new OfflineAudioContext({ numberOfChannels: 1, length: 1, sampleRate }).decodeAudioData(data);
    if (decoded.length === 0) throw new Error('The file contains no audio samples.');
    return decoded;
  }

  /**
   * The decoded audio encoded with the options of the import dialog.
   *
   * With a `sourceBitrate` a tier above the source is not open, `source` is offered below the lower
   * tier, and `max` follows the source; a quality that is not open gives way to one that is, see
   * `AudioBitrate.choose`. Which qualities are open depends on the channel count, so it is decided here,
   * after it.
   *
   * `signal` stops an encoding nobody waits for any more, and with it the encoder: the import dialog
   * starts a new one on every change of its options and must not leave the old ones running. An
   * aborted encoding rejects with the signal's reason. A trim range that keeps no sample rejects too.
   */
  static async encode(decoded: AudioBuffer, options: AudioImportOptions,
                      { sourceBitrate, signal }: AudioEncodeContext = {}): Promise<EncodedAudio> {
    const { format, noiseFloor, monoThresholdDb } = AUDIO_IMPORT_CONFIG;
    signal?.throwIfAborted();
    /* Cut first: the lead-in then goes in front of the part that is kept, and nothing that is cut away
       has a say in whether the audio counts as mono. */
    const trimmed = AudioTranscoder.trim(decoded, options.trim.start, options.trim.end);
    const channelCount = AudioTranscoder.hasSpeakerLayout(trimmed) ?
      AudioChannelCount.resolve(AudioTranscoder.channelData(trimmed), options.channelMode, monoThresholdDb) :
      1;
    /* Mixed before the noise is added: averaging two channels of noise of their own would leave the
       noise 3 dB below the level it was made for. A signal on one of two channels only is added to the
       silence beside it rather than averaged with it, which would halve its level. */
    const mixed = channelCount === 1 &&
      AudioChannelCount.hasSilentSide(AudioTranscoder.channelData(trimmed), monoThresholdDb) ?
      AudioTranscoder.fold(trimmed, 1) :
      await AudioTranscoder.mix(trimmed, channelCount);
    signal?.throwIfAborted();
    const audio = options.noiseFloor ?
      AudioTranscoder.toAudioBuffer(AudioNoiseFloor.apply(
        AudioTranscoder.channelData(mixed), mixed.sampleRate, noiseFloor.leadInSeconds, noiseFloor.levelDb
      ), mixed.sampleRate) :
      mixed;
    const source = sourceBitrate === undefined ? null :
      AudioBitrate.source(sourceBitrate, format.minBitrates[channelCount], format.sourceBitrateFactor);
    const {
      quality, bitrate, atMinimum, bitrates
    } = AudioBitrate.choose(options.quality, {
      standard: format.bitrates.standard[channelCount],
      high: format.bitrates.high[channelCount]
    }, format.maxBitrates[channelCount], source);
    const file = await AudioTranscoder.write(audio, bitrate, signal);
    const content = await FileService.readFileAsText(new File([file], 'audio', { type: format.mimeType }), true);
    return {
      content, channelCount, quality, bitrates, bitrate, bitrateAtMinimum: atMinimum
    };
  }

  /**
   * The audio from `start` to `end` in seconds. An `AudioBuffer` cannot be empty, so neither can the
   * range.
   *
   * The audio itself when the range keeps all of it, and otherwise one copy, made by the new buffer
   * from views into the old one: every change of an option encodes again, and a long recording is
   * hundreds of megabytes as samples.
   */
  private static trim(audio: AudioBuffer, start: number, end: number): AudioBuffer {
    const { from, to } = AudioTrim.samples(audio.length, audio.sampleRate, start, end);
    if (from === to) throw new Error('The trim range keeps no audio samples.');
    if (from === 0 && to === audio.length) return audio;
    return AudioTranscoder.toAudioBuffer(
      AudioTranscoder.channelData(audio).map(channel => channel.subarray(from, to)), audio.sampleRate
    );
  }

  /**
   * Whether Web Audio knows how to mix the channels down: it has rules for mono, stereo, quad and 5.1
   * only, and for any other count it would drop the channels beyond the target instead.
   */
  private static hasSpeakerLayout(audio: AudioBuffer): boolean {
    return [1, 2, 4, 6].includes(audio.numberOfChannels);
  }

  /**
   * The audio with `channelCount` channels, mixed down the way Web Audio mixes for speakers -- the
   * average of left and right for mono. A channel layout Web Audio has no rule for is averaged over
   * all channels into mono. The decoded audio itself where it already has that count.
   */
  private static async mix(decoded: AudioBuffer, channelCount: 1 | 2): Promise<AudioBuffer> {
    if (decoded.numberOfChannels === channelCount) return decoded;
    if (!AudioTranscoder.hasSpeakerLayout(decoded)) return AudioTranscoder.fold(decoded, 1 / decoded.numberOfChannels);
    const context = new OfflineAudioContext({
      numberOfChannels: channelCount, length: decoded.length, sampleRate: decoded.sampleRate
    });
    const source = context.createBufferSource();
    source.buffer = decoded;
    source.connect(context.destination);
    source.start();
    return context.startRendering();
  }

  /**
   * All channels added into one, each times `weight`: one over their count averages them, `1` adds them,
   * see `AudioChannelCount.hasSilentSide`.
   */
  private static fold(audio: AudioBuffer, weight: number): AudioBuffer {
    const mono = new AudioBuffer({ numberOfChannels: 1, length: audio.length, sampleRate: audio.sampleRate });
    const target = mono.getChannelData(0);
    AudioTranscoder.channelData(audio).forEach(channel => channel.forEach((sample, i) => {
      target[i] += sample * weight;
    }));
    return mono;
  }

  /**
   * The encoded file. A failed encoding cancels the output, which releases the encoder.
   *
   * An abort cancels the output at once rather than at the next check: `add` hands the whole audio to
   * the encoder in one call, and a cancelled output closes the encoder, which then skips the rest.
   */
  private static async write(audio: AudioBuffer, bitrate: number, signal?: AbortSignal): Promise<ArrayBuffer> {
    const { format } = AUDIO_IMPORT_CONFIG;
    const target = new BufferTarget();
    const output = new Output({ format: format.createOutputFormat(), target });
    const source = new AudioBufferSource({
      codec: format.codec,
      quality: new Quality({ bitrate, bitrateMode: 'variable' })
    });
    output.addAudioTrack(source);
    const cancel = () => output.cancel();
    signal?.addEventListener('abort', cancel, { once: true });
    try {
      await output.start();
      await source.add(audio);
      signal?.throwIfAborted();
      await output.finalize();
    } catch (error) {
      await output.cancel();
      throw signal?.aborted ? signal.reason : error;
    } finally {
      signal?.removeEventListener('abort', cancel);
    }
    if (!target.buffer) throw new Error('The encoded audio is missing after finalizing.');
    return target.buffer;
  }

  private static channelData(audio: AudioBuffer): Float32Array<ArrayBuffer>[] {
    return Array.from({ length: audio.numberOfChannels }, (_, channel) => audio.getChannelData(channel));
  }

  /** `copyToChannel` takes no view of a shared buffer, which is why the channels are typed to a plain one. */
  private static toAudioBuffer(channels: Float32Array<ArrayBuffer>[], sampleRate: number): AudioBuffer {
    const audio = new AudioBuffer({ numberOfChannels: channels.length, length: channels[0].length, sampleRate });
    channels.forEach((samples, channel) => audio.copyToChannel(samples, channel));
    return audio;
  }
}
