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

function projectArtwork(kind) {
  const canvas = create("canvas", null, {width: 840, height: 360, "aria-hidden": "true"});
  const ink = canvas.getContext("2d");
  if (!ink) return canvas;
  ink.scale(2, 2);
  const glow = ink.createRadialGradient(210, 82, 4, 210, 82, 242);
  glow.addColorStop(0, "#482038");
  glow.addColorStop(1, "#0b080d");
  ink.fillStyle = glow;
  ink.fillRect(0, 0, 420, 180);

  const pink = "#ff89cb";
  const pale = "#ffd4ea";
  const dim = "#844265";
  function lines(points, color, width = 1) {
    ink.beginPath();
    points.forEach(([x, y], index) => index ? ink.lineTo(x, y) : ink.moveTo(x, y));
    ink.lineWidth = width;
    ink.strokeStyle = color;
    ink.stroke();
  }
  function disc(x, y, radius, color, filled = false) {
    ink.beginPath();
    ink.arc(x, y, radius, 0, Math.PI * 2);
    ink.lineWidth = 1;
    if (filled) {
      ink.fillStyle = color;
      ink.fill();
    } else {
      ink.strokeStyle = color;
      ink.stroke();
    }
  }
  function shape(points, color) {
    ink.beginPath();
    points.forEach(([x, y], index) => index ? ink.lineTo(x, y) : ink.moveTo(x, y));
    ink.closePath();
    ink.fillStyle = color;
    ink.fill();
  }
  function star(x, y, size, color) {
    shape([[x, y-size], [x+size/5, y-size/5], [x+size, y], [x+size/5, y+size/5], [x, y+size], [x-size/5, y+size/5], [x-size, y], [x-size/5, y-size/5]], color);
  }

  switch (kind) {
    case "moon": {
      disc(211, 74, 47, "#fc9bd3", true);
      disc(232, 59, 43, "#211020", true);
      for (let index = 0; index < 22; index += 1) {
        const y = 122 + index * 2.6;
        const half = 6 + index * 2 + Math.sin(index * 1.8) * 10;
        lines([[210-half, y], [210+half, y]], index % 3 ? dim : pink);
      }
      [[136, 48, 5], [275, 56, 4], [302, 103, 6], [108, 93, 3]].forEach(([x,y,s]) => star(x,y,s,pale));
      break;
    }
    case "spotlight": {
      for (let index = 0; index < 6; index += 1) {
        const y = 38 + index * 21;
        lines([[25,y],[395,y]], "#713b5d");
        lines([[90+index*18,18],[58+index*49,166]], "#6b3254");
      }
      [[147,89,26], [210,88,53], [273,89,26]].forEach(([x,y,s]) => {
        star(x+2,y+3,s,"#a02e70");
        star(x,y,s,pale);
      });
      disc(210, 88, 63, pink);
      break;
    }
    case "stage": {
      shape([[60,0],[82,0],[239,152],[149,152]], "#c8538d70");
      shape([[343,0],[362,0],[269,152],[174,152]], "#f69ccb64");
      shape([[199,18],[222,18],[286,149],[135,149]], "#f69ccb28");
      for (let index = 0; index < 10; index += 1) {
        lines([[0,138+index*5],[420,138+index*5]], index % 3 ? dim : pink);
        lines([[210,128],[index*53-28,180]], dim);
      }
      ink.beginPath();
      ink.moveTo(210, 126);
      ink.bezierCurveTo(177, 102, 186, 80, 210, 96);
      ink.bezierCurveTo(234, 80, 243, 102, 210, 126);
      ink.strokeStyle = pale;
      ink.lineWidth = 2;
      ink.stroke();
      break;
    }
    case "landscape": {
      disc(269, 49, 27, "#eb78b2", true);
      for (let layer = 0; layer < 4; layer += 1) {
        const ridge = [[0,180]];
        for (let x = 0; x <= 420; x += 6) {
          const y = 78 + layer*22 - 24*Math.sin(x*.019 + layer) ** 4 + 9*Math.sin(x*.045 + layer);
          ridge.push([x, y]);
        }
        shape([...ridge, [420,180]], ["#532a44","#3e1b34","#2b1429","#160e1d"][layer]);
        lines(ridge.slice(1), ["#a45c84","#8a476f","#663452","#492540"][layer]);
      }
      lines([[203,128],[228,136],[198,145],[232,152],[215,159],[248,166],[208,180]], pink);
      break;
    }
    case "city": {
      for (let index = 0; index < 15; index += 1) {
        const x = 20 + index*26;
        const y = 31 + Math.abs(index-7)*8 + (index*37)%28;
        ink.fillStyle = index % 2 ? "#281326" : "#341830";
        ink.fillRect(x, y, 20, 166-y);
        lines([[x,166],[x,y],[x+20,y],[x+20,166]], index % 3 ? dim : pink);
        for (let floor = y+8; floor < 161; floor += 8) lines([[x+5,floor],[x+15,floor]], index % 3 ? "#663853" : "#ed8bbe");
      }
      lines([[0,166],[420,166]], pink, 2);
      lines([[210,13],[210,35]], pale);
      break;
    }
    case "record": {
      disc(209, 90, 76, "#160d18", true);
      for (let radius = 27; radius <= 76; radius += 3) disc(209,90,radius,radius % 2 ? "#713a5c" : "#451d38");
      disc(209,90,22,pink,true);
      disc(209,90,4,"#1d0d1b",true);
      lines([[319,33],[295,62],[287,102],[273,112]], pale, 2);
      disc(319,33,9,dim);
      star(98,69,9,pink);
      star(111,106,4,pale);
      break;
    }
    case "room": {
      const center = [206,79];
      [[0,0],[420,0],[0,180],[420,180],[94,180],[320,180]].forEach(point => lines([center,point],dim));
      [1, .76, .53, .31].forEach(scale => {
        const x = 154*scale, y = 73*scale;
        lines([[206-x,79-y],[206+x,79-y],[206+x,79+y],[206-x,79+y],[206-x,79-y]],pink);
      });
      lines([[52,152],[360,152]],pale);
      disc(206,79,6,pale,true);
      break;
    }
    case "theater": {
      for (let index = 0; index < 7; index += 1) {
        lines([[40+index*8,150],[40+index*8,36+index*7],[380-index*8,36+index*7],[380-index*8,150]], index % 2 ? dim : "#ad4f81");
      }
      lines([[0,151],[420,151]],pink,2);
      lines([[146,127],[170,127],[180,115],[193,140],[211,102],[226,134],[240,119],[251,127],[274,127]],pale,2);
      break;
    }
  }
  return canvas;
}

function signalArt(index, project) {
  if (project.artwork) return projectArtwork(project.artwork);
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
  if (asset.type === "link") {
    return safeExternal(asset.fallbackLabel, asset.fallbackUrl, "button primary") || create("span");
  }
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
  const intro = create("div");
  intro.append(create("p", project.medium.toUpperCase(), {class: "eyebrow"}), create("h1", project.title));
  if (project.summary) intro.append(create("p", project.summary));
  head.append(intro);
  if (project.cover || project.artwork) {
    head.classList.add("detail-head-with-art");
    const art = create("div", null, {class: "detail-art", "aria-hidden": "true"});
    art.append(project.cover ? create("img", null, {src: project.cover, alt: ""}) : projectArtwork(project.artwork));
    head.append(art);
  }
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
