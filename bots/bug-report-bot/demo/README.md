# Demo: Champzz Run 002

## Input

- Report: [products/champzz/evidence/2026-12-03-e2e-local.json](../../../products/champzz/evidence/2026-12-03-e2e-local.json), the Playwright JSON report of Champzz Run 002 (60 tests, 46 passed, 14 failed, 2026-12-03 16:28 UTC, CHAMPZZ build `b49f153`).
- Spec source: `/home/user/CHAMPZZ/tests/e2e` on the machine that ran the demo. This is the CHAMPZZ repository after test maintenance (Runs 003 to 006), not the `b49f153` version that produced the report.

## Command

```bash
cd bots/bug-report-bot
npm run demo
```

which runs:

```bash
node src/cli.ts ../../products/champzz/evidence/2026-12-03-e2e-local.json --out demo/output \
  --source-root /home/user/CHAMPZZ/tests/e2e --base-url http://localhost:3000 --commit b49f153 \
  --browser "Chromium, Pixel 7 profile" --env "Local staging (Champzz Run 002)" --id-prefix BUG --github-json
```

Run on 2026-12-03. Console output: [console-output.txt](console-output.txt).

## Output

- [output/index.md](output/index.md): summary table
- [output/BUG-001.md](output/BUG-001.md) to [output/BUG-010.md](output/BUG-010.md): one report per error signature
- [output/issues.json](output/issues.json): 10 GitHub "create issue" payloads (title, body, labels). Not posted anywhere.

## Comparison with the manual triage

Manual triage: [products/champzz/04-execution-log.md](../../../products/champzz/04-execution-log.md) (Run 002 table) and [products/champzz/05-defects.md](../../../products/champzz/05-defects.md).

| Bot report | Occurrences | Bot severity | Bot hint | Manual ID | Manual type | Manual severity | Severity |
|---|---|---|---|---|---|---|---|
| BUG-001 logo text | 1 | Low | case-only (Test) | TD-008 | Test | Low | Same |
| BUG-002 `getByLabel('Email')` matches 2 fields | 4 | High | ambiguous-locator (Test) | TD-009 | Test | High | Same |
| BUG-003 kid sign-out lands on `/login?kid=1` | 2 | Critical | navigation | TD-010 | Test | High | Bot one level higher |
| BUG-004 wrong-password wording | 1 | High | wording (Test) | TD-011 | Test | Low | Bot two levels higher |
| BUG-005 trophy count 2, expected 1 | 1 | Medium | count | Q-001, later TD-015 | Test | Medium | Same |
| BUG-006 Little Champs attribute missing | 1 | Medium | missing-content | TD-012 | Test | Low | Bot one level higher |
| BUG-007 team invite timeout on "Sign out" | 1 | High | timeout-waiting | TD-013 | Test | Medium | Bot one level higher |
| BUG-008 motto text found twice | 1 | Medium | ambiguous-locator (Test) | TD-014 | Test | Low | Bot one level higher |
| BUG-009 Champ Buddy empty reply | 1 | Critical | missing-content | ENV-001 | Environment | none (environment defects are not rated) | Not comparable |
| BUG-010 Clubhouse posts missing | 1 | High | missing-content | TD-007 | Test | Medium | Bot one level higher |

What matched:

- **Grouping: 10 of 10.** The 14 failures became 10 reports, the same 10 root causes the manual triage found. The four TD-009 failures became one report. The two TD-010 failures became one report, although they fail in different files (`03-auth.spec.ts:62`, `04-isolation.spec.ts:44`) and on different club ids (`club-a28e0e97`, `club-c83337c2`). Club ids and the host are normalised out of the signature.
- **Severity: 3 of 9 rated reports the same** (BUG-001, 002, 005). The other 6 are rated higher than the manual triage, never lower. This is by design: the highest matching rule wins.
- **Hints:** the 4 hints that pointed to a defect type (BUG-001, 002, 004, 008: "Test") were all correct. For BUG-007 the hint says "check whether that element still exists on the page the test is on", which is the actual root cause of TD-013 (the invite page has no Sign out button). For BUG-009 the hint lists "a dependency (API, stand-in) not configured" among the possible causes; the actual cause (ENV-001) was found by hand.

Differences, and why:

- The bot does not decide whether a failure is a product, test or environment defect. 13 of the 14 failures in Run 002 were test or environment defects. The bot writes each one up as a candidate defect with a suggested severity, and a person decides.
- Severity rules read the test title, so they rate what the test protects, not what broke. BUG-003 is Critical because one of its tests is the cross-club isolation test. The manual triage rated TD-010 High because the failure was in the sign-out step and stopped the isolation checks from running.
- BUG-004 is High because the title contains "password" and "refused". A person can see that only the message wording changed.
- **Steps:** the CHAMPZZ spec files changed after Run 002 (test maintenance). The bot compared the code frame in each error with the file on disk, found a mismatch for 9 of the 10 reports, and did not take steps from the changed files. It listed only the lines in the error's code frame and said so in each report. For BUG-007 (error inside a helper, stack points to `07-team-tools.spec.ts:43`) line 43 no longer calls `signOut`, so it fell back to the title. Only BUG-009 (`10-delight.spec.ts`, unchanged) has full steps from the source. Using the source at commit `b49f153` would give full steps for all 10. Not run: this session could not read the CHAMPZZ git history.
- Attachment paths (`error-context.md`) point to `/home/user/CHAMPZZ/test-results/`, which later runs overwrote. Each report says the file was not found on this machine.
- Run 002 has no `test.step` calls and no tags, so steps come from source or code frames, and severity comes from titles only.
