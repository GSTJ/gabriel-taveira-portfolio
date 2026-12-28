/**
 * An inline script for the top of <head>. The browser asks for each script
 * file once, so one connection reset in a tunnel used to leave the page
 * readable with every control dead, or swap it for the error page.
 *
 * A file from the HTML that fails is asked for again after 1, 2, 4, 8 and
 * 16 s, or as soon as the browser is back online. Offline, no try is spent.
 *
 * Webpack may be waiting on the tag that failed. The listener captures on
 * `window`, so it hears the failure first and keeps it from webpack while a
 * try is left. The failed tag stays where it is: webpack and React look files
 * up by `src`, and would add a second tag if it were gone.
 *
 * When the last try fails too, it ends as it would have without this. If
 * webpack was already waiting when the file first failed (`late`), it is told
 * now and the error page shows. If it came later, its own 120 s limit decides,
 * and the page stays readable until then. Both reach the error report.
 *
 * Tags with `data-webpack` are lazy chunks. Whoever asked for one handles its
 * failure, so those are left alone.
 */
export const RETRY_SCRIPT = `(function(){var tries={};addEventListener("error",function(e){var s=e.target,u=s.src,f=s.first||s,n,t;if(s.tagName!=="SCRIPT"||!u.includes("/_next/static/")||s.dataset.webpack)return;n=tries[u]=(tries[u]||0)+1;if(n===1)s.late=!!s.onerror;if(n>5){if(s!==f&&f.late)f.dispatchEvent(new Event("error"));return}e.stopImmediatePropagation();function go(){if(!navigator.onLine)return;clearTimeout(t);removeEventListener("online",go);var r=document.createElement("script");r.first=f;r.src=u;document.head.append(r)}addEventListener("online",go);t=setTimeout(go,500<<n)},true)})();`;
