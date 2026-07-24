# GitHub Action — performance compare

Composite action that runs `bpb compare` on two BenchmarkResult JSON artifacts.

## Usage

```yaml
- uses: ./adapters/github-action
  with:
    before: before.json
    after: after.json
    fail-on-regression: 'true'
```

Or from a fork/release path once published.

## Inputs

| Input                | Required | Default                 | Description             |
| -------------------- | -------- | ----------------------- | ----------------------- |
| `before`             | yes      | —                       | Before JSON path        |
| `after`              | yes      | —                       | After JSON path         |
| `out-md`             | no       | `performance-diff.md`   | Markdown report path    |
| `out-json`           | no       | `performance-diff.json` | Comparison JSON path    |
| `fail-on-regression` | no       | `true`                  | Fail job on regressions |
| `percent-threshold`  | no       | `5`                     | Percent threshold       |
| `absolute-threshold` | no       | `0`                     | Absolute threshold      |

Writes a summary into `$GITHUB_STEP_SUMMARY` when Markdown is produced.

PR comments are optional and left to the workflow (upload artifact / `actions/github-script`).
