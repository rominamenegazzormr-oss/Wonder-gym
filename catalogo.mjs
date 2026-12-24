import { getStore } from "@netlify/blobs";
const STORE = "wonder-gym-catalog";
const KEY = "catalog.json";
export default async (request) => {
  const store = getStore(STORE);
  if (request.method === "GET") {
    const data = await store.get(KEY, { type: "json" });
    return json(data || { products: [], phone: "5493512315601", address: "Almagro 2443, Córdoba Capital", logo: "" }, 200, { "Cache-Control": "no-store, max-age=0" });
  }
  if (request.method === "POST") {
    const body = await request.json().catch(() => ({}));
    return body.action === "verify" && valid(body.password) ? json({ ok: true }) : json({ error: "No autorizado" }, 401);
  }
  if (request.method === "PUT") {
    if (!valid(request.headers.get("x-admin-password") || "")) return json({ error: "No autorizado" }, 401);
    const data = await request.json();
    if (!data || !Array.isArray(data.products)) return json({ error: "Catálogo inválido" }, 400);
    const safe = { products: data.products, phone: String(data.phone || "5493512315601"), address: String(data.address || "Almagro 2443, Córdoba Capital"), logo: String(data.logo || ""), updatedAt: new Date().toISOString() };
    await store.setJSON(KEY, safe);
    return json({ ok: true, updatedAt: safe.updatedAt });
  }
  return json({ error: "Método no permitido" }, 405);
};
function valid(value) { return typeof value === "string" && value === (Netlify.env.get("ADMIN_PASSWORD") || "wondergym2026"); }
function json(data, status=200, extra={}) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*", ...extra } });
}
