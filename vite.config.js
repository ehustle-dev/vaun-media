import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { defineConfig } from "vite";
import { buildLd, playHref, renderSlot } from "./src/render.js";

function fillSlots() {
  return {
    name: "vaun-slots",
    transformIndexHtml(html) {
      const slotNames = [...html.matchAll(/data-slot="([^"]+)"/g)].map((match) => match[1]);
      let out = html.replace(/<div data-slot="([^"]+)"><\/div>/g, (_, name) => renderSlot(name) || "");
      out = out.replace(/<a\b[^>]*\sdata-play="([^"]+)"[^>]*>/g, (tag, slot) => {
        const url = playHref(slot);
        if (!url || !/href="/.test(tag)) return tag;
        return tag.replace(/href="[^"]*"/, `href="${url}"`);
      });
      const title = out.match(/<title>([^<]*)<\/title>/)?.[1] || "VAUN media";
      const description = out.match(/name="description" content="([^"]*)"/)?.[1] || "";
      const url = out.match(/rel="canonical" href="([^"]+)"/)?.[1] || "https://ehustle-dev.github.io/vaun-media/";
      const ld = buildLd(slotNames, { title, description, url });
      out = out.replace(
        '<script type="application/ld+json" data-ld></script>',
        `<script type="application/ld+json">${ld}</script>`
      );
      if (out.includes("data-slot=")) {
        throw new Error("A video slot was left unrendered");
      }
      return out;
    },
  };
}

function absolute404() {
  return {
    name: "absolute-404-paths",
    apply: "build",
    closeBundle() {
      const file = resolve(__dirname, "dist/404.html");
      let html = readFileSync(file, "utf8");
      if (html.includes("<base")) {
        throw new Error("404.html must not include a base tag");
      }
      html = html.replace(/(href|src)="\.\//g, '$1="/vaun-media/');
      html = html.replace(/srcset="\.\//g, 'srcset="/vaun-media/');
      if (html.includes('="./') || html.includes("<base")) {
        throw new Error("404.html still has relative asset paths or a base tag");
      }
      writeFileSync(file, html);
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [fillSlots(), absolute404()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        watch: resolve(__dirname, "watch.html"),
        places: resolve(__dirname, "places.html"),
        cfc: resolve(__dirname, "cfc-ahead.html"),
        about: resolve(__dirname, "about.html"),
        work: resolve(__dirname, "work-with-vaun.html"),
        privacy: resolve(__dirname, "privacy.html"),
        notfound: resolve(__dirname, "404.html"),
      },
    },
  },
});
