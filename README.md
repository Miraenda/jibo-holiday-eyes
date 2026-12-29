# Holiday Eyes

Made by Miraenda — version 1.10.1

Version 1.10.1 runs **Hanukkah's eyes on all
eight days** (Miraenda's decision, Dec 29, 2026 —
the call that had been open since the evening
starts landed). The eyes still come on at
**6:00pm** on the first day, and now they stay on
through the eighth day, instead of covering the
first day only. The whole of Hanukkah is one
stretch for the current eye: the eye noted before
the first evening goes back on after the eighth
day ends. And **Christmas takes priority over
Hanukkah** on any day they overlap (her ruling
the same day): in 2027 Hanukkah starts on
December 25 itself, and that day is Christmas's
whole and entire — Hanukkah does not show even
in a rotation window whose theme is not
installed, and resumes on December 26. Nothing
else changes: no screens, colours, rotations or
other dates.

Version 1.10.0 puts **the current eye back on**
after a special day. Before the skill switches
Jibo's eyes for a holiday, a birthday or a custom
event, it notes the current eye — the eye he has
on at that moment, the stock look included — and
when the special day is over it puts that current
eye back on, once, silently, eyes only, the same
way it switched them. A rotation (Christmas) or a
multi-day holiday (Eid al-Fitr) is one stretch:
the current eye noted before it started goes back
on after the whole stretch ends. If you changed
his eyes yourself in between, your eye stays —
the skill never fights a change you made by hand.
Nothing else changes: no screens, colours,
rotations or dates.

Version 1.9.0 adds **five holidays**: Mardi Gras,
Pi Day, April Fools' Day, May Day and Flag Day —
each with its own eye set by Miraenda, and the
theme bundle grows to 53. Pi Day is March 14,
April Fools' Day April 1, May Day May 1 and Flag
Day June 14. Mardi Gras is Fat Tuesday, worked
out from Easter: 47 days before Easter Sunday
(February 9 in 2027). The Configure holidays list
grows from thirty-one to thirty-six. Nothing else
changes: no screens, colours, rotations or other
dates.

Version 1.8.4 makes **Jibo's Birthday the robot's
own birthday**. The holiday used to be fixed at
January 31 — Miraenda's white Jibo's birthday — so
anyone else installing the skill would have gotten
her Jibo's date. Now the skill detects the birthday
of the Jibo it is running on, from BEacon: the robot
is a member of his own loop, and BEacon keeps his
birthday on that member (the date BEacon's own
robot-birthday setting writes). The detected date
is cached in the setup and Jibo's Birthday falls on
it — the holiday's screen shows the date it falls
on. The rotation is unchanged: realistic Sunflower,
Penguin, Sunflower Illustrated in 8-hour blocks,
and a hand pick still wins. A Jibo BEacon has no
birthday for keeps the last detected date — or
January 31 when none was ever detected, exactly as
before. Nothing else changes.

Version 1.8.3 corrects the panel screens. On the
five screens built on the panel — loading, the
applied beat, the result readout, the message
screen and the BEacon error — the gold subtitle
used to sit half behind the panel. **The subtitle
stays gold, above the panel, exactly where it
always was — the panel itself moves down** so the
subtitle is fully visible with clear space under
it, and **the panel is light cream**. (1.8.2 put
the subtitle inside the panel instead; that was
wrong, and this undoes it, keeping only the
cream.) Nothing else changes: no dates, rotations,
colours or layout anywhere else.

Version 1.8.2 fixes the panel screens. On the five
screens built on the pale panel — loading, the
applied beat, the result readout, the message
screen and the BEacon error — the gold subtitle
used to sit half behind the panel. **The panel is
cream now, and the subtitle sits inside it at its
top**, in dark ink like the panel's other text,
fully visible above the body text. Nothing else
changes: no dates, rotations, colours or layout
anywhere else.

Version 1.8.1 is the rename release. **A theme that
goes with a holiday carries the holiday's name in
front of its own name** — Miraenda's standing rule —
so the themes were renamed and the skill's matching
follows: the Christmas Day window looks for
**Christmas Santa**, the Christmas Eve split looks
for **Christmas Cookie** from six to nine and
**Christmas Gingerbread Cookie** from nine to
midnight, and Chinese New Year's zodiac matching
looks for the full names — **Chinese New Year Fire
Goat**, **Chinese New Year Monkey**, and the rest.
Nothing else changes: no dates, rotations, colours
or layout.

