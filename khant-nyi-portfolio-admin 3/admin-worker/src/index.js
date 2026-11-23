const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const MAX_UPLOAD = 1.4 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
const MIME_EXT = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
  "image/gif": "gif", "image/avif": "avif"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}
async function readJson(request) {
  try { return await request.json(); }
  catch { throw Object.assign(new Error("Invalid JSON body."), { status: 400 }); }
}
function bytesToBase64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}
function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
function uuid() { return crypto.randomUUID(); }
function slugify(s) {
  return String(s || "").toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || `project-${Date.now()}`;
}
async function hmacHex(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function parseCookies(header) {
  const out = {};
  for (const part of String(header || "").split(";")) {
    const idx = part.indexOf("=");
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}
async function verifyAccess(request, env) {
  const secret = env.ADMIN_PASSWORD;
  if (!secret) return null;
  const cookies = parseCookies(request.headers.get("cookie"));
  const token = cookies.it_session;
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [expStr, sig] = parts;
  const exp = Number(expStr);
  if (!exp || exp < Date.now()) return null;
  const expected = await hmacHex(secret, `session:${expStr}`);
  if (!safeEqual(sig, expected)) return null;
  return { email: String(env.ADMIN_EMAIL || "admin@ideathit.local") };
}
async function log(env, actor, action, entityType, entityId, details = {}) {
  await env.DB.prepare(
    "INSERT INTO activity_logs (id, actor_email, action, entity_type, entity_id, details_json) VALUES (?, ?, ?, ?, ?, ?)"
  ).bind(uuid(), actor, action, entityType, entityId, JSON.stringify(details)).run();
}
function cleanProject(body) {
  const title = String(body.title || "").trim();
  if (!title) throw new Error("Project title is required.");
  const type = ["ads-design", "business-system", "ecommerce"].includes(body.project_type) ? body.project_type : "ads-design";
  const status = ["draft", "published", "archived"].includes(body.status) ? body.status : "draft";
  return {
    title, slug: slugify(body.slug || title),
    summary: String(body.summary || "").slice(0, 500),
    description: String(body.description || "").slice(0, 10000),
    demo_url: String(body.demo_url || "").trim().slice(0, 300),
    project_type: type, category_id: body.category_id || null,
    featured: body.featured ? 1 : 0, sort_order: Number(body.sort_order || 0), status
  };
}
async function adminRoute(request, env, user, url) {
  const path = url.pathname;
  const method = request.method;

  if (path === "/api/me" && method === "GET") return json({ email: user.email });
  if (path === "/api/health" && method === "GET") return json({ ok: true, service: "idea-thit-portfolio-admin" });

  if (path === "/api/categories" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM categories ORDER BY sort_order, name").all();
    return json({ categories: results || [] });
  }
  if (path === "/api/categories" && method === "POST") {
    const b = await readJson(request);
    const name = String(b.name || "").trim();
    if (!name) return json({ error: "Category name is required." }, 400);
    const id = uuid();
    try {
      await env.DB.prepare("INSERT INTO categories (id,name,slug,parent_id,sort_order) VALUES (?,?,?,?,?)")
        .bind(id, name, slugify(b.slug || name), b.parent_id || null, Number(b.sort_order || 0)).run();
      await log(env, user.email, "create", "category", id, { name });
      return json({ id, name }, 201);
    } catch (e) { return json({ error: "Could not create category. The slug may already exist." }, 409); }
  }

  if (path === "/api/projects" && method === "GET") {
    const status = url.searchParams.get("status") || "all";
    const q = url.searchParams.get("q") || "";
    let sql = `SELECT p.*, c.name AS category_name FROM projects p LEFT JOIN categories c ON c.id=p.category_id`;
    const clauses = [], params = [];
    if (status !== "all") { clauses.push("p.status=?"); params.push(status); }
    if (q) { clauses.push("(p.title LIKE ? OR p.slug LIKE ?)"); params.push(`%${q}%`, `%${q}%`); }
    if (clauses.length) sql += " WHERE " + clauses.join(" AND ");
    sql += " ORDER BY p.sort_order, p.updated_at DESC";
    const { results } = await env.DB.prepare(sql).bind(...params).all();
    return json({ projects: results || [] });
  }

  if (path === "/api/projects" && method === "POST") {
    const b = await readJson(request);
    let p;
    try { p = cleanProject(b); } catch (e) { return json({ error: e.message }, 400); }
    const id = uuid();
    try {
      await env.DB.prepare(`INSERT INTO projects (id,title,slug,summary,description,demo_url,project_type,category_id,status,featured,sort_order)
        VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
        .bind(id,p.title,p.slug,p.summary,p.description,p.demo_url,p.project_type,p.category_id,"draft",p.featured,p.sort_order).run();
      if (Array.isArray(b.media_ids)) {
        for (let i=0;i<b.media_ids.length;i++) {
          await env.DB.prepare("INSERT OR IGNORE INTO project_media (project_id,media_id,sort_order) VALUES (?,?,?)")
            .bind(id, String(b.media_ids[i]), i).run();
        }
      }
      await log(env,user.email,"create","project",id,{title:p.title});
      return json({ id, status:"draft" },201);
    } catch (e) { return json({ error:"Could not create project. Check that the slug is unique and category exists." },409); }
  }

  const projectMatch = path.match(/^\/api\/projects\/([a-f0-9-]+)$/i);
  if (projectMatch && method === "GET") {
    const id = projectMatch[1];
    const project = await env.DB.prepare("SELECT * FROM projects WHERE id=?").bind(id).first();
    if (!project) return json({ error:"Project not found." },404);
    const { results: media } = await env.DB.prepare(`SELECT m.id,m.object_key,m.original_name,m.content_type,m.size_bytes,m.created_at, pm.sort_order, pm.alt_text
      FROM project_media pm JOIN media_assets m ON m.id=pm.media_id
      WHERE pm.project_id=? ORDER BY pm.sort_order`).bind(id).all();
    const { results: versions } = await env.DB.prepare("SELECT id,version_number,created_at FROM project_versions WHERE project_id=? ORDER BY version_number DESC")
      .bind(id).all();
    return json({ project, media:media||[], versions:versions||[] });
  }
  if (projectMatch && method === "PUT") {
    const id = projectMatch[1], b = await readJson(request);
    let p;
    try { p = cleanProject(b); } catch (e) { return json({ error:e.message },400); }
    try {
      const res = await env.DB.prepare(`UPDATE projects SET title=?,slug=?,summary=?,description=?,demo_url=?,project_type=?,category_id=?,
        featured=?,sort_order=?,updated_at=datetime('now') WHERE id=?`)
        .bind(p.title,p.slug,p.summary,p.description,p.demo_url,p.project_type,p.category_id,p.featured,p.sort_order,id).run();
      if (!res?.meta?.changes) return json({ error:"Project not found." },404);
      if (Array.isArray(b.media_ids)) {
        await env.DB.prepare("DELETE FROM project_media WHERE project_id=?").bind(id).run();
        for (let i=0;i<b.media_ids.length;i++) {
          await env.DB.prepare("INSERT INTO project_media (project_id,media_id,sort_order) VALUES (?,?,?)")
            .bind(id,String(b.media_ids[i]),i).run();
        }
      }
      await log(env,user.email,"update","project",id,{title:p.title});
      return json({ ok:true });
    } catch (e) { return json({ error:"Could not update project. Check slug/category and selected media." },409); }
  }
  if (projectMatch && method === "DELETE") {
    const id = projectMatch[1];
    const mode = url.searchParams.get("permanent");
    if (mode !== "true") {
      await env.DB.prepare("UPDATE projects SET status='archived',updated_at=datetime('now') WHERE id=?").bind(id).run();
      await log(env,user.email,"archive","project",id);
      return json({ ok:true, status:"archived" });
    }
    await env.DB.batch([
      env.DB.prepare("DELETE FROM project_version_media WHERE version_id IN (SELECT id FROM project_versions WHERE project_id=?)").bind(id),
      env.DB.prepare("DELETE FROM project_versions WHERE project_id=?").bind(id),
      env.DB.prepare("DELETE FROM project_media WHERE project_id=?").bind(id),
      env.DB.prepare("DELETE FROM projects WHERE id=?").bind(id)
    ]);
    await log(env,user.email,"permanent-delete","project",id);
    return json({ ok:true });
  }

  const publishMatch = path.match(/^\/api\/projects\/([a-f0-9-]+)\/publish$/i);
  if (publishMatch && method === "POST") {
    const id = publishMatch[1];
    const project = await env.DB.prepare("SELECT * FROM projects WHERE id=?").bind(id).first();
    if (!project) return json({ error:"Project not found." },404);
    const { results: media } = await env.DB.prepare(`SELECT m.id,m.object_key,m.original_name,m.content_type,pm.sort_order,pm.alt_text
      FROM project_media pm JOIN media_assets m ON m.id=pm.media_id WHERE pm.project_id=? ORDER BY pm.sort_order`).bind(id).all();
    const last = await env.DB.prepare("SELECT MAX(version_number) AS n FROM project_versions WHERE project_id=?").bind(id).first();
    const versionId = uuid(), versionNumber = Number(last?.n || 0) + 1;
    const snapshot = {
      id, title:project.title, slug:project.slug, summary:project.summary, description:project.description, demo_url:project.demo_url || "",
      project_type:project.project_type, category_id:project.category_id, featured:!!project.featured,
      media:(media||[]).map(m=>({id:m.id,object_key:m.object_key,original_name:m.original_name,content_type:m.content_type,alt_text:m.alt_text}))
    };
    await env.DB.prepare("INSERT INTO project_versions (id,project_id,version_number,snapshot_json) VALUES (?,?,?,?)")
      .bind(versionId,id,versionNumber,JSON.stringify(snapshot)).run();
    for (const m of media||[]) {
      await env.DB.prepare("INSERT INTO project_version_media (version_id,media_id,sort_order,alt_text) VALUES (?,?,?,?)")
        .bind(versionId,m.id,m.sort_order,m.alt_text||"").run();
    }
    await env.DB.prepare("UPDATE projects SET status='published',published_version_id=?,updated_at=datetime('now') WHERE id=?")
      .bind(versionId,id).run();
    await log(env,user.email,"publish","project",id,{version:versionNumber});
    return json({ ok:true, version_id:versionId, version_number:versionNumber });
  }

  const unarchiveMatch = path.match(/^\/api\/projects\/([a-f0-9-]+)\/restore$/i);
  if (unarchiveMatch && method === "POST") {
    const id = unarchiveMatch[1];
    const res = await env.DB.prepare("UPDATE projects SET status='draft',updated_at=datetime('now') WHERE id=?")
      .bind(id).run();
    if (!res?.meta?.changes) return json({ error:"Project not found." },404);
    await log(env,user.email,"restore-to-draft","project",id);
    return json({ ok:true, status:"draft" });
  }

  const restoreMatch = path.match(/^\/api\/projects\/([a-f0-9-]+)\/restore\/([a-f0-9-]+)$/i);
  if (restoreMatch && method === "POST") {
    const [_,projectId,versionId] = restoreMatch;
    const old = await env.DB.prepare("SELECT * FROM project_versions WHERE id=? AND project_id=?").bind(versionId,projectId).first();
    if (!old) return json({ error:"Version not found." },404);
    const snap = JSON.parse(old.snapshot_json);
    await env.DB.prepare(`UPDATE projects SET title=?,slug=?,summary=?,description=?,project_type=?,category_id=?,
      featured=?,status='draft',updated_at=datetime('now') WHERE id=?`)
      .bind(snap.title,snap.slug,snap.summary,snap.description,snap.project_type,snap.category_id,snap.featured?1:0,projectId).run();
    await env.DB.prepare("DELETE FROM project_media WHERE project_id=?").bind(projectId).run();
    const { results: vm } = await env.DB.prepare("SELECT media_id,sort_order,alt_text FROM project_version_media WHERE version_id=?").bind(versionId).all();
    for (const m of vm||[]) {
      await env.DB.prepare("INSERT INTO project_media (project_id,media_id,sort_order,alt_text) VALUES (?,?,?,?)")
        .bind(projectId,m.media_id,m.sort_order,m.alt_text||"").run();
    }
    await log(env,user.email,"restore-to-draft","project",projectId,{source_version:old.version_number});
    return json({ ok:true, status:"draft" });
  }

  if (path === "/api/media" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT id,object_key,original_name,content_type,size_bytes,created_at FROM media_assets ORDER BY created_at DESC LIMIT 300").all();
    return json({ media:results||[] });
  }
  if (path === "/api/media" && method === "POST") {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return json({ error:"Choose an image file." },400);
    if (!ALLOWED_TYPES.has(file.type)) return json({ error:"Only JPG, PNG, WebP, GIF and AVIF images are allowed." },415);
    if (file.size <= 0 || file.size > MAX_UPLOAD) return json({ error:"Image must be under 1.4 MB for D1 storage." },413);
    const id = uuid(), key = `d1/${id}.${MIME_EXT[file.type]}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const b64 = bytesToBase64(bytes);
    await env.DB.prepare("INSERT INTO media_assets (id,object_key,original_name,content_type,size_bytes,data_base64) VALUES (?,?,?,?,?,?)")
      .bind(id,key,file.name,file.type,file.size,b64).run();
    await log(env,user.email,"upload","media",id,{name:file.name,size:file.size});
    return json({ id, object_key:key, original_name:file.name, content_type:file.type, size_bytes:file.size },201);
  }

  const mediaMatch = path.match(/^\/media\/([a-f0-9-]+)$/i);
  if (mediaMatch && method === "GET") {
    const item = await env.DB.prepare("SELECT content_type,data_base64 FROM media_assets WHERE id=?").bind(mediaMatch[1]).first();
    if (!item || !item.data_base64) return new Response("Not found",{status:404});
    return new Response(base64ToBytes(item.data_base64),{headers:{
      "content-type":item.content_type,
      "cache-control":"private, no-store",
      "x-content-type-options":"nosniff"
    }});
  }

  if (path === "/api/activity" && method === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 100").all();
    return json({ logs:results||[] });
  }
  return json({ error:"Not found." },404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/login" && request.method === "POST") {
      if (!env.ADMIN_PASSWORD) return json({ error:"ADMIN_PASSWORD is not configured in Worker Variables." },500);
      const b = await readJson(request).catch(() => ({}));
      const pwd = String(b.password || "");
      if (!safeEqual(pwd, String(env.ADMIN_PASSWORD))) return json({ error:"Incorrect admin password." },401);
      const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
      const sig = await hmacHex(env.ADMIN_PASSWORD, `session:${exp}`);
      return new Response(JSON.stringify({ ok:true, email: env.ADMIN_EMAIL || "admin" }), {
        status: 200,
        headers: {
          ...JSON_HEADERS,
          "set-cookie": `it_session=${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${7*24*3600}`
        }
      });
    }
    if (url.pathname === "/api/logout") {
      return new Response(JSON.stringify({ ok:true }), {
        status: 200,
        headers: { ...JSON_HEADERS, "set-cookie": "it_session=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" }
      });
    }
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/media/")) {
      const user = await verifyAccess(request, env);
      if (!user) return json({ error:"Please sign in with your admin password." },401);
      try { return await adminRoute(request,env,user,url); }
      catch (e) { return json({ error: e?.status === 400 ? e.message : "Server error.", detail: e?.message || "Unknown error" }, e?.status || 500); }
    }
    return env.ASSETS.fetch(request);
  }
};
