# TURBINE ZERO prior-art audit

`TURBINE_ZERO_PRIOR_ART.csv` is the machine-readable key (`P01`–`P49`). It contains identifiers, publication and priority dates where available, organization/inventor fields, jurisdiction, geometry, similarity, evidence and URL. The 49 rows comprise 30 patents, 15 papers, one defensive publication, one thesis, one technical report and one company profile. Patent jurisdictions include 21 US, 2 EP, 1 GB, 1 ES and 5 PCT records (US, Turkey, Europe and Tunisia). Scholarly work spans China, Japan, the US, Canada, France, the UK, the Netherlands and Lebanon, among others. This is targeted global coverage, not an exhaustive search or legal opinion.

## Direct overlap that changes decisions

| Family | Key | Consequence |
|---|---|---|
| Magnus / Flettner VAWT | P01 GB2471272A; P05 WO2008111922A2; P06 US10184449B2; P26 US20110215586A1 | Plate 15 is a rejected reference: rotating cylinders, a central shaft and counter-core geometry are known; spin and carousel losses were not closed in the app. |
| VIV mast / cam rectifier | P02 EP2602483A1; P28 WO2017174161A1; P33 MDPI 2026; P38 ES2374233B1 | TZ-004 is not novel merely for a cam, follower, flywheel or one-way clutch; only a distinct passive pitch-reversal experiment remains a proposal. |
| Fully passive flapping foil | P08 US20090121490A1; P09 Laval; P36/P37 Hong Kong PolyU | TZ-005 is a reference control; passive pitch/heave and end-stop reversal are directly disclosed. Water efficiencies are not wind validation. |
| Pressure / hydraulic wind conversion | P12 US3686520A; P21 WO2009110997A2; P29 US4137015A; P31 WO2012039688A1 | TZ-001/TZ-002 are not new merely for pressure capture, diaphragms, check valves or hydraulic motors. P32 is a 2026 defensive disclosure adjacent to liquid-inertial sail rectification. |
| Airfoil plenum / DAWT | P03 US11118564B2; P30 Ohya wind-lens review | Plenum, suction slots and internal-turbine pressure extraction overlap known systems. Plate 16 AeroLens is a pre-existing concept target, not a new architecture. |
| Flutter / electret / piezo / tribo | P04 US8026619B2; P13/P14/P15; P16/P18/P39/P43 | Flags, membranes, reeds, electret flutter and hybrid transducers are established; small measured outputs are not evidence of utility-scale performance. |
| Tesla disk / fixed fluidic diode | P22/P23/P40; P47 US1329559A | Boundary-layer disk stacks and fixed directional valves are historical; wind application does not alone establish novelty. |
| Kite ground reel / roof crossflow / vortex | P45 US7656053B2; P46 EP2456974A2; P48 US4477040A | Ground-reel recovery, roof crossflow/funnel and downstream vortex/ram-air extraction are direct controls. |

## Evidence and caveats

- Most rows are direct abstracts, metadata or descriptions. P43 and P49 were directly fetched from publisher pages; P49's publisher online date is 2016-11-15, with issue publication in 2017.
- P35's exact page date is not verified; the row records 2005 as a qualified year from the university site path/context. P16's additional affiliations are not fully transcribed. P45 combines direct patent metadata with a search excerpt for the abstract.
- Patent publication, withdrawal, abandonment or expiry is not a freedom-to-operate opinion. No claim chart, legal status audit or independent novelty opinion is provided.
- Reported paper efficiencies are authors' results only. Water/hydrofoil numbers are not wind results; microharvester mW figures are not utility-scale evidence; DAWT Cp depends on reference area.
- Every curated candidate has at least one `Pxx` reference, but `adjacent or broad` is not a claim of exact anticipation. The rejection log records known-family controls and weak/non-wind concepts separately.
