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

const artworkMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const artworkDrawers = new WeakMap();
const visibleArtwork = new Set();
const pointerArtwork = new WeakMap();
let motionPaused = false;
let motionFrame;
let lastDraw = 0;

function tickArtwork(now) {
  if (now - lastDraw >= 1000 / 24) {
    lastDraw = now;
    for (const art of visibleArtwork) artworkDrawers.get(art)(now / 1000);
  }
  motionFrame = requestAnimationFrame(tickArtwork);
}

function syncArtworkMotion() {
  const playing = !motionPaused && !artworkMotion.matches;
  if (playing && visibleArtwork.size) {
    if (motionFrame === undefined) motionFrame = requestAnimationFrame(tickArtwork);
  } else if (motionFrame !== undefined) {
    cancelAnimationFrame(motionFrame);
    motionFrame = undefined;
  }
  if (artworkMotion.matches) {
    for (const art of visibleArtwork) artworkDrawers.get(art)(0);
  }
  if (!playing) {
    for (const frame of document.querySelectorAll(".artwork-reactive")) resetPointerArtwork(frame);
  }
  const control = document.getElementById("artwork-motion");
  if (control) {
    control.style.display = artworkMotion.matches ? "none" : "";
    control.textContent = motionPaused ? "Play artwork motion" : "Pause artwork motion";
  }
}

const artworkObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (target.isConnected && isIntersecting) visibleArtwork.add(target);
    else visibleArtwork.delete(target);
  }
  syncArtworkMotion();
});

function watchArtwork(element, draw) {
  draw(0);
  element.dataset.motionArtwork = "";
  artworkDrawers.set(element, draw);
  artworkObserver.observe(element);
  return element;
}

function clearArtwork(root) {
  for (const art of root.querySelectorAll("[data-motion-artwork]")) {
    artworkObserver.unobserve(art);
    visibleArtwork.delete(art);
  }
  syncArtworkMotion();
}

function coverImage(project, attributes = {}) {
  const image = create("img", null, {src: project.cover, alt: "", ...attributes});
  if (project.id !== "the-wheel-of-fate") return image;
  return watchArtwork(image, seconds => {
    const drift = (1 - Math.cos(seconds * .55)) / 2;
    image.style.transform = "scale(" + (1 + drift * .045) + ")";
  });
}

function resetPointerArtwork(frame) {
  const art = pointerArtwork.get(frame);
  if (!art) return;
  art.style.removeProperty("translate");
  art.style.removeProperty("scale");
  frame.style.removeProperty("--art-light");
}

function enablePointerArtwork(link, frame) {
  const art = frame.querySelector("canvas, img");
  if (!art) return;
  pointerArtwork.set(frame, art);
  frame.classList.add("artwork-reactive");
  link.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || motionPaused || artworkMotion.matches) return;
    const bounds = frame.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    art.style.translate = `${(x - .5) * 12}px ${(y - .5) * 8}px`;
    art.style.scale = "1.07";
    frame.style.setProperty("--art-light", `radial-gradient(circle at ${x * 100}% ${y * 100}%, #ffb3db38, transparent 58%)`);
  });
  link.addEventListener("pointerleave", () => resetPointerArtwork(frame));
}

artworkMotion.addEventListener("change", syncArtworkMotion);
const motionControl = create("button", "Pause artwork motion", {
  type: "button", id: "artwork-motion", class: "button"
});
motionControl.addEventListener("click", () => {
  motionPaused = !motionPaused;
  syncArtworkMotion();
});
document.querySelector("footer").append(motionControl);
syncArtworkMotion();

