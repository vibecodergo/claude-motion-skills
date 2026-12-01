/**
 * Clip — envoltorio de vídeo: <OffthreadVideo> con objectFit cover, SpeedRamp, ZineThreshold y Grain opcionales.
 * Si `src` está vacío usa <PlaceholderFootage/> (no requiere archivos).
 * Referencia: clips generados con Higgsfield (Soul/Kling/Seedance...) dejados en /public.
 * Uso: copia `miclip.mp4` a /public/clips/ y pasa src="clips/miclip.mp4" (se resuelve con staticFile).
 * Props: src, objectFit, objectPosition (def 'center'), playbackRate (def 1, velocidad constante sin speedRamp), startFrom (frames de fuente a saltar), muted, speedRamp ({slowStart,slowEnd,slowRate}),
 *        zine ({threshold,dark,light}), grain (opacity), placeholderSeed.
 * Verificado con un clip real (ffmpeg testsrc2): <Freeze frame={n}> remapea OffthreadVideo frame a frame, tanto en stills como
 * en render completo; SpeedRamp (normal→0.25x→normal) y StepPrint (hold) muestran los timecodes esperados.
 * Nota: se usa OffthreadVideo (estable en render); @remotion/media <Video> es alternativa más nueva.
 */
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {SpeedRamp, type RampOpts} from '../effects/SpeedRamp';
import {ZineThreshold} from '../effects/ZineThreshold';
import {Grain} from '../effects/Grain';
import {PlaceholderFootage} from './Placeholder';

export const Clip: React.FC<{
  src?: string;
  objectFit?: 'cover' | 'contain';
  objectPosition?: string;
  playbackRate?: number;
  startFrom?: number;
  muted?: boolean;
  speedRamp?: RampOpts;
  zine?: {threshold?: number; dark?: string; light?: string; contrast?: number};
  grain?: number;
  placeholderSeed?: number;
}> = ({src, objectFit = 'cover', objectPosition = 'center', playbackRate = 1, startFrom = 0, muted = true, speedRamp, zine, grain, placeholderSeed = 0}) => {
  let el: React.ReactNode = src ? (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(src)} startFrom={startFrom} muted={muted} playbackRate={playbackRate} style={{width: '100%', height: '100%', objectFit, objectPosition}} />
    </AbsoluteFill>
  ) : (
    <PlaceholderFootage seed={placeholderSeed} />
  );
  if (speedRamp) el = <SpeedRamp {...speedRamp}>{el}</SpeedRamp>;
  if (zine) el = <ZineThreshold {...zine}>{el}</ZineThreshold>;
  return (
    <AbsoluteFill>
      {el}
      {grain ? <Grain opacity={grain} /> : null}
    </AbsoluteFill>
  );
};
