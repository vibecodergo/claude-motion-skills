declare module 'flubber' {
  export type Interpolator = (t: number) => string;
  export function interpolate(
    from: string | [number, number][],
    to: string | [number, number][],
    options?: {maxSegmentLength?: number; string?: boolean},
  ): Interpolator;
  export function interpolateAll(from: string[], to: string[], options?: object): Interpolator;
  export function toCircle(from: string, x: number, y: number, r: number, options?: object): Interpolator;
  export function toRect(from: string, x: number, y: number, w: number, h: number, options?: object): Interpolator;
  export function fromCircle(x: number, y: number, r: number, to: string, options?: object): Interpolator;
  export function combine(from: string, to: string[], options?: object): Interpolator[];
  export function separate(from: string, to: string[], options?: object): Interpolator[];
}
