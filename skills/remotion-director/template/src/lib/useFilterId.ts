import {useId} from 'react';

/** Id único por instancia, válido dentro de url(#...) (sin dos puntos). */
export const useFilterId = (prefix: string): string => `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
