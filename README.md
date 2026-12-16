# Top Lords AI Assistant v1.4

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
Scoring weights, provisional formation rules and faction bonuses are planning assumptions, not official game formulas. The King receives no faction adoption on a tie until in-game behavior is confirmed. Gear quality is a personal rating, not a game rarity. Screenshot OCR, verified boss defense formulas, real battle simulation and device sync are not implemented. Boss Lab compares observed skill values and logs without predicting exact damage. Verify skill effects and actual upgrade values in-game. No private player data is sent to GitHub; keep your backups and screenshots out of public commits.

## References
- https://toplordswiki.com/heroes/ (hero catalog)
- https://www.toplordsintel.com/guides/hero-priorities (qualitative skill effects and role advice)
- https://www.toplordsintel.com/guides/hero-skill-upgrades (skill priority and medal schedule)
- https://top-lords.wiki/heroes/roster (captured skill names and intervals)
- https://www.toplordsintel.com/guides/faction-buffs (faction concepts)

Original implementation, no copied third-party UI or game artwork.

## Boss Lab (v1.4)
Import a private `tl-boss-v1` JSON snapshot (hero stats and observed skill coefficients); the public code includes no player data. The calculator enumerates all distinct five-hero memberships, with zero or more tanks, and separates distinct targets from repeated attacks. Skill output is a relative model, not an actual boss damage prediction. Optional damage passives, monster classification, target vulnerability and Martial/Tactical multipliers are explicitly hypothetical. Gear, stars, crit, troop count, pet stats, actual defensive mechanics, formation effects and survival are not automatically modeled. Real battle reports are retained locally and grouped only when the user confirms comparable conditions. Import/export does not change the existing hero roster. Run `node test-boss.js` for the model tests.
