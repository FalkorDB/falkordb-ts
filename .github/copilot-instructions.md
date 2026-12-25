# falkordb-ts: instructions for AI coding agents

This file is the single source of truth for GitHub Copilot, Claude Code (`CLAUDE.md` imports it)
and any other agent. Keep it short, and update it in the pull request that makes it stale.

How to run the tests, on which servers, and how to write a test that depends on the server version:
[`CONTRIBUTING.md`](../CONTRIBUTING.md). Before opening a pull request, run `npm run lint`,
`npm run build` and the tests.

## Zero dangling tests, zero flaky tests

- Never leave a test failing, flaky, hanging or commented out. Never add a skipped (`skip`, `xit`,
  `todo`) or focused (`only`, `fit`) test. A test that depends on the server asserts what each
  server does instead of skipping.
- Jest does not retry a failed test here, so a flaky test fails CI. Keep it that way: never use
  `jest.retryTimes`. `npm run lint` rejects it, and skipped and focused tests.
- A flaky test counts as failing, even if it looks unrelated to your change, fails only in CI, or
  passes when the job is run again. Find the root cause and fix it, whether the bug is in the test
  or in the client. Never "fix" it by deleting it, loosening its assertions, adding sleeps or
  raising timeouts.
- Reproduce it first, by running it repeatedly on a test server of your own (`CONTRIBUTING.md`,
  "Against one server"), never on the default port 6379: some tests delete the graph named `graph`.
  `export FALKORDB_HOST=127.0.0.1 FALKORDB_PORT=16379`, then
  `for i in {1..50}; do npx jest --forceExit <file> -t '<name>' || break; done`.
  The cluster and sentinel suites ignore this address and need the servers from "Against every stack".
  Run it the same way after the fix. If it cannot be fixed in the pull request, stop and ask the
  user; do not park it.
- Common causes here:
  - The server works in the background after it answers: it builds indexes and checks constraints.
    Poll until the status is `OPERATIONAL` before you use one.
  - A replica gets a write later than its master. Poll the replica until it has the write.
  - Suites share one server. Use graph names of your own, delete the graphs you create, and do not
    assert on server-wide state, such as the full list of graphs.
