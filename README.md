# News Image 4 Dec v2: The World in One Page

A newspaper front page summing up world news of **Friday, 4 December 2026**:
30 sourced stories from all six continents, led by Kyiv's day of mourning
after three days of Russian strikes, the heaviest Hormuz fighting since
summer, Kim Jong Un's return home from China, and Sydney's 39–40°C heatwave.

[![News Image 4 Dec](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/c/news-image-20261204)
[![Rank](https://make.fun/badge/news-image-20261204/korepsii1/news-image-20261204-v2/rank.svg)](https://make.fun/c/news-image-20261204)
[![Reward](https://make.fun/badge/news-image-20261204/korepsii1/news-image-20261204-v2/reward.svg)](https://make.fun/c/news-image-20261204)

## The image

`entry.png` (1024×1024) is drawn procedurally by `main.ts`: masthead
"THE WORLD — Friday, 4 December 2026", a lead story, then six colour-coded
continent sections — Europe (5), Middle East (5), Asia-Pacific (5), Africa
(5), Americas (5), Oceania (5) — each story with a headline, one line of
fact, and a short source tag (BBC, Reuters, AP, NYT, AFP wires and others).

## The 30 stories

**Lead — Europe:** Kyiv mourns as Russia bombs the capital for a third
straight day; Oasis mall strike kills 4, wounds 26 (BBC).

**Europe:** Germany summons the Russian envoy and sends more IRIS-T missiles
(Reuters); Moscow summons UK and French envoys over a 'fake' transcript
(Reuters); Zelenskyy urges faster F-16 delivery (UATV); Estonia closes its
border with Russia over sabotage plots (Reuters).

**Middle East:** Heaviest Hormuz fighting since summer — Iran hits 15+ ships,
163 vessels turned away (NYT); LNG carrier MT Glasgow hit by a projectile
(UKMTO); Houthi missile debris wounds 4 in Riyadh (AP); 500 troops could
deploy to Gaza in 60 days (Military.com); winter rains flood Gaza tents (AP).

**Asia-Pacific:** Kim goes home after his China state visit (Reuters);
Senate grills Nvidia chief Huang on China chip smuggling (AP); India passes
women's reservation bills (Reuters); rupiah hits a record low of 18,437 per
dollar (Reuters); strongest El Niño on record, to last till March 2027 (WMO).

**Africa:** UAE quits the Sudan peace Quad (Reuters); UN seeks $2.8B for
hunger in the Horn of Africa (UN); 200+ migrants missing off Senegal (AP);
Boko Haram recruits on TikTok (GNET); Hakimi and Chawinga are Africa's
2026 Players of the Year (CAF).

**Americas:** NYC to ban fast e-bikes (AP); migrant caravans head north after
the midterms (AZCentral); Trump weighs troops for Cuba (ABC); Hegseth in
Caracas calls Venezuela a security partner (AP); Democrat Jake Johnson flips
a Minnesota House seat after a recount (CBS).

**Oceania:** Sydney swelters at 39–40°C (Reuters); FIBA U15 Oceania Cup
semis set in Auckland (FIBA); NZ coalition talks stalled (RNZ); Vanuatu
seeks a deep-sea mining assessment for tuna fisheries (AP); Woolworths
misled shoppers with fake discounts, court rules (AP).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only, no network) draws the page with
a hand-made 5×7 bitmap font and a from-scratch PNG encoder, and writes
`$MAKEFUN_OUTPUT_DIR/entry.png` — deterministically: two runs write
byte-identical output.
