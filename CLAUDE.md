# Rosary Stone

## Agent skills

### Issue tracker

Issues live in this repo's GitHub Issues, managed with the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical triage labels, used as-is. See `docs/agents/triage-labels.md`.

### Branching

Never commit to `master` directly. Branch from `master` with `gh issue develop <n>` so the branch
links to its issue, open a PR, wait for CI to come back green, then merge.

### Domain docs

Single-context: `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
