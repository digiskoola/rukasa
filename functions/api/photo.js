export async function onRequestPost({ request, env }) {
  try {
    if (!env.RUANGKASA_KV) {
      return Response.json({ ok: false, error: "KV binding RUANGKASA_KV not configured" }, { status: 501 });
    }
    const { image } = await request.json();
    if (!image || !image.startsWith("data:image/")) {
      return Response.json({ ok: false, error: "Invalid image data" }, { status: 400 });
    }

    const id = `rk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    // Simpan sementara selama 24 jam (86400 detik)
    await env.RUANGKASA_KV.put(`photo:${id}`, image, { expirationTtl: 86400 });

    const origin = new URL(request.url).origin;
    return Response.json({ ok: true, id, url: `${origin}/api/photo?id=${id}` });
  } catch (err) {
    return Response.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function onRequestGet({ request, env }) {
  try {
    if (!env.RUANGKASA_KV) {
      return new Response("KV binding RUANGKASA_KV not configured", { status: 501 });
    }
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return new Response("Missing photo id", { status: 400 });

    const dataUrl = await env.RUANGKASA_KV.get(`photo:${id}`);
    if (!dataUrl) return new Response("Foto tidak ditemukan atau sudah kedaluwarsa (24 jam).", { status: 404 });

    const base64 = dataUrl.split(",")[1];
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    return new Response(bytes, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="RuangKasa-Booth-${id}.png"`,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (err) {
    return new Response(err.message, { status: 500 });
  }
}
