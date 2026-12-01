/**
 * beat.ts — BPM → frames. Referencia: edición a ritmo de música (TikTok/Reels, Katana).
 */
export const framesPerBeat = (bpm: number, fps: number): number => (fps * 60) / bpm;

/** Frame (entero) donde cae el beat n (0-indexado). */
export const beatFrame = (n: number, bpm: number, fps: number): number =>
  Math.round(n * framesPerBeat(bpm, fps));

/** ¿Este frame cae en un beat? `tolerance` en frames. */
export const isOnBeat = (frame: number, bpm: number, fps: number, tolerance = 0): boolean => {
  const fpb = framesPerBeat(bpm, fps);
  const n = Math.round(frame / fpb);
  return Math.abs(frame - n * fpb) <= tolerance + 0.5;
};

/** Número de beat actual (entero) y progreso 0..1 dentro del beat. */
export const beatIndex = (frame: number, bpm: number, fps: number): number =>
  Math.floor(frame / framesPerBeat(bpm, fps) + 1e-6);

export const beatProgress = (frame: number, bpm: number, fps: number): number => {
  const fpb = framesPerBeat(bpm, fps);
  return (frame % fpb) / fpb;
};

/**
 * Lista de frames de corte: cada `everyNBeats` beats hasta `totalFrames`.
 * cutsFromBeats({bpm:120,fps:30,totalFrames:300,everyNBeats:1}) → [0,15,30,...]
 */
export const cutsFromBeats = (opts: {
  bpm: number;
  fps: number;
  totalFrames: number;
  everyNBeats?: number;
  offsetBeats?: number;
}): number[] => {
  const {bpm, fps, totalFrames, everyNBeats = 1, offsetBeats = 0} = opts;
  const out: number[] = [];
  for (let n = offsetBeats; ; n += everyNBeats) {
    const f = beatFrame(n, bpm, fps);
    if (f >= totalFrames) break;
    out.push(f);
  }
  return out;
};
