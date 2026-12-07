import { useState } from 'react';
import { useWatchlist } from '../Utils/WatchlistContext';
import { addToWatchlist } from '../Utils/WatchListUtil';
import { Play } from 'lucide-react';

// variant: "compact" (card overlay) | "large" (modal / spotlight)
const WatchButton = ({ anime, variant = 'compact', alreadySaved = false, episode = 1 }) => {
  const { user, savedIds } = useWatchlist();
  const [saveError, setSaveError] = useState(false);
  // AniList returns title as a plain string (normalized in anilist.js)
  const animeTitle =
    typeof anime?.title === 'string'
      ? anime.title
      : anime?.title?.english || anime?.title?.romaji || '';

  // reanime.cz routes by slug, not AniList ID. /api/reanime looks the slug up
  // (matching anilist_id, normalized as mal_id in anilist.js) and redirects to
  // the watch page, or to the site's search if there is no exact match.
  const watchUrl = `/api/reanime?id=${encodeURIComponent(anime?.mal_id ?? '')}&title=${encodeURIComponent(animeTitle)}&ep=${episode}`;

  const handleWatch = async (e) => {
    e.stopPropagation();
    // Open once. With 'noopener', window.open always returns null, so never retry on that.
    window.open(watchUrl, '_blank', 'noopener,noreferrer');
    setSaveError(false);
    if (user && !alreadySaved && !savedIds.has(String(anime.mal_id))) {
      const result = await addToWatchlist(user, anime);
      setSaveError(!result.success);
    }
  };

  const size = variant === 'large' ? 'px-6 py-3 text-base' : 'px-3 py-1.5 text-xs';

  return (
    <>
    <button onClick={handleWatch} title={user ? 'Watch on ReAnime and save to your watchlist' : 'Watch on ReAnime'} className={`btn-primary ${size}`}>
      <Play className={variant === 'large' ? 'h-5 w-5' : 'h-3.5 w-3.5'} fill="currentColor" />
      {alreadySaved ? `Watch Ep ${episode}` : 'Watch Now'}
    </button>
    {saveError && <span role="alert" className="text-xs text-white">Couldn’t save to watchlist. Try the bookmark.</span>}
    </>
  );
};

export default WatchButton;
