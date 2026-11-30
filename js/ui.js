window.VybeUI = {

    init() {
        document.querySelectorAll("[data-view]").forEach(el => {
            el.addEventListener("click", () => {
                this.navigate(el.dataset.view);
            });
        });

        document.getElementById("heroPlay").addEventListener("click", () => {
            if (window.VYBE_CATALOGUE.length) {
                window.VybePlayer.setQueue(
                    window.VYBE_CATALOGUE,
                    window.VYBE_CATALOGUE[0].id
                );
            } else {
                this.toast("Add music to your local catalogue first.");
            }
        });

        document.getElementById("playButton").addEventListener("click", () => {
            window.VybePlayer.toggle();
        });

        document.getElementById("nextButton").addEventListener("click", () => {
            window.VybePlayer.next();
        });

        document.getElementById("previousButton").addEventListener("click", () => {
            window.VybePlayer.previous();
        });

        document.getElementById("progress").addEventListener("input", e => {
            window.VybePlayer.seek(e.target.value);
        });

        document.getElementById("volume").addEventListener("input", e => {
            window.VybePlayer.audio.volume = Number(e.target.value);
        });

        document.getElementById("shuffleButton").addEventListener("click", e => {
            window.VybePlayer.shuffle = !window.VybePlayer.shuffle;

            e.currentTarget.classList.toggle(
                "selected",
                window.VybePlayer.shuffle
            );
        });

        document.getElementById("repeatButton").addEventListener("click", e => {
            window.VybePlayer.repeat = !window.VybePlayer.repeat;

            e.currentTarget.classList.toggle(
                "selected",
                window.VybePlayer.repeat
            );
        });

        document.getElementById("likeCurrent").addEventListener("click", async () => {
            if (!window.VybePlayer.current) return;

            await window.VybeStore.toggleLike(
                window.VybePlayer.current.id
            );

            document.getElementById("likeCurrent").textContent =
                window.VybeStore.isLiked(window.VybePlayer.current.id)
                    ? "♥"
                    : "♡";

            this.renderAll();

            if (this.currentSongId) {
                this.openSong(this.currentSongId);
            }
        });

        document.getElementById("queueButton").addEventListener("click", () => {
            this.showQueue();
        });

        document.getElementById("exploreButton").addEventListener("click", () => {
            this.navigate("search");
        });

        document.getElementById("menuButton").addEventListener("click", () => {
            document.getElementById("sidebar").classList.toggle("open");
        });

        document.getElementById("backButton").addEventListener("click", () => {
            this.navigate("home");
        });

        document.getElementById("forwardButton").addEventListener("click", () => {
            this.navigate("library");
        });

        this.renderAll();
    },

    toast(message) {
        const el = document.getElementById("toast");

        el.textContent = message;
        el.classList.add("show");

        clearTimeout(this.toastTimer);

        this.toastTimer = setTimeout(() => {
            el.classList.remove("show");
        }, 2600);
    },

    renderAll() {
        this.renderFeatured();
        this.renderTracks();
        this.renderPlaylistNav();
    },

    escape(s) {
        return String(s ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c]));
    },

    setAmbientArtwork(url) {
        const backdrop = document.getElementById("ambientBackdrop");
        const image = document.getElementById("ambientArtwork");

        if (!url) {
            backdrop.classList.remove("active");
            image.removeAttribute("src");
            return;
        }

        image.onload = () => backdrop.classList.add("active");
        image.onerror = () => backdrop.classList.remove("active");

        image.src = url;
    },

    artworkMarkup(track, className = "track-thumb") {
        const fallback = `<span>${this.escape(track.symbol || "♫")}</span>`;

        return `
            <div class="${className}"
                 style="background:${this.escape(track.color || "#49365f")}">
                ${
                    track.artUrl
                        ? `<img src="${this.escape(track.artUrl)}"
                                alt="${this.escape(track.title)} cover"
                                loading="lazy">`
                        : fallback
                }
            </div>
        `;
    },

    bindArtworkImages(root = document) {
        root.querySelectorAll(
            ".track-thumb img,.card-art img,.detail-cover img,.playlist-cover img"
        ).forEach(img => {
            img.addEventListener("error", () => {
                img.remove();
            });
        });
    },

    renderFeatured() {
        const grid = document.getElementById("featuredGrid");

        if (!grid) return;

        const groups = [
            ...new Set(
                window.VYBE_CATALOGUE.map(
                    track => track.genre || "Your music"
                )
            )
        ].slice(0, 4).map((genre, index) => ({
            title: genre,

            description: `${
                window.VYBE_CATALOGUE.filter(
                    track => (track.genre || "Your music") === genre
                ).length
            } tracks in your collection`,

            tracks: window.VYBE_CATALOGUE.filter(
                track => (track.genre || "Your music") === genre
            ),

            color: [
                "linear-gradient(135deg,#8d65d2,#302044)",
                "linear-gradient(135deg,#d99caa,#644f81)",
                "linear-gradient(135deg,#e6b56f,#8e554a)",
                "linear-gradient(135deg,#7b9f91,#344b50)"
            ][index]
        }));

        if (!groups.length) {
            grid.innerHTML = `
                <div class="empty-state">
                    Your music collection is empty. Add audio files to
                    <strong>VYBE/music/</strong> and list them in
                    <strong>catalogue.json</strong>.
                </div>
            `;
            return;
        }

        grid.innerHTML = groups.map((group, index) => {
            const first = group.tracks[0];

            const art = first?.artUrl
                ? `<img src="${this.escape(first.artUrl)}" alt="" loading="lazy">`
                : `<span>♫</span>`;

            return `
                <article class="music-card" data-feature="${index}">
                    <div class="card-art" style="background:${group.color}">
                        ${art}
                        <button class="card-play"
                                aria-label="Play ${this.escape(group.title)}">
                            ▶
                        </button>
                    </div>

                    <strong>${this.escape(group.title)}</strong>
                    <small>${this.escape(group.description)}</small>
                </article>
            `;
        }).join("");

        grid.querySelectorAll(".music-card").forEach(card => {
            card.addEventListener("click", () => {
                const group = groups[Number(card.dataset.feature)];

                if (group?.tracks.length) {
                    this.openSong(group.tracks[0].id);
                }
            });
        });

        grid.querySelectorAll(".card-play").forEach((button, index) => {
            button.addEventListener("click", e => {
                e.stopPropagation();

                const tracks = groups[index].tracks;

                window.VybePlayer.setQueue(tracks, tracks[0].id);
            });
        });

        this.bindArtworkImages(grid);
    },

    // NEW: Synchronise the currently playing song with the interface.
    syncPlaybackUI() {
        const player = window.VybePlayer;

        if (!player) return;

        const isPlaying = Boolean(
            player.current &&
            player.audio &&
            !player.audio.paused
        );

        // Highlight the currently playing song in every visible track list.
        document.querySelectorAll(".track-row").forEach(row => {
            const isCurrentTrack =
                row.dataset.id === player.current?.id;

            row.classList.toggle(
                "is-playing",
                isCurrentTrack && isPlaying
            );
        });

        // Update the song detail page button.
        const detailButton = document.getElementById("detailPlay");

        if (detailButton) {
            const isCurrentTrack =
                player.current?.id === this.currentSongId;

            detailButton.textContent =
                isCurrentTrack && isPlaying
                    ? "Ⅱ  Playing track"
                    : "▶  Play track";
        }
    },

    renderTracks(tracks = window.VYBE_CATALOGUE, options = {}) {
        const list = document.getElementById("trackList");

        if (!list) return;

        if (!tracks.length) {
            list.innerHTML = `
                <div class="empty-state">
                    No tracks to show yet. Add your music files to the
                    <strong>music</strong> folder and update
                    <strong>music/catalogue.json</strong>.
                </div>
            `;
            return;
        }

        list.innerHTML = tracks.map((t, i) => `
            <div class="track-row" data-id="${this.escape(t.id)}">
                <span class="track-index">
                    ${String(i + 1).padStart(2, "0")}
                </span>

                ${this.artworkMarkup(t)}

                <div class="track-info">
                    <button class="track-open"
                            data-open-song="${this.escape(t.id)}">
                        <strong>${this.escape(t.title)}</strong>
                        <small>${this.escape(t.artist)}</small>
                    </button>
                </div>

                <span class="track-album">
                    ${this.escape(t.album)}
                </span>

                <span class="track-duration">
                    ${this.escape(t.duration)}
                </span>

                <button class="track-add"
                        data-add="${this.escape(t.id)}"
                        title="Add to playlist">
                    ＋
                </button>

                <button class="track-like ${
                    window.VybeStore.isLiked(t.id) ? "liked" : ""
                }"
                        data-like="${this.escape(t.id)}"
                        title="Like">
                    ${window.VybeStore.isLiked(t.id) ? "♥" : "♡"}
                </button>

                ${
                    options.playlistId
                        ? `<button class="track-remove"
                                   data-remove="${this.escape(t.id)}"
                                   title="Remove from playlist">×</button>`
                        : ""
                }
            </div>
        `).join("");

        list.querySelectorAll(".track-row").forEach(row => {
            row.addEventListener("click", e => {
                if (
                    e.target.closest(
                        "[data-like],[data-add],[data-remove],[data-open-song]"
                    )
                ) return;

                window.VybePlayer.setQueue(tracks, row.dataset.id);
            });
        });

        list.querySelectorAll("[data-open-song]").forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();
                this.openSong(btn.dataset.openSong);
            });
        });

        list.querySelectorAll("[data-like]").forEach(btn => {
            btn.addEventListener("click", async e => {
                e.stopPropagation();

                await window.VybeStore.toggleLike(btn.dataset.like);

                this.renderAll();
            });
        });

        list.querySelectorAll("[data-add]").forEach(btn => {
            btn.addEventListener("click", e => {
                e.stopPropagation();

                window.VybePlaylists.openAddSong(btn.dataset.add);
            });
        });

        list.querySelectorAll("[data-remove]").forEach(btn => {
            btn.addEventListener("click", async e => {
                e.stopPropagation();

                await window.VybeStore.removeFromPlaylist(
                    options.playlistId,
                    btn.dataset.remove
                );

                this.openPlaylist(options.playlistId);
                this.renderPlaylistNav();
            });
        });

        this.bindArtworkImages(list);

        // NEW: Apply the correct playing highlight after rendering.
        this.syncPlaybackUI();
    },

    renderPlaylistNav() {
        const nav = document.getElementById("playlistNav");

        nav.innerHTML = window.VybeStore.data.playlists.map(p => `
            <button data-playlist="${this.escape(p.id)}">
                ♫ &nbsp; ${this.escape(p.name)}
            </button>
        `).join("");

        nav.querySelectorAll("button").forEach(b => {
            b.addEventListener("click", () => {
                this.openPlaylist(b.dataset.playlist);
            });
        });
    },

    setActiveNav(view) {
        document.querySelectorAll(".nav-link").forEach(b => {
            b.classList.toggle("active", b.dataset.view === view);
        });
    },

    navigate(view) {
        this.currentSongId = null;

        document.querySelector(".main-panel")
            .classList.remove("song-page-active");

        this.setAmbientArtwork("");
        this.setActiveNav(view);

        document.getElementById("sidebar").classList.remove("open");

        if (view === "home") {
            document.getElementById("content").innerHTML =
                this.homeMarkup();

            document.getElementById("heroPlay").addEventListener("click", () => {
                if (window.VYBE_CATALOGUE.length) {
                    window.VybePlayer.setQueue(
                        window.VYBE_CATALOGUE,
                        window.VYBE_CATALOGUE[0].id
                    );
                } else {
                    this.toast("Add music to your local catalogue first.");
                }
            });

            this.renderAll();
            return;
        }

        if (view === "search") {
            document.getElementById("content").innerHTML = `
                <span class="eyebrow muted">DISCOVER</span>
                <h1 class="view-title">Search your next sound.</h1>
                <p class="view-subtitle">
                    Search songs, artists, albums or genres using the search bar above.
                </p>
                <div id="trackList" class="search-results"></div>
            `;

            this.renderTracks();
            document.getElementById("globalSearch").focus();
            return;
        }

        if (view === "liked") {
            const tracks = window.VYBE_CATALOGUE.filter(
                t => window.VybeStore.isLiked(t.id)
            );

            this.showTrackView(
                "Liked songs",
                "All the tracks you've saved.",
                tracks
            );

            return;
        }

        if (view === "library") {
            this.showTrackView(
                "Your library",
                "Everything in your VYBE catalogue.",
                window.VYBE_CATALOGUE
            );

            return;
        }
    },

    homeMarkup() {
        return `
            <section class="hero">
                <div class="hero-copy">
                    <span class="eyebrow">
                        <span class="live-dot"></span>
                        YOUR DAILY FREQUENCY
                    </span>

                    <h1>Find your<br><em>VYBE.</em></h1>

                    <p>
                        A little less noise. A lot more feeling.<br>
                        Press play and make this moment yours.
                    </p>

                    <button class="primary-button" id="heroPlay">
                        ▶ &nbsp; Start listening
                    </button>
                </div>

                <div class="hero-art">
                    <div class="hero-ring ring-one"></div>
                    <div class="hero-ring ring-two"></div>

                    <div class="hero-disc">
                        <div class="disc-core">
                            <span>v.</span>
                        </div>
                    </div>

                    <div class="hero-label label-top">VOL. 001</div>
                    <div class="hero-label label-bottom">SOUND IN COLOUR</div>

                    <div class="hero-star star-one">✳</div>
                    <div class="hero-star star-two">✦</div>
                </div>

                <div class="hero-grain"></div>
            </section>

            <section class="section-block">
                <div class="section-heading">
                    <div>
                        <span class="eyebrow muted">CURATED FOR YOU</span>
                        <h2>Made for this moment</h2>
                    </div>
                </div>

                <div class="card-grid" id="featuredGrid"></div>
            </section>

            <section class="section-block">
                <div class="section-heading">
                    <div>
                        <span class="eyebrow muted">KEEP THE ENERGY</span>
                        <h2>On repeat</h2>
                    </div>
                </div>

                <div class="track-list" id="trackList"></div>
            </section>

            <footer class="footer">
                <span>VYBE © 2026</span>
                <span>Find your sound. Keep your frequency.</span>
            </footer>
        `;
    },

    showTrackView(title, subtitle, tracks) {
        this.currentSongId = null;

        document.querySelector(".main-panel")
            .classList.remove("song-page-active");

        this.setAmbientArtwork("");

        document.getElementById("content").innerHTML = `
            <span class="eyebrow muted">YOUR MUSIC SPACE</span>

            <h1 class="view-title">${this.escape(title)}</h1>

            <p class="view-subtitle">${this.escape(subtitle)}</p>

            <div id="trackList" class="search-results"></div>
        `;

        if (!tracks.length) {
            document.getElementById("trackList").innerHTML = `
                <div class="empty-state">
                    <strong>Nothing here yet.</strong>
                    Save a few tracks and they’ll show up here.
                </div>
            `;
        } else {
            this.renderTracks(tracks);
        }
    },

    currentSongId: null,

    openSong(id) {
        const track = window.VYBE_CATALOGUE.find(t => t.id === id);

        if (!track) return;

        this.currentSongId = id;

        document.querySelector(".main-panel")
            .classList.add("song-page-active");

        this.setAmbientArtwork(track.artUrl);
        this.setActiveNav("");

        const liked = window.VybeStore.isLiked(id);

        const cover = track.artUrl
            ? `<img src="${this.escape(track.artUrl)}"
                    alt="${this.escape(track.title)} artwork">`
            : `<span>${this.escape(track.symbol || "♫")}</span>`;

        const related = window.VYBE_CATALOGUE
            .filter(t =>
                t.id !== id &&
                (t.artist === track.artist || t.album === track.album)
            )
            .slice(0, 5);

        const isPlaying = Boolean(
            window.VybePlayer.current?.id === id &&
            window.VybePlayer.audio &&
            !window.VybePlayer.audio.paused
        );

        document.getElementById("content").innerHTML = `
            <div class="song-detail-page">

                <button class="detail-back" id="songBack">
                    ← <span>Back to music</span>
                </button>

                <section class="song-detail glass-panel">

                    <div class="detail-cover"
                         style="background:${this.escape(track.color)}">
                        ${cover}
                    </div>

                    <div class="detail-copy">

                        <span class="eyebrow">NOW IN YOUR LIBRARY</span>

                        <p class="detail-type">
                            ${this.escape(track.album || "SINGLE")}
                            ·
                            ${this.escape(track.genre || "MUSIC")}
                        </p>

                        <h1>${this.escape(track.title)}</h1>

                        <p class="detail-artist">
                            ${this.escape(track.artist)}
                        </p>

                        <div class="detail-meta">
                            <span class="detail-duration">
                                ${this.escape(track.duration || "—")}
                                A project By <a href="https://github.com/shivanshuya" target="_blank" style="color: #ffffff">Shivanshu Yadav</a>
                            </span>
                        </div>

                        <div class="detail-actions">

                            <button class="primary-button" id="detailPlay">
                                ${isPlaying
                                    ? "Ⅱ  Playing track"
                                    : "▶  Play track"}
                            </button>

                            <button class="secondary-button" id="detailLike">
                                ${liked ? "♥ Liked" : "♡ Like"}
                            </button>

                            <button class="secondary-button" id="detailAdd">
                                ＋ Playlist
                            </button>

                        </div>
                    </div>
                </section>

                <section class="detail-lower">

                    <div class="detail-section-heading">
                        <span class="eyebrow muted">TRACK DETAILS</span>
                        <h2>About this sound</h2>
                    </div>

                    <div class="detail-info-grid">

                        <div>
                            <small>ARTIST</small>
                            <strong>${this.escape(track.artist)}</strong>
                        </div>

                        <div>
                            <small>ALBUM</small>
                            <strong>${this.escape(track.album)}</strong>
                        </div>

                        <div>
                            <small>GENRE</small>
                            <strong>${this.escape(track.genre)}</strong>
                        </div>

                        <div>
                            <small>DURATION</small>
                            <strong>${this.escape(track.duration || "—")}</strong>
                        </div>

                    </div>

                    ${
                        related.length
                            ? `
                                <div class="detail-section-heading related-heading">
                                    <span class="eyebrow muted">KEEP LISTENING</span>
                                    <h2>More like this</h2>
                                </div>

                                <div class="track-list" id="trackList"></div>
                            `
                            : ""
                    }

                </section>
            </div>
        `;

        document.getElementById("songBack").addEventListener("click", () => {
            this.navigate("library");
        });

        document.getElementById("detailPlay").addEventListener("click", () => {
            const source = related.length
                ? [track, ...related]
                : window.VYBE_CATALOGUE;

            window.VybePlayer.setQueue(source, id);
        });

        document.getElementById("detailLike").addEventListener("click", async () => {
            await window.VybeStore.toggleLike(id);

            this.openSong(id);
            this.renderPlaylistNav();
        });

        document.getElementById("detailAdd").addEventListener("click", () => {
            window.VybePlaylists.openAddSong(id);
        });

        if (related.length) {
            this.renderTracks(related);
        }

        this.bindArtworkImages(document.getElementById("content"));

        // NEW: Keep the detail button synchronised.
        this.syncPlaybackUI();
    },

    openPlaylist(id) {
        const p = window.VybeStore.data.playlists.find(x => x.id === id);

        if (!p) return;

        this.currentSongId = null;

        document.querySelector(".main-panel")
            .classList.remove("song-page-active");

        this.setAmbientArtwork("");

        this.currentPlaylistId = id;

        const tracks = p.songs
            .map(s => window.VYBE_CATALOGUE.find(t => t.id === s))
            .filter(Boolean);

        document.getElementById("content").innerHTML = `
            <div class="playlist-header">

                <div class="playlist-cover">♫</div>

                <div>
                    <span class="eyebrow">PLAYLIST</span>

                    <h1>${this.escape(p.name)}</h1>

                    <p>${tracks.length} songs · Your collection</p>

                    <div class="playlist-actions">
                        <button class="primary-button" id="playlistPlay"
                                ${tracks.length ? "" : "disabled"}>
                            ▶ Play
                        </button>
                    </div>

                    <div class="playlist-manage">
                        <button id="renamePlaylist">Rename</button>
                        <button id="deletePlaylist">Delete playlist</button>
                    </div>
                </div>
            </div>

            <div id="trackList" class="search-results"></div>
        `;

        if (!tracks.length) {
            document.getElementById("trackList").innerHTML = `
                <div class="empty-state">
                    <strong>Your playlist is waiting.</strong>
                    Add tracks using the ＋ button in the catalogue.
                </div>
            `;
        } else {
            this.renderTracks(tracks, { playlistId: id });

            document.getElementById("playlistPlay").addEventListener("click", () => {
                window.VybePlayer.setQueue(tracks, tracks[0].id);
            });
        }

        document.getElementById("renamePlaylist").addEventListener("click", async () => {
            const name = prompt("New playlist name", p.name);

            if (name && name.trim()) {
                await window.VybeStore.renamePlaylist(id, name);

                this.renderPlaylistNav();
                this.openPlaylist(id);
            }
        });

        document.getElementById("deletePlaylist").addEventListener("click", async () => {
            if (confirm(`Delete “${p.name}”? This cannot be undone.`)) {
                await window.VybeStore.deletePlaylist(id);

                this.currentPlaylistId = null;

                this.renderPlaylistNav();
                this.navigate("library");

                this.toast("Playlist deleted.");
            }
        });
    },

    currentPlaylistId: null,

    showQueue() {
        const list = document.getElementById("queueList");
        const q = window.VybePlayer.queue;

        list.innerHTML = q.length
            ? q.map((t, i) => `
                <div class="queue-item">
                    ${this.artworkMarkup(t)}

                    <div>
                        <strong>${this.escape(t.title)}</strong>

                        <small>
                            ${this.escape(t.artist)}
                            ${i === window.VybePlayer.index
                                ? " · NOW PLAYING"
                                : ""}
                        </small>
                    </div>
                </div>
            `).join("")
            : `<div class="empty-state">Your queue is empty.</div>`;

        this.bindArtworkImages(list);

        document.getElementById("queueModal").showModal();
    }
};