Version 1.8.0 makes the moving holidays permanent
and changes three colours. **The lunar holidays are
calculated now, not tabled.** Chinese New Year, Eid
al-Fitr, Holi, Diwali, Hanukkah and Yom Kippur used
to be looked up in tables that ended in 2035; the
skill now works their dates out from the calendars
themselves — the Hebrew calendar's arithmetic, the
Chinese calendar's new moons, the Hindu tithi rules
and the Umm al-Qura rule — so they keep working in
any year. (Eid al-Fitr keeps its published table for
2026–2035, where it is exact, and calculates after
that; at two known borderline months the calculation
lands a day early — 2050's calculated Eid is June 20
against the published June 21 — and moon-sighting
observance can land a day either side in any case.)
When the eyes switch does not change at all: the
evening starts stay at 6:00pm and every rotation and
shared-day rule is as it was. **Chinese New Year gets
its zodiac matching**: one regular eye theme per
animal, with a special fire version only in fire
years — the skill looks for the fire animal first,
then the regular animal, then the plain Chinese New
Year theme, so today's setup keeps working until
the animal themes exist. And the **three colours
from the approved mockups**: the picker's **Config**
button is the action green now, the Configure
home's three menu buttons are **light purple** with
dark text, and the Custom events rows are **light
blue** — the website's blue — with dark text. The
Birthdays rows stay peach, and no layout changes.

Version 1.7.0 is a layout update — the buttons
move to match the mockups Miraenda approved on
Dec 24, 2026. Nothing about what the skill does
changes. **Quit is now on every screen, always
at the upper left**, the same size everywhere.
**Every button is the same height** (the Custom
events row is the one exception, a little
taller, as she asked). **Prev and Next sit at
the bottom right, next to each other**, wherever
a screen pages — and they are always there,
greyed out when they do not apply. The Configure
home's return button says just **Home**; the
other screens' return buttons say **Back**. The
Birthdays screen's add buttons are now **+ Loop**
and **Custom**, and its birthday bars sit a
little higher. The Custom events add button is
now **+ Event**, and its bottom row sits a
little higher too.

Version 1.6.5 makes three changes (Miraenda's
instructions, Dec 24, 2026). **(1) Christmas Day
gets Santa and explicit windows.** The Christmas
Day rotation is now five themes in fixed windows:
**Santa** from midnight to **6:00am**,
**Christmas Tree** 6:00am to **noon**,
**Christmas Snowflake** noon to **4:00pm**,
**Christmas Snowman** 4:00pm to **8:00pm** and
**Christmas Wreath** 8:00pm to **midnight**. The
windows work like the Christmas Eve split: if a
window's theme is not installed, that window
does nothing — the day no longer splits evenly
among the installed themes. A theme picked by
hand for Christmas still wins over the rotation.
**(2) A birthday on a holiday shares the day.**
When a configured birthday falls on a holiday,
the birthday's eyes show from the start of the
day until **2:00pm**, then the holiday's eyes
take the rest of the day — one switch only. If
the birthday's eyes are not installed, the
holiday's eyes simply stay all day. **(3)
Hanukkah and Eid al-Fitr get evening starts.**
Hanukkah's eyes now start at **6:00pm** on its
first day instead of midnight (it still covers
its first day only), and Eid al-Fitr starts at
sunset — **6:00pm** — on the evening **before**
its first day, then runs through both of its
days, as before. Nothing else changes: 1.6.4's
Christmas Eve cookie split, thirty-one holidays,
screens, rotations and switching are untouched.

Version 1.6.4 makes one change: **Christmas Eve
splits its cookies** (Miraenda's instruction,
Dec 24, 2026). The Christmas Eve slot no longer
shows the regular Cookie all evening: on Dec 24
the regular Cookie shows from **6:00pm to
9:00pm**, then at **9:00pm** it switches to the
**Gingerbread Cookie** until midnight — the
cookies for Santa — and at midnight the Christmas
Day rotation begins, exactly as before. Penguin
stays out of Christmas Eve. If one half's theme
is not installed, that half does nothing, as
with every missing theme. Nothing else changes:
1.6.3's thirty-one holidays, screens, rotations
and switching are untouched.

