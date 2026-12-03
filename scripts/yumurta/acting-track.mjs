// Shared frame cues for independently timed acting channels in a story.
export function createActingTrack(cues, channels) {
  const tracks = Object.entries(channels).map(([channel, keys]) => {
    if (!Array.isArray(keys) || !keys.length) throw new Error('Empty channel: ' + channel);
    let previous = -Infinity;
    const points = keys.map(([cue, offset, value]) => {
      if (!Object.hasOwn(cues, cue) || !Number.isSafeInteger(cues[cue]) ||
          !Number.isSafeInteger(offset) || !Number.isFinite(value)) {
        throw new Error('Invalid acting key: ' + channel + '/' + cue);
      }
      const frame = cues[cue] + offset;
      if (!Number.isSafeInteger(frame) || frame <= previous) {
        throw new Error('Acting keys must advance in ' + channel + ': ' + cue);
      }
      previous = frame;
      return {frame, value};
    });
    return [channel, points];
  });
  return function sample(frame) {
    if (!Number.isFinite(frame)) throw new Error('Invalid sample frame');
    const values = {};
    for (const [name, points] of tracks) {
      const next = points.findIndex(point => point.frame >= frame);
      if (next < 0) values[name] = points.at(-1).value;
      else if (next === 0) values[name] = points[0].value;
      else {
        const a = points[next - 1], b = points[next];
        const t = (frame - a.frame) / (b.frame - a.frame);
        const eased = t * t * (3 - 2 * t);
        values[name] = a.value + (b.value - a.value) * eased;
      }
    }
    return values;
  };
}
