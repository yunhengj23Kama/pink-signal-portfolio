const screen = document.querySelector("#screen");
let content;
let activeFilter = "All";

const create = (tag, text, attrs = {}) => {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  return node;
};

const projectById = id => content.projects.find(project => project.id === id);

function safeExternal(label, href, className) {
  if (!href) return null;
  try {
    const url = new URL(href);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    return create("a", label, {href: url.href, target: "_blank", rel: "noopener noreferrer", ...(className ? {class: className} : {})});
  } catch {
    return null;
  }
}

function signalArt(index, project) {
  if (project.id === "the-wheel-of-fate") {
    return create("span", null, {class: "wheel-art", "aria-hidden": "true"});
  }
  const canvas = create("canvas", null, {width: 420, height: 180, "aria-hidden": "true"});
  const context = canvas.getContext("2d");
  const glow = context.createRadialGradient(240, 75, 10, 215, 85, 245);
  glow.addColorStop(0, index % 2 ? "#572345" : "#492449");
  glow.addColorStop(1, "#120b19");
  context.fillStyle = glow;
  context.fillRect(0, 0, 420, 180);
  context.strokeStyle = "#82456b80";
  for (let x = 0; x < 420; x += 20) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, 180); context.stroke(); }
  for (let y = 0; y < 180; y += 20) { context.beginPath(); context.moveTo(0, y); context.lineTo(420, y); context.stroke(); }
  context.strokeStyle = "#ff87ce";
  context.lineWidth = 1.5;
  context.shadowColor = "#ff7cc6";
  context.shadowBlur = 10;
  if (project.id === "max-design") {
    for (let n = 0; n < 5; n += 1) {
      const x = 55 + n * 65;
      const y = 45 + (n % 2) * 48;
      context.strokeRect(x, y, 38, 21);
      if (n < 4) { context.beginPath(); context.moveTo(x + 39, y + 10); context.lineTo(x + 64, y + 10); context.lineTo(x + 64, 55 + ((n + 1) % 2) * 48); context.stroke(); }
    }
  } else if (project.category === "Interactive") {
    for (let n = 0; n < 8; n += 1) { const offset = n * 12; context.strokeRect(63 + offset, 19 + offset * .61, 294 - offset * 2, 142 - offset * 1.22); }
  } else {
    for (let band = 0; band < 3; band += 1) {
      context.globalAlpha = 1 - band * .28;
      context.beginPath();
      for (let x = 12; x < 410; x += 1) {
        const swing = Math.sin(x * (.062 + index * .023) + band) * Math.sin(x * .015) ** 2;
        const y = 85 + band * 11 + swing * (46 + 12 * Math.sin(x * .28));
        x === 12 ? context.moveTo(x, y) : context.lineTo(x, y);
      }
      context.stroke();
    }
  }
  return canvas;
}

function renderCards() {
  const grid = document.querySelector("#projects");
  grid.replaceChildren();
  content.projects.forEach((project, index) => {
    if (project.draft) return;
    if (activeFilter !== "All" && project.category !== activeFilter) return;
    const card = create("a", null, {class: "project-card", href: `#project/${project.id}`});
    const image = create("div", null, {class: "thumbnail"});
    image.append(project.cover ? create("img", null, {src: project.cover, alt: "", loading: "lazy"}) : signalArt(index, project));
    const copy = create("div", null, {class: "card-copy"});
    copy.append(create("small", project.medium.toUpperCase()), create("h3", project.title));
    if (project.summary) copy.append(create("p", project.summary));
    card.append(image, copy);
    grid.append(card);
  });
}

function renderProfile() {
  const root = document.querySelector("#profile");
  const profile = content.profile;
  if (profile.name) root.append(create("h3", profile.name));
  if (profile.location) root.append(create("p", profile.location, {class: "muted"}));
  if (profile.bio) root.append(create("p", profile.bio));
  [["Artist statement", profile.statement], ["Education", profile.education], ["Experience, exhibitions & awards", profile.experience], ["Tools & skills", profile.skills]].forEach(([heading, value]) => {
    if (!value) return;
    const section = create("section", null, {class: "profile-block"});
    section.append(create("h3", heading), create("p", value));
    root.append(section);
  });
  const links = create("div", null, {class: "profile-links"});
  if (profile.email) links.append(create("a", "Email", {href: `mailto:${profile.email}`, class: "button"}));
  const website = safeExternal("External portfolio", profile.website, "button");
  if (website) links.append(website);
  if (profile.cv) links.append(create("a", "Download CV", {href: profile.cv, class: "button"}));
  if (links.children.length) root.append(links);
}

function renderHome() {
  screen.replaceChildren(document.querySelector("#home-template").content.cloneNode(true));
  const featured = projectById(content.site.featuredProject) || content.projects[0];
  const heroLink = document.querySelector("#hero-link");
  document.querySelector("#hero-project-title").textContent = featured.title;
  heroLink.href = `#project/${featured.id}`;
  heroLink.setAttribute("aria-label", `Open ${featured.title}`);
  if (featured.cover) heroLink.prepend(create("img", null, {src: featured.cover, alt: "", fetchpriority: "high"}));
  else if (featured.id === "the-wheel-of-fate") heroLink.prepend(signalArt(0, featured));
  document.querySelector("#tagline").textContent = content.site.tagline;
  const filters = document.querySelector("#filters");
  const categories = new Set(content.projects.filter(project => !project.draft).map(project => project.category));
  ["All", ...categories].forEach(label => {
    const button = create("button", label, {type: "button", "aria-pressed": activeFilter === label});
    button.addEventListener("click", () => {
      activeFilter = label;
      [...filters.children].forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      renderCards();
    });
    filters.append(button);
  });
  renderCards();
  renderProfile();
}

