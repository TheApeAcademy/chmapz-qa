# Test cases: Spotify playlist rename and description

Source of the rules: case-studies/spotify/docs/04-test-cases.md, SP-TC-010 and SP-TC-012 (executed 2026-12-02 on the owner's Premium account). The 100-character name and 300-character description limits were observed in SP-TC-012 and confirmed by the owner. Everything else below is marked as an assumption or a question.

- Manual cases only. Spotify is an external app; the repo rules forbid automating its website, so no Playwright skeleton is generated for this spec.
- SP-TC-012 recorded that symbols (<>&"') and emoji were saved and displayed correctly.
- Whether the limits count characters or UTF-16 units is not known. The generator turns emoji at the limit into questions instead of guessing.
- Role expectations are assumptions (see the matrix notes) until checked with the owner's own account and a second test account.

## Summary

| Technique | Cases |
|---|---|
| Equivalence partitioning (EP) | 11 |
| Boundary value analysis (BVA) | 12 |
| Pairwise (all-pairs) combinations (PW) | 16 |
| Role and permission matrix (ROLE) | 8 |
| **Total** | **47** |

Open questions for the product owner: 9.

## Equivalence partitioning

| ID | Area | Case | Input | Expected | Priority |
|---|---|---|---|---|---|
| SP-PL-EP-001 | Playlist name | typical valid value | "QA␣rename␣check" (15 chars) | Accepted | P1 |
| SP-PL-EP-002 | Playlist name | empty name | "" (empty) | QUESTION: is an empty name refused, or replaced by a default? | P2 |
| SP-PL-EP-003 | Playlist name | spaces only (not trimmed) | "␣" (1 char) | Accepted | P1 |
| SP-PL-EP-004 | Playlist name | far above the maximum length | "Playlist␣Pla…" (110 chars) | Rejected (too long) | P2 |
| SP-PL-EP-005 | Playlist name | HTML special characters (SP-TC-012: pass) | "<b>Rock␣&␣Ro…" (31 chars) | Saved and shown as typed, not as HTML | P1 |
| SP-PL-EP-006 | Playlist name | emoji (SP-TC-012: pass) | "Road␣trip␣🚗🎶" (12 chars, 14 UTF-16 units) | Saved and shown as typed | P1 |
| SP-PL-EP-007 | Playlist name | right-to-left text | "قائمة␣تشغيل" (11 chars) | QUESTION: expected behaviour not specified | P2 |
| SP-PL-EP-008 | Playlist name | leading and trailing spaces | "␣␣Chill␣␣" (9 chars) | QUESTION: are spaces trimmed? | P2 |
| SP-PL-EP-009 | Playlist description | typical valid value | "Songs␣for␣fo…" (30 chars) | Accepted | P1 |
| SP-PL-EP-010 | Playlist description | empty (optional) | "" (empty) | Accepted | P1 |
| SP-PL-EP-011 | Playlist description | far above the maximum length | "Songs␣for␣fo…" (310 chars) | Rejected (too long) | P2 |

## Boundary value analysis

| ID | Area | Case | Input | Expected | Priority |
|---|---|---|---|---|---|
| SP-PL-BVA-001 | Playlist name | length 99 (just below maximum) | "Playlist␣Pla…" (99 chars) | Accepted | P2 |
| SP-PL-BVA-002 | Playlist name | length 100 (at maximum) | "Playlist␣Pla…" (100 chars) | Accepted | P2 |
| SP-PL-BVA-003 | Playlist name | length 101 (just above maximum) | "Playlist␣Pla…" (101 chars) | Rejected (too long) | P2 |
| SP-PL-BVA-004 | Playlist name | 100 emoji (each 2 UTF-16 units) | "😀😀😀😀😀😀😀😀😀😀😀😀…" (100 chars, 200 UTF-16 units) | QUESTION: length is 100 characters but 200 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit) | P2 |
| SP-PL-BVA-005 | Playlist name | 101 emoji | "😀😀😀😀😀😀😀😀😀😀😀😀…" (101 chars, 202 UTF-16 units) | Rejected (too long) | P2 |
| SP-PL-BVA-006 | Playlist name | 99 letters + 1 emoji (100 characters, 101 UTF-16 units) | "Playlist␣Pla…" (100 chars, 101 UTF-16 units) | QUESTION: length is 100 characters but 101 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit) | P2 |
| SP-PL-BVA-007 | Playlist description | length 299 (just below maximum) | "Songs␣for␣fo…" (299 chars) | Accepted | P2 |
| SP-PL-BVA-008 | Playlist description | length 300 (at maximum) | "Songs␣for␣fo…" (300 chars) | Accepted | P2 |
| SP-PL-BVA-009 | Playlist description | length 301 (just above maximum) | "Songs␣for␣fo…" (301 chars) | Rejected (too long) | P2 |
| SP-PL-BVA-010 | Playlist description | 300 emoji (each 2 UTF-16 units) | "😀😀😀😀😀😀😀😀😀😀😀😀…" (300 chars, 600 UTF-16 units) | QUESTION: length is 300 characters but 600 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit) | P2 |
| SP-PL-BVA-011 | Playlist description | 301 emoji | "😀😀😀😀😀😀😀😀😀😀😀😀…" (301 chars, 602 UTF-16 units) | Rejected (too long) | P2 |
| SP-PL-BVA-012 | Playlist description | 299 letters + 1 emoji (300 characters, 301 UTF-16 units) | "Songs␣for␣fo…" (300 chars, 301 UTF-16 units) | QUESTION: length is 300 characters but 301 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit) | P2 |

