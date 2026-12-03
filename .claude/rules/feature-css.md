# Feature CSS folders

Cursor: `.cursor/rules/feature-css.mdc`

**New features:** one folder per feature under `css/<feature>/` — not new flat files in `css/pages/`.

```
css/my-feature/
  my-feature.css       ← main layout
  detail-pane.css      ← optional sub-flow
```

- Kebab-case folder name matches the feature/route.
- Pair with `pages/<feature>.js` and `js/pages/<feature>/` for panes.
- Link sheets from `index.html` under a feature comment.
- Layout-only; `--za-*` tokens only.
- Legacy `css/pages/*` stays until explicitly migrated.

See [docs/add-page.md](../../docs/add-page.md) · [docs/architecture.md](../../docs/architecture.md)
