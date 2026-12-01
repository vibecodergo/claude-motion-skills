/**
 * Fuentes vía @remotion/google-fonts. Se cargan al importar el módulo.
 * Usa `useFontsReady(...)` antes de medir texto con fitText.
 */
import {useEffect, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadAnton} from '@remotion/google-fonts/Anton';
import {loadFont as loadSpaceMono} from '@remotion/google-fonts/SpaceMono';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadArchivoBlack} from '@remotion/google-fonts/ArchivoBlack';

const inter = loadInter('normal', {weights: ['400', '700', '900'], subsets: ['latin']});
const anton = loadAnton('normal', {weights: ['400'], subsets: ['latin']});
const spaceMono = loadSpaceMono('normal', {weights: ['400', '700'], subsets: ['latin']});
const playfair = loadPlayfair('normal', {weights: ['400', '700'], subsets: ['latin']});
const archivo = loadArchivoBlack('normal', {weights: ['400'], subsets: ['latin']});

export const FONTS = {
  sans: inter.fontFamily, // Inter
  condensed: anton.fontFamily, // Anton
  mono: spaceMono.fontFamily, // Space Mono
  serif: playfair.fontFamily, // Playfair Display
  heavy: archivo.fontFamily, // Archivo Black
};

const all = [inter, anton, spaceMono, playfair, archivo];

/** Devuelve true cuando todas las fuentes están cargadas (bloquea el render mientras tanto). */
export const useFontsReady = (): boolean => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(all.map((f) => f.waitUntilDone()))
      .catch(() => undefined)
      .then(() => {
        setReady(true);
        continueRender(handle);
      });
  }, [handle]);
  return ready;
};
