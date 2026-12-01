import {
  SITE,
  byId,
  channels,
  embedUrl,
  homeStops,
  lineStops,
  playHref,
  slots,
  watchUrl,
} from "./videos.js";

export { playHref };

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function windowHtml(video, options) {
  const meta = options.meta || video.meta;
  const eager = Boolean(options.eager);
  const anchor = ` id="${esc(options.anchor || `video-${video.id}`)}"`;
  const loading = eager ? "eager" : "lazy";
  const priority = eager ? ' fetchpriority="high"' : "";
  return `<figure class="window-block"${anchor}>
  <div class="window">
    <button class="window__open" type="button" data-id="${esc(video.id)}" data-title="${esc(video.title)}" aria-label="Play ${esc(video.title)}">
      <span class="window__glass">
        ${video.people ? `<span class="window__poster">${esc(video.collection)}</span>` : `<img src="https://i.ytimg.com/vi/${esc(video.id)}/maxresdefault.jpg" data-thumbnail="${esc(video.id)}" alt="" width="1600" height="1000" loading="${loading}" decoding="async"${priority} />`}
      </span>
      <span class="play" aria-hidden="true"></span>
    </button>
  </div>
  <figcaption class="window-block__cap">
    <p class="window-block__title">${esc(video.title)}</p>
    <p class="window-block__meta">${esc(meta)}</p>
  </figcaption>
</figure>`;
}

function stopInner(stop) {
  const tick = `<span class="line-stop__tick" aria-hidden="true"></span>`;
  const name = `<span class="line-stop__name">${esc(stop.name)}</span>`;
  const meta = stop.meta ? `<span class="line-stop__meta">${esc(stop.meta)}</span>` : "";
  if (!stop.id) {
    return `${tick}${name}${meta}`;
  }
  return `<a href="./places.html#video-${esc(stop.id)}">
    ${tick}${name}${meta}
  </a>`;
}

function lineHtml(stops, variant) {
  const items = stops
    .map((stop) => {
      if (stop.sea) return `<li class="line-stop line-stop--gap" aria-hidden="true"></li>`;
      return `<li class="line-stop">${stopInner(stop)}</li>`;
    })
    .join("");
  return `<ol class="line-row line-row--${variant}">${items}</ol>`;
}

export function renderSlot(name) {
  const slot = slots[name];
  if (!slot) return "";
  if (slot.line === "home") return lineHtml(homeStops, "home");
  if (slot.line === "full") return lineHtml(lineStops, "preview");
  if (!slot.ids) return "";
  return slot.ids
    .map((id, index) => {
      const video = byId(id);
      if (!video) return "";
      return windowHtml(video, {
        eager: Boolean(slot.eager) && index === 0,
        anchor: index === 0 ? slot.anchor : "",
        meta: slot.meta?.[id] || video.meta,
      });
    })
    .join("\n");
}

function videoObject(video) {
  return {
    "@type": "VideoObject",
    name: video.title,
    thumbnailUrl: `${SITE}/images/posters/${video.poster}.jpg`,
    url: watchUrl(video.id),
    embedUrl: embedUrl(video.id).replace("?rel=0", ""),
    author: {
      "@type": "Organization",
      name: video.channel,
    },
  };
}

export function buildLd(slotNames, page) {
  const seen = new Set();
  const videoNodes = [];
  slotNames.forEach((name) => {
    const slot = slots[name];
    if (!slot?.ids || slot.line) return;
    slot.ids.forEach((id) => {
      if (seen.has(id)) return;
      const video = byId(id);
      if (!video) return;
      seen.add(id);
      videoNodes.push(videoObject(video));
    });
  });

  const graph = [
    {
      "@type": "Organization",
      "@id": `${SITE}/#organization`,
      name: "VAUN media",
      url: `${SITE}/`,
      email: "vaun.org@outlook.com",
      telephone: "+61406710580",
      image: `${SITE}/images/social/og-image.png`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Moonah",
        addressRegion: "Tasmania",
      },
      sameAs: [channels.vaun, channels.cfc],
    },
    {
      "@type": "WebPage",
      name: page.title,
      description: page.description,
      url: page.url,
      isPartOf: {
        "@type": "WebSite",
        name: "VAUN media",
        url: `${SITE}/`,
      },
      about: { "@id": `${SITE}/#organization` },
    },
    ...videoNodes,
  ];

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}
