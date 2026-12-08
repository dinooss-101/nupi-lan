import 'dotenv/config';
import express, {
  type NextFunction,
  type Request as ExpressRequest,
  type Response as ExpressResponse,
} from 'express';
import { EVENT_CONFIG } from '../src/config/event';
import { POST as productionRegisterPost } from '../api/register';
import { SECURITY_HEADERS, register } from './registration/handler';
import { InMemoryRegistrationStore } from './registration/store';

export function createPreviewApp(options?: { demoMode?: boolean }) {
  const app = express();
  const isDemo =
    Boolean(options?.demoMode) && process.env.NODE_ENV !== 'production';
  const demoStore = isDemo ? new InMemoryRegistrationStore() : null;

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.post(
    '/api/register',
    express.text({ type: '*/*', limit: '16kb' }),
    async (req, res) => {
      const protocol = req.protocol || 'http';
      const host = req.get('host') || '127.0.0.1:4173';
      const url = `${protocol}://${host}${req.originalUrl}`;
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') {
          headers.set(key, value);
        } else if (Array.isArray(value)) {
          headers.set(key, value.join(', '));
        }
      }

      const webReq = new Request(url, {
        method: 'POST',
        headers,
        body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body ?? {}),
      });

      const response =
        isDemo && demoStore
          ? await register(webReq, {
              store: demoStore,
              config: {
                ...EVENT_CONFIG,
                registration: {
                  ...EVENT_CONFIG.registration,
                  open: true,
                  mode: 'native',
                },
                competitions: EVENT_CONFIG.competitions.map((comp) => ({
                  ...comp,
                  registrationEnabled: true,
                  ruleApproved: true,
                })),
              },
              env: {
                registrationOpen: true,
                registrationMode: 'native',
                allowedOrigin: null,
              },
            })
          : await productionRegisterPost(webReq);

      res.status(response.status);
      response.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });
      const text = await response.text();
      res.send(text);
    },
  );

  app.use(
    (
      err: { type?: string; status?: number },
      _req: ExpressRequest,
      res: ExpressResponse,
      next: NextFunction,
    ) => {
      if (err?.type === 'entity.too.large' || err?.status === 413) {
        res.status(413);
        for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
          res.setHeader(k, v);
        }
        res.send(
          JSON.stringify({
            code: 'PAYLOAD_TOO_LARGE',
            message: 'Request body exceeds the 8 KiB limit.',
          }),
        );
        return;
      }
      next(err);
    },
  );

  return app;
}

const isMain =
  typeof process !== 'undefined' &&
  process.argv[1]?.replaceAll('\\', '/').endsWith('server/preview.ts');

if (isMain) {
  const port = Number.parseInt(process.env.PREVIEW_API_PORT ?? '3001', 10);
  const demoMode = process.env.REGISTRATION_MODE === 'demo';
  const app = createPreviewApp({ demoMode });
  app.listen(port, '127.0.0.1', () => {
    console.log(
      `Nupi Lan preview API listening on http://127.0.0.1:${port} (mode=${demoMode ? 'demo' : 'production-gated'})`,
    );
  });
}
