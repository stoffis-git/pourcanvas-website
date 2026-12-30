// Cloudflare Worker entry. Static files in dist/ are served by Workers Static Assets
// before this code runs; only /api/* (run_worker_first) reaches the handlers below.
import inspireSignup from '../api/inspire-signup';
import { POST as outrankWebhook } from '../api/outrank-webhook';

interface Env {
  ASSETS: { fetch: (req: Request) => Promise<Response> };
}

const methodNotAllowed = () =>
  new Response(JSON.stringify({ error: 'Method not allowed' }), {
    status: 405,
    headers: { 'Content-Type': 'application/json', Allow: 'POST' },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/inspire-signup') return inspireSignup(request);
    if (pathname === '/api/outrank-webhook') {
      return request.method === 'POST' ? outrankWebhook(request) : methodNotAllowed();
    }
    return env.ASSETS.fetch(request);
  },
};
