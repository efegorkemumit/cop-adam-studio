// Solve in the same 2D coordinate system as the rendered shoulder, contact and joints.
// bend=1 places the elbow along the (-dy, dx) normal. Keep that side across holds.
export function solveTwoBone(root, target, upper, lower, bend = 1) {
  if (!(Number.isFinite(upper) && upper > 0 && Number.isFinite(lower) && lower > 0)) {
    throw new RangeError('Bone lengths must be positive and finite');
  }
  if (bend !== 1 && bend !== -1) throw new RangeError('Elbow side must be 1 or -1');

  const dx = target[0] - root[0], dy = target[1] - root[1];
  const distance = Math.hypot(dx, dy);
  if (!Number.isFinite(distance)) throw new RangeError('Joint coordinates must be finite');
  const ux = distance ? dx / distance : 1, uy = distance ? dy / distance : 0;
  const reach = Math.max(Math.abs(upper - lower), Math.min(upper + lower, distance));
  const along = reach ? (reach + (upper - lower) * (upper + lower) / reach) / 2 : 0;
  const height = bend * Math.sqrt(Math.max(0, (upper - along) * (upper + along)));

  return {
    elbow: [root[0] + along * ux - height * uy, root[1] + along * uy + height * ux],
    tip: [root[0] + reach * ux, root[1] + reach * uy],
  };
}
