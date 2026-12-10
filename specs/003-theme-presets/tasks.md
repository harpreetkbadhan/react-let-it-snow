# Tasks: Theme Presets

**Tests**: Required (Constitution IV). Write each test first and see it fail.

## Phase 1: User Story 1 - Pick a snow theme by name (P1)

- [X] T001 [US1] Tests: presets exist and are well-formed; resolution order color → theme → auto; flakes keep one colour; drawFlakes draws each colour group; theme change while running, in tests/themes.test.ts
- [X] T002 [P] [US1] Test: `data-theme` parsed, invalid ignored, in tests/script-options.test.ts
- [X] T003 [US1] Add `SNOW_THEMES` and `SnowThemeName` in src/engine/themes.ts
- [X] T004 [US1] Add `theme` to SnowOptions/DEFAULT_OPTIONS and `tint` to Flake/createFlake
- [X] T005 [US1] drawFlakes takes a colour list; engine resolves the look and redraws on theme change
- [X] T006 [US1] Parse `data-theme` in src/script/options.ts
- [X] T007 [US1] Export `SNOW_THEMES` and `SnowThemeName` from src/index.ts
- [X] T008 [US1] README: document `theme` and `data-theme`
- [X] T009 [US1] Verify in a real browser on a light and a dark page
