import { getDatabase, ref, runTransaction, set } from 'firebase/database';
import { app } from '../Utils/Firebase';

// Add anime to user's watchlist
export const addToWatchlist = async (user, anime) => {
  if (!user) {
    console.error("User not logged in");
    return { success: false, message: "You need to log in to add anime to your watchlist" };
  }

  try {
    const db = getDatabase(app);
    const animeData = {
      id: anime.mal_id.toString(),
      title: anime.title,
      image: anime.images?.jpg?.large_image_url || anime.images?.jpg?.image_url || null,
      type: anime.type || "Unknown",
      score: anime.score || null,
      status: "Not Watched",
      episodes: anime.episodes || null,
      progress: 0,
      addedAt: new Date().toISOString()
    };

    await runTransaction(ref(db, `users/${user.uid}/watchlist/${anime.mal_id}`),
      current => current == null ? animeData : undefined, { applyLocally: false });
    return { success: true, message: "Added to watchlist" };
  } catch (error) {
    console.error("Error adding to watchlist:", error);
    return { success: false, message: "Failed to add to watchlist" };
  }
};

// Remove from watchlist
export const removeFromWatchlist = async (user, animeId) => {
  if (!user) return { success: false, message: "User not logged in" };
  
  try {
    const db = getDatabase(app);
    await set(ref(db, `users/${user.uid}/watchlist/${animeId}`), null);
    return { success: true, message: "Removed from watchlist" };
  } catch (error) {
    console.error("Error removing from watchlist:", error);
    return { success: false, message: "Failed to remove from watchlist" };
  }
};
