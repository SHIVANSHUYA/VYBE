# VYBE

A custom dark music player built with HTML, CSS and vanilla JavaScript. VYBE now runs in **local-only mode**: no Firebase, no login, and no user accounts.

## 1. Add your music

Put your audio files inside the `music/` folder. For example:

```text
VYBE/
├── index.html
├── music/
│   ├── catalogue.json
│   ├── midnight-drive.mp3
│   ├── blue-hour.mp3
│   └── album-art/
│       └── blue-hour.jpg
└── ...
```

Then edit `music/catalogue.json` and add one object per track:

```json
{
  "songs": [
    {
      "id": "midnight-drive",
      "title": "Midnight Drive",
      "artist": "Your Artist",
      "album": "Night Sessions",
      "genre": "Electronic",
      "file": "music/midnight-drive.mp3",
      "artwork": "music/album-art/midnight-drive.jpg"
    },
    {
      "id": "blue-hour",
      "title": "Blue Hour",
      "artist": "Another Artist",
      "album": "Afterglow",
      "genre": "Chill",
      "file": "music/blue-hour.mp3"
    }
  ]
}
```

The `file` and `artwork` paths are relative to `index.html`. Add cover images (JPG, PNG or WebP) to a folder such as `music/album-art/`, then set each song’s `artwork` path. The cover appears in the library, mini-player and individual song page. Opening a song shows its own details page with an artwork-matched blurred ambient background and glass effect. Supported audio formats depend on the browser; MP3 is the safest choice. `artwork`, `duration`, `durationSec`, `color`, and `symbol` are optional. If duration is omitted, the audio player reads it from the file when playback starts.

**Important:** A browser page cannot silently scan an arbitrary folder on your computer. VYBE reads the explicit track list in `music/catalogue.json`. Every time you add a song, add its entry there too. Keep the filenames and paths exact (including spaces and letter case).

## 2. Run locally

Serve the VYBE folder over HTTP; do not open `index.html` directly with `file://`.

```bash
cd VYBE
python -m http.server 5500
```

Open http://localhost:5500.

## Features

- Responsive home, search, library, liked-songs and individual song detail pages
- Album artwork in track rows, cards, the player and song pages
- Artwork-reactive blurred ambient background and glassmorphism detail panel
- Local catalogue loaded from `music/catalogue.json`
- HTML5 audio player: play/pause, next/previous, seek, volume, shuffle and repeat
- Playlist creation, rename, deletion and track management
- Liked songs and playlists saved in browser `localStorage`
- Queue view
- No Firebase SDK, authentication, login or cloud sync

## Storage behaviour

Playlists and liked songs are saved in the browser profile on the device where VYBE is used. They are not synced between devices. Clearing browser site data can erase this local library. The audio files remain in your `music/` folder.

Only add audio files you own or have permission to use.
