import { AudioBufferSource, Output } from 'mediabunny';
import { AudioImportOptions } from 'editor/modules/audio-import/models/audio-import';
import { AudioTranscoder } from './audio-transcoder';
import { AudioNoiseFloor } from './audio-noise-floor';

/* These tests encode and decode for real: what the class promises -- a duration the player can read,
   a file it can seek in, a noise floor the codec does not optimise away -- only shows in the file
   the browser's encoder and Mediabunny's container actually produce. That is also why they are
   `async` and not `fakeAsync` (rules.md §7): WebCodecs, Web Audio and the media element answer from
   outside the zone, and virtual time cannot move them. They wait on the browser's own promises and
   events, never on a timer. */
describe('AudioTranscoder', () => {
  const sampleRate = 48000;
  const windowLength = sampleRate / 50;

  const options = (overrides: Partial<AudioImportOptions> = {}): AudioImportOptions => ({
    noiseFloor: true,
    quality: 'standard',
    channelMode: 'auto',
    trim: { start: 0, end: Number.POSITIVE_INFINITY },
    ...overrides
  });

  /* One second of a tone, one second of exact zeros, one second of a tone: the zeros are where a
     missing noise floor would show. Every channel carries the same signal. */
  const toneSilenceTone = (numberOfChannels: number): AudioBuffer => {
    const audio = new AudioBuffer({ numberOfChannels, length: 3 * sampleRate, sampleRate });
    const samples = Float32Array.from(
      { length: 3 * sampleRate },
      (_, i) => (i < sampleRate || i >= 2 * sampleRate ? 0.5 * Math.sin((2 * Math.PI * 440 * i) / sampleRate) : 0)
    );
    Array.from({ length: numberOfChannels }).forEach((_, channel) => audio.copyToChannel(samples, channel));
    return audio;
  };

  /* A 16 bit PCM WAV file, so `decode` gets a real file in a format of its own. */
  const wav = (channels: Float32Array[], rate: number): ArrayBuffer => {
    const length = channels[0].length;
    const view = new DataView(new ArrayBuffer(44 + length * channels.length * 2));
    const text = (offset: number, value: string) => Array.from(value)
      .forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
    text(0, 'RIFF');
    view.setUint32(4, 36 + length * channels.length * 2, true);
    text(8, 'WAVEfmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels.length, true);
    view.setUint32(24, rate, true);
    view.setUint32(28, rate * channels.length * 2, true);
    view.setUint16(32, channels.length * 2, true);
    view.setUint16(34, 16, true);
    text(36, 'data');
    view.setUint32(40, length * channels.length * 2, true);
    Array.from({ length }).forEach((_, i) => channels.forEach((channel, c) => {
      view.setInt16(44 + (i * channels.length + c) * 2, Math.round(channel[i] * 32767), true);
    }));
    return view.buffer;
  };

  /* Decoded independently of the class under test, so a mistake in `decode` cannot hide one in `encode`. */
  const decodeDataUrl = async (dataUrl: string): Promise<AudioBuffer> => {
    const data = await (await fetch(dataUrl)).arrayBuffer();
    return new OfflineAudioContext({ numberOfChannels: 1, length: 1, sampleRate }).decodeAudioData(data);
  };

  const mediaElement = (dataUrl: string): Promise<HTMLAudioElement> => new Promise((resolve, reject) => {
    const audio = new Audio();
    audio.addEventListener('loadedmetadata', () => resolve(audio), { once: true });
    audio.addEventListener('error', () => reject(audio.error), { once: true });
    audio.src = dataUrl;
  });

  const rmsDb = (samples: Float32Array): number => {
    const rms = Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);
    return 20 * Math.log10(rms);
  };

  const silentWindows = (samples: Float32Array): number => Array.from(
    { length: Math.floor(samples.length / windowLength) },
    (_, w) => samples.subarray(w * windowLength, (w + 1) * windowLength)
  ).filter(window => window.every(sample => sample === 0)).length;

  /* The suite runs in Chromium, which has an Opus encoder. */
  it('should report the target format as supported in Chromium', async () => {
    expect(await AudioTranscoder.isSupported()).toBe(true);
  });

  describe('decode', () => {
    it('should resample the file to 48 kHz', async () => {
      const second = Float32Array.from({ length: 44100 }, (_, i) => 0.5 * Math.sin(i / 10));

      const decoded = await AudioTranscoder.decode(wav([second, second], 44100));

      expect(decoded.sampleRate).toBe(sampleRate);
      expect(decoded.numberOfChannels).toBe(2);
      expect(Math.abs(decoded.duration - 1)).toBeLessThan(0.001);
    });

    it('should reject data that is no audio', async () => {
      await expect(AudioTranscoder.decode(new TextEncoder().encode('no audio').buffer)).rejects.toBeDefined();
    });

    it('should reject a file without samples', async () => {
      await expect(AudioTranscoder.decode(wav([new Float32Array(0)], 44100))).rejects.toBeDefined();
    });
  });

  /* Only what the import did not write can go through it again (#1784). */
  describe('isAdjustable', () => {
    it('should accept an audio stored in another format', () => {
      ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'].forEach(type => {
        expect(AudioTranscoder.isAdjustable(`data:${type};base64,AAAA`)).toBe(true);
      });
    });

    it('should refuse an audio already in the format of the import, whatever the parameters or the case', () => {
      expect(AudioTranscoder.isAdjustable('data:audio/webm;base64,AAAA')).toBe(false);
      expect(AudioTranscoder.isAdjustable('data:audio/webm;codecs=opus;base64,AAAA')).toBe(false);
      expect(AudioTranscoder.isAdjustable('data:Audio/WebM;base64,AAAA')).toBe(false);
    });

    /* `adjustEmbeddedAudio` reads the bytes of a base64 data URL, and nothing else carries them. */
    it('should refuse what holds no audio as a base64 data URL', () => {
      expect(AudioTranscoder.isAdjustable(null)).toBe(false);
      expect(AudioTranscoder.isAdjustable(undefined)).toBe(false);
      expect(AudioTranscoder.isAdjustable('')).toBe(false);
      expect(AudioTranscoder.isAdjustable('data:audio/mpeg,AAAA')).toBe(false);
      expect(AudioTranscoder.isAdjustable('https://example.org/ton.mp3')).toBe(false);
    });
  });

  describe('offersStereo', () => {
    /* A tone of its own on each of the first two channels and silence on the rest, so that the channels
       differ and neither is silent. */
    const differing = (numberOfChannels: number): AudioBuffer => {
      const audio = new AudioBuffer({ numberOfChannels, length: sampleRate, sampleRate });
      Array.from({ length: Math.min(numberOfChannels, 2) }).forEach((_, channel) => audio.copyToChannel(
        Float32Array.from({ length: sampleRate }, (__, i) => 0.5 * Math.sin(i / (10 + channel))), channel
      ));
      return audio;
    };

    it('should offer stereo only for a source with two or more channels Web Audio can mix', () => {
      expect([1, 2, 3, 4, 5, 6, 8].map(count => AudioTranscoder.offersStereo(differing(count))))
        .toEqual([false, true, false, true, false, true, false]);
    });

    it('should not offer stereo for two channels that carry the same signal', () => {
      expect(AudioTranscoder.offersStereo(toneSilenceTone(2))).toBe(false);
    });

    it('should not offer stereo for two channels of which one is silent', () => {
      const audio = toneSilenceTone(2);
      audio.getChannelData(1).fill(0);

      expect(AudioTranscoder.offersStereo(audio)).toBe(false);
    });
  });

  describe('encode', () => {
    it('should produce a WebM data URL', async () => {
      const encoded = await AudioTranscoder.encode(toneSilenceTone(1), options());

      expect(encoded.content.startsWith('data:audio/webm;base64,')).toBe(true);
    });

    /* The player gives up on an audio whose duration is Infinity or 0. */
    it('should produce a file with a finite duration the media element can seek in', async () => {
      const encoded = await AudioTranscoder.encode(toneSilenceTone(1), options());

      const audio = await mediaElement(encoded.content);
      expect(Number.isFinite(audio.duration)).toBe(true);
      expect(Math.abs(audio.duration - 3.5)).toBeLessThan(0.05);
      const seeked = new Promise(resolve => { audio.addEventListener('seeked', resolve, { once: true }); });
      audio.currentTime = 2;
      await seeked;
      expect(Math.abs(audio.currentTime - 2)).toBeLessThan(0.05);
    });

    /* Whether the noise survives is up to the codec, which spends as few bits as it can on what it
       takes for inaudible. A silent window after decoding means it did not. */
    it('should keep the noise floor through encoding', async () => {
      const encoded = await AudioTranscoder.encode(toneSilenceTone(1), options());

      const decoded = (await decodeDataUrl(encoded.content)).getChannelData(0);
      expect(silentWindows(decoded)).toBe(0);
      const pause = decoded.subarray(Math.round(1.6 * sampleRate), Math.round(2.4 * sampleRate));
      expect(Math.abs(rmsDb(pause) - -70)).toBeLessThan(3);
    });

    it('should lay the noise floor with the configured lead-in and level', async () => {
      const apply = vi.spyOn(AudioNoiseFloor, 'apply');

      await AudioTranscoder.encode(toneSilenceTone(1), options());

      expect(apply).toHaveBeenCalledWith(expect.any(Array), sampleRate, 0.5, -70);
    });

    it('should leave out the noise floor when it is switched off', async () => {
      const apply = vi.spyOn(AudioNoiseFloor, 'apply');

      const encoded = await AudioTranscoder.encode(toneSilenceTone(1), options({ noiseFloor: false }));

      expect(apply).not.toHaveBeenCalled();
      const audio = await mediaElement(encoded.content);
      expect(Math.abs(audio.duration - 3)).toBeLessThan(0.05);
    });

    /* Cut from the start of the pause: what follows the lead-in has to be the pause, not the first
       tone, and the second tone is cut short. */
    it('should keep only the trimmed part and put the lead-in in front of it', async () => {
      const encoded = await AudioTranscoder.encode(toneSilenceTone(1), options({ trim: { start: 1, end: 2.5 } }));

      const audio = await mediaElement(encoded.content);
      expect(Math.abs(audio.duration - 2)).toBeLessThan(0.05);
      const decoded = (await decodeDataUrl(encoded.content)).getChannelData(0);
      const pause = decoded.subarray(Math.round(0.6 * sampleRate), Math.round(1.4 * sampleRate));
      const tone = decoded.subarray(Math.round(1.6 * sampleRate), Math.round(1.9 * sampleRate));
      expect(Math.abs(rmsDb(pause) - -70)).toBeLessThan(3);
      expect(rmsDb(tone)).toBeGreaterThan(-20);
    });

    it('should decide on mono by the part that is kept', async () => {
      const audio = toneSilenceTone(2);
      audio.getChannelData(1).fill(0, 0, sampleRate);

      const whole = await AudioTranscoder.encode(audio, options());
      const trimmed = await AudioTranscoder.encode(audio, options({ trim: { start: 1, end: 3 } }));

      expect(whole.channelCount).toBe(2);
      expect(trimmed.channelCount).toBe(1);
    });

    /* Mixing to mono is skipped as well here, so the decoded audio would reach the encoder as it is --
       a copy would only show as memory. */
    it('should hand the decoded audio on without a copy when the trim range keeps all of it', async () => {
      const audio = toneSilenceTone(1);
      const write = vi.spyOn(
        AudioTranscoder as unknown as { write: (audio: AudioBuffer) => Promise<ArrayBuffer> }, 'write'
      );

      await AudioTranscoder.encode(audio, options({ noiseFloor: false, trim: { start: 0, end: audio.duration } }));

      expect(write.mock.calls[0][0]).toBe(audio);
    });

    it('should reject a trim range that keeps no sample', async () => {
      await expect(AudioTranscoder.encode(toneSilenceTone(1), options({ trim: { start: 1, end: 1 } })))
        .rejects.toThrow('no audio samples');
    });

    it('should encode two identical channels as mono', async () => {
      const encoded = await AudioTranscoder.encode(toneSilenceTone(2), options());

      expect(encoded.channelCount).toBe(1);
      expect((await decodeDataUrl(encoded.content)).numberOfChannels).toBe(1);
    });

    /* Web Audio has no rule for three channels and would keep only the first ones: the tone on the
       third channel would be lost. */
    it('should keep every channel of a layout Web Audio cannot mix', async () => {
      const audio = new AudioBuffer({ numberOfChannels: 3, length: sampleRate, sampleRate });
      audio.copyToChannel(Float32Array.from({ length: sampleRate }, (_, i) => 0.5 * Math.sin(i / 10)), 2);

      const encoded = await AudioTranscoder.encode(audio, options({ noiseFloor: false }));

      expect(encoded.channelCount).toBe(1);
      expect(rmsDb((await decodeDataUrl(encoded.content)).getChannelData(0))).toBeGreaterThan(-30);
    });

    /* Averaged with the silence beside it, the signal would come out at half its level, 6 dB quieter. */
    (['auto', 'mono'] as const).forEach(channelMode => {
      it(`should encode a signal on one of two channels as mono at its own level (${channelMode})`, async () => {
        const audio = new AudioBuffer({ numberOfChannels: 2, length: sampleRate, sampleRate });
        const tone = Float32Array.from(
          { length: sampleRate }, (_, i) => 0.5 * Math.sin((2 * Math.PI * 440 * i) / sampleRate)
        );
        audio.copyToChannel(tone, 1);

        const encoded = await AudioTranscoder.encode(audio, options({ noiseFloor: false, channelMode }));

        expect(encoded.channelCount).toBe(1);
        expect(Math.abs(rmsDb((await decodeDataUrl(encoded.content)).getChannelData(0)) - rmsDb(tone))).toBeLessThan(1);
      });
    });

    /* Over ten seconds, half a millisecond of sound leaves the right channel more than 40 dB below the
       left one, so it counts as silent; taking the left channel alone would lose the sound. */
    it('should keep a short sound on the silent side of two channels in the mono mix', async () => {
      const audio = new AudioBuffer({ numberOfChannels: 2, length: 10 * sampleRate, sampleRate });
      audio.copyToChannel(Float32Array.from({ length: 10 * sampleRate }, (_, i) => 0.5 * Math.sin(i / 10)), 0);
      audio.copyToChannel(Float32Array.from({ length: 24 }, () => 0.5), 1, 5 * sampleRate);
      const write = vi.spyOn(
        AudioTranscoder as unknown as { write: (audio: AudioBuffer) => Promise<ArrayBuffer> }, 'write'
      );

      await AudioTranscoder.encode(audio, options({ noiseFloor: false }));

      const mono = write.mock.calls[0][0];
      const at = 5 * sampleRate + 10;
      expect(mono.numberOfChannels).toBe(1);
      expect(mono.getChannelData(0)[at]).toBeCloseTo(audio.getChannelData(0)[at] + 0.5, 5);
    });

    it('should keep two channels when stereo is forced', async () => {
      const encoded = await AudioTranscoder.encode(toneSilenceTone(2), options({ channelMode: 'stereo' }));

      expect(encoded.channelCount).toBe(2);
      expect((await decodeDataUrl(encoded.content)).numberOfChannels).toBe(2);
    });

    /* The noise floor makes the encoder spend its bitrate throughout, so the file follows the bitrate
       asked for: 64 against 48 kbit/s. */
    it('should give the high quality tier the higher bitrate', async () => {
      const standard = await AudioTranscoder.encode(toneSilenceTone(1), options({ quality: 'standard' }));
      const high = await AudioTranscoder.encode(toneSilenceTone(1), options({ quality: 'high' }));

      expect(high.content.length).toBeGreaterThan(standard.content.length * 1.2);
    });

    it('should encode a source below the lower tier at its own bitrate, and the tier without a source', async () => {
      const tier = await AudioTranscoder.encode(toneSilenceTone(1), options());
      /* Not a whole number, as the estimate from a file's size and duration rarely is. */
      const source = await AudioTranscoder.encode(toneSilenceTone(1), options(), { sourceBitrate: 34999.6 });

      expect(tier).toEqual(expect.objectContaining({
        quality: 'standard',
        bitrate: 48000,
        bitrates: {
          source: null, standard: 48000, high: 64000, max: 256000
        }
      }));
      expect(source).toEqual(expect.objectContaining({
        quality: 'source',
        bitrate: 28000,
        bitrates: {
          source: 28000, standard: null, high: null, max: null
        }
      }));
      expect(source.content.length).toBeLessThan(tier.content.length * 0.7);
    });

    /* Whether a tier is open depends on the tiers of the channel count encoded: 80 kbit/s of a source
       is below both stereo tiers, but above both mono ones. */
    it('should open the qualities by the channel count it encodes', async () => {
      const stereo = await AudioTranscoder.encode(
        toneSilenceTone(2), options({ channelMode: 'stereo' }), { sourceBitrate: 100000 }
      );
      const mono = await AudioTranscoder.encode(
        toneSilenceTone(2), options({ channelMode: 'mono' }), { sourceBitrate: 100000 }
      );

      expect(stereo).toEqual(expect.objectContaining({
        quality: 'source',
        bitrate: 80000,
        bitrates: {
          source: 80000, standard: null, high: null, max: null
        }
      }));
      expect(mono).toEqual(expect.objectContaining({
        quality: 'standard',
        bitrate: 48000,
        bitrates: {
          source: null, standard: 48000, high: 64000, max: 80000
        }
      }));
    });

    /* The ceilings are measured in Chromium, which accepts any bitrate but delivers no more than these. */
    it('should encode the maximum at the source, and at the ceiling of the format above it', async () => {
      const high = await AudioTranscoder.encode(toneSilenceTone(1), options({ quality: 'high' }));
      const atSource = await AudioTranscoder.encode(
        toneSilenceTone(1), options({ quality: 'max' }), { sourceBitrate: 200000 }
      );
      const ceilings = await Promise.all(([['mono', 256000], ['stereo', 510000]] as const)
        .map(async ([channelMode, ceiling]) => [await AudioTranscoder.encode(
          toneSilenceTone(2), options({ quality: 'max', channelMode }), { sourceBitrate: 2000000 }
        ), ceiling] as const));

      expect(atSource).toEqual(expect.objectContaining({ quality: 'max', bitrate: 160000 }));
      expect(atSource.content.length).toBeGreaterThan(high.content.length * 1.2);
      ceilings.forEach(([encoded, ceiling]) => {
        expect(encoded).toEqual(expect.objectContaining({ quality: 'max', bitrate: ceiling }));
      });
      expect(ceilings[1][0].content.length).toBeGreaterThan(ceilings[0][0].content.length * 1.5);
    });

    /* The minimum bitrate is there for the noise floor: below it the codec lowers the noise, and a
       lower minimum has to pass this first. */
    ([[1, 'mono'], [2, 'stereo']] as const).forEach(([channelCount, channelMode]) => {
      it(`should keep the noise floor at its level at the minimum bitrate (${channelMode})`, async () => {
        const encoded = await AudioTranscoder.encode(
          toneSilenceTone(channelCount), options({ channelMode }), { sourceBitrate: 1 }
        );

        expect(encoded).toEqual(expect.objectContaining({
          quality: 'source', bitrate: channelCount === 1 ? 24000 : 48000, bitrateAtMinimum: true
        }));
        const decoded = await decodeDataUrl(encoded.content);
        Array.from({ length: decoded.numberOfChannels }, (_, c) => decoded.getChannelData(c)).forEach(samples => {
          expect(silentWindows(samples)).toBe(0);
          const pause = samples.subarray(Math.round(1.6 * sampleRate), Math.round(2.4 * sampleRate));
          expect(Math.abs(rmsDb(pause) - -70)).toBeLessThan(3);
        });
      });
    });

    /* Aborted while the encoder has the audio: the moment the import dialog drops an encoding is
       usually this one, since `add` takes nearly all of the time. Cancelling the output is what closes
       the encoder; rejecting alone would leave it working through the rest. */
    it('should cancel the output while encoding and reject when aborted during encoding', async () => {
      const abort = new AbortController();
      let adding = false;
      const add = AudioBufferSource.prototype.add;
      vi.spyOn(AudioBufferSource.prototype, 'add').mockImplementation(
        async function addAfterAbort(this: AudioBufferSource, audioBuffer: AudioBuffer) {
          adding = true;
          abort.abort();
          try {
            return await add.call(this, audioBuffer);
          } finally {
            adding = false;
          }
        }
      );
      const cancelledWhileAdding: boolean[] = [];
      const cancel = Output.prototype.cancel;
      vi.spyOn(Output.prototype, 'cancel').mockImplementation(function recordCancel(this: Output) {
        cancelledWhileAdding.push(adding);
        return cancel.call(this);
      });

      await expect(AudioTranscoder.encode(toneSilenceTone(1), options(), { signal: abort.signal }))
        .rejects.toHaveProperty('name', 'AbortError');
      expect(cancelledWhileAdding[0]).toBe(true);
    });
  });
});
