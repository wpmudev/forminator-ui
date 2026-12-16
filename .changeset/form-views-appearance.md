---
"forminator-ui": patch
---

Add CSS variable support for Form Views appearance customization, striped and bordered table layouts, and compact spacing. Improve typography and icon color inheritance, preserve heading font weights, and reduce the minimum actions column width while retaining content-based sizing and scroll updates.


Separate submission view styles and scripts into shared and Table bundles while preserving the existing combined bundles. Organize source modules by shared components and layout, and introduce layout-controller registration for future layouts. Scope customized Search and button focus behavior to the appearance attribute, match Table and resize focus colors to customization, and remove unwanted focus shadows.
