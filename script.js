"use strict";

// Theme changes leave the current papers and summaries alone.
const colorTheme = (() => {
  const root = document.documentElement;
  const control = document.querySelector(".theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const label = `Switch to ${theme === "day" ? "night" : "day"} theme`;
    control.setAttribute("aria-label", label);
    control.title = label;
    themeColor.content = getComputedStyle(root).getPropertyValue("--background").trim();
  }

  function setTheme(theme) {
    if (theme !== "day" && theme !== "night") return;
    applyTheme(theme);
    try { localStorage.setItem("jiaxin-theme-mode", theme); } catch {}
  }
  control.addEventListener("click", () => {
    setTheme(root.dataset.theme === "day" ? "night" : "day");
  });
  applyTheme(root.dataset.theme === "day" ? "day" : "night");
  control.hidden = false;
  return { set: setTheme, get: () => root.dataset.theme };
})();

const filters = document.querySelectorAll("[data-filter]");
const papers = document.querySelectorAll("#publication-list .paper");

function showTopic(button) {
  const isAll = button.dataset.filter === "all";
  filters.forEach(filter => {
    const selected = filter === button;
    filter.classList.toggle("active", selected);
    filter.setAttribute("aria-pressed", String(selected));
  });
  let count = 0;
  papers.forEach(paper => {
    paper.hidden = !isAll && paper.dataset.category !== button.dataset.filter;
    if (!paper.hidden) count++;
  });
  const title = document.getElementById("topic-title");
  title.hidden = isAll;
  title.textContent = isAll ? "" : button.querySelector(".topic-label").textContent;
  document.getElementById("result-status").textContent = `${isAll ? "All publications" : title.textContent}: ${count} paper${count === 1 ? "" : "s"} shown.`;
}

filters.forEach(button => button.addEventListener("click", event => showTopic(event.currentTarget)));

