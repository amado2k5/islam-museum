# Copilot games string audit

Run: 2026-11-28

Audited every game and package i18n table. Applied 0 certain fixes: missing placeholders, isolated Arabic/Urdu parentheses, and edge whitespace.

Phone overflow covers strings whose keys explicitly identify an ARIA label, button, label, or title; long explanatory and narrative copy is not counted as control overflow. Script-mix checks allow proper names, language names, browser names, and keyboard/gamepad labels.

## Placeholder mismatch (0)

- None.

## English left untranslated (0)

- None.

## Unchanged placeholders and codes (6)

- `gaming/games/atlas/i18n/ar.json:62` `year_line`: identical to English: {year} {ce} · {hijri} {ah}
- `gaming/games/atlas/i18n/ur.json:62` `year_line`: identical to English: {year} {ce} · {hijri} {ah}
- `gaming/games/atlas/i18n/fr.json:62` `year_line`: identical to English: {year} {ce} · {hijri} {ah}
- `gaming/games/atlas/i18n/es.json:62` `year_line`: identical to English: {year} {ce} · {hijri} {ah}
- `gaming/games/atlas/i18n/tr.json:62` `year_line`: identical to English: {year} {ce} · {hijri} {ah}
- `gaming/games/atlas/i18n/id.json:62` `year_line`: identical to English: {year} {ce} · {hijri} {ah}

## Arabic/Urdu parentheses (0)

- None.

## Script mix (0)

- None.

## Edge whitespace (0)

- None.

## Phone overflow (134)