function renderAsset(asset) {
  const figure = create("figure", null, {class: "asset"});
  const type = asset.type || "file";
  if (type === "audio") figure.append(create("audio", null, {src: asset.src, controls: "", preload: "metadata"}));
  else if (type === "video") figure.append(create("video", null, {src: asset.src, controls: "", preload: "metadata", playsinline: ""}));
  else if (type === "image") figure.append(create("img", null, {src: asset.src, alt: asset.alt || asset.label || "Project image", loading: "lazy"}));
  else if (type === "embed") {
    figure.append(create("iframe", null, {
      src: asset.src,
      title: asset.label || "Embedded project media",
      allowfullscreen: "",
      class: asset.format || "video-player"
    }));
  }
  const caption = create("figcaption");
  if (type === "file") caption.append(create("a", asset.label || "Download project file", {href: asset.src}));
  else if (asset.label) caption.append(create("span", asset.label));
  const fallback = safeExternal(asset.fallbackLabel || "Open original", asset.fallbackUrl);
  if (fallback) caption.append(fallback);
  if (type === "image" && asset.fullSize) {
    caption.append(create("a", "View full-size image", {href: asset.src, target: "_blank", rel: "noopener"}));
  }
  if (caption.childNodes.length) figure.append(caption);
  return figure;
}

function renderDetail(project) {
  const page = create("article", null, {class: "detail"});
  page.append(create("a", "All work", {href: "#work", class: "button"}));
  const head = create("header", null, {class: "detail-head"});
  head.append(create("p", project.medium.toUpperCase(), {class: "eyebrow"}), create("h1", project.title));
  if (project.summary) head.append(create("p", project.summary));
  page.append(head);
  const grid = create("div", null, {class: "detail-grid"});
  const main = create("div");
  const media = create("section", null, {class: "media-list"});
  media.append(create("h2", "Project media"));
  (project.media || []).forEach(asset => media.append(renderAsset(asset)));
  const external = safeExternal("Open project demo", project.externalUrl, "button");
  if (external) media.append(external);
  if (!(project.media || []).length && !external) media.append(create("p", "Project media will appear here.", {class: "empty"}));
  main.append(media);
  [["Concept & context", project.concept], ["Process & technical decisions", project.process]].forEach(([heading, value]) => {
    if (!value) return;
    const section = create("section");
    section.append(create("h2", heading), create("p", value));
    main.append(section);
  });
  for (const [heading, entries] of [
    ["The Participant Experience", project.stages],
    ["Technical Implementation", project.technicalDetails]
  ]) {
    if (!entries?.length) continue;
    const section = create("section");
    section.append(create("h2", heading));
    for (const stage of entries) {
      const step = create("div", null, {class: "experience-stage"});
      step.append(create("h3", stage.title), create("p", stage.text));
      if (stage.image) step.append(renderAsset(stage.image));
      section.append(step);
    }
    main.append(section);
  }
  if (project.closingQuestion) {
    const closer = create("blockquote", null, {class: "project-question"});
    closer.append(create("p", project.closingQuestion));
    main.append(closer);
  }
  const aside = create("aside");
  const meta = create("dl", null, {class: "meta"});
  [["Medium", project.medium], ["Year", project.year], ["My role", project.role], ["Tools / platform", project.tools], ["Collaborators / credits", project.credits], ["Review notes & cue points", project.cue], ["Playback or setup", project.requirements]].forEach(([term, value]) => {
    if (!value) return;
    const row = create("div");
    row.append(create("dt", term), create("dd", value));
    meta.append(row);
  });
  aside.append(meta);
  grid.append(main, aside);
  page.append(grid);
  screen.replaceChildren(page);
}

function render() {
  const fragment = location.hash.slice(1);
  const project = fragment.startsWith("project/") ? projectById(fragment.slice(8)) : null;
  if (project) renderDetail(project);
  else renderHome();
}

function scrollToHash() {
  const fragment = location.hash.slice(1);
  const anchor = ["work", "about"].includes(fragment) ? document.getElementById(fragment) : null;
  anchor ? anchor.scrollIntoView() : window.scrollTo(0, 0);
}

window.addEventListener("hashchange", () => {
  if (content) { render(); scrollToHash(); }
});

fetch("./content.json", {cache: "no-store"})
  .then(response => {
    if (!response.ok) throw new Error(`Could not load content.json (${response.status}).`);
    return response.json();
  })
  .then(data => {
    content = data;
    document.title = `${content.site.title} — Graduate Portfolio`;
    document.querySelector("#brand").textContent = content.site.title;
    document.querySelector("#footer-brand").textContent = content.site.title;
    render();
    scrollToHash();
  })
  .catch(error => screen.replaceChildren(create("p", `${error.message} Open this site through a web server or GitHub Pages.`, {class: "error", role: "alert"})));
