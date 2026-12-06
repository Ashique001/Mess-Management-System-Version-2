# MessTract 2.0 — Website

React app (Vite and Tailwind CSS) that talks to the API in `../backend`.

## Run

Needs Node.js 22.22 or newer. Start the API first. Without a database of your
own, run `npm run demo` in `../backend`.

```sh
npm install
npm run dev        # http://localhost:5173
npm test
npm run lint
npm run build      # production files in dist/
```

In development, requests to `/api` are forwarded to `http://localhost:5000`.
`npm run build` points the site at the API named in `.env.production`, so
`npm run preview` calls that API too, which accepts it only if
`http://localhost:4173` is in its `CORS_ORIGIN`. The full steps are in
[the deployment guide](../backend/docs/DEPLOYMENT.md).

`vercel.json` makes page addresses work when opened directly and sets the
security headers. If you load scripts, styles, fonts or images from another
domain, add it to the Content-Security-Policy there.

## Screens by role

| Role | Screens |
|---|---|
| Visitor | Front page, log in, register a mess |
| Super admin | All messes: approve, suspend, member limit, passwords, delete |
| Mess admin | Everything a manager has, plus Settings, a Manager column in Members to assign managers, and the shared member password in My Account |
| Member (shared password) | Monthly overview and My Account only |
| Manager | Dashboard, members, deposits, market, meals, monthly overview, reports |

Admins, managers and the super admin can change their own password. Members use the one password the admin shares.

A login ends by itself after 30 minutes without activity (set
`VITE_IDLE_TIMEOUT_MINUTES` to change it) or when the token expires. Logging in
again always starts at the first page.

## Layout

| Folder | Contents |
|---|---|
| `src/pages` | One file per screen |
| `src/components` | Layout, tables, form pages, messages, small UI pieces |
| `src/auth` | The logged-in account and what each role sees |
| `src/hooks` | Loading data and handling forms |
| `src/lib` | API client, login token, date and money formats |

## Conventions

- Style with Tailwind classes. `src/index.css` holds only the theme and a few
  base rules.
- All requests go through `src/lib/api.js`.
- The server enforces every permission and rule. The website only shows what a
  role may use.
