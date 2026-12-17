# LedgerLens

A small app for viewing and reconciling transactions. One repo, two separate codebases:

| Folder | Language | Stack |
|--------|----------|-------|
| `api/` | Python 3.12 | FastAPI, SQLAlchemy, Pydantic (managed with `uv`) |
| `web/` | JavaScript | React 19, Blueprint v6, Redux Toolkit, React Router (Vite) |

The two sides only talk over HTTP. They share no code.

## Run the API (`api/`)

```bash
cd api
uv sync --native-tls     # first time; --native-tls is needed behind a TLS-intercepting proxy
uv run fastapi dev       # dev server on http://127.0.0.1:8000
```

## Run the web app (`web/`)

```bash
cd web
npm install              # first time
npm run dev              # dev server on http://localhost:5173
npm run build            # production build
npm run lint
```

## Layout

```
ledgerlens/
├── api/                 # Python only
└── web/                 # JavaScript only
    └── src/
        ├── app/         # store, router, providers
        ├── features/    # transactions/, accounts/, auth/
        ├── shared/      # ui/, lib/, api/
        └── main.jsx
```

## Workflow

One branch per study day, named `day-NN-topic` (`day-01-javascript` … `day-15-architecture-review`). The app is cumulative, so each day builds on the previous one.

1. Start the day: `git checkout day-NN-topic && git merge master` (brings in earlier days' work).
2. Build the day's LedgerLens step and commit, e.g. `day-1: repo, money + http helpers`.
3. Finish the day: `git checkout master && git merge day-NN-topic`.

Buffer days (Dec 25, Jan 1, Jan 4) have no branch; commit catch-up work to the branch of the day you are catching up on.

Part of a 15-day full-stack study plan (guide kept outside this repo, in `d:\LearnJS`).
