import { CURRICULUM_PDF } from "../profile";
import { inline } from "./boot";
import { THEME_COLORS, THEME_STORAGE_KEY } from "./theme";

/** This site's own pages: no files, and not the page the visitor is on. */
const PAGES = {
  and: [
    { href_matches: "/*" },
    { not: { href_matches: "/*.*" } },
    { not: { selector_matches: "[aria-current=page]" } },
  ],
};

/**
 * Asks the browser to load the next page in the background before the click,
 * so the click only has to show it. An inline script, and a no-op in browsers
 * that can't prerender (Safari and Firefox today).
 *
 * With a mouse the hover is the signal: `eager` starts 10 ms into it, and a
 * page here has a handful of such links. Without one, `eager` means "the link
 * is on screen", and the language switch always is, so touch screens get
 * `moderate`: a finger on the link, or Chrome's own guess after a scroll.
 *
 * The resume PDF is only downloaded: it has no page to run, and its file comes
 * from storage through a function, about half a second when nobody asked lately.
 *
 * The prerendered page can wait a long time to be opened, so two things settle
 * later than on a normal load:
 * - The theme may change here meanwhile, so the hidden page follows it.
 * - The proxy leaves the language cookie out of a prerender, since a hover is
 *   not a choice. The click on the language switch is, so it writes it.
 */
export const PRERENDER_SCRIPT = `(function(){if(!("prerendering" in document))return;var s=document.createElement("script");s.type="speculationrules";var g=matchMedia("(hover:hover) and (pointer:fine)").matches?"eager":"moderate";s.textContent=JSON.stringify({prerender:[{where:${inline(PAGES)},eagerness:g}],prefetch:[{where:{href_matches:${inline(CURRICULUM_PDF)}},eagerness:g}]});document.head.append(s);addEventListener("click",function(e){var a=e.target.closest("a[hreflang]:not([aria-current])");if(a)document.cookie="NEXT_LOCALE="+a.hreflang+";path=/;samesite=lax"},true);if(!document.prerendering)return;var d=document.documentElement,c=${inline(THEME_COLORS)};function theme(){try{var t=localStorage.getItem(${inline(THEME_STORAGE_KEY)});if(t!=="light"&&t!=="dark")t="";if(t===(d.dataset.theme||""))return;if(t)d.dataset.theme=t;else delete d.dataset.theme;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=c[t||(m.media.includes("dark")?"dark":"light")]})}catch(e){}}addEventListener("storage",theme);document.addEventListener("prerenderingchange",function(){removeEventListener("storage",theme);theme()},{once:true})})();`;
