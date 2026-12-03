# Demo: Champzz sign-up and Spotify playlist rename

Run on 2026-12-03 with `npm run demo`. Console output: [console-output.txt](console-output.txt).

## 1. Champzz adult sign-up

Input: [champzz-signup.yaml](champzz-signup.yaml). The rules come from reading the CHAMPZZ source (`src/features/auth/server/actions.ts` `signUpSchema`, `signUp`, `safeNext`; `src/app/signup/page.tsx`). Code reading, not reproduced against the app.

| Field | Rule in the code |
|---|---|
| fullName | trim, 2 to 120 characters, "Please enter your name." |
| username | trim, lower-case, `^[a-z0-9._]{3,24}$`, "Usernames are 3 to 24 letters, numbers, dots or underscores." |
| email | optional; empty string or a valid e-mail, "Please enter a valid email." |
| password | 8 to 128 characters, not trimmed, "Use at least 8 characters." |
| next | used only if it starts with `/` and not `//` or `/\` (open-redirect guard) |

Output: [champzz-signup.md](output/champzz-signup/champzz-signup.md), [champzz-signup.csv](output/champzz-signup/champzz-signup.csv), [champzz-signup.spec.ts](output/champzz-signup/champzz-signup.spec.ts).

Result: **71 cases**: EP 33, BVA 22, decision table 7, pairwise 9 (instead of 36 combinations). The generated spec file loads in Playwright 1.63.0 and lists 71 tests, all skipped as `test.fixme` ([check](playwright-skeleton-check.txt)).

What the techniques surfaced:

- **Decision table: 2 gaps.** When an e-mail is given and the username is already taken (and the e-mail is new), `signUp()` has no branch for it: the username is only checked on the no-email path. What the user sees depends on code outside `signUp()`. Question for the owner, listed in the output.
- **Client and server limits differ** (found while writing the spec): the name input has `maxLength=80` in `page.tsx`, the server allows 120. BVA cases at 119/120/121 can only be sent around the browser.
- **Password of 8 spaces is accepted** (EP-026): the password is not trimmed, so it passes `min(8)`. Correct by the schema; worth a product decision.
- **Upper-case username is valid** (EP-011): the schema lower-cases before the regex.
- **Rule R3 is CHZ-SEC-001** (sign-up reveals a registered e-mail), already logged in `products/champzz/05-defects.md`.

## 2. Spotify playlist rename

Input: [spotify-playlist-rename.yaml](spotify-playlist-rename.yaml). Confirmed facts: the 100-character name and 300-character description limits (SP-TC-012, confirmed by the owner); symbols and emoji are saved and shown correctly (SP-TC-012); the owner can rename (SP-TC-010). Everything else is an assumption or a question in the spec.

Output: [spotify-playlist-rename.md](output/spotify-playlist-rename/spotify-playlist-rename.md), [spotify-playlist-rename.csv](output/spotify-playlist-rename/spotify-playlist-rename.csv). No Playwright skeleton: the repo rules do not allow automating Spotify's website. These are manual cases.

Result: **47 cases**: EP 11, BVA 12, pairwise 16 (instead of 96), roles 8. **9 questions** for the owner, including:

- Does "100 characters" count characters or UTF-16 units? 100 emoji are 100 characters but 200 UTF-16 units; 99 letters + 1 emoji are 100 characters but 101 units. The generator does not guess: these become questions (BVA-004, 006, 010, 012).
- Can a collaborator rename a collaborative playlist? (ROLE-003, 004)
- Is an empty name refused? Are leading and trailing spaces trimmed? How is right-to-left text shown?

None of the generated cases has been executed. Status: Not run.
