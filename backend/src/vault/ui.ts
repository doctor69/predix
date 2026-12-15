import { Hono } from 'hono';
import html from './ui/index.html';
import appJs from './ui/app.js.txt';
import css from './ui/lantern.css.txt';
import webauthnJs from './ui/webauthn.js.txt';

/**
 * Lantern UI, served by the Worker itself so it lives on the API's origin.
 * The vault API only accepts that origin, so nothing on predix.vip (or anywhere else)
 * can make credentialed calls to it, even if a page there were compromised.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "connect-src 'self'",
  "img-src 'self' data: blob:",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const files: Record<string, [string, string]> = {
  '/lantern/': [html, 'text/html; charset=utf-8'],
  '/lantern/app.js': [appJs, 'text/javascript; charset=utf-8'],
  '/lantern/lantern.css': [css, 'text/css; charset=utf-8'],
  '/lantern/webauthn-13.3.0.min.js': [webauthnJs, 'text/javascript; charset=utf-8'],
};

export const uiRoute = new Hono();
uiRoute.get('/lantern', (c) => c.redirect('/lantern/', 301));
uiRoute.get('/lantern/*', (c) => {
  const f = files[c.req.path];
  if (!f) return c.text('Not found', 404);
  return c.body(f[0], 200, {
    'Content-Type': f[1],
    'Content-Security-Policy': CSP,
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Cache-Control': 'no-store',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  });
});
