// Resolves an AniList ID to its reanime.cz watch page and redirects there.
// reanime.cz routes by slug ("one-piece-xamk74"), not by AniList ID, and its
// search results embed `anime_id:"<slug>",anilist_id:<id>`, so we match on that.
const BASE = 'https://reanime.cz';

export default async function handler(req, res) {
  const { id = '' } = req.query;
  const title = String(req.query.title || '').slice(0, 200);
  const episode = /^[1-9]\d{0,5}$/.test(String(req.query.ep)) ? Number(req.query.ep) : 1;
  const searchUrl = `${BASE}/search?q=${encodeURIComponent(title)}`;

  try {
    if (/^\d{1,9}$/.test(id) && title) {
      const r = await fetch(searchUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(8000),
      });
      const html = await r.text();
      // Some entries (e.g. ONE PIECE) have anilist_id:0 on reanime.cz, but their
      // AniList cover URL still carries the real id ("/bx21-..."), so match on both.
      const re = /anime_id:"([^"]+)",anilist_id:(\d+),title:\{[^}]*\},cover_image:\{[^}]*?\/cover\/\w+\/b[a-z]*(\d+)-/g;
      let m;
      while ((m = re.exec(html))) {
        if (m[2] === String(id) || m[3] === String(id)) {
          res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate');
          return res.redirect(302, `${BASE}/watch/${m[1]}?ep=${episode}&lang=sub`);
        }
      }
    }
  } catch {
    // fall through to the search page
  }

  // No exact match: land on the site's search for this title.
  return res.redirect(302, searchUrl);
}
