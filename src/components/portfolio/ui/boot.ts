import { THEME_COLORS, THEME_STORAGE_KEY } from "./theme";

/** JSON for an inline script: `<` escaped so a value can never close the tag. */
const inline = (value: unknown) =>
  JSON.stringify(value).replaceAll("<", String.raw`\u003c`);

/**
 * Two inline scripts, so nothing waits for hydration.
 *
 * HEAD runs before first paint: marks `<html class="js">` (reveals may hide
 * content from here on) and applies a stored explicit theme. No stored theme
 * means follow the system, which CSS handles alone. One frame after the first
 * paint it adds `hand`, which lets the handwriting font load (brand-fonts.tsx).
 * It also owns the theme toggle, so a click works as soon as the button paints:
 * any `[data-theme-toggle]` flips the theme in effect and saves the choice.
 * Picking the theme the system already uses clears it instead, so the page goes
 * back to following the system (auto) rather than pinning it forever. The
 * listener captures on `window` because React, once loaded but not yet done
 * hydrating, can stop a click at `document` before it reaches the button.
 *
 * BODY runs after the HTML is parsed: points `theme-color` at an explicit
 * theme, keeps `data-scrolled` on `<html>` while the page is off the top
 * (the nav's paper and hairline read it, so a reload mid-page never waits for
 * hydration to cover the content behind the bar), then observes every
 * `[data-reveal]` and `[data-draw]` once and marks it `data-in` the first
 * time it is 12% into view. A MutationObserver picks up elements added by
 * client navigation. At the very bottom of the page every leftover is shown,
 * since a short last block may never cross the line.
 */

export const HEAD_SCRIPT = `(function(){var d=document.documentElement,k=${inline(THEME_STORAGE_KEY)},c=${inline(THEME_COLORS)};d.classList.add("js");try{var t=localStorage.getItem(k);if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add("hand")})});function flip(){var s=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",n=(d.dataset.theme||s)==="dark"?"light":"dark",x=n===s?"":n;try{if(x)localStorage.setItem(k,x);else localStorage.removeItem(k)}catch(e){}if(x)d.dataset.theme=x;else delete d.dataset.theme;document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=c[x||(m.media.includes("dark")?"dark":"light")]})}addEventListener("click",function(e){if(!e.target.closest("[data-theme-toggle]"))return;if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.startViewTransition(flip);else flip()},true)})();`;

export const BODY_SCRIPT = `(function(){var d=document.documentElement,c=${inline(THEME_COLORS)},t=d.dataset.theme;if(t)document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content=c[t]});function sc(){d.toggleAttribute("data-scrolled",scrollY>0)}sc();addEventListener("scroll",sc,{passive:true});var s="[data-reveal],[data-draw]";function show(e){e.setAttribute("data-in","")}if(!("IntersectionObserver" in window)){document.querySelectorAll(s).forEach(show);return}var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{rootMargin:"0px 0px -12% 0px"});function scan(r){if(r.matches&&r.matches(s))io.observe(r);r.querySelectorAll(s).forEach(function(e){if(!e.hasAttribute("data-in"))io.observe(e)})}scan(document);new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.nodeType===1)scan(n)})})}).observe(document.body,{childList:true,subtree:true});addEventListener("scroll",function(){if(innerHeight+scrollY>=d.scrollHeight-4)document.querySelectorAll(s).forEach(show)},{passive:true})})();`;
