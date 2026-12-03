# Market Analysis: Spotify

Purpose: understand the business before testing it, so test priorities follow what matters to the company and its users.
Basis: public, well-known facts only. No figures were checked online for this document (no network access to sources). Anything marked **(check)** must be verified against the sources at the end before it is quoted in an interview.

## 1. Product
- Audio streaming service: music, podcasts and (in some markets) audiobooks.
- Clients: Android and iOS apps, desktop apps (Windows, macOS), web player, plus TVs, consoles, cars, smart speakers and wearables.
- Spotify Connect lets one device control playback on another.
- Developer platform: Web API and SDKs for third-party apps (used in this case study, own app only).

## 2. Company
| Item | Fact |
|------|------|
| Legal entity | Spotify Technology S.A. (Luxembourg holding company), operations founded in Stockholm, Sweden, in 2006 |
| Founders | Daniel Ek and Martin Lorentzon |
| Listing | NYSE, ticker SPOT, since 2018 (direct listing) |
| Scale | Hundreds of millions of monthly active users and well over 200 million paying subscribers in recent reports **(check latest quarterly figures)** |

## 3. Business model
- **Freemium.** Free tier with ads and playback limits on mobile; paid Premium tiers (Individual, Duo, Family, Student; names and availability vary by market **(check)**).
- **Revenue mix.** Premium subscriptions are the large majority of revenue; advertising (music and podcasts) is the smaller part **(check split in the annual report)**.
- **Cost driver.** Royalties paid to rights holders are the main cost, so the gap between Free and Premium is a commercial rule that must hold everywhere.
- **Funnel.** Free users convert to Premium through feature gates (offline, skips, on-demand play). Every gate is a business rule worth testing.

## 4. Users and personas
| Persona | Plan | Main jobs | What breaks trust |
|---------|------|-----------|-------------------|
| Commuter (Madrid metro) | Premium | Offline playlists, quick resume, headphones controls | Downloads missing underground, playback stops on network change |
| Student | Student / Free | Study playlists, sharing, low data use | Confusing limits, ads interrupting controls |
| Family organiser | Family | Separate accounts, kid-safe content | Mixed recommendations, explicit content shown |
| Podcast listener | Any | Resume position, speed, episode downloads | Lost position, sync gaps between devices |
| Screen-reader user | Any | Navigate and control playback non-visually | Unlabelled buttons, focus traps |
| Spanish-speaking user | Any | Spanish UI and search with accents | Mixed languages, search that fails on "ñ" or "á" |

## 5. Competitors
| Competitor | Angle |
|------------|-------|
| Apple Music | Default on iOS, no free on-demand tier, lossless/spatial audio |
| YouTube Music | Bundled with YouTube Premium, video catalogue |
| Amazon Music | Bundled with Prime in some form **(check tiers by market)** |
| Deezer | French, strong in some European markets |
| Tidal | Audio quality and artist focus |
| SoundCloud | Independent creators |

## 6. Market position (qualitative)
- Widely reported as the largest music streaming service by subscribers globally **(check against the latest annual report and an industry source)**.
- Strengths: free tier as an acquisition funnel, personalisation, device reach (Connect), podcasts.
- Pressure points: royalty costs, price increases, competition from platform owners (Apple, Google, Amazon), regulatory topics in the EU (app store rules, consumer law).

## 7. Quality risks that matter for this business
| Risk | Why it matters commercially | Covered by |
|------|-----------------------------|------------|
| Playback interruptions | Core value; churn driver | SP-TC-003/004/013/014/015/037 |
| Premium gates leaking or wrongly blocking | Revenue (leak) or churn (Premium user blocked) | SP-TC-002/006/007 (Invalid on Premium), 018-021 |
| Offline downloads failing | Main reason commuters pay | SP-TC-018-020 |
| Cross-device inconsistency | Connect and sync are a differentiator | SP-TC-009/017/035 |
| Playlist data loss or corruption | User-created content is a switching cost | SP-TC-010/012/016/032/033/038 |
| Localisation gaps (Spanish) | Large Spanish-speaking market | SP-TC-022-024 |
| Accessibility gaps | Legal (EU accessibility rules) and reputational | SP-TC-025-028 |
| Privacy settings not honoured | GDPR and user trust | SP-TC-029-031 |
| Web API contract changes | Third-party integrations break | SP-API-001-023 |

## 8. Decisions
- Market data is kept qualitative or hedged because sources could not be opened from this environment.
- The risk table drives priority: playback, offline and gates are P1/P2; cosmetic items are P3.

## Sources (to check; not opened from this environment)
- Spotify Investor Relations: investors.spotify.com (quarterly shareholder decks, annual report on Form 20-F).
- Spotify Newsroom, "About Spotify" / company info: newsroom.spotify.com.
- Spotify Premium plans page for Spain: spotify.com/es/premium.
- Spotify for Developers, Web API reference and Developer Terms: developer.spotify.com.
- Spotify Privacy Policy: spotify.com/legal/privacy-policy.
- European Accessibility Act (Directive (EU) 2019/882), EUR-Lex.
