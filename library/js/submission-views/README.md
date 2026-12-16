# Submission Views source modules

`../submission-views.js` dispatches initialization to the selected layout. `layouts/table/controller.js` owns Table instance state, lifecycle and the public controller API. Feature factories attach methods to the same instance context through the internal `FUI._submissionViews` registry. They do not fetch data or initialize DOM roots on their own.

| File | Responsibility |
| --- | --- |
| `shared/events.js` | Scoped delegation, event dispatch and listener cleanup |
| `layouts/table/lifecycle.js` | Reconnect replacement tables, restore old layout and manage table-scoped listeners/observers |
| `layouts/table/layout.js` | Column widths, horizontal overflow and sticky actions |
| `layouts/table/resizing.js` | Pointer and keyboard column resizing |
| `shared/fields.js` | Structured sidebar fields, repeaters and links |
| `shared/sidebar.js` | Submission population and sidebar lifecycle |
| `shared/pagination.js` | Pagination state and navigation events |
| `layouts/table/columns.js` | Column dropdown and visibility |
| `shared/deletion.js` | Delete confirmation lifecycle and events |
| `shared/feedback.js` | Error notices, loading and disabled controls |
| `shared/csv.js` | Export selection and browser download |
| `layouts/table/controls.js` | Toolbar action handlers and event bindings |

Shared URL, notice and CSV utilities live in `../helpers/`. These have no dependency on a View instance.

The source lists are `submissionViewsShared` and `submissionViewsTable` in `gulpfile.js`. Their concatenation drives the compatibility build and watcher. Shared feature factories use `FUI._submissionViews`; Table feature factories use `FUI._submissionViewsTable`. The Table controller registers with `FUI._submissionViewLayouts.table`. Build with `npx gulp library:scripts:submission-views`.

Existing consumers can still load only `forminator-submission-views.min.js` after jQuery. For selective loading, load `forminator-submission-views-shared.min.js`, then `forminator-submission-views-table.min.js`, then initialize. Do not load combined and split bundles together. The public `FUI.submissionViews(root)` API and event names are unchanged. Do not call `FUI._submissionViews` factories from integrations.

`refresh()` can reconnect a replacement table/frame inside the same root. Unique data-field-id values carry widths and visibility between matching data columns; integrations provide corresponding Manage columns markup. Replacing the root/dialogs/loader still requires a new instance.


`setNotices([{ type: "success" | "error", message, link? }])` renders an ordered notice collection inside `.forminator-submission-views__notices[data-view-notice]`. Each generated child owns its style and ARIA live-region type; the container has no live role. Pass one entry for one notice, or several for multiple notices. clearNotice() and setNotices([]) clear the collection. These are the only public notice methods.


Future layout controllers register with `FUI._submissionViewLayouts.<name>` and compose the shared feature factories they need. Set `data-view-template="<name>"` on the root before calling `FUI.submissionViews(root)`. Roots without that attribute retain Table behavior. `data-view-layout` currently controls table styling and is deliberately unchanged. An unknown or unloaded template is not initialized.


## Directory structure

- `shared/`: reusable feature factories (events, feedback, pagination, CSV, details and deletion).
- `layouts/table/`: Table controller and Table-only lifecycle, sizing, resizing, columns and action bindings.
- `../submission-views.js`: small public dispatcher; it selects a registered layout without owning Table behavior.

Add future layouts alongside `layouts/table/`. Keep layout-specific DOM queries and event bindings inside that layout. Shared modules can depend on methods supplied by a layout controller, but should not register or initialize layouts themselves.