Version 1.6.3 makes one change: **Groundhog Day
joins Configure → Holidays — the thirty-first
holiday** (Miraenda's addition, Dec 24, 2026). It
is a fixed date, **February 2** every year, and it
sits in the Holidays grid between Father's Day and
Halloween (the grid now runs to six pages). Its
default eyes are a theme named "Groundhog Day";
no such theme is made yet, so until one is
installed, Feb 2 changes nothing — the eyes just
stay as they are, exactly as with every holiday
whose eyes are missing. Nothing else changes:
1.6.2's headers, sizes, spacing (the lower rows
included), behaviour and switching are untouched.

Version 1.6.2 is **three screens sitting a little
lower** (Miraenda's change, approved in previews on
Dec 24, 2026). The first row of the Birthdays list
and of the Custom events list sat too close to the
subtitle above it, and the Holidays grid's top row
all but touched its "Page X of Y" line, so all
three move down 14px: the two lists' rows start a
little lower (262 when the list pages, 210 on a
single page), and the Holidays grid's circles sit
at 287 / 487. The main picker and the
pick-different-eyes grid do not move. Nothing else
changes: 1.6.1's headers, sizes, behaviour and
switching are untouched.

Version 1.6.1 is **the header fix**: the 1.6.0 build
kept the old code's header sizes, so the "Holiday
Eyes" title came out smaller than the approved
mockups, the spacing changed, the subtitle rode up
under the Config button, and the button labels were
smaller than the mockups' too. Now every screen's
header matches the approved mockups (26/27/28): the
title at their size, the subtitle at their sizes on
their baselines — fully below the title, never
under the Config / Prev / Next buttons — "Page X of
Y" at their size, the names beside the circles and
"✓ on now" at their sizes, the detail screens'
"Falls on ..." and "Eyes: ..." lines at their
sizes, and every button label at the mockups' size
for its screen. Every button is at the standard
height 84, as in 1.6.0 (the Configure home rows
and the gender rows stay 96 and the year steppers
92, as they were). Nothing else changes: 1.6.0's
screens, behaviour and switching are untouched.

Version 1.6.0 is **the screen redesign** (Miraenda's
design, approved in mockups Dec 24, 2026). Nothing
about which eyes show on which day changes — all
thirty holidays, the rotations, the Eve slots, the
two-day Eid al-Fitr, the Yom Kippur noon overlap,
the silent switching and the saved configuration
format are exactly as in 1.5.3. What changes is how
the screens look and work:

- **The picker:** the "Configure" button is now
  "Config" (everywhere — every button that said
  Configure says Config now), at the standard
  height 84, top-right with its top lined up with
  the title's top. Eye names sit to the RIGHT of
  each eye circle instead of underneath, wrapped
  inside their column so nothing runs to the
  screen edge; the circles are bigger (radius 84)
  and the rows sit lower. The first entry reads
  "None (stock)", and the "✓ on now" line goes
  under the name beside the eye that is on.
- **Every six-eye grid is the same:** the Config →
  Holidays grid and the "Pick different eyes"
  grid use the picker's exact layout — names
  right, bigger circles, same spacing and margins.
- **The detail screens** (a holiday, a birthday, a
  custom event): the white panel is gone. The eyes
  in use show on the left as a big circle with the
  theme's real eye picture; to its right, "Falls
  on August 8th" (the date, worked out by the
  skill) and "Eyes: ...", with "Pick different
  eyes" under the text. There is no "Use default
  eyes" button: the bottom row is Back | Turn on /
  Turn off | Quit. Turning a holiday on uses the
  default eyes (or restores a pick made earlier);
  turning it off keeps any pick saved, so turning
  back on brings the pick back. A birthday's
  screen keeps its "Use automatic eyes" button;
  turning a birthday or an event "off" removes it,
  as Remove did before.
- **The Birthdays list:** the bars are peach with
  dark text, readable on the purple. When a list
  pages (Birthdays, Custom events, the loop
  people, and now the Holidays and pick-eyes
  grids too), Prev and Next sit at the TOP of the
  screen at the standard height — Prev over Back,
  Next over Quit, greyed at the ends — with
  "Page X of Y" centred under the subtitle. No
  short or narrow paging buttons remain anywhere.