// Full publications and Experience have their own views.
(() => {
  const content = document.getElementById("main");
  const separateViews = new Set(["publications", "experience"]);
  const pageSections = Array.from(content.children).filter(child => child.tagName === "SECTION");
  const footer = content.querySelector("footer");
  const skipLink = document.querySelector(".skip-link");
  const sections = Array.from(document.querySelectorAll('.hotbar a[href^="#"]'))
    .map(link => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter(item => item.section);
  let frame = 0;
  let homeScroll = 0;

  function showView(hash) {
    const target = document.getElementById(hash.slice(1));
    const sectionId = target?.closest("section")?.id;
    const view = separateViews.has(sectionId) ? sectionId : "home";
    const previous = content.dataset.view || "home";
    if (view !== "home" && previous === "home") homeScroll = window.scrollY;
    content.dataset.view = view;
    pageSections.forEach(section => {
      section.hidden = view === "home" ? separateViews.has(section.id) : section.id !== view;
    });
    footer.hidden = view !== "home";
    skipLink.setAttribute("href", view === "home" ? "#main" : `#${view}`);
    const revealPaper = target?.matches("#publication-list .paper[hidden]");
    if (revealPaper) {
      showTopic(document.querySelector('[data-filter="all"]'));
    }
    schedule();
    return view !== previous || revealPaper;
  }

  function followHistory() {
    if (!showView(location.hash)) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ block: "start" });
    else window.scrollTo({ top: homeScroll, behavior: "instant" });
  }

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    const hash = link?.getAttribute("href");
    if (hash?.startsWith("#")) showView(hash);
  });
  window.addEventListener("hashchange", followHistory);

  function update() {
    frame = 0;
    const readingLine = Math.min(160, window.innerHeight * .3);
    const visibleSections = sections.filter(item => !item.section.hidden);
    let current = separateViews.has(content.dataset.view)
      ? sections.find(item => item.section.id === (content.dataset.view === "publications" ? "research" : content.dataset.view))?.link
      : undefined;
    visibleSections.forEach(item => {
      if (item.section.getBoundingClientRect().top <= readingLine) current = item.link;
    });
    const last = visibleSections[visibleSections.length - 1];
    if (last && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4 && last.section.getBoundingClientRect().top < window.innerHeight) {
      current = last.link;
    }
    sections.forEach(({ link }) => {
      if (link === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  if ("ResizeObserver" in window) new ResizeObserver(schedule).observe(document.getElementById("main"));
  showView(location.hash);
})();

// A short, stepped recoil, with optional device vibration on real clicks.
const clickFeedback = (() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const animations = new Map();
  let vibrating = false;

  function stop() {
    animations.forEach(animation => animation.cancel());
    animations.clear();
    if (vibrating) {
      try { navigator.vibrate?.(0); } catch {}
      vibrating = false;
    }
  }

  function play(event, element, { background = false, broken = false } = {}) {
    if (reducedMotion.matches || document.hidden) return;
    animations.get(element)?.cancel();
    if (typeof element.animate === "function") {
      const amount = background ? 1 : broken ? 4 : 2;
      const frames = background ? [
        { transform: "translate(0, 0)" },
        { transform: `translate(${amount}px, 0)` },
        { transform: `translate(${-amount}px, 0)` },
        { transform: "translate(0, 0)" }
      ] : [
        { transform: "translate(0, 0)", filter: "brightness(1)" },
        { transform: `translate(${-amount}px, ${amount}px)`, filter: "brightness(.94)" },
        { transform: `translate(${amount}px, 1px)`, filter: "brightness(1.04)" },
        { transform: "translate(-1px, 1px)", filter: "brightness(1)" },
        { transform: "translate(1px, 0)", filter: "brightness(1)" },
        { transform: "translate(0, 0)", filter: "brightness(1)" }
      ];
      const animation = element.animate(frames, {
        duration: background ? 100 : broken ? 200 : 140,
        easing: "steps(1, end)"
      });
      animations.set(element, animation);
      const clear = () => {
        if (animations.get(element) === animation) animations.delete(element);
      };
      animation.finished.then(clear, clear);
    }
    if (event.isTrusted && typeof navigator.vibrate === "function") {
      try {
        vibrating = navigator.vibrate(background ? 8 : broken ? [18, 24, 30] : 12) || vibrating;
      } catch {}
    }
  }

  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) stop();
  });
  window.addEventListener("blur", stop);
  window.addEventListener("pagehide", stop);
  window.addEventListener("scroll", stop, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  return { play, stop };
})();

// Brief snow-like hit particles on the empty background.
(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let canvas;
  let context;
  let particles = [];
  let frame = 0;

  function resizeLayer() {
    if (!canvas) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * scale);
    canvas.height = Math.round(window.innerHeight * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.imageSmoothingEnabled = false;
  }

  function createLayer() {
    if (canvas) return true;
    canvas = document.createElement("canvas");
    canvas.className = "hit-particles";
    canvas.setAttribute("aria-hidden", "true");
    context = canvas.getContext("2d");
    if (!context) {
      canvas = undefined;
      return false;
    }
    document.body.append(canvas);
    resizeLayer();
    return true;
  }

  function draw(now) {
    context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    particles = particles.filter(particle => now - particle.born < particle.life);
    for (const particle of particles) {
      const age = now - particle.born;
      const seconds = age / 1000;
      const x = Math.round((particle.x + particle.vx * seconds) / 2) * 2;
      const y = Math.round((particle.y + particle.vy * seconds + 180 * seconds * seconds) / 2) * 2;
      const size = particle.size;
      context.globalAlpha = Math.pow(1 - age / particle.life, .7);
      context.fillStyle = particle.color;
      context.fillRect(x - size / 2, y - size / 2, size, size);
      if (particle.cross) {
        context.fillRect(x - size * 1.5, y - size / 2, size, size);
        context.fillRect(x + size / 2, y - size / 2, size, size);
        context.fillRect(x - size / 2, y - size * 1.5, size, size);
        context.fillRect(x - size / 2, y + size / 2, size, size);
      }
    }
    context.globalAlpha = 1;
    frame = particles.length ? requestAnimationFrame(draw) : 0;
  }

  function burst(x, y) {
    if (reducedMotion.matches || !createLayer()) return;
    const amount = 22;
    const style = getComputedStyle(document.documentElement);
    const palette = [1, 2, 3].map(index => style.getPropertyValue(`--particle-${index}`).trim());
    const born = performance.now();
    for (let i = 0; i < amount; i++) {
      const angle = Math.PI * 2 * i / amount + Math.random() * .2;
      const speed = 65 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 55,
        size: Math.random() > .6 ? 4 : 2,
        cross: i % 4 === 0,
        color: palette[i % palette.length],
        born,
        life: 450 + Math.random() * 250
      });
    }
    particles = particles.slice(-154);
    if (!frame) frame = requestAnimationFrame(draw);
  }

  document.addEventListener("click", event => {
    if (event.button !== 0 || event.detail === 0) return;
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("a, button, input, select, textarea, label, summary, details, dialog, [role='button'], [role='link'], [contenteditable], p, h1, h2, h3, h4, h5, h6, li")) return;
    if (!window.getSelection()?.isCollapsed) return;
    burst(event.clientX, event.clientY);
    clickFeedback.play(event, document.querySelector(".page"), { background: true });
  });

  window.addEventListener("resize", resizeLayer);
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    cancelAnimationFrame(frame);
    frame = 0;
    particles = [];
    canvas?.remove();
    canvas = undefined;
  });
})();

