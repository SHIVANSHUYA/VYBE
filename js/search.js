window.VybeSearch = {
  init() {
    const input = document.getElementById("globalSearch");
    input.addEventListener("keydown", e => { if (e.key === "Enter") this.show(input.value); });
    input.addEventListener("input", () => { if (input.value.trim().length > 1) this.show(input.value); });
  },
  show(query) {
    const q = query.trim().toLowerCase(); if (!q) return;
    const matches = window.VYBE_CATALOGUE.filter(t => [t.title,t.artist,t.album,t.genre].join(" ").toLowerCase().includes(q));
    window.VybeUI.showTrackView("Search results", `Results for “${query}”`, matches);
    window.VybeUI.setActiveNav("search");
  }
};