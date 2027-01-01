# Official Gameplay & Combat Specification

Status: approved baseline (2027-01-01)
Repository: clawahmed-web/Ghoniemy-Fight-Reborn

## Global combat rules

- Punch and kick base damage are character-specific; use the values in the roster below.
- Combo patterns: Punch + Punch + Kick OR Punch + Kick + Punch, completed within 1.4 seconds. The qualifying combo multiplies the damage of the combo's hits by 1.6. Implementation note: apply the combo bonus to the qualifying sequence's hit damage; do not multiply the same hit twice if it belongs to overlapping patterns.
- Consecutive-hit chain: each subsequent hit on the same opponent within 1.2 seconds increases the chain multiplier multiplicatively by 1.14. The first hit is x1.00. Cap the chain multiplier at x1.80. Reset after 1.2 seconds without a hit or when the target changes.
- Counter-hit: when a hit lands while the defender is in the active attack state, multiply damage by 1.35.
- Combo and counter-hit stack multiplicatively: 1.6 x 1.35 = 2.16.
- Armor is an incoming-damage multiplier. Final damage received = outgoing hit damage x chain multiplier x combo multiplier x counter-hit multiplier x defender armor multiplier. Default armor multiplier is 1.00.
- Round damage is clamped so health never drops below zero. Keep floating-point damage internally; display rounded damage consistently (recommended: one decimal place) and round health only for presentation.
- Block mitigation is a separate rule and must be applied before armor. Existing prototype's 15% chip-damage behavior is not automatically the final rule; preserve it only if explicitly retained during implementation.

### Chain multiplier examples
- Hit 1: x1.0000
- Hit 2: x1.1400
- Hit 3: x1.2996
- Hit 4: x1.4815
- Hit 5: x1.6889
- Hit 6 and later: x1.8000 (cap)

### Combined maximum multiplier
At chain cap, with combo and counter-hit active: 1.80 x 1.60 x 1.35 = x3.888 before defender armor.
- Against Ghoniemy (armor 0.85): x3.3048 effective incoming multiplier.
- Against Yasmin (armor 1.15): x4.4712 effective incoming multiplier.

## Official roster

The roster contains ten characters. Grandma Yasmin has been added to the roster, but her gameplay definition is pending user input and is intentionally not assigned invented stats or moves here. See [the approved development roadmap](docs/DEVELOPMENT_ROADMAP.md).

All characters without an explicitly stated armor value use armor multiplier 1.00.

| Character | Health | Armor | Punch | Kick | Special |
|---|---:|---:|---:|---:|---|
| Ghoniemy | 120 | 0.85 | Tissue 11 | Earthquake 16 | Pistol: 3 shots x 8 = 24 total |
| Mahmoud | 90 | 1.00 | Haaaa 8 | Heeeee 11 | Hoooo 13 |
| Ali | 112 | 1.00 | 10 | 14 | Hairbrush 31; bonus clay pot 12 every 6s |
| Yahya | 98 | 1.00 | Nadine assist 8 | Yasmin assist 12 | Ali assist 26; 8-hit no-damage streak calls all three assists for 8 + 8 + 9 = 25 |
| Menna | 100 | 1.00 | Hair-lock slap 8 | 13 | Hair tornado: 3 locks x 11 = 33; red car bonus 15 every 7s |
| Nadine | 104 | 1.00 | Khod Box 9 | Finishing kick 13 | Kamehameha: 7 damage per 0.12s tick; duration is not yet specified. Biscuit rain: 40% slow for 4s, no damage, every 6s |
| Yasmin | 80 | 1.15 | 7 | Shoe throw 10 | Lightning: 15 + 7 = 22; red crate bonus 5 every 10s |
| Evil Yasmin | 102 | 1.00 | Evil laugh 8 | Disable kick 13; disables opponent buttons for 0.7s | Devil laugh: 14 crows x 6 = 84 total |
| Dead Mahmoud | 90 | 1.00 | Bite 8 | Flying leg 11 | Deceased Case: 7 zombies x 5 = 35 total |

## Character-specific rules and bonuses

- Ghoniemy: no falling bonus item. When health falls below 25 while still alive, he wins the current round automatically. A lethal hit is resolved first, so death takes priority.
- Mahmoud: capybara bonus rolls through the full body, 10 damage normally and 15 against Nadine or Yasmin, every 7 seconds.
- Ali: clay pot labelled "قدرة", 12 damage, every 6 seconds.
- Yahya: never attacks with his own hands. At 8 consecutive hits without receiving a hit, summon Nadine, Yasmin and Ali in sequence for 8 + 8 + 9 = 25 total damage. Reset the streak when Yahya is hit.
- Menna: large red car enters from behind the opponent for 15 damage every 7 seconds.
- Nadine: Kamehameha ticks for 7 every 0.12 seconds while active. Total damage depends on active duration and number of ticks. Biscuit rain applies 40% movement slow for 4 seconds and deals no damage, every 6 seconds.
- Yasmin: shoe throw is the kick. Lightning deals 15 then 7 and briefly leaves the opponent charged. Red crate drops from above and explodes for 5 damage every 10 seconds.
- Evil Yasmin: disable kick locks opponent buttons for 0.7 seconds. Devil laugh sends 14 crows, each dealing 6 (84 total if all connect).
- Dead Mahmoud: in solo-vs-CPU only, dies 5 seconds after round one begins and loses that round. During round one, every hit from him removes one-third of the opponent's current health. During round two, his first hit starts a bleed that removes 25 health over 5 seconds. These special rules override ordinary damage for the specified round events.

## Match and modes

- Standard match: first fighter to win two rounds wins the match.
- Tournament and story modes: one round per match.
- Ability meter maximum: 100; fills from landed hits and successful blocks. Exact meter gain per event remains to be tuned.
- At health below 30: apply a movement slow and show "آخر نفس!".
- Finishing blow: slow motion and camera zoom.
- Modes: solo vs CPU (Easy / Medium / Hard), local two-player, tournament, training, online room-code mode.
- Character select target: 10 characters, including Grandma Yasmin. Her gameplay definition and card details are pending user input.

## Unresolved implementation values (do not invent)
- Kamehameha active duration / tick count.
- Ability-meter gain per landed hit and successful block.
- Exact cooldown start/availability behavior for each recurring bonus.
- Exact damage rounding and block chip-damage policy.
- Ghoniemy's below-25-health automatic round-win priority when a lethal hit occurs on the same simulation tick.
