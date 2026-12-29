// Where the story maker finds its optional story server (src/server.js, e.g. free on Render: render.yaml).
//   apiBase: ''  -> no server: books use the built-in templates, "Print or save as PDF" uses the browser.
//   apiBase: 'https://storynest.onrender.com'  -> Claude writes the text with the visitor's own key. The
//            free Render image makes no PDFs, so "Print or save as PDF" still uses the browser; a server
//            built from ./Dockerfile (with Chromium) also offers "Download PDF".
// If you point it at a host other than *.onrender.com or localhost, add that host to connect-src in
// index.html (and in _headers if you use Cloudflare Pages).
export const config = {
  apiBase: '',
};
