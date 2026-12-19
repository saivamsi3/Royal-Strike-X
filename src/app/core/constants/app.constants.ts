/** Brand identity. Never use the old "TurfX Cricket Arena" name. */
export const APP_NAME = 'ROYAL STRIKE-X';
export const APP_TAGLINE = 'Book Your Turf. Play Your Game.';

/**
 * Base path for REST calls. In development the Angular dev server proxies
 * `/api` to the Express backend (see proxy.conf.json). In production the
 * frontend and API are served from the same origin, so this stays relative.
 */
export const API_BASE_URL = '/api';

/** localStorage keys for the auth session (real tokens arrive in Phase 4). */
export const TOKEN_STORAGE_KEY = 'rsx.auth.token';
export const USER_STORAGE_KEY = 'rsx.auth.user';
