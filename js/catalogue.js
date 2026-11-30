/* Local music catalogue. Add audio files to /music and list them in /music/catalogue.json. */
window.VYBE_CATALOGUE = [];
window.VYBE_FEATURED = [];

window.VybeCatalogue = {
  async load() {
    try {
      const response = await fetch("music/catalogue.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`Catalogue request failed (${response.status})`);
      const data = await response.json();
      const songs = Array.isArray(data) ? data : (Array.isArray(data.songs) ? data.songs : []);
      window.VYBE_CATALOGUE = songs.filter(song => song && (song.file || song.url)).map((song, index) => {
        const durationSec = Number(song.durationSec || 0);
        const duration = song.duration || (durationSec ? `${Math.floor(durationSec / 60)}:${String(durationSec % 60).padStart(2, "0")}` : "—");
        return {
          id: String(song.id || `local_${index + 1}`),
          title: String(song.title || (song.file || song.url).split("/").pop().replace(/\.[^.]+$/, "")),
          artist: String(song.artist || "Unknown artist"),
          album: String(song.album || "Local collection"),
          duration, durationSec,
          genre: String(song.genre || "Other"),
          url: String(song.file || song.url),
          artUrl: String(song.artwork || song.artworkUrl || song.cover || ""),
          color: String(song.color || "linear-gradient(135deg,#8f6ad8,#302449)"),
          symbol: String(song.symbol || "♫")
        };
      });
      return window.VYBE_CATALOGUE;
    } catch (error) {
      console.error("Could not load music/catalogue.json:", error);
      window.VYBE_CATALOGUE = [];
      window.VybeUI?.toast("Couldn't load music/catalogue.json. Check the file and run VYBE through a local server.");
      return window.VYBE_CATALOGUE;
    }
  }
};
