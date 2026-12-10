# Let it snow: JTL-Shop 5 plugin

Snow on a JTL-Shop 5 storefront, with a settings page in the shop admin. The script is bundled in the
plugin (no CDN), so no visitor data goes to third parties.

## Build the zip

```
npm run build                      # in the repo root, makes dist/snow.global.js
bash integrations/jtl-shop/build.sh
```

Output: `integrations/jtl-shop/dist/let_it_snow-<version>.zip`.

## Install (Shop-Admin)

1. **Plug-ins → Plug-in-Verwaltung → Hochladen**: upload the zip.
2. Under **Verfügbar**, tick **Let it snow** and click **Installieren**.
3. Open the plugin's **Einstellungen**: colour, number of flakes, visitor menu, season, Santa, countdown,
   icicles, snowman, lights.

Without upload access, unzip it into `<shop>/plugins/` so the folder is `<shop>/plugins/let_it_snow/`.

## Files

- `let_it_snow/info.xml`: name, version, settings page.
- `let_it_snow/Bootstrap.php`: appends the script tag to `<body>` via hook 140 (`HOOK_SMARTY_OUTPUTFILTER`).
  Settings are checked against fixed lists before they reach the page.
- `let_it_snow/frontend/js/snow.global.js`: copied from `dist/` by `build.sh` (not committed).

When releasing a new version, bump `<Version>` in `info.xml`.
