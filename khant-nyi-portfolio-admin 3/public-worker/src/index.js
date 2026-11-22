function json(data,status=200,origin="*") {
  const headers={
    "content-type":"application/json; charset=utf-8",
    "access-control-allow-origin":origin,
    "access-control-allow-methods":"GET, OPTIONS",
    "access-control-allow-headers":"Content-Type",
    "cache-control":"public, max-age=60"
  };
  if (origin !== "*") headers["vary"] = "Origin";
  return new Response(JSON.stringify(data),{status,headers});
}
function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}
export default {
  async fetch(request,env) {
    const url=new URL(request.url);
    const origin=request.headers.get("Origin")||"";
    const allowed=env.ALLOWED_ORIGIN||"*";
    const corsOrigin=(allowed==="*"||origin===allowed)?(allowed==="*"? "*":allowed):"null";
    if(request.method==="OPTIONS") return new Response(null,{status:204,headers:{
      "access-control-allow-origin":corsOrigin,
      "access-control-allow-methods":"GET, OPTIONS",
      "access-control-allow-headers":"Content-Type",
      "access-control-max-age":"86400"
    }});
    if(request.method!=="GET") return json({error:"Method not allowed"},405,corsOrigin);

    if(url.pathname==="/api/projects") {
      const type=url.searchParams.get("type");
      let sql=`SELECT p.id,p.title,p.slug,p.summary,p.description,p.project_type,p.featured,p.sort_order,
        c.name AS category_name,c.slug AS category_slug,v.snapshot_json
        FROM projects p
        JOIN project_versions v ON v.id=p.published_version_id
        LEFT JOIN categories c ON c.id=p.category_id
        WHERE p.status='published'`;
      const params=[];
      if(type){sql+=" AND p.project_type=?";params.push(type);}
      sql+=" ORDER BY p.featured DESC,p.sort_order,p.updated_at DESC";
      const {results}=await env.DB.prepare(sql).bind(...params).all();
      const projects=(results||[]).map(r=>({...JSON.parse(r.snapshot_json),category_name:r.category_name,category_slug:r.category_slug}));
      return json({projects},200,corsOrigin);
    }
    const m=url.pathname.match(/^\/api\/projects\/([a-z0-9-]+)$/i);
    if(m) {
      const row=await env.DB.prepare(`SELECT c.name AS category_name,c.slug AS category_slug,v.snapshot_json
        FROM projects p
        JOIN project_versions v ON v.id=p.published_version_id
        LEFT JOIN categories c ON c.id=p.category_id
        WHERE p.slug=? AND p.status='published'`).bind(m[1]).first();
      if(!row) return json({error:"Project not found"},404,corsOrigin);
      return json({project:{...JSON.parse(row.snapshot_json),category_name:row.category_name,category_slug:row.category_slug}},200,corsOrigin);
    }
    const mediaMatch=url.pathname.match(/^\/media\/([a-f0-9-]+)$/i);
    if(mediaMatch) {
      const media=await env.DB.prepare(`SELECT m.content_type,m.data_base64 FROM media_assets m
        JOIN project_version_media pvm ON pvm.media_id=m.id
        JOIN projects p ON p.published_version_id=pvm.version_id
        WHERE m.id=? AND p.status='published' LIMIT 1`).bind(mediaMatch[1]).first();
      if(!media || !media.data_base64) return new Response("Not found",{status:404});
      const headers={"content-type":media.content_type,"cache-control":"public, max-age=31536000, immutable","x-content-type-options":"nosniff","access-control-allow-origin":corsOrigin};
      if(corsOrigin!=="*") headers["vary"]="Origin";
      return new Response(base64ToBytes(media.data_base64),{headers});
    }
    return json({error:"Not found"},404,corsOrigin);
  }
};
