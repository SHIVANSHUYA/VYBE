window.VybePlaylists = {
  init() {
    document.getElementById("createPlaylistBtn").addEventListener("click", () => document.getElementById("playlistModal").showModal());
    document.getElementById("playlistForm").addEventListener("submit", async e => {
      e.preventDefault(); const name = document.getElementById("playlistName").value.trim(); if (!name) return;
      const playlist = await window.VybeStore.addPlaylist(name); document.getElementById("playlistName").value = "";
      document.getElementById("playlistModal").close(); window.VybeUI.renderPlaylistNav(); window.VybeUI.openPlaylist(playlist.id); window.VybeUI.toast("Playlist created.");
    });
    document.getElementById("addToPlaylistForm").addEventListener("submit", async e => {
      e.preventDefault();
      const playlistId = document.getElementById("playlistPicker").value;
      const songId = document.getElementById("pendingSongId").value;
      if (!playlistId || !songId) return;
      const added = await window.VybeStore.addToPlaylist(playlistId, songId);
      document.getElementById("addToPlaylistModal").close();
      window.VybeUI.toast(added ? "Added to playlist." : "That song is already in this playlist.");
      if (window.VybeUI.currentPlaylistId === playlistId) window.VybeUI.openPlaylist(playlistId);
    });
  },
  openAddSong(songId) {
    const select = document.getElementById("playlistPicker");
    select.innerHTML = window.VybeStore.data.playlists.map(p => `<option value="${p.id}">${window.VybeUI.escape(p.name)}</option>`).join("");
    document.getElementById("pendingSongId").value = songId;
    if (!window.VybeStore.data.playlists.length) { window.VybeUI.toast("Create a playlist first."); document.getElementById("playlistModal").showModal(); return; }
    document.getElementById("addToPlaylistModal").showModal();
  }
};