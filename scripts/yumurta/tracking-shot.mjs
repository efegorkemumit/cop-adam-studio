// x and y are stage coordinates. Heights use the same units as the subject.
export function insetCamera(time, sample, {lag, lead, lift, height, follow = .72, start = time}) {
  const [x,y] = sample(time);
  const [previousX,previousY] = sample(time-lag);
  const [entryX] = sample(start);
  const panX = entryX+(x-entryX)*follow-(x-previousX)*(1-follow);
  return [panX+lead, previousY+(y-previousY)*follow+lift, height];
}
