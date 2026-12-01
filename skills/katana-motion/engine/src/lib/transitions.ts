/**
 * transitions.ts — presentaciones de @remotion/transitions + customs `flashBurn` y `whipPan`.
 * Referencia: flash-burn de Final Cut/Premiere "Film Burn"; whip pan de vlogs/ads.
 */
import React from 'react';
import {useFilterId} from './useFilterId';
import {AbsoluteFill} from 'remotion';
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from '@remotion/transitions';
export {fade} from '@remotion/transitions/fade';
export {slide} from '@remotion/transitions/slide';
export {wipe} from '@remotion/transitions/wipe';
export {linearTiming, springTiming, TransitionSeries} from '@remotion/transitions';

export type FlashBurnProps = {color?: string};

const FlashBurnComp: React.FC<TransitionPresentationComponentProps<FlashBurnProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const color = passedProps.color ?? '#ffffff';
  const p = presentationProgress;
  // pico de exposición en 0.5
  const burn = Math.max(0, 1 - Math.abs(p - 0.5) * 2);
  const burnC = Math.pow(burn, 0.7);
  if (presentationDirection === 'exiting') {
    return React.createElement(
      AbsoluteFill,
      {style: {filter: `brightness(${1 + burnC * 3}) saturate(${1 - burnC * 0.5})`}},
      children,
    );
  }
  return React.createElement(
    AbsoluteFill,
    {style: {opacity: p < 0.5 ? 0 : 1}},
    React.createElement(AbsoluteFill, {style: {filter: `brightness(${1 + burnC * 2})`}}, children),
    React.createElement(AbsoluteFill, {style: {backgroundColor: color, opacity: burnC, pointerEvents: 'none'}}),
  );
};

/** flashBurn: sobreexposición que se quema a blanco y esconde el corte. */
export const flashBurn = (props: FlashBurnProps = {}): TransitionPresentation<FlashBurnProps> => ({
  component: FlashBurnComp,
  props,
});

export type WhipPanProps = {direction?: 'left' | 'right' | 'up' | 'down'; blur?: number};

const WhipPanComp: React.FC<TransitionPresentationComponentProps<WhipPanProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const fid = useFilterId(`whip-${presentationDirection}`);
  const dir = passedProps.direction ?? 'left';
  const maxBlur = passedProps.blur ?? 90;
  const horizontal = dir === 'left' || dir === 'right';
  const sign = dir === 'left' || dir === 'up' ? -1 : 1;
  // easeInOut para sensación de latigazo
  const p = presentationProgress;
  const e = p < 0.5 ? 8 * p ** 4 : 1 - 8 * (1 - p) ** 4;
  // exiting se va hacia `sign`; entering llega desde `-sign`
  const pos = presentationDirection === 'entering' ? (1 - e) * -sign : e * sign;
  const intensity = Math.sin(Math.PI * p) * maxBlur;
  const id = fid;
  const tx = horizontal ? `${pos * 100}%` : '0';
  const ty = horizontal ? '0' : `${pos * 100}%`;
  return React.createElement(
    AbsoluteFill,
    {style: {transform: `translate(${tx}, ${ty})`, filter: `url(#${id})`}},
    React.createElement(
      'svg',
      {width: 0, height: 0, style: {position: 'absolute'}},
      React.createElement(
        'filter',
        {id, x: '-30%', y: '-30%', width: '160%', height: '160%'},
        React.createElement('feGaussianBlur', {
          stdDeviation: horizontal ? `${intensity} 0` : `0 ${intensity}`,
        }),
      ),
    ),
    children,
  );
};

/** whipPan: slide con desenfoque direccional máximo a mitad de transición. */
export const whipPan = (props: WhipPanProps = {}): TransitionPresentation<WhipPanProps> => ({
  component: WhipPanComp,
  props,
});

export {filmBurn} from '@remotion/transitions/film-burn';
export {linearBlur} from '@remotion/transitions/linear-blur';
export {iris} from '@remotion/transitions/iris';
export {flip} from '@remotion/transitions/flip';
export {clockWipe} from '@remotion/transitions/clock-wipe';
export {crossZoom} from '@remotion/transitions/cross-zoom';
export {blurSlide} from '@remotion/transitions/blur-slide';
export {pushCut} from '@remotion/transitions/push-cut';
export {none} from '@remotion/transitions/none';
