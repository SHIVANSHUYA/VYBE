const VYBE_STORE_KEY = "#@uh@#$IUH98u2#$@g";
window.VybeStore = {
  data: { likedSongs: [], playlists: [] },
  async init() {
    try {
      this.data = this.normalize(JSON.parse(localStorage.getItem(VYBE_STORE_KEY) || "{}"));
    } catch (error) {
      console.warn("Local library could not be read:", error);
      this.data = { likedSongs: [], playlists: [] };
    }
  },
  normalize(data) {
    const playlists = Array.isArray(data.playlists) ? data.playlists : Object.values(data.playlists || {});
    return {
      likedSongs: Array.isArray(data.likedSongs) ? data.likedSongs : Object.keys(data.likedSongs || {}).filter(key => data.likedSongs[key]),
      playlists: playlists.map(p => ({
        id: p.id || "p_" + Date.now() + Math.random().toString(16).slice(2),
        name: String(p.name || "Untitled playlist"),
        songs: Array.isArray(p.songs) ? p.songs : Object.keys(p.songs || {}).filter(key => p.songs[key])
      }))
    };
  },
  async save() {
    try {
      localStorage.setItem(VYBE_STORE_KEY, JSON.stringify(this.data));
      return true;
    } catch (error) {
      console.error("Local library save failed:", error);
      window.VybeUI?.toast("Couldn't save your library in this browser.");
      return false;
    }
  },
  isLiked(id) { return this.data.likedSongs.includes(id); },
  async toggleLike(id) {
    this.data.likedSongs = this.isLiked(id) ? this.data.likedSongs.filter(x => x !== id) : [...this.data.likedSongs, id];
    await this.save();
  },
  async addPlaylist(name) {
    const playlist = { id: "p_" + Date.now(), name: name.trim(), songs: [] };
    this.data.playlists.push(playlist); await this.save(); return playlist;
  },
  async renamePlaylist(id, name) {
    const playlist = this.data.playlists.find(x => x.id === id);
    if (!playlist || !name.trim()) return;
    playlist.name = name.trim(); await this.save();
  },
  async deletePlaylist(id) {
    this.data.playlists = this.data.playlists.filter(x => x.id !== id); await this.save();
  },
  async addToPlaylist(playlistId, songId) {
    const playlist = this.data.playlists.find(x => x.id === playlistId);
    if (!playlist || playlist.songs.includes(songId)) return false;
    playlist.songs.push(songId); await this.save(); return true;
  },
  async removeFromPlaylist(playlistId, songId) {
    const playlist = this.data.playlists.find(x => x.id === playlistId);
    if (!playlist) return;
    playlist.songs = playlist.songs.filter(id => id !== songId); await this.save();
  }
};
