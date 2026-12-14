const appRoot = document.getElementById("app");
const KEYS = {
  user: "voyara-offline-user",
  wishlist: "voyara-offline-wishlist",
  bookings: "voyara-offline-bookings",
  messages: "voyara-offline-messages",
  reviews: "voyara-offline-reviews",
};
let catalogue;

const getStore = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};
const setStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};
const getUser = () => getStore(KEYS.user, null);
const getBookings = () => getStore(KEYS.bookings, []);
const getWishlist = () => getStore(KEYS.wishlist, []);
const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
const dateLabel = (value) => {
  if (!value) return "Date to be confirmed";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date to be confirmed"
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(date);
};
const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[char];
  });
const cleanImage = (value) =>
  typeof value === "string" && value.startsWith("/images/")
    ? value
    : "/images/hero-cinematic.jpg";
const imageOf = (record) => cleanImage(record?.images?.[0]?.url ?? record?.image);
const slugPath = (kind, slug) => `/${kind}/${encodeURIComponent(slug)}`;
const starText = (rating) => `${"★".repeat(Math.max(0, Math.min(5, Math.round(rating || 0))))}${"☆".repeat(Math.max(0, 5 - Math.min(5, Math.round(rating || 0))))}`;
const routePath = () => {
  const path = decodeURIComponent(window.location.pathname).replace(/\/+$/, "");
  return path || "/";
};
const params = () => new URLSearchParams(window.location.search);

