(() => {
  "use strict";

  const data = window.TAMARIND;
  const DIR = "assets/bay";
  const IMAGE_TYPES = ["jpg", "png", "webp", "jpeg"];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = window.matchMedia("(min-width: 900px)");

  const $ = (id) => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const mail = (subject) => `mailto:${data.email}?subject=${encodeURIComponent(subject)}`;
  const money = (rupees) => `₹${rupees.toLocaleString("en-IN")}`;
  const cells = (pairs) => pairs.map(([label, value]) => {
    const cell = make("div");
    cell.append(make("dt", "", label), make("dd", "", value));
    return cell;
  });

  /* ================= Pictures ================= */

  // A picture may be saved as .jpg, .png or .webp: try each in turn, once.
  const found = new Map();
  function find(name) {
    if (!found.has(name)) {
      found.set(name, new Promise((resolve) => {
        const attempt = (n) => {
          if (n >= IMAGE_TYPES.length) return resolve(null);
          const img = new Image();
          img.onload = () => resolve(img.src);
          img.onerror = () => attempt(n + 1);
          img.src = `${DIR}/${name}.${IMAGE_TYPES[n]}`;
        };
        attempt(0);
      }));
    }
    return found.get(name);
  }

  // Show a picture as an element's background. Until the file exists, the
  // element says which file it is waiting for.
  function picture(el, name) {
    el.classList.add("pic");
    el.classList.remove("is-empty");
    el.style.backgroundImage = "";
    el.dataset.want = name;
    find(name).then((url) => {
      if (el.dataset.want !== name) return; // a newer picture was asked for meanwhile
      if (url) {
        el.style.backgroundImage = `url("${url}")`;
      } else {
        el.classList.add("is-empty");
        el.dataset.file = `${name}.jpg`;
      }
    });
  }

  /* ================= Header ================= */

  $("markName").textContent = data.name;
  $("markKind").textContent = data.kind;
  $("enquire").href = mail(`Dates at ${data.name}`);

  /* ================= 1. The bay ================= */

  const views = { bay: $("viewBay"), villa: $("viewVilla"), room: $("viewRoom") };

  // Where on the screen (in percent) the last villa and room were opened from,
  // so the page can zoom into that spot and back out of it.
  const origins = { villa: [50, 50], room: [60, 50] };

  function centreOf(el, view) {
    const box = el.getBoundingClientRect();
    const frame = view.getBoundingClientRect();
    return [
      clamp(((box.left + box.width / 2 - frame.left) / frame.width) * 100, 0, 100),
      clamp(((box.top + box.height / 2 - frame.top) / frame.height) * 100, 0, 100),
    ];
  }

  $("bayTitle").textContent = data.title;
  $("bayIntro").textContent = data.intro;
  $("bayFacts").append(...cells([...data.facts, ["From", `${money(Math.min(...data.villas.map((v) => v.rate)))} a night`]]));
  picture($("bayPic"), data.picture);

  data.villas.forEach((villa) => {
    const href = `#/${villa.id}`;
    const pins = [];
    let card;
    const light = (on) => {
      pins.forEach((pin) => pin.classList.toggle("is-warm", on));
      card.classList.toggle("is-hot", on);
    };

    // One pin on the picture for every villa of this kind.
    villa.pins.forEach((spot, i) => {
      const pin = make("a", `pin pin-${villa.id}`);
      pin.href = href;
      pin.style.left = `${spot.x}%`;
      pin.style.top = `${spot.y}%`;
      const flag = make("span", "flag");
      flag.append(make("b", "", `${villa.name} ${i + 1}`), make("small", "", `From ${money(villa.rate)} a night. See inside`));
      pin.append(flag);
      pin.addEventListener("click", () => { origins.villa = centreOf(pin, views.bay); });
      pin.addEventListener("pointerenter", () => light(true));
      pin.addEventListener("pointerleave", () => light(false));
      pin.addEventListener("focus", () => light(true));
      pin.addEventListener("blur", () => light(false));
      pins.push(pin);
    });
    $("pins").append(...pins);

    // The same villa as a card.
    card = make("li");
    const link = make("a", `tray-card tray-${villa.id}`);
    link.href = href;
    const thumb = make("span", "tray-pic");
    picture(thumb, villa.plan);
    const words = make("span", "tray-words");
    words.append(
      make("b", "", villa.name),
      make("span", "tray-line", villa.line),
      make("span", "tray-meta", `${villa.pins.length} villas, from ${money(villa.rate)} a night`),
    );
    link.append(thumb, words);
    link.addEventListener("click", () => { origins.villa = centreOf(pins[0], views.bay); });
    link.addEventListener("pointerenter", () => light(true));
    link.addEventListener("pointerleave", () => light(false));
    link.addEventListener("focus", () => light(true));
    link.addEventListener("blur", () => light(false));
    card.append(link);
    $("tray").append(card);
  });

  // Places that are not villas: a note on the picture and a line in the list.
  data.spots.forEach((spot) => {
    const pin = make("button", "pin pin-spot");
    pin.type = "button";
    pin.style.left = `${spot.x}%`;
    pin.style.top = `${spot.y}%`;
    pin.setAttribute("aria-label", `${spot.name}: ${spot.line}`);
    const flag = make("span", "flag");
    flag.append(make("b", "", spot.name), make("small", "", spot.line));
    pin.append(flag);
    $("pins").append(pin);

    const item = make("li");
    item.append(make("b", "", spot.name), make("span", "", spot.line));
    $("spotList").append(item);
  });

  /* ================= 2. A villa ================= */

  let shownVilla = null;
  let nights = data.nights.start;

  function showStay() {
    if (!shownVilla) return;
    $("nights").textContent = String(nights);
    $("nightsLess").disabled = nights <= data.nights.min;
    $("nightsMore").disabled = nights >= data.nights.max;
    $("stayTotal").textContent = `${money(shownVilla.rate * nights)} for ${nights} nights`;
    $("villaEnquire").href = mail(`Dates at ${data.name}: ${shownVilla.name}, ${nights} nights`);
  }

  $("nightsLess").addEventListener("click", () => { nights = clamp(nights - 1, data.nights.min, data.nights.max); showStay(); });
  $("nightsMore").addEventListener("click", () => { nights = clamp(nights + 1, data.nights.min, data.nights.max); showStay(); });
  $("stayNote").textContent = data.stayNote;

  function fillVilla(villa) {
    if (shownVilla === villa) return;
    shownVilla = villa;
    $("villaWhere").textContent = `${data.name}, ${villa.pins.length} villas of this kind`;
    $("villaName").textContent = villa.name;
    $("villaText").textContent = villa.text;
    $("villaFacts").replaceChildren(...cells([...villa.facts, ["A night", money(villa.rate)]]));
    picture($("planPic"), villa.plan);
    showStay();

    const dots = [];
    const rows = [];
    const light = (i, on) => {
      dots[i].classList.toggle("is-hot", on);
      rows[i].classList.toggle("is-hot", on);
    };

    villa.rooms.forEach((room, i) => {
      const href = `#/${villa.id}/${room.id}`;

      // The dot on the cutaway.
      const dot = make("a", "dot");
      dot.href = href;
      dot.style.left = `${room.dot.x}%`;
      dot.style.top = `${room.dot.y}%`;
      dot.append(make("span", "dot-label", room.name));
      dots.push(dot);

      // The same room in the panel's list.
      const row = make("li");
      const link = make("a");
      link.href = href;
      const thumb = make("span", "room-thumb");
      picture(thumb, `${villa.id}-${room.id}`);
      link.append(thumb, make("span", "room-name", room.name), make("span", "room-go", "See it"));
      row.append(link);
      rows.push(row);

      [dot, link].forEach((el) => {
        el.addEventListener("click", () => { origins.room = centreOf(dot, views.villa); });
        el.addEventListener("pointerenter", () => light(i, true));
        el.addEventListener("pointerleave", () => light(i, false));
        el.addEventListener("focus", () => light(i, true));
        el.addEventListener("blur", () => light(i, false));
      });
    });
    $("dots").replaceChildren(...dots);
    $("roomList").replaceChildren(...rows);
  }

  /* ================= 3. A room ================= */

  function fillRoom(villa, room, fade) {
    $("roomWhere").textContent = villa.name;
    $("roomName").textContent = room.name;
    $("roomText").textContent = room.text;
    $("roomBack").href = `#/${villa.id}`;

    $("thumbs").replaceChildren(...villa.rooms.map((other) => {
      const li = make("li");
      const link = make("a");
      link.href = `#/${villa.id}/${other.id}`;
      if (other === room) link.setAttribute("aria-current", "true");
      const thumb = make("span", "thumb");
      picture(thumb, `${villa.id}-${other.id}`);
      link.append(thumb, make("span", "thumb-name", other.name));
      li.append(link);
      return li;
    }));

    // Moving between rooms fades the new picture in over the old one.
    const layer = make("div");
    picture(layer, `${villa.id}-${room.id}`);
    const old = [...$("roomPics").children];
    $("roomPics").append(layer);
    const clear = () => old.forEach((node) => node.remove());
    if (fade && !reducedMotion && layer.animate) {
      layer.animate([{ opacity: 0, transform: "scale(1.04)" }, { opacity: 1, transform: "scale(1)" }], { duration: 700, easing: "cubic-bezier(0.3, 0, 0.2, 1)" }).onfinish = clear;
    } else {
      clear();
    }
  }

  /* ================= Moving between the three ================= */

  const LEVEL = { bay: 0, villa: 1, room: 2 };
  let state = null;
  let running = [];

  // "in" flies into the spot that was clicked; "out" pulls back out of it.
  function swap(prev, next, direction, origin) {
    running.forEach((a) => a.finish());
    running = [];
    next.hidden = false;

    if (reducedMotion || !wide.matches || !prev.animate) {
      prev.hidden = true;
      window.scrollTo(0, 0);
      if (!reducedMotion && next.animate) next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      return;
    }

    const spot = `${origin[0]}% ${origin[1]}%`;
    const easing = "cubic-bezier(0.6, 0, 0.2, 1)";
    const near = { transform: "scale(3)", filter: "blur(10px)", opacity: 0 };
    const here = { transform: "scale(1)", filter: "blur(0px)", opacity: 1 };
    let leaving;
    let arriving;
    if (direction === "in") {
      prev.style.transformOrigin = spot;
      prev.style.zIndex = 2;
      leaving = prev.animate([here, near], { duration: 850, easing });
      arriving = next.animate([{ transform: "scale(1.1)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 850, easing });
    } else {
      next.style.transformOrigin = spot;
      next.style.zIndex = 2;
      leaving = prev.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(0.94)", opacity: 0 }], { duration: 600, easing });
      arriving = next.animate([near, here], { duration: 850, easing });
    }
    running = [leaving, arriving];
    leaving.onfinish = () => {
      prev.hidden = true;
      [prev, next].forEach((view) => {
        view.style.transformOrigin = "";
        view.style.zIndex = "";
      });
    };
  }

  // The address says where you are: #/ is the bay, #/beach a villa, #/beach/living a room.
  function read() {
    const parts = window.location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    const villa = data.villas.find((v) => v.id === parts[0]);
    if (!villa) return { level: "bay", villa: null, room: null };
    const room = villa.rooms.find((r) => r.id === parts[1]);
    return room ? { level: "room", villa, room } : { level: "villa", villa, room: null };
  }

  function route() {
    const next = read();
    if (next.villa) fillVilla(next.villa);
    if (next.room) fillRoom(next.villa, next.room, Boolean(state) && state.level === "room");

    if (!state) {
      // First arrival: just show the right view.
      Object.entries(views).forEach(([level, view]) => { view.hidden = level !== next.level; });
    } else if (next.level !== state.level) {
      const deeper = LEVEL[next.level] > LEVEL[state.level];
      const oneStep = Math.abs(LEVEL[next.level] - LEVEL[state.level]) === 1;
      const between = deeper ? next.level : state.level; // the level whose opening spot applies
      swap(views[state.level], views[next.level], deeper ? "in" : "out", oneStep ? origins[between] : [50, 50]);
    }

    const moved = Boolean(state) && state.level !== next.level;
    state = next;
    document.title = [next.room && next.room.name, next.villa && next.villa.name, `${data.name} | ${data.kind}`].filter(Boolean).join(" | ");
    if (moved) {
      const heading = { bay: "bayTitle", villa: "villaName", room: "roomName" }[next.level];
      $(heading).focus({ preventScroll: true });
    }
  }

  window.addEventListener("hashchange", route);
  route();

  // Escape goes up one level.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !state || state.level === "bay") return;
    window.location.hash = state.level === "room" ? `#/${state.villa.id}` : "#/";
  });

  /* ================= Finding positions (?place in the address) ================= */

  if (new URLSearchParams(window.location.search).has("place")) {
    const out = $("placeRead");
    out.hidden = false;
    out.textContent = "Click on the bay or on a villa picture to read a position.";
    document.documentElement.classList.add("is-placing");
    ["bayFrame", "planFrame"].forEach((id) => {
      $(id).addEventListener("click", (event) => {
        const box = $(id).getBoundingClientRect();
        const x = (((event.clientX - box.left) / box.width) * 100).toFixed(1);
        const y = (((event.clientY - box.top) / box.height) * 100).toFixed(1);
        out.textContent = `{ x: ${x}, y: ${y} }`;
        event.preventDefault();
        event.stopPropagation();
      }, true);
    });
  }
})();
