const $ = id => document.getElementById(id);
const API_BASE = (window.API_BASE_URL || "").replace(/\/+$/, "");
let currentStatus = "all", categories = [], selectedMedia = [], editingId = null;

function resolveUrl(path) {
  if (/^https?:\/\//i.test(path)) return path;
  const cleanPath = String(path || "").startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${cleanPath}`;
}

const api = async (path, options = {}) => {
  const res = await fetch(resolveUrl(path), { credentials: "include", ...options });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
};

function notice(message, error = false) {
  $("notice").innerHTML = `<div class="notice ${error ? "error" : ""}">${escapeHtml(message)}</div>`;
  setTimeout(() => { $("notice").innerHTML = ""; }, 5000);
}

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function compressImage(file) {
  if (file.type === "image/gif" && file.size <= 900 * 1024) return file;
  const bmp = await createImageBitmap(file);
  const maxDim = 1600;
  let w = bmp.width, h = bmp.height;
  if (w > maxDim || h > maxDim) {
    const r = Math.min(maxDim / w, maxDim / h);
    w = Math.round(w * r);
    h = Math.round(h * r);
  }
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d").drawImage(bmp, 0, 0, w, h);
  for (const q of [0.85, 0.72, 0.58]) {
    const blob = await new Promise(res => canvas.toBlob(res, "image/webp", q));
    if (blob && (blob.size <= 650 * 1024 || q === 0.58)) {
      const name = file.name.replace(/\.[^.]+$/, "") + ".webp";
      return new File([blob], name, { type: "image/webp" });
    }
  }
  return file;
}

async function uploadFile(file) {
  const ready = await compressImage(file);
  const form = new FormData();
  form.append("file", ready);
  return api("/api/media", { method: "POST", body: form });
}

async function loadMe() {
  const d = await api("/api/me");
  $("userEmail").textContent = d.email;
}

async function loadCategories() {
  const d = await api("/api/categories");
  categories = d.categories || [];
  $("category").innerHTML = '<option value="">No category</option>' +
    categories.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join("");

  const filterEl = $("categoryFilter");
  if (filterEl) {
    const currentVal = filterEl.value || "all";
    filterEl.innerHTML =
      '<option value="all">All Categories</option>' +
      '<option value="uncategorized">Uncategorized</option>' +
      categories.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join("");
    filterEl.value = currentVal;
  }
}

async function loadStats() {
  const [all, media] = await Promise.all([
    api("/api/projects?status=all"),
    api("/api/media")
  ]);
  const projects = all.projects || [];
  $("allCount").textContent = projects.length;
  $("publishedCount").textContent = projects.filter(p => p.status === "published").length;
  $("draftCount").textContent = projects.filter(p => p.status === "draft").length;
  $("mediaCount").textContent = (media.media || []).length;
}

async function loadProjects() {
  $("projectList").innerHTML = '<p class="muted">Loading…</p>';
  const q = $("search").value.trim().toLowerCase();
  const catId = $("categoryFilter") ? $("categoryFilter").value : "all";
  const params = new URLSearchParams({
    status: currentStatus,
    category_id: catId,
    q
  });
  const d = await api(`/api/projects?${params.toString()}`);
  let projects = d.projects || [];

  // Client-side category filter fallback (in case backend worker doesn't filter category_id)
  if (catId === "uncategorized") {
    projects = projects.filter(p => !p.category_id && !p.category_name);
  } else if (catId && catId !== "all") {
    const selectedCat = categories.find(c => String(c.id) === String(catId));
    projects = projects.filter(p =>
      String(p.category_id || "") === String(catId) ||
      (selectedCat && String(p.category_name || "").toLowerCase() === String(selectedCat.name || "").toLowerCase())
    );
  }

  if (q) {
    projects = projects.filter(p =>
      String(p.title || "").toLowerCase().includes(q) ||
      String(p.slug || "").toLowerCase().includes(q) ||
      String(p.category_name || "").toLowerCase().includes(q)
    );
  }

  if (!projects.length) {
    $("projectList").innerHTML = '<div class="empty">No projects in this view yet.</div>';
    return;
  }

  $("projectList").innerHTML = projects.map(p => `<article class="project-row">
    <div><h3>${escapeHtml(p.title)} <span class="status ${escapeHtml(p.status)}">${escapeHtml(p.status)}</span></h3><p>${escapeHtml(p.project_type)} · ${escapeHtml(p.category_name || "No category")} · /${escapeHtml(p.slug)}</p></div>
    <div class="row-actions">
      <button class="small-btn" data-edit="${escapeHtml(p.id)}">Edit</button>
      ${p.status !== "archived" ? `<button class="small-btn publish" data-publish="${escapeHtml(p.id)}">${p.status === "published" ? "Republish" : "Publish"}</button>` : ""}
      ${p.status === "published" ? `<button class="small-btn" data-unpublish="${escapeHtml(p.id)}">Archive</button>` : ""}
      ${p.status === "archived" ? `<button class="small-btn" data-restore="${escapeHtml(p.id)}">Restore to Draft</button>` : ""}
    </div></article>`).join("");
}

async function loadMedia() {
  const d = await api("/api/media");
  $("mediaList").innerHTML = (d.media || []).map(m => `
    <article class="media-card">
      <img loading="lazy" src="${resolveUrl(`/media/${encodeURIComponent(m.id)}`)}" alt="">
      <div class="media-meta">
        <p>${escapeHtml(m.original_name)}<br>${(m.size_bytes / 1024).toFixed(0)} KB</p>
        <button type="button" class="small-btn delete-media-btn" data-delete-media="${escapeHtml(m.id)}">Delete</button>
      </div>
    </article>
  `).join("") || '<div class="empty">No images uploaded yet.</div>';
}

function openNew() {
  editingId = null;
  selectedMedia = [];
  $("projectForm").reset();
  $("projectId").value = "";
  $("dialogTitle").textContent = "New Project";
  $("selectedMedia").innerHTML = "";
  $("projectDialog").showModal();
}

async function openEdit(id) {
  const d = await api(`/api/projects/${encodeURIComponent(id)}`);
  const p = d.project;
  editingId = id;
  selectedMedia = (d.media || []).map(m => m.id);
  $("projectId").value = id;
  $("title").value = p.title;
  $("slug").value = p.slug;
  $("demoUrl").value = p.demo_url || "";
  $("summary").value = p.summary;
  $("description").value = p.description;
  $("projectType").value = p.project_type;
  $("category").value = p.category_id || "";
  $("sortOrder").value = p.sort_order;
  $("featured").checked = !!p.featured;
  $("dialogTitle").textContent = "Edit Project";
  renderSelected();
  $("projectDialog").showModal();
}

function renderSelected() {
  $("selectedMedia").innerHTML = selectedMedia.map((id, idx) => `
    <div class="selected-thumb">
      <img src="${resolveUrl(`/media/${encodeURIComponent(id)}`)}" alt="">
      <span>${escapeHtml(id.slice(0, 8))}</span>
      <button type="button" class="icon-btn" style="font-size:15px;line-height:1" data-remove-media="${idx}" aria-label="Remove image">×</button>
    </div>
  `).join("");
}

$("selectedMedia").addEventListener("click", e => {
  const btn = e.target.closest("[data-remove-media]");
  if (!btn) return;
  selectedMedia.splice(Number(btn.dataset.removeMedia), 1);
  renderSelected();
});

$("mediaList").addEventListener("click", async e => {
  const btn = e.target.closest("[data-delete-media]");
  if (!btn) return;
  const mediaId = btn.dataset.deleteMedia;
  if (!confirm("Delete this image permanently from media library?")) return;
  try {
    await api(`/api/media/${encodeURIComponent(mediaId)}`, { method: "DELETE" });
    selectedMedia = selectedMedia.filter(id => id !== mediaId);
    renderSelected();
    notice("Image deleted.");
    await Promise.all([loadMedia(), loadStats()]);
  } catch (err) {
    notice(err.message, true);
  }
});

$("addCategoryBtn").addEventListener("click", async () => {
  const name = prompt("New category name:");
  if (!name || !name.trim()) return;
  try {
    const created = await api("/api/categories", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: name.trim() })
    });
    await loadCategories();
    $("category").value = created.id;
    notice("Category added.");
  } catch (err) {
    notice(err.message, true);
  }
});

$("newProject").addEventListener("click", openNew);
$("closeDialog").addEventListener("click", () => $("projectDialog").close());
$("cancelDialog").addEventListener("click", () => $("projectDialog").close());

$("projectImages").addEventListener("change", async e => {
  try {
    for (const f of e.target.files) {
      const m = await uploadFile(f);
      selectedMedia.push(m.id);
    }
    renderSelected();
    notice("Images uploaded to private media storage.");
  } catch (err) {
    notice(err.message, true);
  } finally {
    e.target.value = "";
  }
});

$("projectForm").addEventListener("submit", async e => {
  e.preventDefault();
  const body = {
    title: $("title").value,
    slug: $("slug").value,
    demo_url: $("demoUrl").value.trim(),
    summary: $("summary").value,
    description: $("description").value,
    project_type: $("projectType").value,
    category_id: $("category").value || null,
    sort_order: Number($("sortOrder").value || 0),
    featured: $("featured").checked,
    media_ids: selectedMedia
  };
  try {
    if (editingId) {
      await api(`/api/projects/${encodeURIComponent(editingId)}`, {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      });
    } else {
      await api("/api/projects", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      });
    }
    $("projectDialog").close();
    notice("Draft saved. Your public website has not changed.");
    await refresh();
  } catch (err) {
    notice(err.message, true);
  }
});

$("projectList").addEventListener("click", async e => {
  const b = e.target.closest("button");
  if (!b) return;
  try {
    if (b.dataset.edit) await openEdit(b.dataset.edit);
    if (b.dataset.publish && confirm("Publish this version to the public website?")) {
      await api(`/api/projects/${encodeURIComponent(b.dataset.publish)}/publish`, { method: "POST" });
      notice("Project published.");
      await refresh();
    }
    if (b.dataset.unpublish && confirm("Archive this project? It will disappear from the public API but remain saved.")) {
      await api(`/api/projects/${encodeURIComponent(b.dataset.unpublish)}`, { method: "DELETE" });
      notice("Project archived.");
      await refresh();
    }
    if (b.dataset.restore) {
      await api(`/api/projects/${encodeURIComponent(b.dataset.restore)}/restore`, { method: "POST" });
      notice("Project restored as a draft.");
      await refresh();
    }
  } catch (err) {
    notice(err.message, true);
  }
});

$("uploadInput").addEventListener("change", async e => {
  try {
    for (const f of e.target.files) await uploadFile(f);
    notice("Upload complete.");
    await loadMedia();
    await loadStats();
  } catch (err) {
    notice(err.message, true);
  } finally {
    e.target.value = "";
  }
});

document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", async () => {
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("active", x === t));
  currentStatus = t.dataset.status;
  const media = currentStatus === "media";
  $("mediaPanel").hidden = !media;
  $("projectPanel").hidden = media;
  if (media) await loadMedia();
  else await loadProjects();
}));

if ($("categoryFilter")) {
  $("categoryFilter").addEventListener("change", loadProjects);
}

$("search").addEventListener("input", () => {
  clearTimeout(window.searchTimer);
  window.searchTimer = setTimeout(loadProjects, 250);
});

async function refresh() {
  await Promise.all([loadStats(), loadProjects()]);
}

async function boot() {
  try {
    await loadMe();
    await loadCategories();
    await refresh();
  } catch (e) {
    $("userEmail").textContent = "Locked";
    $("projectList").innerHTML = '<div class="empty">Please sign in to manage your projects.</div>';
    $("loginDialog").showModal();
  }
}

$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  $("loginError").hidden = true;
  try {
    await api("/api/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: $("loginPassword").value })
    });
    $("loginPassword").value = "";
    $("loginDialog").close();
    await boot();
  } catch (err) {
    $("loginError").textContent = err.message;
    $("loginError").hidden = false;
  }
});

$("logoutBtn").addEventListener("click", async e => {
  e.preventDefault();
  await api("/api/logout", { method: "POST" }).catch(() => {});
  location.reload();
});

boot();
