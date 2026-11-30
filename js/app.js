document.addEventListener("DOMContentLoaded", async () => {
  await window.VybeStore.init();
  window.VybePlayer.init();
  window.VybeUI.init();
  window.VybePlaylists.init();
  window.VybeSearch.init();
  const catalogue = await window.VybeCatalogue.load();
  window.VybeUI.renderAll();
  if (!catalogue.length) window.VybeUI.toast("Add tracks to music/ and list them in music/catalogue.json.");
});
