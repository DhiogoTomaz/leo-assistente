// Ponto de entrada do Worker: o Cloudflare chama fetch(req, env, ctx).
import app from './particular.mjs';
export default { fetch: (req, env, ctx) => app.fetch(req, env, ctx) };