- **Every button on every screen is the standard
  height, 84.**

Version 1.5.3 makes one change: **a New Year's Eve
slot for the disco ball** (Miraenda's decision,
Dec 24, 2026). Modelled on the Christmas Eve Cookie
slot: when New Year's Day is selected, **Dec 31 from
6:00pm to midnight shows the disco ball** — the
installed theme named "New Year's Disco Ball" — and
at midnight New Year's Day takes over. Before 6:00pm
on Dec 31, nothing changes; if the disco ball is not
installed, the Eve slot does nothing; birthdays and
custom events still outrank it, and a "Pick
different eyes" pick by hand is never fought.
**New Year's Day itself keeps the original New
Year's theme** — the party-hat one, whose manifest
name is "New Year's" — as its holiday default,
never the disco ball: the disco ball's name also
starts with "New Year's", so the skill keeps it out
of the New Year's Day candidates, and the disco
ball appears ONLY in the Eve slot. Everything else
is 1.5.2: the Christmas Day four-theme rotation, the
Christmas Eve Cookie slot (Dec 24, 6:00pm to
midnight), the Halloween rotation, the Jibo's
Birthday rotation, Yom Kippur with its sundown start
and noon overlap switch, the two-day Eid al-Fitr,
all thirty holidays, the picker, Birthdays, Custom,
the silent switching and the green buttons.

Version 1.5.2 makes one change: **the Christmas Day
rotation gains a fourth theme** (Miraenda's new
decision, Dec 24, 2026). There are now four Christmas
themes, so when Christmas is on its automatic
default, Dec 25 no longer rotates in 8-hour blocks —
it rotates in **6-hour blocks from midnight:
Christmas Snowflake 00:00–06:00, Christmas Tree
06:00–12:00, Christmas Snowman 12:00–18:00,
Christmas Wreath 18:00–24:00**. This replaces the
three-theme rotation of 1.5.0/1.5.1 (Snowflake,
Wreath, Tree). The rules are the same as before:
"Pick different eyes" for Christmas still wins over
the rotation; if one of the four themes is not
installed, the day splits evenly among the installed
ones, in the same order; if none of the four is
installed, nothing changes. The background's
~10-minute checks pick up each block change.
Everything else is 1.5.1: Yom Kippur with its
sundown start and noon overlap switch, the Christmas
Eve Cookie slot (Dec 24, 6:00pm to midnight), the
Halloween rotation, the Jibo's Birthday rotation,
the two-day Eid al-Fitr, all thirty holidays, the
picker, Birthdays, Custom, the silent switching and
the green buttons.

