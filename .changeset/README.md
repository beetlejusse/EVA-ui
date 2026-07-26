# Changesets

This directory is managed by [Changesets](https://github.com/changesets/changesets). It tracks
changes to the versioned packages in this monorepo (the schema and build tooling). The docs app
(`web`) is deployed continuously and is excluded from versioning via `ignore` in `config.json`.

Add a changeset with:

```bash
bun run changeset
```

Each `*.md` file here describes a pending change and the semver bump it implies. On release,
`bun run version-packages` consumes them to update versions and changelogs.
