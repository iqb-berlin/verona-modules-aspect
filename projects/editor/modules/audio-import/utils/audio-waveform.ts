/** Reduces an audio signal to the few values a picture of its waveform needs. */
export abstract class AudioWaveform {
  /**
   * The loudest sample of each of `columns` equal stretches of the signal, over all channels and taken
   * as an absolute value, scaled so that the loudest column is 1. Scaling makes a quiet recording as
   * readable as a loud one -- what the picture is for is where the sound starts and ends, not its level.
   *
   * Always `columns` values: a signal shorter than that stretches each sample over several columns,
   * and a silent or empty signal is 0 throughout.
   */
  static peaks(channels: Float32Array[], columns: number): number[] {
    const length = channels[0]?.length ?? 0;
    const peaks = Array.from({ length: columns }, (_, column) => {
      const from = Math.floor((column * length) / columns);
      const to = Math.max(from + 1, Math.floor(((column + 1) * length) / columns));
      let peak = 0;
      channels.forEach(channel => {
        for (let i = from; i < Math.min(to, length); i++) peak = Math.max(peak, Math.abs(channel[i]));
      });
      return peak;
    });
    const loudest = Math.max(0, ...peaks);
    return loudest > 0 ? peaks.map(peak => peak / loudest) : peaks;
  }
}
