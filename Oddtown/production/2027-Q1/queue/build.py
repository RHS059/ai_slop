"""Compile a deterministic public queue from the calendar, Gilt overlay and Town place catalog."""
import argparse
import json
from pathlib import Path
import re
import sys

# One distinct hero prop per Eggman brief. Each phrase occurs in the written story.
PROPS = """08 bare axle
09 parcel
10 switchboard
11 ruler
12 backup crank
13 hinges
14 signal
15 piano
16 warranty scanner
17 invisible jets
18 drill
19 lock
20 towline
21 second straw
22 grounding cable
23 escape pod
24 windshield
25 receipt
26 clay model
27 top bunk
28 mirror
29 wooden spoon
30 wrecking ball
31 ladder
32 calendar
33 ice cream cart
34 needles
35 trigger wire
36 sock
37 pawn
38 rope
39 coffee
40 deed
41 disguised robot
42 pens
43 fork
44 trophy
45 wet blue paint
46 windup motor
47 headset
48 spare key
49 parachute
50 candles
51 envelope
52 Emerald
53 glasses
54 paint
55 broken beam
56 bowls of soup
57 helmet
58 storm
59 tape
60 permission slip
61 teacup
62 empty tin
63 banana peel
64 ceiling fan
65 date wheel
66 wall
67 ticket
68 map
69 eraser
70 starfish
71 comb
72 fish
73 seedlings
74 mug
75 globe
76 inflatable pilot
77 sphere
78 boot
79 daylight saving notice
80 tea
81 pennies
82 handprint
83 jacket
84 tongs
85 giant mirror
86 bucket of glue
87 lie detector
88 cell
89 crate
90 lemon
91 toolbox
92 finish line
93 egg
94 tiny gear
95 chisel
96 flight jacket"""
PROPS = {"E" + n: prop for n, prop in (s.split(" ", 1) for s in PROPS.splitlines())}
EGG_CAST = re.compile(r"\b(?:Metal Sonic|Sonic|Tails|Knuckles|Surge|Shadow|Sage)\b")
TOWN_CAST = {
    "mayor_gilt": "mayor", "dad": "Dad", "teacher": "teacher", "coach": "coach",
    "baker": "baker", "librarian": "librarian", "janitor": "janitor",
    "doctor": "doctor", "nurse": "nurse", "driver": "bus driver",
    "ranger": "park ranger", "miner": "miner", "conductor": "conductor",
}

# Base geometry suggestions only. A location that needs a new build stays explicit.
ADAPT = {
    "Rainy airfield": "coastal-runway", "Seafront flight path": "ocean-resort",
    "Pier service lane": "ocean-resort", "Island beach": "ocean-resort",
    "Grass airstrip": "coastal-runway", "Hangar apron": "coastal-runway",
    "Long pier": "ocean-resort", "Cliffside dig": "hill-top",
    "Clifftop drafting table": "hill-top", "runway": "coastal-runway",
    "Foggy airfield": "coastal-runway", "open sea": "ocean-resort",
    "New hillside rail platform": "train", "New school bus bay": "bus",
    "New field trip bus": "bus_inside", "New bus stop by bank": "bus",
    "New park bus stop": "bus", "New bleachers at East meadow": "sports",
    "New boat pond dock in East meadow": "lake", "New boat pond in East meadow": "lake",
    "New classroom off Reading room": "classroom", "New classroom with double desk": "classroom",
    "New classroom desk": "classroom", "Classroom with rolling walls": "classroom",
    "New glass classroom on Maple Lane": "classroom", "New open classroom on Maple Lane": "classroom",
}


def hints(brief, places):
    text = " ".join(brief[k] for k in ("title", "hook", "beats", "payoff"))
    episode = brief["id"]
    if episode.startswith("E"):
        exact = {"Coastal runway": "coastal-runway"}
        actors = list(dict.fromkeys(EGG_CAST.findall(text)))
        if episode == "E11":
            actors.append("Metal Sonic")  # The disguised decoy goes by Metal here.
        if episode == "E29":
            actors.remove("Metal Sonic")  # Only the nose is specified.
        prop = PROPS[episode]
        if not re.search(rf"\b{re.escape(prop)}\b", text, re.I):
            raise ValueError(f"{episode} missing prop {prop!r}")
        result = {"actors": ["Dr. Eggman", *actors], "prop": prop}
    else:
        exact = places
        result = {"actors": ["joe"] + [actor for actor, term in TOWN_CAST.items()
                  if re.search(rf"\b{term}\b", text, re.I)]}
    result["sets"] = [
        {"label": label, "base": exact.get(label, ADAPT.get(label)),
         "work": "match" if label in exact else "adapt" if label in ADAPT else "custom"}
        for label in map(str.strip, brief["location"].split("→"))
    ]
    return result


def build(calendar, mayor, catalog):
    if calendar["timezone"] != "America/Chicago":
        raise ValueError("Expected a Chicago calendar.")
    extra = json.loads(Path(__file__).with_name("extra-places.json").read_text(encoding="utf-8"))
    places = {label: key for key, label in extra.items()}
    places.update({v["label"]: k for k, v in catalog.items()})
    episodes = []
    matched = set()
    for brief in calendar["records"]:
        if not "2027-01-02" <= brief["date"] <= "2027-03-31":
            continue
        episode = brief["id"]
        change = mayor.get(episode, {})
        if change:
            matched.add(episode)
        row = {"brief": brief, "suggest": hints({**brief, **change}, places)}
        if change:
            row["mayor"] = change
        episodes.append(row)
    if len(episodes) != 356 or matched != set(mayor) or len(matched) != 11:
        raise ValueError("Expected 356 episodes and 11 matching Gilt briefs.")
    return episodes


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    root = Path(__file__).resolve().parent
    for key, source in (("calendar", "../../../planning/2027-Q1/calendar.json"),
                        ("mayor", "../cast/mayor-Q1.json"),
                        ("places", "../../everyday/places.json")):
        cli.add_argument(key, type=Path, nargs="?", default=root / source)
    args = cli.parse_args()
    rows = build(*(json.loads(f.read_text(encoding="utf-8")) for f in vars(args).values()))
    for row in rows:
        sys.stdout.buffer.write((json.dumps(row, ensure_ascii=False, separators=(",", ":")) + "\n").encode())

