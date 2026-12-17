//#region src/auth/template-demo-toolbar.ts
/**
* The page of a template demo's preview toolbar: the bar on top, the app in a
* frame below. Its look follows the toolbar Studio's preview shows for an app
* being built. A plain page with its own script, because it is served by the
* app's server and never hydrated by the app.
*/
function renderTemplateDemoToolbarPage(options) {
	const config = JSON.stringify({
		viewerId: options.viewerId,
		usersPath: options.usersPath,
		switchPath: options.switchPath
	}).replaceAll("<", "\\u003c");
	const { useTemplateUrl } = options;
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Template preview</title>
<style>${TOOLBAR_CSS}</style>
</head>
<body>
<div class="page">
  <header class="bar">
    <div>${useTemplateUrl !== null && /^https?:\/\//i.test(useTemplateUrl) ? `<a class="use-template" href="${escapeHtml(useTemplateUrl)}" target="_top">Use template</a>` : ""}</div>
    <div class="devices" role="group" aria-label="Device">
      <button class="icon-button" data-width="100%" aria-label="Desktop" aria-pressed="true">${ICONS.desktop}</button>
      <button class="icon-button" data-width="768px" aria-label="Tablet" aria-pressed="false">${ICONS.tablet}</button>
      <button class="icon-button" data-width="393px" aria-label="Mobile" aria-pressed="false">${ICONS.mobile}</button>
    </div>
    <div class="end">
      <span class="problem" role="alert" hidden></span>
      <div class="picker">
        <span class="preview-label" aria-hidden="true">Preview as:</span>
        <button class="trigger" aria-controls="toolbar-menu" aria-expanded="false" aria-label="Preview as">
          <span class="avatar small" aria-hidden="true"></span>
          <span class="name">…</span>
          ${ICONS.chevron}
        </button>
        <div class="menu" id="toolbar-menu" hidden>
          <label class="search">${ICONS.search}<input placeholder="Search users or groups" aria-label="Search users or groups"></label>
          <ul class="list" aria-label="Users"></ul>
        </div>
      </div>
    </div>
  </header>
  <div class="stage">
    <iframe class="frame" src="${escapeHtml(options.appPath)}" title="App preview"></iframe>
  </div>
</div>
<script type="application/json" id="template-demo-toolbar">${config}<\/script>
<script>${TOOLBAR_SCRIPT}<\/script>
</body>
</html>`;
}
function escapeHtml(value) {
	return value.replaceAll("&", "&amp;").replaceAll("\"", "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
const svg = (paths) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
	desktop: svg("<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>"),
	tablet: svg("<rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\"/><line x1=\"12\" x2=\"12.01\" y1=\"18\" y2=\"18\"/>"),
	mobile: svg("<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>"),
	chevron: svg("<path d=\"m6 9 6 6 6-6\"/>").replace("<svg", "<svg class=\"chevron\""),
	search: svg("<circle cx=\"11\" cy=\"11\" r=\"8\"/><path d=\"m21 21-4.3-4.3\"/>"),
	globe: svg("<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20\"/><path d=\"M2 12h20\"/>"),
	check: svg("<path d=\"M20 6 9 17l-5-5\"/>").replace("<svg", "<svg class=\"check\"")
};
const TOOLBAR_CSS = `
:root {
  color-scheme: light dark;
  --tb-surface: light-dark(#ffffff, #18191b);
  --tb-field: light-dark(#f5f6f7, #232427);
  --tb-field-hover: light-dark(#e9eaed, #2e3135);
  --tb-text: light-dark(#111822, #edeef0);
  --tb-label: light-dark(#5a5d63, #b0b4ba);
  --tb-muted: light-dark(#5a5d63, #9a9fa6);
  --tb-faint: light-dark(#8f95a0, #777b84);
  --tb-icon: light-dark(#717479, #9a9fa6);
  --tb-border: light-dark(#e4e6ea, #363a3f);
  --tb-border-subtle: light-dark(#eceef1, #2e3135);
  --tb-stage: light-dark(#343a40, #0e0f10);
  --tb-shadow: light-dark(rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.5));
  --tb-avatar: light-dark(#e6eef9, #1f3352);
  --tb-avatar-text: light-dark(#2a5aa8, #a9c6f0);
  --tb-focus: light-dark(#386af5, #6b8ff8);
  --tb-danger: light-dark(#b42318, #f97066);
}
* { box-sizing: border-box; }
html, body { height: 100%; margin: 0; color: var(--tb-text); background: var(--tb-stage); font: 13px / 1.3 Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
button { cursor: pointer; font: inherit; }
button:disabled { cursor: default; }
button:focus-visible, a:focus-visible { outline: 2px solid var(--tb-focus); outline-offset: 1px; }
svg { width: 18px; height: 18px; }
.page { display: flex; flex-direction: column; height: 100vh; }
.bar { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; height: 48px; padding: 0 16px; background: var(--tb-surface); box-shadow: 0 3px 4px -2px var(--tb-shadow); }
.end { display: flex; justify-content: flex-end; align-items: center; gap: 8px; min-width: 0; }
.devices { display: inline-flex; gap: 2px; padding: 2px; background: var(--tb-field); border-radius: 8px; }
.icon-button { display: inline-flex; padding: 6px; color: var(--tb-icon); background: none; border: 1px solid transparent; border-radius: 7px; }
.icon-button:hover { color: var(--tb-text); }
.icon-button[aria-pressed="true"] { color: var(--tb-text); background: var(--tb-surface); border-color: var(--tb-border-subtle); box-shadow: 0 1px 2px -1px var(--tb-shadow); }
.use-template { display: inline-flex; align-items: center; min-height: 36px; padding: 0 13px; color: #ffffff; background: linear-gradient(180deg, #282f40 14%, #18202d 100%); border: 1px solid transparent; border-radius: 8px; box-shadow: 0 1px 1px 0 rgba(255, 255, 255, 0.15) inset, 0 0 1px 0 rgba(0, 0, 0, 0.24) inset, 0 1px 3px -1px rgba(0, 0, 0, 0.08); font-size: 14px; font-weight: 500; line-height: 20px; text-decoration: none; }
.use-template:hover { background: linear-gradient(0deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.08) 100%), linear-gradient(180deg, #282f40 14%, #18202d 100%); }
.preview-label { flex-shrink: 0; color: var(--tb-label); font-size: 12px; font-weight: 500; line-height: 16px; }
.picker { position: relative; display: flex; align-items: center; gap: 8px; min-width: 0; }
.trigger { display: inline-flex; align-items: center; gap: 8px; width: 240px; max-width: 100%; height: 32px; padding: 0 10px; color: var(--tb-text); background: var(--tb-field); border: 0; border-radius: 8px; }
.trigger:hover:enabled { background: var(--tb-field-hover); }
.chevron { width: 16px; margin-left: auto; color: var(--tb-label); }
.name, .email, .problem { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.problem { color: var(--tb-danger); font-size: 12px; }
.avatar { display: inline-flex; flex-shrink: 0; align-items: center; justify-content: center; width: 32px; height: 32px; color: var(--tb-avatar-text); background: var(--tb-avatar); border-radius: 50%; font-size: 13px; font-weight: 600; overflow: hidden; }
.avatar.small { width: 20px; height: 20px; font-size: 9px; }
.avatar.anonymous { color: var(--tb-faint); background: var(--tb-field-hover); }
.avatar img { width: 100%; height: 100%; object-fit: cover; }
.avatar svg { width: 60%; height: 60%; }
.menu { position: absolute; top: calc(100% + 4px); right: 0; z-index: 10; width: 300px; max-width: 94vw; padding: 8px; color: var(--tb-text); background: var(--tb-surface); border: 1px solid var(--tb-border); border-radius: 10px; box-shadow: 0 8px 24px var(--tb-shadow); }
.search { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; padding: 0 8px; color: var(--tb-faint); background: var(--tb-field); border-radius: 7px; }
.search:focus-within { outline: 1px solid var(--tb-focus); }
.search svg { width: 14px; }
.search input { flex: 1; padding: 7px 0; color: var(--tb-text); background: none; border: 0; outline: none; font: inherit; }
.list { max-height: min(320px, 55vh); margin: 0; padding: 0; overflow-y: auto; list-style: none; }
.divider { height: 1px; margin: 4px 2px; background: var(--tb-border-subtle); }
.empty { padding: 8px; color: var(--tb-muted); }
.row { display: flex; align-items: center; gap: 10px; width: 100%; padding: 6px 8px; color: var(--tb-text); background: none; border: 0; border-radius: 6px; text-align: left; }
.row:hover:enabled { background: var(--tb-field); }
.row[aria-current="true"] .name { font-weight: 600; }
.row > .check { width: 16px; flex-shrink: 0; color: var(--tb-muted); }
.row-text { display: flex; flex: 1; flex-direction: column; gap: 1px; min-width: 0; }
.email { color: var(--tb-muted); font-size: 12px; }
.groups { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 2px; }
.groups span { padding: 1px 4px; color: light-dark(#383b3d, #d3d5d9); background: light-dark(#f0f0f4, #2e3135); border-radius: 3px; font-size: 12px; }
.stage { display: flex; flex: 1; justify-content: center; min-height: 0; }
.frame { max-width: 100%; height: 100%; width: 100%; background: #ffffff; border: 0; }
@media (max-width: 600px) {
  .bar { grid-template-columns: auto 1fr; }
  .devices, .preview-label { display: none; }
}
`;
const TOOLBAR_SCRIPT = `
(() => {
  const GLOBE_ICON = ${JSON.stringify(ICONS.globe)};
  const CHECK_ICON = ${JSON.stringify(ICONS.check)};
  const config = JSON.parse(document.getElementById("template-demo-toolbar").textContent);
  const frame = document.querySelector(".frame");
  const trigger = document.querySelector(".trigger");
  const menu = document.querySelector(".menu");
  const list = document.querySelector(".list");
  const search = document.querySelector(".search input");
  const problem = document.querySelector(".problem");
  const VISITOR = { id: null, name: "Visitor", groups: [], imageUrl: null };
  let users = null;
  let loading = false;
  let loadFailed = false;
  let viewerId = config.viewerId;
  // Each switch counts up, so a user list or viewer answer asked before it cannot undo it.
  let viewerVersion = 0;
  let switching = false;

  for (const button of document.querySelectorAll(".icon-button")) {
    button.addEventListener("click", () => {
      for (const other of document.querySelectorAll(".icon-button")) other.setAttribute("aria-pressed", String(other === button));
      frame.style.width = button.dataset.width;
    });
  }

  const showProblem = (message) => {
    problem.textContent = message || "";
    problem.hidden = !message;
  };

  const initial = (name) => name.trim().slice(0, 1).toUpperCase();

  const avatar = (viewer, small) => {
    const element = document.createElement("span");
    element.className = "avatar" + (small ? " small" : "") + (viewer.id === null ? " anonymous" : "");
    element.setAttribute("aria-hidden", "true");
    if (viewer.imageUrl && /^https:\\/\\//.test(viewer.imageUrl)) {
      const image = document.createElement("img");
      image.src = viewer.imageUrl;
      image.alt = "";
      element.append(image);
    } else if (viewer.id === null) {
      element.innerHTML = GLOBE_ICON;
    } else {
      element.textContent = initial(viewer.name);
    }
    return element;
  };

  const shownViewer = () => (viewerId === null ? VISITOR : (users || []).find((user) => user.id === viewerId) || null);

  const renderTrigger = () => {
    const viewer = shownViewer();
    trigger.querySelector(".avatar").replaceWith(avatar(viewer || VISITOR, true));
    trigger.querySelector(".name").textContent = viewer ? viewer.name : "…";
    trigger.setAttribute("aria-label", "Preview as " + (viewer ? viewer.name : ""));
  };

  const row = (viewer) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.className = "row";
    if (viewer.id === viewerId) button.setAttribute("aria-current", "true");
    button.disabled = switching;
    const text = document.createElement("span");
    text.className = "row-text";
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = viewer.name;
    text.append(name);
    if (viewer.email && viewer.email !== viewer.name) {
      const email = document.createElement("span");
      email.className = "email";
      email.textContent = viewer.email;
      text.append(email);
    }
    if (viewer.groups.length > 0) {
      const groups = document.createElement("span");
      groups.className = "groups";
      groups.append(...viewer.groups.map((group) => Object.assign(document.createElement("span"), { textContent: group })));
      text.append(groups);
    }
    button.append(avatar(viewer, false), text);
    if (viewer.id === viewerId) button.insertAdjacentHTML("beforeend", CHECK_ICON);
    button.addEventListener("click", () => switchTo(viewer.id));
    item.append(button);
    return item;
  };

  const renderList = () => {
    const term = search.value.trim().toLowerCase();
    const matches = (users || []).filter((user) =>
      [user.name, user.email, ...user.groups].some((value) => value && value.toLowerCase().includes(term)));
    const divider = document.createElement("li");
    divider.className = "divider";
    divider.setAttribute("aria-hidden", "true");
    const rows = [row(VISITOR), divider];
    if (users === null) rows.push(Object.assign(document.createElement("li"), { className: "empty", textContent: loadFailed ? "Could not load the users." : "Loading users…" }));
    else if (matches.length === 0) rows.push(Object.assign(document.createElement("li"), { className: "empty", textContent: "No users found" }));
    else rows.push(...matches.map(row));
    list.replaceChildren(...rows);
  };

  const setOpen = (open) => {
    const focusWasInMenu = menu.contains(document.activeElement);
    menu.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) {
      search.value = "";
      if (users === null && !loading) void loadUsers();
      renderList();
      search.focus();
    } else if (focusWasInMenu) {
      trigger.focus();
    }
  };

  const loadUsers = async () => {
    loading = true;
    loadFailed = false;
    const version = viewerVersion;
    try {
      const response = await fetch(config.usersPath, { credentials: "same-origin" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        loadFailed = true;
        showProblem(body.error || "Could not load the users.");
        return;
      }
      users = body.users;
      if (version === viewerVersion) viewerId = body.viewerId;
      showProblem("");
      renderTrigger();
    } catch {
      loadFailed = true;
      showProblem("Could not load the users.");
    } finally {
      loading = false;
      renderList();
    }
  };

  const checkViewer = async () => {
    const version = viewerVersion;
    try {
      const response = await fetch(config.usersPath + "?viewer-only", { credentials: "same-origin" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        showProblem(body.error || "Could not load the users.");
        return;
      }
      if (version !== viewerVersion) return;
      viewerId = body.viewerId;
      renderTrigger();
    } catch {}
  };

  const switchTo = async (userId) => {
    if (switching || userId === viewerId) {
      setOpen(false);
      return;
    }
    switching = true;
    viewerVersion += 1;
    setOpen(false);
    trigger.disabled = true;
    showProblem("");
    try {
      const response = await fetch(config.switchPath, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        showProblem(body.error || "Could not switch the user. Try again.");
        return;
      }
      viewerId = body.viewerId;
      renderTrigger();
      frame.contentWindow.location.reload();
    } catch {
      showProblem("Could not switch the user. Try again.");
    } finally {
      switching = false;
      trigger.disabled = false;
      if (document.activeElement === document.body) trigger.focus();
    }
  };

  let shownPath = null;
  let viewerCheck = null;
  const showFramePage = () => {
    const page = frame.contentWindow.location;
    const path = page.pathname + page.search + page.hash;
    history.replaceState(history.state, "", path);
    if (path === shownPath) return;
    shownPath = path;
    clearTimeout(viewerCheck);
    viewerCheck = setTimeout(() => {
      if (users !== null && !switching) void checkViewer();
    }, 300);
  };
  frame.addEventListener("load", () => {
    try {
      shownPath = null;
      showFramePage();
      const frameHistory = frame.contentWindow.history;
      for (const name of ["pushState", "replaceState"]) {
        const original = frameHistory[name].bind(frameHistory);
        frameHistory[name] = (...args) => {
          original(...args);
          showFramePage();
        };
      }
      frame.contentWindow.addEventListener("popstate", showFramePage);
      // The app's clicks and keys stay in its frame, so the open menu listens there too.
      frame.contentWindow.addEventListener("pointerdown", () => setOpen(false));
      frame.contentWindow.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setOpen(false);
      });
    } catch {}
  });

  trigger.addEventListener("click", () => setOpen(menu.hidden));
  search.addEventListener("input", renderList);
  document.addEventListener("click", (event) => {
    if (!menu.hidden && !event.target.closest(".picker")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });

  renderTrigger();
  void loadUsers();
})();
`;

//#endregion
export { renderTemplateDemoToolbarPage };