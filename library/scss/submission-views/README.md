# Submission Views styles

## Structure

- `_index.scss`: compatibility assembly (shared styles followed by Table styles).
- `shared/_index.scss`: shared assembly for all layouts.
- `shared/`: variables, mixins, base styles, controls, loading, notices, dialogs and customization-only appearance overrides.
- `layouts/table/_index.scss`: Table assembly.
- `layouts/table/_table.scss`: table frame, cells, actions, scrolling and resize handles.
- `layouts/table/_columns.scss`: Manage columns dropdown.

## Entry points

The parent directory contains `forminator-submission-views.scss` (combined), `forminator-submission-views-shared.scss`, and `forminator-submission-views-table.scss`. Build all three with `gulp library:styles:views`.

Load either the combined CSS or shared CSS plus the selected layout CSS. Builder variants are generated automatically. Keep component mixins scoped through the assembly files rather than emitting global selectors from partials.

## Future layouts

Add `layouts/<name>/_index.scss`, its component partials and a matching top-level entry point. The Views build matches `forminator-submission-views*.scss`. Reuse shared variables and controls; keep layout-specific rules within that layout folder. Changes to customization-only focus behavior belong in `shared/_appearance.scss`.
