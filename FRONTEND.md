## Frontend architecture (clean boundaries)

This MVC app serves static assets from `wwwroot/`. Shared frontend behavior is implemented in TypeScript under `wwwroot/src/` and bundled to `wwwroot/js/dist/main.js`.

### Folder layout

- `wwwroot/src/app/`: Composition root (wires everything together)
- `wwwroot/src/ui/`: DOM adapters and UI behavior (event handlers, effects)
- `wwwroot/src/shared/`: Small shared utilities (no business rules)

### Dependency rules

- `app` may depend on anything
- `ui` may depend on `shared` only
- `shared` depends on nothing else in `wwwroot/src`

### Quality gates (run locally / in CI)

```bash
npm run typecheck
npm run lint
npm run build
```

