# cli-box-ui

Browser admin console for `cli-box-server`.

## Development

Install dependencies:

```sh
vp install
```

Start the Echo backend from the sibling repo:

```sh
cd ../cli-box
go run ./cmd/cli-box-server serve
```

Start the UI dev server:

```sh
vp dev
```

The Vite dev server proxies `/api` to `http://127.0.0.1:9080`, so the browser UI can talk to the Echo admin API without extra local setup.

## Validation

Run formatting, linting, and type-checks:

```sh
vp check
```

Run unit tests:

```sh
vp test
```

Run Playwright e2e tests:

```sh
playwright test
```

## Production Build

Build the static admin UI:

```sh
vp build
```

`cli-box-server` can embed the built UI at build time from the sibling repo. From `../cli-box`:

```sh
make build-server-with-ui
```

That target:

- runs `vp build` in `../cli-box-ui`
- copies the generated files into the server embed directory
- builds `bin/cli-box-server`
- cleans the copied UI files from the working tree afterwards

The normal `go build` or `make build` path still builds the server without embedded UI assets. In that case the Echo admin API is available, but the browser UI is not embedded into the binary.