function projectArtwork(kind) {
  const canvas = create("canvas", null, {width: 840, height: 360, "aria-hidden": "true"});
  const ink = canvas.getContext("2d");
  if (!ink) return canvas;
  ink.scale(2, 2);
  const glow = ink.createRadialGradient(210, 82, 4, 210, 82, 242);
  glow.addColorStop(0, "#482038");
  glow.addColorStop(1, "#0b080d");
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

  function paint(time) {
    ink.fillStyle = glow;
    ink.fillRect(0, 0, 420, 180);

    switch (kind) {
      case "moon": {
        disc(211, 74, 47, "#fc9bd3", true);
        disc(232, 59, 43, "#211020", true);
        for (let index = 0; index < 22; index += 1) {
          const y = 122 + index * 2.6;
          const half = 6 + index * 2 + Math.sin(index * 1.8 - time * 2.1) * 10;
          lines([[210-half, y], [210+half, y]], index % 3 ? dim : pink);
        }
        [[136, 48, 5], [275, 56, 4], [302, 103, 6], [108, 93, 3]].forEach(([x,y,s]) => star(x,y,s*(.9+.1*Math.cos(time*2.3+x)),pale));
        break;
      }
      case "spotlight": {
        for (let index = 0; index < 6; index += 1) {
          const y = 38 + index * 21;
          lines([[25,y],[395,y]], "#713b5d");
          lines([[90+index*18,18],[58+index*49,166]], "#6b3254");
        }
        [[147,89,26], [210,88,53], [273,89,26]].forEach(([x,y,s]) => {
          s *= 1 + .08*Math.sin(time*2.4 + x/40);
          star(x+2,y+3,s,"#a02e70");
          star(x,y,s,pale);
        });
        disc(210, 88, 63, pink);
        break;
      }
      case "stage": {
        const sway = Math.sin(time*1.1)*14;
        shape([[60,0],[82,0],[239+sway,152],[149+sway,152]], "#c8538d70");
        shape([[343,0],[362,0],[269-sway,152],[174-sway,152]], "#f69ccb64");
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
        const sky = ink.createLinearGradient(0, 0, 0, 180);
        sky.addColorStop(0, "#4a253b");
        sky.addColorStop(.65, "#a45c76");
        sky.addColorStop(1, "#271421");
        ink.fillStyle = sky;
        ink.fillRect(0, 0, 420, 180);
        disc(250, 36, 17, "#ed9db0", true);

        shape([[0,97],[420,93],[420,180],[0,180]], "#241520");
        shape([[0,116],[134,109],[305,105],[420,115],[420,180],[0,180]], "#392233");
        shape([[16,67],[105,60],[168,84],[168,114],[16,132]], "#512b3c");
        shape([[0,69],[13,59],[106,50],[170,71],[186,84],[105,67],[0,84]], "#251324");
        for (let x = 14; x < 154; x += 12) {
          const y = x < 104 ? 60 - x*.08 : 51 + (x-104)*.35;
          lines([[x,y],[x+5,y+11]], "#795165");
        }
        for (let x = 29; x <= 109; x += 37) {
          ink.fillStyle = "#251725";
          ink.fillRect(x, 87, 23, 24);
          ink.fillStyle = "#c48193";
          ink.fillRect(x+3, 90, 17, 14);
          lines([[x+11,90],[x+11,104]], "#6d4355");
          lines([[x+3,97],[x+20,97]], "#6d4355");
        }
        shape([[299,71],[418,65],[420,129],[299,112]], "#382234");
        shape([[285,74],[299,62],[409,52],[420,58],[420,72]], "#231322");
        lines([[179,106],[258,104],[299,105]], "#b57a86", 2);

        for (let index = 0; index < 3; index += 1) {
          const x = 54 + index*49;
          const y = 82 - index*3;
          const swing = Math.sin(time*1.5 + index*.7) * 2.6;
          lines([[x,y-10],[x+swing,y]], "#e9a3ab");
          disc(x+swing,y+3,6,"#df6b85",true);
          lines([[x+swing,y+8],[x+swing+.5,y+13]], "#f1a5a9");
        }
        for (let index = 0; index < 4; index += 1) {
          const y = 139 + index*8;
          const x = 212 - index*5;
          lines([[x-9,y],[x+11,y],[x+15,y+7],[x-10,y+7],[x-9,y]], "#ac7888");
        }
        function child(x, y, coat, stride, pinwheel = false) {
          disc(x,y,5.8,"#d59b9a",true);
          shape([[x-6,y+1],[x-6,y-4],[x-3,y-7],[x+4,y-7],[x+6,y-3]], "#261827");
          shape([[x-5,y+6],[x+4,y+6],[x+8,y+21],[x-8,y+21]], coat);
          lines([[x-4,y+21],[x-7-stride,y+32],[x-11-stride,y+33]], "#1f1320", 3);
          lines([[x+3,y+21],[x+7+stride,y+31],[x+12+stride,y+31]], "#1f1320", 3);
          lines([[x-5,y+9],[x-12,y+15],[x-14,y+12]], coat, 3);
          lines([[x+4,y+9],[x+11,y+11],[x+15,y+5]], coat, 3);
          if (pinwheel) {
            const px = x+18, py = y-7;
            lines([[x+14,y+7],[px,py]], "#efb4b1");
            for (let blade = 0; blade < 4; blade += 1) {
              const a = time*2.1 + blade*Math.PI/2;
              shape([[px,py],[px+8*Math.cos(a),py+8*Math.sin(a)],[px+5*Math.cos(a+.85),py+5*Math.sin(a+.85)]], blade%2 ? "#f3b6c1" : "#c85c85");
            }
          }
        }
        const step = Math.sin(time*2) * 2.4;
        child(169+step, 103-Math.abs(step)*.4, "#bd627c", step, true);
        child(232-step*.5, 110, "#be8293", -step);

        shape([[354,135],[357,34],[363,19],[368,39],[365,132]], "#2b1727");
        for (let index = 0; index < 12; index += 1) {
          const x = 316 + (index*29)%115;
          const y = 9 + (index*17)%44;
          disc(x,y,14+index%4*2,index%2 ? "#41273a" : "#563245",true);
        }
        for (let index = 0; index < 6; index += 1) {
          const progress = (time*.11 + index*.23)%1;
          const x = 294 + index*14 + Math.sin(progress*6+index)*8;
          const y = 17 + progress*104;
          ink.globalAlpha = Math.sin(progress*Math.PI)*.7;
          shape([[x-2,y],[x+2,y-2],[x+3,y],[x,y+2]], "#f0ad9c");
        }
        ink.globalAlpha = 1;
        break;
      }
      case "city": {
        for (let index = 0; index < 15; index += 1) {
          const x = 20 + index*26;
          const y = 31 + Math.abs(index-7)*8 + (index*37)%28;
          ink.fillStyle = index % 2 ? "#281326" : "#341830";
          ink.fillRect(x, y, 20, 166-y);
          lines([[x,166],[x,y],[x+20,y],[x+20,166]], index % 3 ? dim : pink);
          for (let floor = y+8; floor < 161; floor += 8) lines([[x+5,floor],[x+15,floor]], index % 3 ? "#663853" : (Math.sin(time*1.4+index+floor*.2) > -.23 ? "#ed8bbe" : "#a75e86"));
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
        const angle = time*1.3;
        lines([[209+53*Math.cos(angle),90+53*Math.sin(angle)],[209+70*Math.cos(angle),90+70*Math.sin(angle)]], "#a55d86");
        disc(209+15*Math.cos(angle),90+15*Math.sin(angle),2,"#6a3157",true);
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
        const depth = (1 - Math.cos(time * 1.1)) / 2;
        disc(206,79,6-depth*2,pale,true);
        disc(206,79,10+depth*12,dim);
        break;
      }
      case "theater": {
        for (let index = 0; index < 7; index += 1) {
          lines([[40+index*8,150],[40+index*8,36+index*7],[380-index*8,36+index*7],[380-index*8,150]], index % 2 ? dim : "#ad4f81");
        }
        lines([[0,151],[420,151]],pink,2);
        lines([[146,127],[170,127],[180,115],[193,140],[211,102],[226,134],[240,119],[251,127],[274,127]].map(([x,y]) => [x, 127+(y-127)*(.84+.16*Math.cos(time*3.1))]),pale,2);
        break;
      }
    }
  }
  return watchArtwork(canvas, paint);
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
  clearArtwork(grid);
  grid.replaceChildren();
  content.projects.forEach((project, index) => {
    if (project.draft) return;
    if (activeFilter !== "All" && project.category !== activeFilter) return;
    const card = create("a", null, {class: "project-card", href: `#project/${project.id}`});
    const image = create("div", null, {class: "thumbnail"});
    image.append(project.cover ? coverImage(project, {loading: "lazy"}) : signalArt(index, project));
    enablePointerArtwork(card, image);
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
  if (featured.cover) heroLink.prepend(coverImage(featured, {fetchpriority: "high"}));
  else if (featured.id === "the-wheel-of-fate") heroLink.prepend(signalArt(0, featured));
  enablePointerArtwork(heroLink, heroLink);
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

function renderRitualPreview(project) {
  const [heartbeat, memory] = project.stages;
  const states = [
    {image: heartbeat.image, action: "Send a heartbeat", caption: "Begin with a single pulse."},
    {image: heartbeat.image, action: "Reveal the memory", caption: "The pulse gives the body form."},
    {image: memory.image, action: "Stir the water", caption: "A personal memory takes shape."},
    {image: memory.image, action: "Begin again", caption: "The memory dissolves. The cycle can begin again."}
  ];
  const section = create("section", null, {class: "ritual-preview", "aria-labelledby": "ritual-preview-title"});
  const heading = create("h2", "Try the ritual", {id: "ritual-preview-title"});
  const note = create("p", "A short visual preview of the installation’s interaction.");
  const stage = create("div", null, {class: "ritual-stage"});
  const image = create("img", null, {loading: "lazy"});
  const controls = create("div", null, {class: "ritual-controls"});
  const caption = create("p", null, {role: "status", "aria-atomic": "true"});
  const action = create("button", null, {type: "button", class: "button primary"});
  let step = 0;
  function showStep() {
    const state = states[step];
    stage.dataset.step = String(step);
    image.src = state.image.src;
    image.alt = state.image.alt || "";
    caption.textContent = state.caption;
    action.textContent = state.action;
  }
  action.addEventListener("click", () => {
    step = (step + 1) % states.length;
    showStep();
  });
  stage.append(image);
  controls.append(caption, action);
  section.append(heading, note, stage, controls);
  showStep();
  return section;
}

function renderProjectNavigation(project) {
  const projects = content.projects.filter(item => !item.draft);
  const index = projects.indexOf(project);
  if (index < 0 || projects.length < 2) return null;
  const nav = create("nav", null, {class: "project-neighbors", "aria-label": "Browse projects"});
  for (const [label, neighbor] of [["Previous project", projects[index - 1]], ["Next project", projects[index + 1]]]) {
    if (!neighbor) continue;
    const link = create("a", null, {class: "button", href: `#project/${neighbor.id}`});
    link.append(create("small", label), create("strong", neighbor.title));
    nav.append(link);
  }
  return nav;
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
    art.append(project.cover ? coverImage(project) : projectArtwork(project.artwork));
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
  if (project.id === "the-wheel-of-fate" && project.stages?.[0]?.image && project.stages?.[1]?.image) {
    main.append(renderRitualPreview(project));
  }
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
  const neighbors = renderProjectNavigation(project);
  if (neighbors) page.append(neighbors);
  screen.replaceChildren(page);
}

function render() {
  clearArtwork(screen);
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
  if (!content) return;
  render();
  scrollToHash();
  const title = screen.querySelector(".detail h1");
  if (title) {
    title.tabIndex = -1;
    title.focus({preventScroll: true});
  }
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
