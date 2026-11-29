# Public release hygiene / 公开发布安全规范

This repository is intended for public distribution. The application uses only bundled code and data; academic source links and contribution links are opened by user action. No accounts, analytics, background API calls, or credentials are required. A restrictive content security policy blocks background network connections and remote asset loads; inline scripts/styles are necessary for the standalone build. A no-referrer policy limits information sent on external navigation.

## Files and privacy

- Commit only reviewed source, canonical public academic records, layout anchors, tests with synthetic fixtures, documentation, and the explicitly permitted repository configuration. All tracked material is public, including pending-review records, test files, and commit history.
- No portraits, private contacts, credentials, private research material, unrelated projects, local account or machine information, personal screenshots, chat exports, or internal work logs. Do not store these in issues, pull requests, GitHub Actions artifacts, or release assets either.
- The generated `dist/` folder, caches, screenshots, packages and local review proposals are excluded. Preserve `data/layout-anchor.json`: it is a required stable-layout input, not a disposable cache. Historic audit records already represented in canonical metadata need not be duplicated.
- `docs/readme-banner.svg` is the sole permitted image asset: original, text-only decorative README artwork, not a portrait, screenshot or research record. Its privacy regression test limits it to static SVG elements, disallows event handlers and external references, and permits only local paint references. This exception does not admit other image assets.
- Do not publish the containing workspace or a directory containing other projects. Use the reviewed source-only export and inspect the staged diff before the initial commit.

## Local gate and CI

```sh
# Before building an exported source-only tree
python scripts/audit_release.py --tree
# Before commit, examine the actual index, not only the working files
python scripts/audit_release.py --staged
# On a checked-out Git branch
python scripts/audit_release.py --tracked
python -m unittest discover -s tests -p 'test_release_privacy.py'
```

The guard rejects files outside the source allowlist, binary content, symlinks and submodules, selected sensitive JSON fields, common credential formats, URL credentials, email addresses (except example domains), and local absolute paths. It reports categories without echoing matched values or arbitrary filenames. It is a defense-in-depth heuristic, not a full secret or privacy audit. Human review remains required, especially for free-text evidence, new dependencies, workflows, and issue/PR content. CI checks cannot undo a disclosure that has already been pushed.

Before the first push, configure repository-local commit identity using a public project identity you control and the exact GitHub-provided no-reply address if appropriate; never embed personal account information into the source or fixtures. Inspect commit author/committer metadata and any existing history independently. Do not add access tokens to remotes or commands saved in the repository. Protect the default branch, require review and CI, and enable available secret scanning/push protection. Report security problems via an appropriate private reporting channel, not by pasting secrets into public issues.

## Publication

The Pages workflow is manual and tests the source before building the site. Checkout does not persist its credential; deployment permissions are limited to the deployment job. Publish only the generated website directory, not the source tree. The source archive and standalone preview are separate deliverables. If private data was ever pushed, deleting the current file is insufficient: revoke exposed credentials and coordinate history and cache remediation.
