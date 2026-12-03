// Step anchors are distances along a path. Project them to the floor before solving joints.
export function groundStride(distance, length, cycles, offset, stance, clearance) {
  if (![distance, length, offset, stance, clearance].every(Number.isFinite) ||
      !(length > 0 && Number.isInteger(cycles) && cycles > 0 && stance > 0 && stance < 1 &&
        offset >= 0 && offset < 1 && clearance >= 0)) throw new RangeError('Invalid stride');
  const stride = length / cycles;
  const d = Math.min(length, Math.max(0, distance));
  const phase = d / stride + offset;
  const index = Math.floor(phase);
  const local = phase - index;
  const anchor = n => n <= 0 ? 0 : n >= cycles ? length : (n - offset + stance / 2) * stride;
  // A limb that starts partway through its swing still begins on its first print.
  const toeOff = index === 0 ? Math.max(stance, offset) : stance;
  const swing = Math.max(0, (local - toeOff) / (1 - toeOff));
  const eased = swing * swing * (3 - 2 * swing);
  const from = anchor(index), to = anchor(index + 1);
  const arc = Math.sin(Math.PI * swing);
  const lift = from === to ? 0 : clearance * arc * arc;
  return {position: from + (to - from) * eased, lift, swing, planted: from === to || local <= toeOff};
}