- `gaming/games/atlas/i18n/ar.json:21` `globe_label`: 80 characters
- `gaming/games/atlas/i18n/en.json:21` `globe_label`: 77 characters
- `gaming/games/atlas/i18n/ur.json:21` `globe_label`: 84 characters
- `gaming/games/atlas/i18n/fr.json:21` `globe_label`: 92 characters
- `gaming/games/atlas/i18n/es.json:21` `globe_label`: 82 characters
- `gaming/games/atlas/i18n/tr.json:21` `globe_label`: 84 characters
- `gaming/games/atlas/i18n/id.json:21` `globe_label`: 91 characters
- `gaming/games/golden-age/i18n/ar.json:16` `board_label`: 246 characters
- `gaming/games/golden-age/i18n/en.json:16` `board_label`: 243 characters
- `gaming/games/golden-age/i18n/ur.json:16` `board_label`: 286 characters
- `gaming/games/golden-age/i18n/fr.json:16` `board_label`: 275 characters
- `gaming/games/golden-age/i18n/es.json:16` `board_label`: 276 characters
- `gaming/games/golden-age/i18n/tr.json:16` `board_label`: 270 characters
- `gaming/games/golden-age/i18n/id.json:16` `board_label`: 291 characters
- `gaming/games/granada/i18n/fr.json:440` `undo_title`: 48 characters
- `gaming/games/granada/i18n/id.json:440` `undo_title`: 44 characters
- `gaming/games/hudhud/i18n/ar.json:35` `canvas_label`: 61 characters
- `gaming/games/hudhud/i18n/ar.json:929` `ah_label`: 55 characters
- `gaming/games/hudhud/i18n/ar.json:1105` `jr_canvas_label`: 66 characters
- `gaming/games/hudhud/i18n/ar.json:1132` `tsr_canvas_label`: 66 characters
- `gaming/games/hudhud/i18n/ar.json:1142` `tsr_lever_btn`: 41 characters
- `gaming/games/hudhud/i18n/ar.json:1151` `akr_canvas_label`: 69 characters
- `gaming/games/hudhud/i18n/ar.json:1171` `kdr_canvas_label`: 66 characters
- `gaming/games/hudhud/i18n/ar.json:1189` `isr_canvas_label`: 68 characters
- `gaming/games/hudhud/i18n/ar.json:1205` `rzr_canvas_label`: 66 characters
- `gaming/games/hudhud/i18n/ar.json:1221` `krr_canvas_label`: 74 characters
- `gaming/games/hudhud/i18n/ar.json:1232` `ibr_canvas_label`: 68 characters
- `gaming/games/hudhud/i18n/ar.json:1244` `cqr_canvas_label`: 67 characters
- `gaming/games/hudhud/i18n/ar.json:1266` `jzr_canvas_label`: 66 characters
- `gaming/games/hudhud/i18n/ar.json:1287` `ahr_canvas_label`: 75 characters
- `gaming/games/hudhud/i18n/ar.json:1301` `smr_canvas_label`: 65 characters
- `gaming/games/hudhud/i18n/en.json:35` `canvas_label`: 69 characters
- `gaming/games/hudhud/i18n/en.json:929` `ah_label`: 44 characters
- `gaming/games/hudhud/i18n/en.json:1105` `jr_canvas_label`: 77 characters
- `gaming/games/hudhud/i18n/en.json:1132` `tsr_canvas_label`: 78 characters
- `gaming/games/hudhud/i18n/en.json:1151` `akr_canvas_label`: 76 characters
- `gaming/games/hudhud/i18n/en.json:1171` `kdr_canvas_label`: 72 characters
- `gaming/games/hudhud/i18n/en.json:1189` `isr_canvas_label`: 73 characters
- `gaming/games/hudhud/i18n/en.json:1205` `rzr_canvas_label`: 72 characters
- `gaming/games/hudhud/i18n/en.json:1221` `krr_canvas_label`: 84 characters
- `gaming/games/hudhud/i18n/en.json:1232` `ibr_canvas_label`: 74 characters
- `gaming/games/hudhud/i18n/en.json:1244` `cqr_canvas_label`: 76 characters
- `gaming/games/hudhud/i18n/en.json:1266` `jzr_canvas_label`: 72 characters
- `gaming/games/hudhud/i18n/en.json:1287` `ahr_canvas_label`: 86 characters
- `gaming/games/hudhud/i18n/en.json:1301` `smr_canvas_label`: 82 characters
- `gaming/games/hudhud/i18n/ur.json:35` `canvas_label`: 78 characters
- `gaming/games/hudhud/i18n/ur.json:929` `ah_label`: 44 characters
- `gaming/games/hudhud/i18n/ur.json:1105` `jr_canvas_label`: 88 characters
- `gaming/games/hudhud/i18n/ur.json:1132` `tsr_canvas_label`: 86 characters
- `gaming/games/hudhud/i18n/ur.json:1142` `tsr_lever_btn`: 46 characters
- `gaming/games/hudhud/i18n/ur.json:1151` `akr_canvas_label`: 89 characters
- `gaming/games/hudhud/i18n/ur.json:1171` `kdr_canvas_label`: 86 characters
- `gaming/games/hudhud/i18n/ur.json:1189` `isr_canvas_label`: 87 characters
- `gaming/games/hudhud/i18n/ur.json:1205` `rzr_canvas_label`: 86 characters
- `gaming/games/hudhud/i18n/ur.json:1221` `krr_canvas_label`: 94 characters
- `gaming/games/hudhud/i18n/ur.json:1232` `ibr_canvas_label`: 90 characters
- `gaming/games/hudhud/i18n/ur.json:1244` `cqr_canvas_label`: 86 characters
- `gaming/games/hudhud/i18n/ur.json:1266` `jzr_canvas_label`: 82 characters
- `gaming/games/hudhud/i18n/ur.json:1287` `ahr_canvas_label`: 90 characters
- `gaming/games/hudhud/i18n/ur.json:1301` `smr_canvas_label`: 86 characters
- `gaming/games/hudhud/i18n/fr.json:35` `canvas_label`: 71 characters
- `gaming/games/hudhud/i18n/fr.json:929` `ah_label`: 56 characters
- `gaming/games/hudhud/i18n/fr.json:1095` `jn_panel_title`: 44 characters
- `gaming/games/hudhud/i18n/fr.json:1105` `jr_canvas_label`: 83 characters
- `gaming/games/hudhud/i18n/fr.json:1132` `tsr_canvas_label`: 86 characters
- `gaming/games/hudhud/i18n/fr.json:1144` `tsr_crank_btn`: 48 characters
- `gaming/games/hudhud/i18n/fr.json:1151` `akr_canvas_label`: 85 characters
- `gaming/games/hudhud/i18n/fr.json:1171` `kdr_canvas_label`: 81 characters
- `gaming/games/hudhud/i18n/fr.json:1189` `isr_canvas_label`: 82 characters
- `gaming/games/hudhud/i18n/fr.json:1205` `rzr_canvas_label`: 88 characters
- `gaming/games/hudhud/i18n/fr.json:1221` `krr_canvas_label`: 94 characters
- `gaming/games/hudhud/i18n/fr.json:1232` `ibr_canvas_label`: 85 characters
- `gaming/games/hudhud/i18n/fr.json:1244` `cqr_canvas_label`: 83 characters
- `gaming/games/hudhud/i18n/fr.json:1266` `jzr_canvas_label`: 75 characters
- `gaming/games/hudhud/i18n/fr.json:1287` `ahr_canvas_label`: 90 characters
- `gaming/games/hudhud/i18n/fr.json:1301` `smr_canvas_label`: 83 characters
- `gaming/games/hudhud/i18n/es.json:35` `canvas_label`: 68 characters
- `gaming/games/hudhud/i18n/es.json:929` `ah_label`: 57 characters
- `gaming/games/hudhud/i18n/es.json:1095` `jn_panel_title`: 47 characters
- `gaming/games/hudhud/i18n/es.json:1105` `jr_canvas_label`: 81 characters
- `gaming/games/hudhud/i18n/es.json:1132` `tsr_canvas_label`: 85 characters
- `gaming/games/hudhud/i18n/es.json:1144` `tsr_crank_btn`: 43 characters
- `gaming/games/hudhud/i18n/es.json:1151` `akr_canvas_label`: 81 characters
- `gaming/games/hudhud/i18n/es.json:1171` `kdr_canvas_label`: 78 characters
- `gaming/games/hudhud/i18n/es.json:1189` `isr_canvas_label`: 79 characters
- `gaming/games/hudhud/i18n/es.json:1205` `rzr_canvas_label`: 88 characters
- `gaming/games/hudhud/i18n/es.json:1221` `krr_canvas_label`: 96 characters
- `gaming/games/hudhud/i18n/es.json:1232` `ibr_canvas_label`: 83 characters
- `gaming/games/hudhud/i18n/es.json:1244` `cqr_canvas_label`: 83 characters
- `gaming/games/hudhud/i18n/es.json:1266` `jzr_canvas_label`: 78 characters
- `gaming/games/hudhud/i18n/es.json:1287` `ahr_canvas_label`: 85 characters
- `gaming/games/hudhud/i18n/es.json:1301` `smr_canvas_label`: 81 characters
- `gaming/games/hudhud/i18n/tr.json:35` `canvas_label`: 77 characters
- `gaming/games/hudhud/i18n/tr.json:929` `ah_label`: 49 characters
- `gaming/games/hudhud/i18n/tr.json:1105` `jr_canvas_label`: 93 characters
- `gaming/games/hudhud/i18n/tr.json:1132` `tsr_canvas_label`: 89 characters
- `gaming/games/hudhud/i18n/tr.json:1142` `tsr_lever_btn`: 46 characters
- `gaming/games/hudhud/i18n/tr.json:1151` `akr_canvas_label`: 91 characters
- `gaming/games/hudhud/i18n/tr.json:1171` `kdr_canvas_label`: 89 characters
- `gaming/games/hudhud/i18n/tr.json:1189` `isr_canvas_label`: 88 characters
- `gaming/games/hudhud/i18n/tr.json:1205` `rzr_canvas_label`: 85 characters
- `gaming/games/hudhud/i18n/tr.json:1221` `krr_canvas_label`: 101 characters
- `gaming/games/hudhud/i18n/tr.json:1232` `ibr_canvas_label`: 91 characters
- `gaming/games/hudhud/i18n/tr.json:1244` `cqr_canvas_label`: 85 characters
- `gaming/games/hudhud/i18n/tr.json:1266` `jzr_canvas_label`: 80 characters
- `gaming/games/hudhud/i18n/tr.json:1287` `ahr_canvas_label`: 91 characters
- `gaming/games/hudhud/i18n/tr.json:1301` `smr_canvas_label`: 85 characters
- `gaming/games/hudhud/i18n/id.json:35` `canvas_label`: 90 characters
- `gaming/games/hudhud/i18n/id.json:929` `ah_label`: 50 characters
- `gaming/games/hudhud/i18n/id.json:1095` `jn_panel_title`: 42 characters
- `gaming/games/hudhud/i18n/id.json:1105` `jr_canvas_label`: 100 characters
- `gaming/games/hudhud/i18n/id.json:1132` `tsr_canvas_label`: 104 characters
- `gaming/games/hudhud/i18n/id.json:1142` `tsr_lever_btn`: 55 characters
- `gaming/games/hudhud/i18n/id.json:1151` `akr_canvas_label`: 102 characters
- `gaming/games/hudhud/i18n/id.json:1171` `kdr_canvas_label`: 97 characters
- `gaming/games/hudhud/i18n/id.json:1189` `isr_canvas_label`: 98 characters
- `gaming/games/hudhud/i18n/id.json:1205` `rzr_canvas_label`: 96 characters
- `gaming/games/hudhud/i18n/id.json:1221` `krr_canvas_label`: 110 characters
- `gaming/games/hudhud/i18n/id.json:1232` `ibr_canvas_label`: 106 characters
- `gaming/games/hudhud/i18n/id.json:1244` `cqr_canvas_label`: 96 characters
- `gaming/games/hudhud/i18n/id.json:1266` `jzr_canvas_label`: 94 characters
- `gaming/games/hudhud/i18n/id.json:1287` `ahr_canvas_label`: 115 characters
- `gaming/games/hudhud/i18n/id.json:1301` `smr_canvas_label`: 97 characters
- `gaming/games/lamp/i18n/ar.json:20` `map_label`: 94 characters
- `gaming/games/lamp/i18n/en.json:20` `map_label`: 107 characters
- `gaming/games/lamp/i18n/ur.json:20` `map_label`: 100 characters
- `gaming/games/lamp/i18n/fr.json:20` `map_label`: 115 characters
- `gaming/games/lamp/i18n/es.json:20` `map_label`: 120 characters
- `gaming/games/lamp/i18n/tr.json:20` `map_label`: 104 characters
- `gaming/games/lamp/i18n/id.json:20` `map_label`: 117 characters
- `gaming/packages/platform/i18n/en.json:7` `title`: 42 characters
- `gaming/packages/platform/i18n/fr.json:7` `title`: 49 characters
- `gaming/packages/platform/i18n/es.json:7` `title`: 49 characters
- `gaming/packages/platform/i18n/id.json:7` `title`: 46 characters
