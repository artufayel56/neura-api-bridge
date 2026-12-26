# NEURA API Bridge

Cloudflare Worker proxy for the NEURA authentication API.

## Routes

- `GET /health` — bridge health check; does not contact Xano.
- `POST /login` — forwards to Xano `/login`.
- `POST /signup` — forwards to Xano `/signup`.
- `GET /me` — forwards to Xano `/me`.

## Allowed browser origin

- `https://neura-global-platform.atufayelahmed56.workers.dev`

Requests from other browser origins are rejected. Requests without an Origin header are allowed for non-browser clients; this is not an authentication mechanism.

## Configuration

`wrangler.toml` contains the Xano API group base URL. It is an API endpoint, not an authentication secret. Never commit passwords, API tokens, Xano auth tokens, or other credentials.

## Local check

Install Wrangler in a local development environment and run:

```sh
npx wrangler dev
```

Then test:

```sh
curl http://localhost:8787/health
```

Expected response:

```json
{"status":"online","service":"NEURA API Bridge"}
```

## Deploy

Do not deploy until the Worker has been reviewed and tested. To deploy manually:

```sh
npx wrangler deploy
```

This repository is separate from the NEURA website repository. Deploying this Worker does not require changing the website's static assets.
