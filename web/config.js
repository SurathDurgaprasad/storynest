// Where the story maker finds its optional story server (src/server.js, e.g. on Hugging Face Spaces).
//   apiBase: ''  -> no server: books use the built-in templates, "Print or save as PDF" uses the browser.
//   apiBase: 'https://<user>-<space>.hf.space'  -> Claude writes the text with the visitor's own key, and
//                                                   "Download PDF" comes from the server.
// If you point it at a host other than *.hf.space or localhost, add that host to connect-src in
// index.html (and in _headers if you use Cloudflare Pages).
export const config = {
  apiBase: '',
};
