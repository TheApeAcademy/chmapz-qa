# Rules of Engagement: Security Testing

1. Only apps I own (Champzz, Doberman, my own Zebraish properties) or have written permission to test. Client products need written permission first.
2. Test accounts and test clubs only. No real children's data, ever.
3. Never touch infrastructure I don't own (hosting platform, database platform, AI provider).
4. No flooding or load attacks on production. Keep volumes low. Lockout tests use fake codes on test accounts with a handful of attempts.
5. Every test is logged: date, target, what was sent, result, evidence.
6. Tokens, keys and passwords never go in chat or git.
7. Real vulnerability found: stop, record minimal proof, fix before launch, retest.
8. Third-party products (Spotify and others): no security testing outside their official bug bounty scope.
