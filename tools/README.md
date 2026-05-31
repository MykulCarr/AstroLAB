# AstroLAB tools

Small, zero-dependency Node helpers that run on your own computer. They need
nothing installed beyond [Node.js](https://nodejs.org) 18+.

## nexlab-watch.js — auto-upload folder watcher

Watches a folder (e.g. your iCap / AutoStakkert / RegiStax export folder) and
automatically uploads new finished stills and clips to the Observatory.

```
TOKEN=yourpassphrase node nexlab-watch.js "C:\path\to\exports"
```

- Uploads new **.jpg / .png / .mp4 / .webm** files as they appear.
- **Skips** non-web formats (**.tif/.tiff, .ser, .avi, .fits**) with a reminder
  to export them to PNG/JPG/MP4 first.
- Files in the folder when it starts are treated as already-handled unless you
  set `UPLOAD_EXISTING=1`.

### Config (environment variables)

| Var | Default | Meaning |
|-----|---------|---------|
| `TOKEN` | — | Your Observatory upload passphrase (**required**) |
| `WATCH_DIR` | — | Folder to watch (or pass as the first argument) |
| `SITE` | `https://astrolab-bud.pages.dev` | Site base URL |
| `TYPE` | `planet` | Default object type (`planet`/`lunar`/`dso`/`solar`) |
| `CAMERA` | `NexImage 20` | Default camera |
| `TELESCOPE` | `NexStar 8SE` | Default telescope |
| `PROCESSING` | `Stacked in AutoStakkert!3 + RegiStax 6` | Default processing note |
| `UPLOAD_EXISTING` | — | Set to `1` to also upload files already present at start |

Everything it uploads can be re-titled or edited later from the gallery's admin
controls. The matching telescope-control helper lives in [`../bridge/`](../bridge/README.md).
