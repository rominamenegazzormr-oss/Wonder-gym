import { getStore } from "@netlify/blobs";

const store = getStore({
  name: "wonder-gym-catalog",
  consistency: "strong"
});

export default async (request) => {
  if (request.method === "GET") {
    const saved = await store.get("catalog", { type: "json" });

    if (saved) {
      return Response.json(saved, {
        headers: { "Cache-Control": "no-store" }
      });
    }

    const response = await fetch(
      new URL("/catalog-seed.json", request.url)
    );

    if (!response.ok) {
      return new Response("No se pudo cargar el catálogo", {
        status: 500
      });
    }

    return Response.json(await response.json());
  }

  if (request.method === "PUT") {
    const expected = process.env.ADMIN_PASSWORD;

    if (!expected) {
      return new Response("Falta configurar ADMIN_PASSWORD", {
        status: 503
      });
    }

    if (request.headers.get("x-admin-password") !== expected) {
      return new Response("No autorizado", { status: 401 });
    }

    let catalog;

    try {
      catalog = await request.json();
    } catch {
      return new Response("JSON inválido", { status: 400 });
    }

    if (!catalog || !Array.isArray(catalog.products)) {
      return new Response("Catálogo inválido", { status: 400 });
    }

    await store.setJSON("catalog", catalog);

    return Response.json({ ok: true });
  }

  return new Response("Método no permitido", { status: 405 });
};