## Pairwise (all-pairs) combinations: Rename across clients

Parameters: client (4), name content (4), description (3), check on (2). All combinations: 96. Pairwise: **16** rows cover every allowed pair of values.

| ID | client | name content | description | check on |
|---|---|---|---|---|
| SP-PL-PW-001 | desktop app | plain ASCII | empty | same device |
| SP-PL-PW-002 | desktop app | emoji | short | another device |
| SP-PL-PW-003 | desktop app | HTML symbols | 300 characters | same device |
| SP-PL-PW-004 | desktop app | 100 characters | empty | another device |
| SP-PL-PW-005 | web player | plain ASCII | short | same device |
| SP-PL-PW-006 | web player | emoji | empty | same device |
| SP-PL-PW-007 | web player | HTML symbols | empty | another device |
| SP-PL-PW-008 | web player | 100 characters | 300 characters | same device |
| SP-PL-PW-009 | Android app | plain ASCII | 300 characters | another device |
| SP-PL-PW-010 | Android app | emoji | empty | same device |
| SP-PL-PW-011 | Android app | HTML symbols | short | same device |
| SP-PL-PW-012 | Android app | 100 characters | short | same device |
| SP-PL-PW-013 | iOS app | plain ASCII | empty | same device |
| SP-PL-PW-014 | iOS app | emoji | 300 characters | another device |
| SP-PL-PW-015 | iOS app | HTML symbols | short | same device |
| SP-PL-PW-016 | iOS app | 100 characters | empty | same device |

## Role and permission matrix: Who can rename a playlist

Source: Assumptions to confirm; only the owner case was executed (SP-TC-010, pass).

| Role | rename | edit description |
|---|---|---|
| owner | allow (SP-TC-010) | allow |
| collaborator | unknown | unknown |
| follower | deny (assumption) | deny (assumption) |
| other user | deny (assumption) | deny (assumption) |

| ID | Area | Case | Input | Expected | Priority |
|---|---|---|---|---|---|
| SP-PL-ROLE-001 | Who can rename a playlist | As owner: rename | role=owner | Allowed [SP-TC-010] | P2 |
| SP-PL-ROLE-002 | Who can rename a playlist | As owner: edit description | role=owner | Allowed | P2 |
| SP-PL-ROLE-003 | Who can rename a playlist | As collaborator: rename | role=collaborator | QUESTION: expected access not specified | P1 |
| SP-PL-ROLE-004 | Who can rename a playlist | As collaborator: edit description | role=collaborator | QUESTION: expected access not specified | P1 |
| SP-PL-ROLE-005 | Who can rename a playlist | As follower: rename | role=follower | Denied: control hidden or request refused (e.g. 403/404), nothing changed [assumption] | P1 |
| SP-PL-ROLE-006 | Who can rename a playlist | As follower: edit description | role=follower | Denied: control hidden or request refused (e.g. 403/404), nothing changed [assumption] | P1 |
| SP-PL-ROLE-007 | Who can rename a playlist | As other user: rename | role=other user | Denied: control hidden or request refused (e.g. 403/404), nothing changed [assumption] | P1 |
| SP-PL-ROLE-008 | Who can rename a playlist | As other user: edit description | role=other user | Denied: control hidden or request refused (e.g. 403/404), nothing changed [assumption] | P1 |

## Questions for the product owner

- SP-PL-EP-002 (Playlist name): empty name, input "" (empty). is an empty name refused, or replaced by a default?
- SP-PL-EP-007 (Playlist name): right-to-left text, input "قائمة␣تشغيل" (11 chars). expected behaviour not specified
- SP-PL-EP-008 (Playlist name): leading and trailing spaces, input "␣␣Chill␣␣" (9 chars). are spaces trimmed?
- SP-PL-BVA-004 (Playlist name): 100 emoji (each 2 UTF-16 units), input "😀😀😀😀😀😀😀😀😀😀😀😀…" (100 chars, 200 UTF-16 units). length is 100 characters but 200 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit)
- SP-PL-BVA-006 (Playlist name): 99 letters + 1 emoji (100 characters, 101 UTF-16 units), input "Playlist␣Pla…" (100 chars, 101 UTF-16 units). length is 100 characters but 101 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit)
- SP-PL-BVA-010 (Playlist description): 300 emoji (each 2 UTF-16 units), input "😀😀😀😀😀😀😀😀😀😀😀😀…" (300 chars, 600 UTF-16 units). length is 300 characters but 600 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit)
- SP-PL-BVA-012 (Playlist description): 299 letters + 1 emoji (300 characters, 301 UTF-16 units), input "Songs␣for␣fo…" (300 chars, 301 UTF-16 units). length is 300 characters but 301 UTF-16 units; the spec does not say which one the limit counts (set lengthUnit)
- SP-PL-ROLE-003 (Who can rename a playlist): As collaborator: rename, input role=collaborator. expected access not specified
- SP-PL-ROLE-004 (Who can rename a playlist): As collaborator: edit description, input role=collaborator. expected access not specified