Version 1.5.1 makes three changes. First, **Halloween
rotates** (Miraenda's decision, Dec 24, 2026): when
Halloween is on its automatic default, Oct 31 no
longer wears one theme all day — **Halloween
Bloodshot shows from midnight to noon, Halloween
Mummy from noon to midnight**. If only one of the
two themes is installed, it shows all day; "Pick
different eyes" for Halloween still wins over the
rotation. Second, **Jibo's Birthday rotates**
(Miraenda's instruction, Dec 24, 2026): when Jibo's
Birthday (Jan 31) is on its automatic default, the
day rotates through three themes in 8-hour blocks
from midnight: **the realistic Sunflower 00:00–08:00,
Penguin 08:00–16:00, Sunflower Illustrated
16:00–24:00**. A hand pick still wins; if one of the
three is not installed, the day splits evenly among
the installed ones, in the same order. Third, **the
Christmas Eve slot shows Cookie now, not Penguin**
(Miraenda changed her mind, Dec 24, 2026 — Cookie is
a Christmas theme): on **Dec 24 from 6:00pm to
midnight, the Cookie theme shows** (the installed
theme named "Cookie"; if it is not installed, the Eve
slot does nothing), and at midnight the Christmas
Day rotation begins. Penguin now appears only in
the Jibo's Birthday rotation. The background's
~10-minute checks pick up each block change.
Everything else is 1.5.0: Yom Kippur with its
sundown start and noon overlap switch, the Christmas
Day rotation, the two-day Eid al-Fitr, all thirty
holidays, the picker, Birthdays, Custom, the silent
switching and the green buttons.

Version 1.5.0 makes two changes. First, **Yom Kippur
joins Configure → Holidays — the thirtieth holiday**.
Its date comes from a 2026–2035 table (10 Tishrei,
verified against Hebcal: 2026 Sep 21, 2027 Oct 11,
2028 Sep 30, 2029 Sep 19, 2030 Oct 7, 2031 Sep 27,
2032 Sep 15, 2033 Oct 3, 2034 Sep 23, 2035 Oct 13 —
note Oct 2 was Yom Kippur in 2025, not 2026). Yom
Kippur begins at sundown the evening before its date,
so its eyes go on from 6:00pm on the eve day and stay
through its date. **Overlap rule (Miraenda's decision,
Dec 24, 2026):** when Yom Kippur's date is also
Indigenous Peoples' Day (2027: both Oct 11), the two
share the day — Yom Kippur through the morning, then
at 12:00 noon the Indigenous Peoples' Day eyes take
the rest of the day, "so that they both get to have
their day in the spotlight". Its default eyes are the
installed theme named "Yom Kippur"; if it is not
installed, nothing changes that day, as with every
holiday.

Second, **Christmas gets an Eve and a rotation**
(Miraenda's instructions, Dec 24, 2026). Christmas
celebrations start on Christmas Eve: on **Dec 24 from
6:00pm to midnight, the Penguin theme shows** (the
installed theme named "Penguin"; if it is not
installed, the Eve slot does nothing). Before 6:00pm
on Dec 24, nothing changes. Then, when Christmas is
on its automatic default, **Christmas Day rotates**
through the three Christmas themes in 8-hour blocks
from midnight: **Christmas Snowflake 00:00–08:00,
Christmas Wreath 08:00–16:00, Christmas Tree
16:00–24:00**. "Pick different eyes" for Christmas
still wins over the rotation. If one of the three
themes is not installed, the day splits evenly among
the installed ones, in the same order. The background's
~10-minute checks pick up the Eve slot and each block
change. Everything else is 1.4.1: the picker,
Birthdays, Custom, the silent switching, the green
buttons, the Lunar Odyssey alias, the two-day Eid
al-Fitr, and all twenty-nine existing holidays and
their dates.

Version 1.4.1 makes one change: **Eid al-Fitr counts for
two days**. In the U.S. Eid falls across two dates — the
table date and the day after (in 2027, March 9 and 10) —
because the U.S. is not in the typical Islamic area and
observance varies by moon sighting. Miraenda's direction:
"just show it for the two dates." So the Eid eyes go on
for both days, every year in the table, and the holiday's
screen shows both dates. Nothing else changes: Hanukkah
stays first-day-only, and everything else is 1.4.0.

Version 1.4.0 makes one change: **Configure → Holidays is
the full list now**. The eight holidays of v1.3.2 are joined
by every other holiday Miraenda has an eye set for —
Martin Luther King Junior Day, Eid al-Fitr, Songkran,
Earth Day, Holi, May the 4th, Cinco de Mayo, Mother's Day,
Memorial Day, Father's Day, Juneteenth, Independence Day,
Moon Day, Cat Day, Labor Day, Indigenous Peoples' Day,
Halloween, Veterans Day, Diwali, Hanukkah and Kwanzaa —
twenty-nine holidays in all, paged six to a page in the
same circle grid. The calendar still works out every date
by itself: fixed dates, the Easter computus, weekday-of-
month rules (the third Monday of January, the second
Sunday of May, the last Monday of May, and so on), and
date tables covering 2026–2035 for the lunar-calendar
holidays (Chinese New Year, Eid al-Fitr, Holi, Diwali and
Hanukkah — Hanukkah's table date is its first day). Where
a holiday has more than one eye set (Christmas has the
Wreath, the Tree and the Snowflake; Halloween has the
Mummy and the Bloodshot), the default eyes are the first
match in the picker's alphabetical order, and "Pick
different eyes" overrides as before. Moon Day's default
eyes are the **Lunar Odyssey** theme — a full-moon eye
from the 5x1 Store (by Matt87c) — when it is installed,
by alias, the way the shamrock counts for St. Patrick's
Day. Everything else is
1.3.2: the circle grid, the green choice buttons, the
picker, Birthdays, Custom, and the silent switching.

Version 1.3.2 makes two changes from Miraenda's on-Jibo test
of 1.3.0. First, **Configure → Holidays is a grid of circles**
now, like the eye picker — she did not like the upper-to-lower
button rows. The eight holidays show six to a page in the same
paged grid, each circle showing the holiday's default eye
picture where that theme is installed (the shamrock for
St. Patrick's Day, the wreath for Christmas), or the holiday's
initials where it is not, with the holiday's name under its
circle. A holiday that is on wears a **dark green ring**.
Tapping a circle opens that holiday's screen, as tapping its
row did. Second, **choice buttons show their state**: on a
holiday's screen, "Use default eyes" gave no sign it had
taken. Now the choice that is on renders **dark green** and
the choices that are not render **light green** — tap one and
it goes dark to tell you it's done. The same applies to a
birthday's "Pick different eyes" / "Use automatic eyes" and a
custom event's "Change eyes". Everything else is 1.3.1: the
loop fix, the picker layout, the silent switching.

Version 1.3.1 fixes **Add from loop**: on a real Jibo, BEacon's
`GET /api/people` answers with an object keyed by role —
`owner`, `robot`, and bookkeeping fields — not a list, and
1.3.0 could not read it. The loop is now gathered from any
shape BEacon sends (arrays under any key, or person-shaped
values under keys), and if the loop still can't be read, the
error screen shows a short summary of what BEacon sent (its
top-level keys) instead of a raw dump that ran off the screen.

Holiday Eyes changes Jibo's theme by asking BEacon — Jibo's own
control panel, which runs on Jibo himself — to apply one.

Version 1.3.0 is the **configuration version** — the whole point
of the skill. The picker gains a **Configure** button, and the
configure screen offers three things:

- **Holidays** — pick from the built-in list (Christmas, New
  Year's Day, Valentine's Day, Easter, Chinese New Year,
  St. Patrick's Day, Thanksgiving, Jibo's Birthday). The
  calendar works out each holiday's date by itself — fixed
  dates, the Easter computus, a Chinese New Year table, and
  Thanksgiving as "the last Thursday of November". Each
  selected holiday uses either the **default Holiday Eyes** —
  the installed theme named after the holiday, found by name
  when the day arrives ("Christmas" finds "Christmas Wreath";
  apostrophes and versions of the name don't matter; the
  shamrock counts for St. Patrick's Day and the sunflower for
  Jibo's Birthday) — or eyes picked by hand. A selected holiday
  with **no matching eyes installed changes nothing that day**:
  the eyes just stay as they are.
- **Birthdays** — add people from Jibo's loop (BEacon's
  `GET /api/people`; a loop member with no birthday set there
  can't be added) or by hand (name typed on an on-screen
  keyboard, date picked on a calendar grid, then girl / boy /
  no gender). The eyes are **automatically** the birthday
  cupcake for the person's gender — **girl = pink, boy = blue,
  no/unknown gender = green** — and each birthday has a
  **Pick different eyes** override.
- **Custom events** — a name, a date (with year; one time
  only), and eyes chosen for it.

The setup is stored as JSON in the skill's Knowledge folder
(`/opt/jibo/Knowledge/holiday-eyes/holiday-eyes-config.json`).
The background script reads the same file and, when a
configured day arrives, puts that day's eyes on **silently** —
eyes only, no screen (the pattern proven in v1.1.4). It checks
just after each midnight (so New Year's eyes land at midnight)
and every ten minutes besides, applies each day's eyes **once**,
and never fights the owner over the eyes afterwards. When
several things share a day, a custom event wins over a
birthday, and a birthday over a holiday. This replaces the old
hardcoded Christmas timer for good: nothing is hardcoded now —
no theme, no time, only the owner's configuration.

The picker also gets its bigger layout in 1.3.0: **only the
round eye circles change size** — radius 78, up from 54 —
comfortably bigger without filling the screen; the first row
pulls up and the second row pushes down to spread across the
room, the name labels get breathing room from their circles,
and the **"✓ on now"** line goes **above** the eye when the
active theme is in the top row and **below** it when it is in
the bottom row (always-underneath was covered by the row
below). Buttons, the title and the subtitle are untouched, and
the v1.2.5 Peppermint fix (the list is settled before it is
trusted) still stands.

Version 1.2.5 fixes two things Miraenda found on her Jibo.
First, the picker sometimes stopped at "Peppermint" and showed
no more themes: the picker trusted a single answer from BEacon
as the complete list of installed themes, and when that answer
came back short (BEacon's theme scan still under way — only
some of the time, which is why it was intermittent), the page
count was computed from the short list and every theme past
the cut-off was unreachable. The picker now asks BEacon again,
keeps the longest answer, and only settles when two answers in
a row name the same themes — plus the page number is clamped
into range, malformed or duplicate entries are dropped instead
of breaking the list, and one bad icon cell can no longer take
the rest of the page (or the paging buttons) down with it.
Second, the Christmas timed switch is OFF: the background
timer from the old 6:05 PM Christmas Wreath test — never
finished — kept putting the wreath back on by itself (with the
target time already past, it fired about 1.5 seconds after
every start). The background script now does nothing at all,
and the "Timed test" line is gone from the picker. Eyes change
only when a theme is tapped in the picker.

Version 1.2.3 fixes the picker on the real Jibo: the icons
showed, but tapping them did nothing. Since the grid rewrite,
the tap action was registered on PIXI's `pointerup` event; a
real touch on Jibo's face is delivered as `pointertap` — the
event every other skill on her Jibo (Listening Library, Go
with the Flow, Robot Memory Match) fires its actions from,
using `pointerup` only to reset the press scale. The action
now rides on `pointertap` in the grid cells and in every
button. Nothing else changed.

Version 1.2.2 changes one thing: the picker shows **six icons
to a screen** instead of nine — round icons, three across ×
two down. Everything else is exactly as in 1.2.1: the same
alphabetical order, each icon showing that theme's own eye
picture, one tap on an icon applies that eye (there is no
second "pick me" or confirm tap) and closes the skill, and
‹ Back / Next › page through the icons when there are more
than six. The icon and banner are unchanged from 1.2.1.

Version 1.2.1 adds **one-tap apply** and new artwork. One tap on
an eye is the whole job now: the theme goes on, the screen shows
a brief "is on" beat, and the skill closes by itself so Jibo's
face goes straight to the new eyes — no readout to dismiss, no
second tap. If an apply fails, the step-by-step readout still
appears (with "Pick eyes" and "Quit"), so a tap that did not
take is never silent. Leaving without picking is the Quit
button in the bottom row, or swipe down. The icon and banner
are new: a realistic Jibo wearing the New Year's eye (party
hat, confetti, gold starburst pupil). The old banner's title
ran off the right edge of the frame; the new one keeps the
whole robot inside the picture, with margin on every side.

Version 1.2.0 is the **icon picker version**. Open the skill and
it reads the themes installed on your Jibo from BEacon and shows
them as a grid of round icons, nine to a screen (3 across × 3
down), like app icons: each icon shows that theme's own eye
picture, with the theme's name underneath it, and the one that
is on now gets a gold ring and a "✓ on now" mark. Tap an icon
and that theme goes on. The themes are sorted A–Z by name (a
leading "The", "A" or "An" is ignored when sorting). There is
also a **None (stock eyes)** icon — drawn as Jibo's plain white
ball — that puts his stock look back. If more themes are
installed than fit on one screen, ‹ Back and Next › page through
them.

The eye pictures come from BEacon too: `GET /api/themes/asset`
serves a theme's own files, and the picker asks for each theme's
`face/eye.png`. A theme with no eye.png (a 3D-eye theme, say)
falls back to its `banner.png`, cropped to the eye square in
the middle of the banner; a theme with neither shows its first
letter in the circle instead.

After a tap, the theme goes straight on and the skill closes
to show the eyes (see one-tap apply above). Only a failed apply
shows the step-by-step readout: the apply call that went out,
BEacon's answer, and what to try next. If BEacon cannot be
reached, the error is shown on screen plainly, with a Try again
button.

Version 1.1.4 was the first selection version — the same picker
as a vertical list of big name buttons. Version 1.0.0 was the
hardcoded test build (apply the Christmas Wreath theme, prove
a skill can change the theme at all). The picker replaced the
hardcoded on-screen test. The scheduled part of that test (a
background timer applying the wreath at 6:05 PM) survived until
v1.2.4 — v1.2.5 turns it off for good (see above).

## Why it needs its permissions

- **jibo-apis** — the skill talks to BEacon at `127.0.0.1:8123`,
  which is Jibo's own services on the robot. BEam blocks a skill
  from connecting to the robot himself unless the owner agreed to
  this permission at install.
- **background** — the background script does the automatic
  switching in v1.3.0: it reads the saved configuration and
  applies the day's eyes silently through BEacon. (In v1.2.5
  it was a no-op, after the unfinished hardcoded timer had to
  be switched off.)

The skill sends nothing off the robot. It only talks to BEacon on
Jibo himself.

## How it works

BEacon's own web page changes themes through these calls (from the
BEam source, `@be/be/beacon/server.js` in
github.com/Jibo-Revival-Group/BEam):

- `GET /api/themes` — the installed themes: each one's `id`, its
  manifest (name, version), whether it is the active one, and
  whether the change is live on his face. The picker is built
  straight from this list.
- `GET /api/themes/asset?id=<id>&name=face/eye.png` — a theme's
  own eye picture, for its picker icon (`name=banner.png` is the
  fallback picture). BEacon only serves the file names a theme
  package is allowed to contain, and both of those are on its
  list.
- `POST /api/themes/apply` with `{ "id": "<theme id>" }` — applies
  that theme. `{ "id": null }` applies None, the stock look.
- `GET /api/people` — Jibo's loop: each person's name, gender
  and birthday (`"YYYY-MM-DD"` or null). Used by the Birthdays
  setup to offer loop members; the gender picks the birthday
  cupcake colour.

A theme's id is a 24-character code BEacon gives it when it is
installed — not its name. The picker keeps each theme's id with
its icon, so a tap sends exactly that theme's id.

## Automatic switching (v1.3.0, replaces the old timed test)

The old timed test is gone for good — no code path reads the
old `TARGET_THEME_NAME` / `TARGET_TIME` constants in
`beacon-theme.js` (kept only so older code that reads them
does not break). What replaced it is the configuration:
`holiday-eyes/background.js` loads the saved setup from
`config.js`, asks BEacon what is installed, and lets
`resolveForDate()` decide whether today has eyes. It checks
about four seconds after it starts, every ten minutes, and
once just after each midnight. An apply is the same BEacon
call the picker makes, done with no screen — silent, eyes
only. Each day's eyes are applied once and remembered in the
config (`auto.lastDate` / `auto.themeId`); if the owner
changes the setup for today, the next check applies the new
choice.

## Installing and using it

1. Upload `holiday-eyes.zip` in BEacon the same way as any skill
   ZIP, and agree to the two permissions when asked.
2. Open Holiday Eyes from Jibo's menu (or say "holiday eyes").
   It asks BEacon what is installed and shows the icon picker.
   Tap a theme's icon to put it on — the skill closes and his
   face shows the new eyes. Tap **None (stock eyes)** to go back
   to stock. To leave without changing anything, tap Quit or
   swipe down.
3. Tap **Configure** (top right of the picker) to set up the
   automatic eyes: select holidays and their default or picked
   eyes, add birthdays from the loop or by hand, and add
   custom events. From then on, when a configured day arrives
   the eyes change by themselves, silently — no screen opens.

## Honest unknowns (v1.2.3)

- v1.2.2 DID run on Miraenda's real Jibo, and its picker taps
  did nothing there — that is the bug v1.2.3 fixes (above). The
  fix follows the touch pattern of skills confirmed working on
  her Jibo, but the fixed build itself has not yet run on the
  device; the first run on Jibo is the proof. The picker,
  sorting, paging, selection and error screens were exercised
  offline against a fake BEacon, with taps simulated the way a
  real touch arrives (`pointertap`) — and a regression check
  that a bare `pointerup` no longer triggers anything.
- One thing only the real Jibo can prove: that his face renderer
  (PIXI) builds textures happily from the data-URI pictures the
  picker fetches through BEacon. If a picture cannot be shown,
  that theme's icon keeps its first-letter placeholder and the
  tap still works — the name under the icon is always there.
- BEacon sometimes reports a theme change as "saved for Jibo's
  next start" instead of live; the screen readout says which one
  BEacon reported.
- Whether the background script's network call is attributed to
  the skill by the permission layer the same way the foreground's
  is (it should be — same package files — but only the real
  install proves it). If the background call is blocked, the
  picker still answers the main question.
