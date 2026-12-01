import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setCodec('h264');
// WebGL (three.js scenes, html-in-canvas transitions) needs the ANGLE renderer in headless Chromium.
Config.setChromiumOpenGlRenderer('angle');

// Si la descarga automática de Chrome Headless Shell está bloqueada (sandbox/CI),
// exporta REMOTION_BROWSER_EXECUTABLE=/ruta/a/chromium o pasa
// --browser-executable=... al comando. No se fija aquí por defecto.
if (process.env.REMOTION_BROWSER_EXECUTABLE) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER_EXECUTABLE);
}
