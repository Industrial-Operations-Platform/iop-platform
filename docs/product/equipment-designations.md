# Equipment designation reference

Source: owner-provided SIT SteuerungsTechnik manual excerpts supplied on
2026-12-02, sections **1.2.1 Aufbau des Betriebsmittelkennzeichens**, **1.2.2 Legende
für Betriebsmittel** (page 7/30) and **1.2.3 Gerätebezeichnung im Schaltschrank**.
The excerpts describe their convention as based on EN 61 082 / DIN 40719 part 2.
This records that manual's meanings; it does not assert compliance with a current
standard. Original images/private manuals are not stored in the repository.

## Structure and grouping

`=01+11.07.01-M1:A1` separates installation `01`, place `11.07.01`, equipment
class `M`, identifier `1` and connection `A1`. In `=01+11.07.01-B130.2`, `B` is
the class and `130.2` is the controller address, preserved as text.

Group a place using the complete installation plus complete location before `-`.
Do not merge adjacent places such as `11.07.01` and `11.07.010`, or the same place
under another installation. Layout notation `+35.01.16` and drawing/on-site
notation `+35_01_16` refer to the same location according to the supplied manual.
Compare these parsed forms without rewriting the retained original identifiers.
Connection variants can share a component reference; their source alarm measures
remain additive and may overlap. A location-only code has no inferred component.

## Component legend

| Class | Meaning in the supplied manual |
| --- | --- |
| A | Control assembly |
| B | Photoelectric sensor, proximity switch, PPI, etc.; exact subtype unspecified |
| BT | Control unit |
| E | Fan / heater |
| F | Fuse |
| G | Power supply |
| H | Signalling device, lamp, horn or operator panel |
| K | Auxiliary contactor / relay |
| KA | Output coupling relay |
| KE | Input coupling relay |
| KM | General motor contactor |
| KN | Emergency-stop relay |
| KK | Junction box |
| M | Motor |
| PB | Profibus participant |
| Q | Circuit breaker / disconnector |
| S | Switch / pushbutton |
| SC | Scanner / code-reading system |
| SD | Pressure monitor |
| SN | Emergency-stop pushbutton / pull cord |
| SL | Illuminated pushbutton |
| SS | Key switch |
| ST | Key-operated pushbutton |
| SW | Selector switch / pushbutton |
| T | Transformer |
| TN | AS-i participant |
| U | Inverter / converter |
| USC | Scanner connection box |
| VT | Distribution |
| X | Terminal strip / junction box |
| XS | Socket / plug |

Match the entire class: `KM` is not `M`, `BT` is not `B`, and an unknown `BE`
is not automatically a sensor or scanner. `B` alone cannot prove Lichtschranke.

## Cabinet and terminal context

Location fields `+AK01`, `+E01`, `+M01` and `+S01` identify a connection/node box,
supply field, motor field and control field respectively, retaining the field
number. These `+` location meanings are independent of `-` component classes.
For `-X1NN` the supplied terminal voltage class is 24 V; `-X2NN` is 230/400 V.
This is descriptive source documentation, not measured voltage or physical survey.

## Application boundary

The Hitliste adapter is explicitly bound to the existing portable example scopes
`local-org / local-site / hitliste` and `org-demo / site-demo / source-demo` at the
browser composition root. Other sources remain uninterpreted unless explicitly
configured with this adapter. Each verified session receives its own interpreter
and report cache. Grammar/labels remain outside the generic analysis core under
[ADR-0005](../architecture/adr/ADR-0005-customer-isolation.md) and
[ADR-0032](../architecture/adr/ADR-0032-hexagonal-application-boundaries.md).

Interpretation adds display/grouping evidence only. It creates no registered asset,
verified hierarchy, map placement, control instruction or change to retained facts.
Unknown codes/classes remain visible. Existing authorization, exact source filters,
complete-report reconciliation and alarm-time limitations continue to apply.
