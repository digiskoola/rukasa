export async function onRequestGet({ env }) {
  try {
    if (!env.RUANGKASA_KV) {
      return Response.json({ ok: false, error: "KV binding RUANGKASA_KV not configured" }, { status: 501 });
    }
    const raw = await env.RUANGKASA_KV.get("admin_settings");
    return Response.json({ ok: true, settings: raw ? JSON.parse(raw) : null });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function onRequestPost({ request, env }) {
  try {
    if (!env.RUANGKASA_KV) {
      return Response.json({ ok: false, error: "KV binding RUANGKASA_KV not configured" }, { status: 501 });
    }
    const body = await request.json();
    await env.RUANGKASA_KV.put("admin_settings", JSON.stringify(body));
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}
