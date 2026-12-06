import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { AUTH_COOKIE_NAME, hasAuthCookie } from './app/core/auth/cookie.util';

const browserDistFolder = join(import.meta.dirname, '../browser');

const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = '123456';

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(express.json());

/**
 * Prototype authentication endpoints matching the existing Next.js route handlers.
 */
app.post('/api/login', (req, res) => {
  const { email, password } = (req.body ?? {}) as { email?: string; password?: string };

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    res.cookie(AUTH_COOKIE_NAME, 'true', {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
    });
    res.status(200).json({ success: true });
    return;
  }

  res.status(401).json({ error: 'Invalid' });
});

app.post('/api/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
  });
  res.status(200).json({ success: true });
});

app.get('/api/auth/session', (req, res) => {
  res.status(200).json({ authenticated: hasAuthCookie(req.headers.cookie) });
});

/**
 * Server-side auth redirects before static asset serving and Angular SSR.
 */
app.use((req, res, next) => {
  if (req.method === 'GET') {
    const authenticated = hasAuthCookie(req.headers.cookie);

    if (req.path === '/login' && authenticated) {
      res.redirect(302, '/admin/dashboard');
      return;
    }

    if ((req.path === '/admin' || req.path.startsWith('/admin/')) && !authenticated) {
      res.redirect(302, '/login');
      return;
    }
  }

  next();
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 3000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 3000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
