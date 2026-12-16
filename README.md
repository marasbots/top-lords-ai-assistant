# Top Lords AI Assistant v1.3

Independent browser-only strategy planner. No external API or game connection required.

## Features
- 35 hero versions including Castle Master; base/promoted versions remain distinct, but the same named hero cannot repeat in a formation or plan.
- 15 original UR hero versions have paraphrased qualitative skill effects and guide-based upgrade priorities. Other exact versions are explicitly unverified; no invented skill effects.
- Editable hero level, fractional stars, four skill levels, four gear slots (level and personal 0–5 quality rating), optional shown power, exclusion and notes.
- Balanced PvE, single-target boss, multiple-enemy PvE and PvP weighting; standard 2-tank formation and clearly experimental 1-tank formation.
- Joint bounded beam search for up to three non-overlapping squads, with faction adjustments, score breakdown, alternative lineups and upgrade focus. Maximizes squad count first, then estimated combined score; not a guarantee of exact global optimum.
- Local roster/resource persistence, v1/v2 JSON restore, screenshot previews and mobile-friendly hero cards.

- Skill medal planner for 15 regular UR heroes: 29 cost steps from the 1.0.41 guide, star caps, unlock constraints, budget shortfall and a guide-based next upgrade. Twelve original UR entries have published skill names and basic/active intervals; Ragnar has per-level growth references. Cost data is not a live game quote. Unverified base stats are excluded.

## Run / test
Serve this directory statically (or open index.html with engine.js and app.js in the same directory). Enable GitHub Pages from main / root. No build step.

Run `node test-engine.js` to check normalized inputs, equipment/skill scoring, factions, distinct heroes, all modes and formation options.

## Limitations
Scoring weights, provisional formation rules and faction bonuses are planning assumptions, not official game formulas. The King receives no faction adoption on a tie until in-game behavior is confirmed. Gear quality is a personal rating, not a game rarity. Screenshot OCR, boss mechanics, real battle simulation and device sync are not implemented. Verify skill effects and actual upgrade values in-game. No private player data is sent to GitHub; keep your backups and screenshots out of public commits.

## References
- https://toplordswiki.com/heroes/ (hero catalog)
- https://www.toplordsintel.com/guides/hero-priorities (qualitative skill effects and role advice)
- https://www.toplordsintel.com/guides/hero-skill-upgrades (skill priority and medal schedule)
- https://top-lords.wiki/heroes/roster (captured skill names and intervals)
- https://www.toplordsintel.com/guides/faction-buffs (faction concepts)

Original implementation, no copied third-party UI or game artwork.
