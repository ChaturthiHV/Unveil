# UNVEIL Ranking, Scoring & Anti-Abuse Rules

1. **Trending Score**:
   Each vote carries recency weight:
   $$w_i = \frac{1}{1 + \text{age\_in\_days}_i}$$
   Aggregated in UTC across an entry's votes to compute `trendingScore`.

2. **Top Entries**:
   Ranked by valid votes and community engagement within the chosen window (`weekly`, `monthly`, `all-time`) and category.

3. **New Talent & Hidden Gems**:
   - **New Talent**: Published entries created within the last 14 days with low vote counts (`voteCount <= 10`) so newcomers aren't drowned out.
   - **Hidden Gems**: Published entries with low visibility (`voteCount <= 5`) from creators who haven't dominated recent Hidden Gem spotlights.

4. **Competition Scoring**:
   $$\text{Final Score} = (\text{Vote Share}_{0-100} \times W_{\text{vote}}) + (\text{Judge Average}_{0-100} \times W_{\text{judge}})$$
   Weights are stored per competition and displayed transparently.

5. **Anti-Abuse & Integrity**:
   - MongoDB compound unique index `{ userId: 1, entryId: 1 }` prevents duplicate votes.
   - Self-voting is blocked server-side.
   - Rapid burst voting is rate-limited and flagged for admin review in `AuditLog`.