// Topic buttons and the terminal use the same publication filter.
const researchTopics = (() => {
  papers.forEach((paper, index) => {
    if (!paper.id) paper.id = `publication-${index + 1}`;
    paper.tabIndex = -1;
  });

  return {
    select(topic) {
      const button = Array.from(filters).find(item => item.dataset.filter === topic);
      if (!button) return false;
      showTopic(button);
      return true;
    }
  };
})();

// A small visitor terminal for navigation and publication discovery.
(() => {
  const dialog = document.getElementById("site-terminal");
  const launcher = document.querySelector(".terminal-launch");
  if (launcher.dataset.terminalEnabled === "false" || typeof dialog.showModal !== "function") return;
  const output = document.getElementById("terminal-output");
  const input = document.getElementById("terminal-input");
  const history = [];
  let historyIndex = 0;
  let draft = "";
  const topics = new Map([
    ["all", "all"], ["markets", "markets"], ["data markets", "markets"],
    ["fairness", "fairness"], ["fair division", "fairness"],
    ["synthesis", "synthesis"], ["program synthesis", "synthesis"],
    ["verification", "synthesis"], ["program verification", "synthesis"]
  ]);
  const help = [
    ["help", "Show these commands"],
    ["papers [topic]", "All papers, markets, fairness, or synthesis"],
    ["search <words>", "Search all paper titles"],
    ["about / news / research", "Jump to a section"],
    ["theme day / night", "Switch the color theme"],
    ["clear", "Clear the terminal"],
    ["exit", "Close the terminal"]
  ];

  function viewport() {
    const view = window.visualViewport;
    dialog.style.setProperty("--terminal-view-height", `${view?.height || window.innerHeight}px`);
    dialog.style.setProperty("--terminal-center", `${(view?.offsetTop || 0) + (view?.height || window.innerHeight) / 2}px`);
  }

  function open() {
    if (dialog.open) return;
    viewport();
    dialog.showModal();
    input.focus({ preventScroll: true });
  }

  function navigate(id) {
    const target = document.getElementById(id);
    dialog.close();
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (location.hash === `#${id}`) target.scrollIntoView({ block: "start" });
    else location.hash = id;
  }

  function entry(command, message) {
    const item = document.createElement("div");
    item.className = "terminal-entry";
    if (command) {
      const prompt = document.createElement("p");
      prompt.className = "terminal-command";
      prompt.textContent = `$ ${command}`;
      item.append(prompt);
    }
    if (message) {
      const response = document.createElement("p");
      response.textContent = message;
      item.append(response);
    }
    return item;
  }

  function append(item) {
    output.append(item);
    while (output.children.length > 40) output.firstElementChild.remove();
    output.scrollTop = item.offsetTop;
  }

  function paperResults(item, results) {
    const list = document.createElement("ul");
    list.className = "terminal-results";
    results.forEach(paper => {
      const row = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${paper.id}`;
      link.append(document.createTextNode(paper.querySelector("h3").textContent.trim()));
      const venue = document.createElement("span");
      venue.className = "terminal-result-venue";
      venue.textContent = Array.from(paper.querySelector(".paper-venue").childNodes)
        .map(node => node.textContent.trim()).filter(Boolean).join(" ").replace(/\s+/g, " ");
      link.append(venue);
      link.addEventListener("click", event => {
        event.preventDefault();
        researchTopics.select("all");
        navigate(paper.id);
      });
      row.append(link);
      list.append(row);
    });
    item.append(list);
  }

  function run(command) {
    const [first, ...words] = command.split(/\s+/);
    const name = first.toLowerCase();
    const argument = words.join(" ");
    if (name === "clear" && !argument) {
      output.replaceChildren();
      return;
    }
    if ((name === "exit" || name === "close") && !argument) {
      dialog.close();
      return;
    }
    if (["about", "news", "research"].includes(name) && !argument) {
      navigate(name);
      return;
    }
    const item = entry(command);
    const say = message => {
      const text = document.createElement("p");
      text.textContent = message;
      item.append(text);
    };
    if (name === "help" && !argument) {
      const list = document.createElement("dl");
      list.className = "terminal-help";
      help.forEach(([command, description]) => {
        const row = document.createElement("div");
        const term = document.createElement("dt");
        const definition = document.createElement("dd");
        term.textContent = command;
        definition.textContent = description;
        row.append(term, definition);
        list.append(row);
      });
      item.append(list);
    } else if (name === "papers") {
      const topic = topics.get((argument || "all").toLowerCase());
      if (!topic) say("Use papers, papers markets, papers fairness, or papers synthesis.");
      else {
        researchTopics.select(topic);
        say(topic === "all" ? "All papers:" : `${document.getElementById("topic-title").textContent}:`);
        paperResults(item, Array.from(papers).filter(paper => !paper.hidden));
      }
    } else if (name === "search") {
      if (!argument) say("Use search followed by words from a paper title. Try search cake.");
      else {
        const results = Array.from(papers).filter(paper => paper.querySelector("h3").textContent.toLowerCase().includes(argument.toLowerCase()));
        say(results.length ? "Matching papers:" : `No paper titles match “${argument}”.`);
        if (results.length) paperResults(item, results);
      }
    } else if (name === "theme") {
      const theme = argument.toLowerCase();
      if (theme === "day" || theme === "night") {
        colorTheme.set(theme);
        say(`Theme: ${theme}.`);
      } else say(`Current theme: ${colorTheme.get()}. Use theme day or theme night.`);
    } else say(`Unknown command: ${first}. Type help for commands.`);
    append(item);
  }

  append(entry("", "Jiaxin Song’s research terminal. Type help to see commands."));
  launcher.hidden = false;
  launcher.addEventListener("click", open);
  document.querySelector(".terminal-close").addEventListener("click", () => dialog.close());
  document.querySelector(".terminal-form").addEventListener("submit", event => {
    event.preventDefault();
    const command = input.value.trim().slice(0, 160);
    if (!command) return;
    history.push(command);
    if (history.length > 40) history.shift();
    historyIndex = history.length;
    draft = "";
    input.value = "";
    run(command);
    if (dialog.open) input.focus({ preventScroll: true });
  });
  input.addEventListener("keydown", event => {
    if (event.isComposing || !["ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    if (historyIndex === history.length) draft = input.value;
    historyIndex = Math.max(0, Math.min(history.length, historyIndex + (event.key === "ArrowUp" ? -1 : 1)));
    input.value = historyIndex === history.length ? draft : history[historyIndex];
    input.setSelectionRange(input.value.length, input.value.length);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing || dialog.open) return;
    if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    open();
  });
  window.addEventListener("resize", () => { if (dialog.open) viewport(); });
  window.visualViewport?.addEventListener("resize", () => { if (dialog.open) viewport(); });
  window.visualViewport?.addEventListener("scroll", () => { if (dialog.open) viewport(); });
})();
