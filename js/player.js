window.VybePlayer = {
    audio: null,
    current: null,
    queue: [],
    index: -1,
    shuffle: false,
    repeat: false,

    init() {
        this.audio = document.getElementById("audio");
        this.audio.volume = 0.75;

        this.audio.addEventListener("timeupdate", () => {
            this.updateProgress();
        });

        this.audio.addEventListener("loadedmetadata", () => {
            this.updateProgress();
        });

        this.audio.addEventListener("play", () => {
            document.getElementById("playButton").textContent = "Ⅱ";
            window.VybeUI?.syncPlaybackUI();
        });

        this.audio.addEventListener("pause", () => {
            document.getElementById("playButton").textContent = "▶";
            window.VybeUI?.syncPlaybackUI();
        });

        this.audio.addEventListener("ended", () => {
            this.next(true);
        });

        this.audio.addEventListener("error", () => {
            window.VybeUI.toast(
                "This local audio file could not be loaded. Check its path in music/catalogue.json."
            );
        });
    },

    setQueue(tracks, startId) {
        if (!Array.isArray(tracks) || !tracks.length) return;

        this.queue = [...tracks];

        const foundIndex = this.queue.findIndex(
            track => track.id === startId
        );

        this.index = foundIndex >= 0 ? foundIndex : 0;

        this.load(this.queue[this.index], true);
    },

    load(track, autoplay = false) {
        if (!track) return;

        this.current = track;
        this.audio.src = track.url;

        if (
            document.querySelector(".main-panel")
                ?.classList.contains("song-page-active") &&
            window.VybeUI?.currentSongId !== track.id
        ) {
            window.VybeUI.openSong(track.id);
        }

        document.getElementById("currentTitle").textContent =
            track.title;

        document.getElementById("currentArtist").textContent =
            track.artist;

        const art = document.getElementById("currentArtwork");

        art.style.background = track.color;

        art.innerHTML = track.artUrl
            ? `<img src="${window.VybeUI.escape(track.artUrl)}" alt="">`
            : `<span>${window.VybeUI.escape(track.symbol)}</span>`;

        const playerImage = art.querySelector("img");

        if (playerImage) {
            playerImage.addEventListener("error", () => {
                art.innerHTML = `<span>${window.VybeUI.escape(track.symbol)}</span>`;
            });
        }

        window.VybeUI.setAmbientArtwork(track.artUrl);

        const likeButton = document.getElementById("likeCurrent");

        likeButton.textContent = window.VybeStore.isLiked(track.id)
            ? "♥"
            : "♡";

        likeButton.classList.toggle(
            "liked",
            window.VybeStore.isLiked(track.id)
        );

        this.updateProgress();

        window.VybeUI?.renderTracks();
        window.VybeUI?.syncPlaybackUI();

        if (autoplay) {
            this.play();
        }
    },

    async play() {
        if (!this.current && window.VYBE_CATALOGUE.length) {
            this.setQueue(
                window.VYBE_CATALOGUE,
                window.VYBE_CATALOGUE[0].id
            );
            return;
        }

        try {
            await this.audio.play();
        } catch (error) {
            window.VybeUI.toast(
                "Playback was blocked or this audio file could not be found."
            );
        }
    },

    pause() {
        this.audio.pause();
    },

    toggle() {
        if (this.audio.paused) {
            this.play();
        } else {
            this.pause();
        }
    },

    next(ended = false) {
        if (!this.queue.length) return;

        if (this.repeat && ended) {
            this.audio.currentTime = 0;
            this.play();
            return;
        }

        if (this.shuffle) {
            this.index = Math.floor(
                Math.random() * this.queue.length
            );
        } else {
            this.index = (this.index + 1) % this.queue.length;
        }

        this.load(this.queue[this.index], true);
    },

    previous() {
        if (!this.queue.length) return;

        if (this.audio.currentTime > 3) {
            this.audio.currentTime = 0;
            return;
        }

        this.index =
            (this.index - 1 + this.queue.length) %
            this.queue.length;

        this.load(this.queue[this.index], true);
    },

    updateProgress() {
        if (!this.audio) return;

        const current = this.audio.currentTime || 0;
        const duration = this.audio.duration || 0;

        const progress = document.getElementById("progress");

        if (progress) {
            progress.value = duration
                ? (current / duration) * 1000
                : 0;
        }

        document.getElementById("currentTime").textContent =
            this.format(current);

        document.getElementById("duration").textContent =
            this.format(duration);
    },

    format(seconds) {
        if (!Number.isFinite(seconds)) return "0:00";

        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);

        return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
    },

    seek(value) {
        if (!this.audio || !Number.isFinite(this.audio.duration)) {
            return;
        }

        this.audio.currentTime =
            (Number(value) / 1000) * this.audio.duration;

        this.updateProgress();
    }
};