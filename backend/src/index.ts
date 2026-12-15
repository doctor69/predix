import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';

import marketsRoute from './routes/markets';
import categoriesRoute from './routes/categories';
import usersRoute from './routes/users';
import evidenceRoute from './routes/evidence';
import agentRoute from './routes/agent';
import { vaultRoute, flyRoute, type VaultBindings } from './vault/routes';
import { uiRoute } from './vault/ui';
export { VaultDO } from './vault/do';

export type Bindings = {
  DATABASE_URL: string;
  PRIVY_APP_ID: string;
  ADMIN_ADDRESSES: string;
  FRONTEND_URL: string;
  ANTHROPIC_API_KEY: string;
} & VaultBindings;

export type Variables = {
  user?: { walletAddress: string; privyUserId: string };
};

const app = new Hono<{ Bindings: Bindings; Variables: Variables }>();

app.use('*', logger());
app.use('*', prettyJSON());

app.use('*', async (c, next) => {
  // The vault and its UI are same-origin only (api.predix.vip): never grant CORS to them.
  if (c.req.path.startsWith('/vault') || c.req.path.startsWith('/lantern')) return next();
  // FRONTEND_URL supports comma-separated origins, e.g. "https://predix.vip,https://predix-jfg.pages.dev"
  const origins = c.env.FRONTEND_URL.split(',').map((o) => o.trim());
  return cors({
    origin: origins,
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Wallet-Address', 'X-Vault'],
    credentials: true,
  })(c, next);
});

app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.route('/api/markets', marketsRoute);
app.route('/api/categories', categoriesRoute);
app.route('/api/users', usersRoute);
app.route('/api/evidence', evidenceRoute);
app.route('/api/agent', agentRoute);
app.route('/', uiRoute);
app.route('/vault', vaultRoute);
app.route('/fly', flyRoute);

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Internal server error' }, 500);
});

app.notFound((c) => c.json({ error: 'Not found' }, 404));

export default app;
