// O servidor de verdade (combinados/combinados.mjs) com armazenamento, alarme e serviço de aviso de mentira.
import app, { Combinado, Cofre } from '../combinados/combinados.mjs';
export function mundo(resposta = 201) {
  const envios = [], ob = {};
  const guarda = () => { const m = new Map(); return { m, alarme: null, get: async k => structuredClone(m.get(k)), put: async (k, v) => void m.set(k, structuredClone(v)), deleteAll: async () => m.clear(), setAlarm: async function (t) { this.alarme = t; }, deleteAlarm: async function () { this.alarme = null; } }; };
  const ns = C => ({ idFromName: n => C.name + n, get: k => ({ fetch: (u, i) => (ob[k] ||= (() => { const storage = guarda(); return Object.assign(new C({ storage, blockConcurrencyWhile: f => f() }, env), { storage }); })()).fetch(new Request(u, i)) }) });
  const env = { ORIGENS: 'https://leoassistente.com', resposta, antes: null, BUSCAR: async (u, i) => { envios.push({ u, ...i }); if (env.antes) await env.antes(); return new Response(null, { status: env.resposta }); } };
  env.COFRE = ns(Cofre); env.COMBINADO = ns(Combinado);
  const pede = (rota, corpo, o = 'https://leoassistente.com') => app.fetch(new Request('https://x' + rota, { method: corpo ? 'POST' : 'GET', headers: { Origin: o }, body: corpo && JSON.stringify(corpo) }), env);
  return { env, envios, pede, ob: id => ob['Combinado' + id] };
}