function navigate(path) {
  window.history.pushState({}, "", path);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function isSaved(kind, slug) {
  return getWishlist().includes(`${kind}:${slug}`);
}

function wishlistButton(kind, slug) {
  const active = isSaved(kind, slug);
  return `<button class="card-favorite ${active ? "is-saved" : ""}" type="button" data-action="wishlist" data-kind="${kind}" data-slug="${escapeHtml(slug)}" aria-label="${active ? "Remove from" : "Add to"} saved trips">${active ? "♥" : "♡"}</button>`;
}

function destinationCard(destination) {
  const image = cleanImage(destination.images?.[0]?.url);
  const location = [destination.city, destination.country].filter(Boolean).join(", ");
  return `<article class="travel-card destination-card">
    <a class="travel-card-image" data-route href="${slugPath("destinations", destination.slug)}">
      <img src="${image}" alt="${escapeHtml(destination.name)}" loading="lazy" />
      <div class="card-overlay-copy"><span>${escapeHtml(location)}</span><h3>${escapeHtml(destination.name)}</h3></div>
    </a>
    ${wishlistButton("destination", destination.slug)}
    <div class="travel-card-copy">
      <div class="travel-card-title"><span class="card-kicker">${escapeHtml(destination.type?.replaceAll("_", " ") || "Destination")}</span><span class="review-stars">${starText(destination.rating)}</span></div>
      <p class="card-summary">${escapeHtml(destination.tagline || destination.description?.slice(0, 115) || "A memorable place to discover.")}</p>
      <div class="card-meta"><span>${Number(destination.reviewCount) || 0} traveller notes</span><strong>From ${money(destination.priceFrom)}</strong></div>
    </div>
  </article>`;
}

function packageCard(pkg) {
  return `<article class="travel-card package-card">
    <a class="travel-card-image package-image" data-route href="${slugPath("packages", pkg.slug)}">
      <img src="${imageOf(pkg)}" alt="${escapeHtml(pkg.name)}" loading="lazy" />
      <div class="card-overlay-copy"><span>${escapeHtml(pkg.destination?.name || "Curated journey")}</span><h3>${escapeHtml(pkg.name)}</h3></div>
    </a>
    ${wishlistButton("package", pkg.slug)}
    <div class="travel-card-copy">
      <div class="travel-card-title"><span class="card-kicker">${escapeHtml(pkg.category?.name || pkg.difficulty || "Curated journey")}</span><span class="review-stars">${starText(pkg.rating)}</span></div>
      <p class="card-summary">${escapeHtml(pkg.shortDescription || pkg.description?.slice(0, 120) || "A thoughtfully designed escape.")}</p>
      <div class="card-meta"><span>${pkg.durationDays} days · ${Number(pkg.reviewCount) || 0} reviews</span><strong>${money(pkg.pricePerPerson)} <small>/ person</small></strong></div>
    </div>
  </article>`;
}

function header() {
  const current = routePath();
  const user = getUser();
  const links = [
    ["/destinations", "Destinations"],
    ["/packages", "Journeys"],
    ["/gallery", "Gallery"],
    ["/about", "Our story"],
  ];
  return `<header class="site-header">
    <a class="brand" data-route href="/" aria-label="Voyara home">
      <span class="brand-mark">V</span><span><span class="brand-name">Voyara</span><span class="brand-sub">Travel, thoughtfully made</span></span>
    </a>
    <nav class="site-nav" id="site-nav">${links
      .map(
        ([href, label]) =>
          `<a data-route class="${current === href || current.startsWith(`${href}/`) ? "active" : ""}" href="${href}">${label}</a>`,
      )
      .join("")}</nav>
    <div class="header-actions">
      <a class="header-action" data-route href="${user ? "/dashboard" : "/login"}"><span aria-hidden="true">${user ? "◉" : "↗"}</span>${user ? "My Voyara" : "Sign in"}</a>
      <button class="nav-toggle" data-action="menu" type="button" aria-label="Open navigation">☰</button>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="site-footer">
    <div class="footer-top">
      <div><a class="brand" data-route href="/"><span class="brand-mark">V</span><span><span class="brand-name">Voyara</span><span class="brand-sub">Travel, thoughtfully made</span></span></a><p class="footer-copy">Considered journeys, local stories and room to wander. Voyara is an offline-first travel demo: your plans stay in this browser.</p></div>
      <div class="footer-links"><a data-route href="/destinations">Destinations</a><a data-route href="/packages">Journeys</a><a data-route href="/reviews">Reviews</a><a data-route href="/contact">Contact</a><a data-route href="/dashboard">My trips</a></div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} Voyara · A local-only demo experience</span><span class="offline-label">No server · No account sync · No payment processing</span></div>
  </footer>`;
}

function offlineBanner(message = "This is a frontend-only demo. Your saved items and sample bookings stay in this browser; nothing is sent to a server.") {
  return `<div class="local-banner"><span class="icon" aria-hidden="true">◌</span><div><strong>Runs without a backend.</strong> ${escapeHtml(message)}</div></div>`;
}

function pageHero(eyebrow, title, copy = "") {
  return `<section class="page-hero"><div class="container"><p class="eyebrow">${escapeHtml(eyebrow)}</p><h1 class="page-title">${title}</h1>${copy ? `<p class="page-intro">${escapeHtml(copy)}</p>` : ""}</div></section>`;
}

function sectionHeading(eyebrow, title, copy = "", action = "") {
  return `<div class="section-head"><div><p class="eyebrow">${escapeHtml(eyebrow)}</p><h2>${title}</h2>${copy ? `<p>${escapeHtml(copy)}</p>` : ""}</div>${action}</div>`;
}

function searchForm(value = "", path = "/packages") {
  return `<form class="search-panel" data-form="search" data-search-path="${path}">
    <input name="q" type="search" value="${escapeHtml(value)}" placeholder="Try Goa, mountains or a slow weekend…" aria-label="Search journeys" />
    <button class="button button-small" type="submit">Explore <span aria-hidden="true">↗</span></button>
  </form>`;
}

function homePage() {
  const destinations = catalogue.destinations.slice(0, 4);
  const packages = catalogue.packages.slice(0, 4);
  return `<section class="hero"><div class="hero-content">
      <div class="hero-kicker">Curated journeys · Made for the curious</div>
      <h1><span>Discover</span><span>places.</span><span class="serif-accent">Create stories.</span></h1>
      <p class="hero-copy">Thoughtful escapes across India and beyond. Find a place that stays with you long after the journey home.</p>
      ${searchForm()}
      <div class="hero-cta"><a class="button" data-route href="/destinations">Find your somewhere <span>↗</span></a><a class="button button-ghost" data-route href="/about">Meet Voyara</a></div>
      <div class="hero-bottom"><span>Scroll to explore</span><span>—</span><span>India · Asia · Europe</span></div>
    </div></section>
    <section class="section"><div class="container">
      ${sectionHeading("A place to begin", "Closer to the <span class=\"serif-accent\">extraordinary</span>", "From quiet coastlines to high-altitude horizons, find a destination that fits your kind of escape.", `<a class="button button-ghost button-small" data-route href="/destinations">All destinations ↗</a>`)}
      <div class="card-grid">${destinations.map(destinationCard).join("")}</div>
    </div></section>
    <section class="section-tight"><div class="container"><div class="story-band"><div class="story-image" role="img" aria-label="A quiet evening beneath the mountains"></div><div class="story-copy"><p class="eyebrow">The art of getting away</p><h2>Go somewhere.<br /><span class="serif-accent">Come back different.</span></h2><p>Small details make the big memories: the right local guide, a table worth lingering at, a morning with nowhere to be.</p><a class="button button-ghost" data-route href="/about">Our way of travelling ↗</a></div></div></div></section>
    <section class="section"><div class="container">
      ${sectionHeading("Made to be lived", "Journeys worth <span class=\"serif-accent\">taking</span>", "Thoughtful itineraries, flexible pace and a little more time for the moments between.", `<a class="button button-ghost button-small" data-route href="/packages">All journeys ↗</a>`)}
      <div class="card-grid">${packages.map(packageCard).join("")}</div>
    </div></section>
    <section class="section-tight"><div class="container local-banner"><span class="icon" aria-hidden="true">✦</span><div><strong>Nothing to connect.</strong> This preview is served as static files. Search, saved trips and sample bookings work in your browser without a database, API or payment service.</div></div></section>`;
}

function destinationsPage() {
  const q = (params().get("q") || "").trim().toLowerCase();
  const rows = catalogue.destinations.filter((item) => {
    const text = [item.name, item.city, item.state, item.country, item.tagline, ...(item.tags || [])].join(" ").toLowerCase();
    return !q || text.includes(q);
  });
  return `${pageHero("Find your somewhere", "Places that <span class=\"serif-accent\">stay with you</span>", "Considered destination guides for the curious, the slow travellers and everyone in between.")}
    <section class="section"><div class="container">${offlineBanner("Destination listings are bundled with the site. Search works locally and does not call an API.")}${searchForm(q, "/destinations")}<div class="card-grid" style="margin-top:24px">${rows.length ? rows.map(destinationCard).join("") : `<div class="empty-state"><h2>No places found</h2><p>Try another city, country or travel style.</p></div>`}</div></div></section>`;
}

function packagesPage() {
  const q = (params().get("q") || "").trim().toLowerCase();
  const rows = catalogue.packages.filter((item) => {
    const text = [item.name, item.shortDescription, item.destination?.name, item.destination?.city, item.category?.name, item.difficulty, item.travelStyle].join(" ").toLowerCase();
    return !q || text.includes(q);
  });
  return `${pageHero("Curated escapes", "Journeys made for <span class=\"serif-accent\">the way you wander</span>", "Browse local sample itineraries and save the ones you want to keep. No sign-in or network connection required.")}
    <section class="section"><div class="container">${offlineBanner()}${searchForm(q)}<div class="card-grid" style="margin-top:24px">${rows.length ? rows.map(packageCard).join("") : `<div class="empty-state"><h2>No journeys found</h2><p>Try a different destination or search term.</p></div>`}</div></div></section>`;
}

function destinationDetail(slug) {
  const dest = catalogue.destinations.find((item) => item.slug === slug);
  if (!dest) return notFoundPage();
  const related = catalogue.packages.filter((item) => item.destinationId === dest.id || item.destination?.slug === slug).slice(0, 3);
  const heroImage = cleanImage(dest.images?.[0]?.url);
  const attractions = Array.isArray(dest.attractions) ? dest.attractions : [];
  const activities = Array.isArray(dest.thingsToDo) ? dest.thingsToDo : [];
  return `<section class="detail-hero"><img src="${heroImage}" alt="${escapeHtml(dest.name)}" /><div class="detail-hero-copy"><div class="breadcrumb"><a data-route href="/destinations">Destinations</a><span>/</span><span>${escapeHtml(dest.name)}</span></div><p class="eyebrow">${escapeHtml([dest.city, dest.country].filter(Boolean).join(" · "))}</p><h1>${escapeHtml(dest.name)}</h1><p>${escapeHtml(dest.tagline || dest.description)}</p><div class="hero-cta"><a class="button" href="#journeys">Explore journeys ↗</a><button class="button button-ghost" data-action="wishlist" data-kind="destination" data-slug="${escapeHtml(dest.slug)}">${isSaved("destination", dest.slug) ? "♥ Saved" : "♡ Save place"}</button></div></div></section>
    <section class="section"><div class="container detail-layout"><article><p class="eyebrow">A little about the place</p><h2 class="page-title" style="font-size:clamp(30px,4vw,48px)">${escapeHtml(dest.tagline || dest.name)}</h2><p class="page-intro">${escapeHtml(dest.overview || dest.description)}</p><div class="tag-row">${(dest.tags || []).map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div><div class="section-tight"><p class="eyebrow">A few good ways to spend a day</p><ul class="detail-list">${(activities.length ? activities : attractions.map((item) => item.name)).map((text) => `<li>${escapeHtml(typeof text === "string" ? text : text.name)}</li>`).join("")}</ul></div><div class="section-tight"><p class="eyebrow">Worth a stop</p><ul class="detail-list">${attractions.map((item) => `<li><strong>${escapeHtml(item.name)}</strong>${item.note ? ` — ${escapeHtml(item.note)}` : ""}</li>`).join("")}</ul></div><p class="text-muted small"><strong>Best time to visit:</strong> ${escapeHtml(dest.bestTimeToVisit || "Check local seasons before you go.")}</p></article><aside class="detail-panel"><p class="eyebrow">Good to know</p><h3>Make it a journey</h3><div class="detail-price">From ${money(dest.priceFrom)}<small> / person</small></div><ul class="detail-list"><li>${escapeHtml(dest.travelInfo?.howToReach || "Plan your route at your own pace.")}</li><li>${escapeHtml(dest.travelInfo?.language ? `Language: ${dest.travelInfo.language}` : "Local experiences included in selected packages.")}</li><li>${escapeHtml(dest.travelInfo?.currency ? `Currency: ${dest.travelInfo.currency}` : "Prices are sample demo values.")}</li></ul><div class="form-note" style="margin-top:18px">All prices and itineraries are sample content stored with this static site.</div></aside></div></section>
    <section class="section-tight" id="journeys"><div class="container">${sectionHeading("Ways to go", `Journeys in <span class=\"serif-accent\">${escapeHtml(dest.name)}</span>`)}<div class="card-grid three">${related.length ? related.map(packageCard).join("") : `<div class="empty-state"><p>New journeys for this destination are being planned.</p></div>`}</div></div></section>`;
}

function packageDetail(slug) {
  const pkg = catalogue.packages.find((item) => item.slug === slug);
  if (!pkg) return notFoundPage();
  const heroImage = imageOf(pkg);
  const itinerary = Array.isArray(pkg.itinerary) ? pkg.itinerary : [];
  const dates = (pkg.dates || []).filter((item) => new Date(item.date).getTime() > Date.now());
  const similar = catalogue.packages.filter((item) => item.id !== pkg.id && item.destinationId === pkg.destinationId).slice(0, 3);
  return `<section class="detail-hero"><img src="${heroImage}" alt="${escapeHtml(pkg.name)}" /><div class="detail-hero-copy"><div class="breadcrumb"><a data-route href="/packages">Journeys</a><span>/</span><span>${escapeHtml(pkg.destination?.name || "Details")}</span></div><p class="eyebrow">${escapeHtml(pkg.destination?.name || "Curated journey")} · ${Number(pkg.durationDays)} days</p><h1>${escapeHtml(pkg.name)}</h1><p>${escapeHtml(pkg.shortDescription || pkg.description)}</p><div class="hero-cta"><a class="button" data-route href="/booking/${encodeURIComponent(pkg.slug)}">Plan this journey ↗</a><button class="button button-ghost" data-action="wishlist" data-kind="package" data-slug="${escapeHtml(pkg.slug)}">${isSaved("package", pkg.slug) ? "♥ Saved" : "♡ Save journey"}</button></div></div></section>
    <section class="section"><div class="container detail-layout"><article><p class="eyebrow">The journey</p><h2 class="page-title" style="font-size:clamp(30px,4vw,48px)">A little more <span class="serif-accent">wonder</span></h2><p class="page-intro">${escapeHtml(pkg.description || pkg.shortDescription)}</p>${itinerary.length ? `<ul class="itinerary">${itinerary.map((day) => `<li><div class="day-number">${String(day.dayNumber).padStart(2, "0")}</div><div><h3>${escapeHtml(day.title)}</h3><p>${escapeHtml(day.description)}</p>${day.meals ? `<p class="small text-muted">${escapeHtml(day.meals)}${day.stay ? ` · ${escapeHtml(day.stay)}` : ""}</p>` : ""}</div></li>`).join("")}</ul>` : ""}<div class="tag-row">${(pkg.includes || []).slice(0, 8).map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}</div></article><aside class="detail-panel"><p class="eyebrow">Plan at your pace</p><h3>${escapeHtml(pkg.durationDays)} days${pkg.durationNights ? ` · ${escapeHtml(pkg.durationNights)} nights` : ""}</h3><div class="detail-price">${money(pkg.pricePerPerson)}<small> / person</small></div><ul class="detail-list"><li>${escapeHtml(pkg.destination?.city || pkg.destination?.name || "India")}${pkg.destination?.country ? `, ${escapeHtml(pkg.destination.country)}` : ""}</li><li>${escapeHtml(pkg.difficulty || "All levels")}</li><li>${dates.length ? `${dates.length} sample departure dates` : "Flexible sample dates"}</li></ul><a class="button" data-route href="/booking/${encodeURIComponent(pkg.slug)}" style="width:100%;margin-top:20px">Start a local demo booking</a><p class="text-muted small">No account, payment details or server required.</p></aside></div></section>
    ${similar.length ? `<section class="section-tight"><div class="container">${sectionHeading("Keep wandering", "You might also like")}<div class="card-grid three">${similar.map(packageCard).join("")}</div></div></section>` : ""}`;
}

function galleryPage() {
  const photos = [
    ...catalogue.destinations.map((item) => ({ image: item.images?.[0]?.url, title: item.name, place: item.country, href: slugPath("destinations", item.slug) })),
    ...catalogue.packages.slice(0, 8).map((item) => ({ image: item.images?.[0]?.url, title: item.name, place: item.destination?.name, href: slugPath("packages", item.slug) })),
  ];
  return `${pageHero("A visual field guide", "Collect a few <span class=\"serif-accent\">daydreams</span>", "Photographs from the places and itineraries in this self-contained demo.")}
    <section class="section"><div class="container">${offlineBanner()}<div class="gallery-grid">${photos.map((photo, index) => `<a data-route href="${photo.href}" class="gallery-tile ${index % 5 === 0 ? "gallery-tall" : ""}"><img src="${cleanImage(photo.image)}" alt="${escapeHtml(photo.title)}" loading="lazy" /><span><small>${escapeHtml(photo.place || "Voyara")}</small><strong>${escapeHtml(photo.title)}</strong></span></a>`).join("")}</div></div></section>`;
}

function reviewsPage() {
  const local = getStore(KEYS.reviews, []);
  const all = [...local, ...catalogue.reviews];
  return `${pageHero("Words from the road", "Stories worth <span class=\"serif-accent\">sharing</span>", "Sample traveller notes bundled with the site, plus any reviews you add in this browser.")}
    <section class="section"><div class="container">${offlineBanner()}<div class="card-grid three">${all.map((review) => `<article class="review-card"><div class="review-stars">${starText(review.rating)}</div><h3>${escapeHtml(review.title)}</h3><p>${escapeHtml(review.comment)}</p><div class="review-author">${escapeHtml(review.user?.name || review.author || "Voyara traveller")} · ${escapeHtml(review.package?.name || review.dest?.name || review.target || "Journey")}</div></article>`).join("")}</div><div class="section-tight"><form class="form-card" data-form="review"><p class="eyebrow">Your note, saved locally</p><h2>Leave a little story</h2><div class="field"><label for="review-title">Title</label><input id="review-title" name="title" required maxlength="80" /></div><div class="field"><label for="review-rating">Rating</label><select id="review-rating" name="rating"><option value="5">5 — Loved it</option><option value="4">4 — Really good</option><option value="3">3 — Good</option></select></div><div class="field"><label for="review-comment">Your note</label><textarea id="review-comment" name="comment" required maxlength="500"></textarea></div><button class="button" type="submit">Save review on this device</button><p class="form-status" data-status aria-live="polite"></p></form></div></div></section>`;
}

function aboutPage() {
  return `${pageHero("A more considered way to go", "A little less rush.<br /><span class=\"serif-accent\">A lot more wonder.</span>", "Voyara is a travel concept built around thoughtful itineraries, local perspective and the freedom to take your time.")}
    <section class="section"><div class="container detail-layout"><article><p class="eyebrow">Why we wander</p><h2 class="page-title" style="font-size:clamp(30px,4vw,48px)">The best part is often <span class="serif-accent">between the plans.</span></h2><p class="page-intro">A sunrise that comes early. A conversation that runs long. The road you didn't expect to take. We believe travel should leave enough space for all of it.</p><p class="text-muted">This frontend-only edition keeps the feeling of a travel journal while requiring no account service, database or API. Browse the bundled destinations, sketch out a sample booking and keep your favourites in local browser storage.</p><a class="button" data-route href="/destinations">Find your somewhere ↗</a></article><div class="story-image" style="min-height:420px;border-radius:4px;background-image:url('/images/about-team.jpg')" role="img" aria-label="The Voyara team"></div></div></section>
    <section class="section-tight"><div class="container">${offlineBanner("This deployment is a static frontend. It does not send personal details, searches, reviews or trip plans to a server.")}</div></section>`;
}

function contactPage() {
  return `${pageHero("Say hello", "Every good journey <span class=\"serif-accent\">starts somewhere</span>", "Leave a note in your browser or browse the sample journeys. No form data leaves this device.")}
    <section class="section"><div class="container">${offlineBanner("Contact messages are stored only in this browser. This demo has no email or contact backend.")}<form class="form-card" data-form="contact"><div class="form-grid"><div class="field"><label for="contact-name">Your name</label><input id="contact-name" name="name" required maxlength="80" /></div><div class="field"><label for="contact-email">Email</label><input id="contact-email" name="email" type="email" required maxlength="160" /></div></div><div class="field"><label for="contact-topic">What are you dreaming of?</label><select name="topic" id="contact-topic"><option>Plan a journey</option><option>Ask about a destination</option><option>Something else</option></select></div><div class="field"><label for="contact-message">Your note</label><textarea id="contact-message" name="message" required maxlength="1200"></textarea></div><button class="button" type="submit">Save note locally ↗</button><p class="form-status" data-status aria-live="polite"></p></form></div></section>`;
}

function authPage(kind) {
  const register = kind === "register";
  const user = getUser();
  return `${pageHero(register ? "Start with a name" : "Welcome back", register ? "Make this place <span class=\"serif-accent\">yours</span>" : "Step back into <span class=\"serif-accent\">your journey</span>", "A lightweight local profile unlocks the demo dashboard on this device only.")}
    <section class="section"><div class="container">${offlineBanner("There is no password, identity service or account server. This profile exists only in localStorage on this device.")}${user ? `<div class="empty-state"><h2>You're already here, ${escapeHtml(user.name)}.</h2><p>Your local profile is active in this browser.</p><a class="button" data-route href="/dashboard">Open my trips ↗</a></div>` : `<form class="form-card" data-form="local-auth"><p class="eyebrow">${register ? "Create local profile" : "Continue locally"}</p><h2>${register ? "A name for your trip" : "Pick up where you left off"}</h2><div class="field"><label for="profile-name">Name</label><input id="profile-name" name="name" required maxlength="80" placeholder="Your name" /></div><div class="field"><label for="profile-email">Email (optional)</label><input id="profile-email" name="email" type="email" maxlength="160" placeholder="you@example.com" /></div><button class="button" type="submit">Continue on this device ↗</button><p class="form-status" data-status aria-live="polite"></p></form>`}</div></section>`;
}

function bookingPage(slug) {
  const pkg = catalogue.packages.find((item) => item.slug === slug);
  if (!pkg) return notFoundPage();
  const dates = (pkg.dates || []).filter((item) => new Date(item.date).getTime() > Date.now());
  const user = getUser();
  return `${pageHero("A sample trip, just for you", "Let's start <span class=\"serif-accent\">somewhere</span>", pkg.name)}
    <section class="section"><div class="container">${offlineBanner("The booking is saved only in localStorage. This is a demo flow: no availability check, reservation or payment is sent to a server.")}<div class="detail-layout"><form class="form-card" data-form="booking" data-slug="${escapeHtml(pkg.slug)}"><p class="eyebrow">${escapeHtml(pkg.destination?.name || "Voyara journey")}</p><h2>${escapeHtml(pkg.name)}</h2><div class="form-grid"><div class="field"><label for="book-name">Traveller name</label><input id="book-name" name="name" required maxlength="80" value="${escapeHtml(user?.name || "")}" /></div><div class="field"><label for="book-email">Email (optional)</label><input id="book-email" name="email" type="email" maxlength="160" value="${escapeHtml(user?.email || "")}" /></div><div class="field"><label for="book-date">Sample departure</label><select id="book-date" name="travelDate" ${dates.length ? "" : "disabled"}>${dates.length ? dates.map((date) => `<option value="${escapeHtml(date.date)}">${dateLabel(date.date)} · ${Math.max(0, date.seatsTotal - date.seatsBooked)} sample seats</option>`).join("") : `<option value="">Flexible date</option>`}</select></div><div class="field"><label for="book-adults">Adults</label><input id="book-adults" type="number" name="adults" value="2" min="1" max="12" required /></div><div class="field"><label for="book-children">Children</label><input id="book-children" type="number" name="children" value="0" min="0" max="8" required /></div></div><button class="button" type="submit">Continue to demo checkout ↗</button><p class="form-status" data-status aria-live="polite"></p></form><aside class="detail-panel"><img src="${imageOf(pkg)}" alt="${escapeHtml(pkg.name)}" style="width:100%;height:170px;object-fit:cover;border-radius:3px;margin-bottom:18px" /><p class="eyebrow">Trip snapshot</p><h3>${escapeHtml(pkg.name)}</h3><p class="text-muted small">${escapeHtml(pkg.destination?.name || "Curated journey")} · ${pkg.durationDays} days</p><div class="detail-price">${money(pkg.pricePerPerson)}<small> / person</small></div><div class="form-note">Estimate only. Demo payment is simulated; no card, UPI or bank details are collected.</div></aside></div></div></section>`;
}

function findBooking(reference) {
  return getBookings().find((booking) => booking.reference === reference) || null;
}

function checkoutPage() {
  const reference = params().get("reference") || "";
  const booking = findBooking(reference);
  if (!booking) return `${pageHero("Local demo checkout", "Your trip is <span class=\"serif-accent\">nearly there</span>", "Start a sample booking first, then return here to try the simulated checkout.")}<section class="section"><div class="container"><div class="empty-state"><a class="button" data-route href="/packages">Browse sample journeys ↗</a></div></div></section>`;
  return `${pageHero("No credentials collected", "A checkout with <span class=\"serif-accent\">nothing to enter</span>", "Choose a simulated outcome. No payment gateway is contacted and no payment details are requested.")}
    <section class="section"><div class="container">${offlineBanner("This checkout only updates the sample booking stored in your browser. No money moves.")}<div class="detail-layout"><form class="form-card" data-form="checkout" data-reference="${escapeHtml(reference)}"><p class="eyebrow">${escapeHtml(reference)}</p><h2>${escapeHtml(booking.packageName)}</h2><div class="booking-row"><div><h3>${escapeHtml(booking.adults)} adults${booking.children ? ` · ${escapeHtml(booking.children)} children` : ""}</h3><p>${dateLabel(booking.travelDate)}</p></div><strong>${money(booking.totalAmount)}</strong></div><div class="field"><label for="demo-outcome">Demo outcome</label><select id="demo-outcome" name="outcome"><option value="SUCCESS">Simulate success</option><option value="FAILED">Simulate failure</option><option value="CANCELLED">Cancel this sample booking</option></select></div><button class="button" type="submit">Finish demo checkout ↗</button><p class="form-status" data-status aria-live="polite"></p></form><aside class="detail-panel"><p class="eyebrow">Demo only</p><h3>No payment service</h3><p class="text-muted">This frontend has no backend and will never ask for card numbers, PINs, UPI IDs or banking passwords.</p><ul class="detail-list"><li>Success confirms the local booking.</li><li>Failure leaves it pending.</li><li>Cancel marks it cancelled.</li></ul></aside></div></div></section>`;
}

function confirmationPage() {
  const reference = params().get("reference") || "";
  const booking = findBooking(reference);
  if (!booking) return `${pageHero("Your local trip board", "No sample booking <span class=\"serif-accent\">found</span>", "Bookings live in this browser only. Start another sample journey whenever you like.")}<section class="section"><div class="container"><div class="empty-state"><a class="button" data-route href="/packages">Browse journeys ↗</a></div></div></section>`;
  const confirmed = booking.status === "CONFIRMED";
  return `${pageHero(confirmed ? "A little something to look forward to" : "Sample booking updated", confirmed ? "It's on your <span class=\"serif-accent\">local list</span>" : "Your demo status is <span class=\"serif-accent\">saved</span>", "This is a local confirmation, not a travel reservation.")}
    <section class="section"><div class="container">${offlineBanner("The reference and trip details are stored in this browser only. Refreshing on another device will not restore them.")}<div class="form-card"><p class="eyebrow">${escapeHtml(booking.reference)}</p><h2>${escapeHtml(booking.packageName)}</h2><div class="booking-row"><div><h3>${escapeHtml(booking.travellerName || "Voyara traveller")}</h3><p>${dateLabel(booking.travelDate)} · ${booking.adults} adults · ${booking.children} children</p></div><span class="status-pill">${escapeHtml(booking.status)}</span></div><div class="booking-row"><span>Total sample estimate</span><strong>${money(booking.totalAmount)}</strong></div><p class="form-note" style="margin-top:18px">${confirmed ? "Your demo booking has been added to the local trip board." : "This sample booking was not confirmed. You can still find it in your local trip board."}</p><div class="hero-cta"><a class="button" data-route href="/dashboard/bookings">View my trips ↗</a><a class="button button-ghost" data-route href="/destinations">Keep exploring</a></div></div></div></section>`;
}

function dashboardPage(path) {
  const user = getUser();
  if (!user) {
    return `${pageHero("Your local trip board", "Plans in one <span class=\"serif-accent\">place</span>", "Create a local profile to keep your sample bookings and saved places in this browser.")}<section class="section"><div class="container">${offlineBanner()}<div class="empty-state"><h2>No local profile yet</h2><p>Your name and saved plans stay on this device only.</p><a class="button" data-route href="/login">Create local profile ↗</a></div></div></section>`;
  }
  const bookings = getBookings();
  const wishlist = getWishlist();
  const current = path === "/dashboard" ? "/dashboard" : path;
  const tabs = [
    ["/dashboard", "Overview"],
    ["/dashboard/bookings", "Bookings"],
    ["/dashboard/wishlist", "Saved places"],
    ["/dashboard/settings", "Profile"],
  ];
  let body = "";
  if (current === "/dashboard/bookings" || current === "/dashboard/payments") {
    body = bookings.length
      ? bookings.map((booking) => `<div class="booking-row"><div><h3>${escapeHtml(booking.packageName)}</h3><p>${escapeHtml(booking.reference)} · ${dateLabel(booking.travelDate)} · ${money(booking.totalAmount)}</p></div><span class="status-pill">${escapeHtml(booking.status)}</span></div>`).join("")
      : `<div class="empty-state"><h2>No trips saved yet</h2><p>Start with a journey that catches your eye.</p><a class="button" data-route href="/packages">Browse journeys ↗</a></div>`;
  } else if (current === "/dashboard/wishlist") {
    const savedDestinations = catalogue.destinations.filter((item) => wishlist.includes(`destination:${item.slug}`));
    const savedPackages = catalogue.packages.filter((item) => wishlist.includes(`package:${item.slug}`));
    const saved = [...savedDestinations.map((item) => destinationCard(item)), ...savedPackages.map((item) => packageCard(item))];
    body = saved.length ? `<div class="card-grid">${saved.join("")}</div>` : `<div class="empty-state"><h2>Your saved list is empty</h2><p>Tap the heart on any destination or journey to save it here.</p><a class="button" data-route href="/destinations">Find a place ↗</a></div>`;
  } else if (current === "/dashboard/settings") {
    body = `<form class="form-card" data-form="profile"><div class="field"><label for="settings-name">Name</label><input id="settings-name" name="name" value="${escapeHtml(user.name)}" required maxlength="80" /></div><div class="field"><label for="settings-email">Email</label><input id="settings-email" name="email" type="email" value="${escapeHtml(user.email || "")}" maxlength="160" /></div><button class="button" type="submit">Save on this device</button><button class="button button-ghost" type="button" data-action="logout" style="margin-left:8px">Clear local profile</button><p class="form-status" data-status aria-live="polite"></p></form>`;
  } else {
    body = `<div class="stat-grid"><div class="stat-card"><span>Sample bookings</span><strong>${bookings.length}</strong></div><div class="stat-card"><span>Saved places</span><strong>${wishlist.length}</strong></div><div class="stat-card"><span>Upcoming trips</span><strong>${bookings.filter((item) => item.status === "CONFIRMED").length}</strong></div><div class="stat-card"><span>Profile</span><strong>Local</strong></div></div><div class="empty-state"><h2>Welcome, ${escapeHtml(user.name)}.</h2><p>This is your private browser-only trip board. Your plans do not sync to another device.</p><a class="button" data-route href="/destinations">Find your next somewhere ↗</a></div><div class="section-tight"><h2 class="page-title" style="font-size:28px">Recent sample bookings</h2>${bookings.slice(0, 3).map((booking) => `<div class="booking-row"><div><h3>${escapeHtml(booking.packageName)}</h3><p>${dateLabel(booking.travelDate)} · ${money(booking.totalAmount)}</p></div><span class="status-pill">${escapeHtml(booking.status)}</span></div>`).join("") || `<p class="text-muted">No trips yet.</p>`}</div>`;
  }
  return `${pageHero("Your Voyara", `Welcome, <span class=\"serif-accent\">${escapeHtml(user.name)}</span>`, "A local trip board, saved just for this browser.")}<section class="section"><div class="container">${offlineBanner()}<nav class="tag-row dashboard-tabs">${tabs.map(([href, label]) => `<a class="tag ${current === href ? "active" : ""}" data-route href="${href}">${label}</a>`).join("")}</nav>${body}</div></section>`;
}

function adminPage() {
  return `${pageHero("Static demo console", "A quick look <span class=\"serif-accent\">behind the scenes</span>", "Read-only sample metrics from the bundled catalogue. There is no admin account or backend in this deployment.")}
    <section class="section"><div class="container">${offlineBanner("This is a public static demo, not a secured administration tool. No real customer data is present.")}<div class="stat-grid"><div class="stat-card"><span>Destinations</span><strong>${catalogue.destinations.length}</strong></div><div class="stat-card"><span>Sample journeys</span><strong>${catalogue.packages.length}</strong></div><div class="stat-card"><span>Sample reviews</span><strong>${catalogue.reviews.length}</strong></div><div class="stat-card"><span>Backend services</span><strong>0</strong></div></div><div class="empty-state"><h2>Static preview only</h2><p>Content is bundled as JSON and images. Admin edits, real bookings and customer accounts need a backend and are intentionally disabled here.</p><a class="button" data-route href="/">Return to Voyara ↗</a></div></div></section>`;
}

function notFoundPage() {
  return `${pageHero("A small detour", "This path is <span class=\"serif-accent\">off the map</span>", "Try one of the bundled destinations or journeys instead.")}<section class="section"><div class="container"><div class="empty-state"><a class="button" data-route href="/">Back to the beginning ↗</a></div></div></section>`;
}

function contentForPath(path) {
  if (path === "/") return homePage();
  if (path === "/destinations") return destinationsPage();
  if (path.startsWith("/destinations/")) return destinationDetail(path.split("/")[2]);
  if (path === "/packages" || path === "/explore") return packagesPage();
  if (path.startsWith("/packages/")) return packageDetail(path.split("/")[2]);
  if (path === "/gallery") return galleryPage();
  if (path === "/reviews") return reviewsPage();
  if (path === "/about") return aboutPage();
  if (path === "/contact") return contactPage();
  if (path === "/login") return authPage("login");
  if (path === "/register") return authPage("register");
  if (path.startsWith("/booking/")) return bookingPage(path.split("/")[2]);
  if (path === "/checkout") return checkoutPage();
  if (path === "/confirmation") return confirmationPage();
  if (path === "/dashboard" || path.startsWith("/dashboard/")) return dashboardPage(path);
  if (path === "/admin") return adminPage();
  return notFoundPage();
}

function render() {
  if (!catalogue) return;
  const path = routePath();
  document.title = path === "/"
    ? "Voyara — Discover Places. Create Stories."
    : `${path.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ") || "Voyara"} · Voyara`;
  appRoot.innerHTML = `${header()}<main>${contentForPath(path)}</main>${footer()}`;
  const menu = document.querySelector(".site-nav");
  if (menu) menu.classList.remove("is-open");
}

function readFields(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function saveLocalMessage(statusNode, message, isError = false) {
  if (!statusNode) return;
  statusNode.textContent = message;
  statusNode.style.color = isError ? "#ff9c87" : "#a9e6be";
}

function handleSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const kind = form.dataset.form;
  if (!kind) return;
  event.preventDefault();
  const fields = readFields(form);

  if (kind === "search") {
    const q = String(fields.q || "").trim();
    const target = new URL(form.dataset.searchPath || "/packages", window.location.origin);
    if (q) target.searchParams.set("q", q);
    navigate(`${target.pathname}${target.search}`);
    return;
  }

  if (kind === "local-auth") {
    const name = String(fields.name || "").trim();
    if (!name) return saveLocalMessage(form.querySelector("[data-status]"), "Please enter your name.", true);
    setStore(KEYS.user, {
      id: `local-${Date.now().toString(36)}`,
      name,
      email: String(fields.email || "").trim(),
      createdAt: new Date().toISOString(),
    });
    navigate("/dashboard");
    return;
  }

  if (kind === "profile") {
    const current = getUser() || {};
    const updated = { ...current, name: String(fields.name || "").trim(), email: String(fields.email || "").trim() };
    setStore(KEYS.user, updated);
    saveLocalMessage(form.querySelector("[data-status]"), "Profile saved in this browser.");
    return;
  }

  if (kind === "contact") {
    const messages = getStore(KEYS.messages, []);
    messages.unshift({ ...fields, createdAt: new Date().toISOString() });
    setStore(KEYS.messages, messages.slice(0, 20));
    form.reset();
    saveLocalMessage(form.querySelector("[data-status]"), "Saved on this device. No message was sent.");
    return;
  }

  if (kind === "review") {
    const reviews = getStore(KEYS.reviews, []);
    reviews.unshift({
      title: String(fields.title || "").trim(),
      comment: String(fields.comment || "").trim(),
      rating: Number(fields.rating) || 5,
      author: getUser()?.name || "Local traveller",
      target: "Voyara journey",
      createdAt: new Date().toISOString(),
    });
    setStore(KEYS.reviews, reviews.slice(0, 20));
    render();
    return;
  }

  if (kind === "booking") {
    const pkg = catalogue.packages.find((item) => item.slug === form.dataset.slug);
    if (!pkg) return saveLocalMessage(form.querySelector("[data-status]"), "That sample journey is unavailable.", true);
    const adults = Math.max(1, Math.min(12, Number(fields.adults) || 1));
    const children = Math.max(0, Math.min(8, Number(fields.children) || 0));
    const base = adults * Number(pkg.pricePerPerson || 0) + children * Number(pkg.childPrice ?? Math.round(Number(pkg.pricePerPerson || 0) * 0.7));
    const tax = Math.round(base * 0.12);
    const total = base + tax;
    const reference = `VOY-DEMO-${Date.now().toString(36).toUpperCase()}`;
    const booking = {
      reference,
      slug: pkg.slug,
      packageName: pkg.name,
      image: imageOf(pkg),
      travellerName: String(fields.name || getUser()?.name || "Voyara traveller").trim(),
      email: String(fields.email || "").trim(),
      travelDate: String(fields.travelDate || ""),
      adults,
      children,
      baseAmount: base,
      taxAmount: tax,
      totalAmount: total,
      status: "PENDING",
      paymentStatus: "PENDING",
      createdAt: new Date().toISOString(),
    };
    const bookings = getBookings();
    bookings.unshift(booking);
    setStore(KEYS.bookings, bookings.slice(0, 40));
    navigate(`/checkout?reference=${encodeURIComponent(reference)}`);
    return;
  }

  if (kind === "checkout") {
    const reference = form.dataset.reference;
    const bookings = getBookings();
    const index = bookings.findIndex((item) => item.reference === reference);
    if (index < 0) return saveLocalMessage(form.querySelector("[data-status]"), "This local booking could not be found.", true);
    const outcome = String(fields.outcome || "SUCCESS");
    if (outcome === "SUCCESS") {
      bookings[index] = { ...bookings[index], status: "CONFIRMED", paymentStatus: "SUCCESS" };
    } else if (outcome === "CANCELLED") {
      bookings[index] = { ...bookings[index], status: "CANCELLED", paymentStatus: "CANCELLED" };
    } else {
      bookings[index] = { ...bookings[index], status: "PENDING", paymentStatus: "FAILED" };
    }
    setStore(KEYS.bookings, bookings);
    navigate(`/confirmation?reference=${encodeURIComponent(reference)}`);
  }
}

document.addEventListener("submit", handleSubmit);
document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const link = target.closest("a[data-route]");
  if (link && link.origin === window.location.origin && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    navigate(`${link.pathname}${link.search}${link.hash}`);
    return;
  }
  const action = target.closest("[data-action]");
  if (!action) return;
  if (action.dataset.action === "menu") {
    document.querySelector(".site-nav")?.classList.toggle("is-open");
  } else if (action.dataset.action === "wishlist") {
    const key = `${action.dataset.kind}:${action.dataset.slug}`;
    const saved = getWishlist();
    const next = saved.includes(key) ? saved.filter((item) => item !== key) : [key, ...saved];
    setStore(KEYS.wishlist, next);
    render();
  } else if (action.dataset.action === "logout") {
    localStorage.removeItem(KEYS.user);
    navigate("/");
  }
});
window.addEventListener("popstate", render);

fetch("/data.json", { cache: "force-cache" })
  .then((response) => {
    if (!response.ok) throw new Error("The bundled travel catalogue could not be loaded.");
    return response.json();
  })
  .then((value) => {
    catalogue = value;
    render();
  })
  .catch(() => {
    appRoot.innerHTML = `<main class="section"><div class="container"><div class="empty-state"><h1>Voyara could not load its bundled catalogue.</h1><p>Refresh once. This static site does not require a database or API.</p></div></div></main>`;
  });
