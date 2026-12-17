# Releasing

GitLab runs tests, builds the project, and releases eligible commits pushed to `master`. Releases use numeric tags such as `2.63.71`, without a `v` prefix. Git tags are the version authority; `package.json` remains at `2.0.0` and is not automatically updated or committed. npm publishing is disabled.

Versions stay in `2.x` under a custom policy rather than strict Semantic Versioning. Breaking changes increment the minor version, for example from `2.63.70` to `2.64.0`, never to `3.0.0`.

## One-time setup

1. Protect `master` in GitLab.
2. Create a project access token with the Developer role and `api` and `write_repository` scopes. If numeric release tags are protected, allow this token's role to create them.
3. Store the token as a masked, protected `GL_TOKEN` variable under **Settings → CI/CD → Variables**. Do not put it in `.env`.
4. Create a pipeline trigger in each downstream deployment project:
   - `terminology/tib-terminology-service-config-2.0` (TIB production). Note the trigger token.
   - `terminology/nfdi4chem-terminology-service-frontend-2.0` (nfdi4chem production, branch `master`). Note the trigger token.
   Store them as masked, protected variables in this repo: `TIB_DEPLOY_TRIGGER_TOKEN` and `NFDI4CHEM_DEPLOY_TRIGGER_TOKEN`. Multi-project triggers use these instead of the CI job token so they don't depend on the job-token permission toggle.
5. Leave `RELEASE_ENABLED` unset or set to `false` while verifying the first release.
6. After tests and the build pass in a `master` push pipeline, run the manual **release:dry-run** job. Confirm it uses baseline `2.63.70` at commit `d4853e0e14942b103855e03baa188aadda913952` and proposes the expected next version. The current commits are expected to produce `2.63.71`.
7. Once verified, set `RELEASE_ENABLED` to `true` as a protected CI/CD variable. Future pushes to `master` will release automatically after tests and the build pass, then trigger the production deploy pipelines in the downstream projects via the configured trigger tokens with `strategy: depend`.

Release jobs fetch the full history and current tags, verify the baseline commit, reject a highest merged numeric tag outside `2.x`, and run one at a time. The manual dry run is available only while automatic releases are disabled. Keep npm publishing disabled.

## Commit messages

semantic-release determines the next version from commits since the last release:

| Commit | Release |
| --- | --- |
| `fix(scope): …` or `perf(scope): …` | Patch |
| `feat(scope): …` | Minor |
| Commit with a `BREAKING CHANGE:` footer | Minor |
| `docs`, `chore`, or `test` | Usually no release |

Preserve these commit messages when merging. When squashing a merge request, format its resulting commit message accordingly. If no commits require a release, no tag or GitLab release is created.

## Baseline and mirror

The former `3.38.10` tag was renamed to `legacy/3.38.10`, retaining commit `a8c359b360af0cedd05a73f4acb8907973a4c6e3`. The release baseline remains `2.63.70`.

Configure the GitLab push mirror to include tags. GitHub remains a CI mirror: mirrored tags do not create GitHub release pages, and its CI workflow is unchanged. Releases are published on GitLab.

No release has been published by this setup yet. An isolated local dry run calculated `2.63.71` from the commits after the baseline; the authenticated GitLab dry run still needs to be run with `GL_TOKEN` configured.
