'use strict';
/*
 * Holiday Eyes — a 5x1 skill for Jibo. Version 1.10.1.
 *
 * v1.10.1 — HANUKKAH RUNS ALL EIGHT DAYS (Miraenda,
 * Dec 29, 2026). Her call, open since v1.6.5 gave
 * Hanukkah its evening start: the eyes come on at
 * 6:00pm on the first day, as before, and now stay
 * on through the eighth day instead of covering the
 * first day only. The whole of Hanukkah is one
 * special stretch for v1.10.0's current eye: the eye
 * noted before the first evening goes back on after
 * the eighth day ends. And CHRISTMAS TAKES PRIORITY
 * over Hanukkah on any day they overlap (her ruling
 * the same day): in 2027 Hanukkah starts on Dec 25
 * itself, and that day is Christmas's whole and
 * entire — Hanukkah does not show even in a rotation
 * window whose theme is not installed, and resumes
 * on Dec 26. The changes are in config.js
 * (hanukkahState and the resolver); no screens
 * change.
 *
 * v1.10.0 — THE CURRENT EYE GOES BACK ON (Miraenda,
 * Dec 29, 2026). Until now a special day's eyes just
 * stayed on after the day ended, until the next
 * special day came along. Now the background notes
 * the current eye — the eye on just before it puts a
 * special day's eyes on, stock included — and when
 * the special day is over it puts that current eye
 * back on, once, silently, the same eyes-only way it
 * put the special eyes on. A rotation or a multi-day
 * holiday is one stretch: the current eye noted
 * before it started is the one that goes back, after
 * it ends. If the owner changed eyes by hand in
 * between, their eye stays — the skill never fights
 * a hand change. No screens change; the work is all
 * in background.js and one new saved field
 * (config.js currentEye).
 *
 * v1.9.0 — FIVE HOLIDAYS JOIN (Miraenda, Dec 29,
 * 2026). Mardi Gras, Pi Day, April Fools' Day, May
 * Day and Flag Day are holidays now, each with its
 * own eye set Miraenda made for it (the bundle grows
 * to 53 themes). Pi Day is March 14, April Fools'
 * Day April 1, May Day May 1 and Flag Day June 14;
 * Mardi Gras is Fat Tuesday, worked out from Easter
 * Sunday by the computus — 47 days before it
 * (February 9 in 2027). The Configure holidays list
 * grows from thirty-one to thirty-six. Nothing else
 * changes: no screens, colours, rotations or other
 * dates.
 *
 * v1.8.4 — JIBO'S BIRTHDAY IS THE ROBOT'S OWN
 * (Miraenda, Dec 24, 2026). The Jibo's Birthday
 * holiday used to be fixed at January 31 — her
 * white Jibo's birthday — so anyone else installing
 * the skill would have gotten HER Jibo's date.
 * Now the skill detects the birthday of the Jibo it
 * is running on, from BEacon: the robot is a member
 * of his own loop, and BEacon keeps his birthday on
 * that member (its `created` date — the date
 * BEacon's own robot-birthday setting writes — or a
 * `birthday` stored on the member itself; see
 * beacon-theme.js detectJiboBirthday). The detected
 * date is cached in the setup (config.js
 * jiboBirthday) by the background at every check
 * and by this screen when it opens and when it
 * reads the loop, and Jibo's Birthday falls on that
 * date — its detail screen's "Falls on" line shows
 * it. The rotation is unchanged (realistic
 * Sunflower, Penguin, Sunflower Illustrated in
 * 8-hour blocks), and a hand pick still wins. A
 * Jibo BEacon has no birthday for keeps the last
 * detected date — or January 31 when none was ever
 * detected, exactly as before. Nothing else
 * changes: no screens, colours, dates or matching.
 *
 * v1.8.3 — THE PANEL SCREENS, CORRECTED (Miraenda,
 * Dec 24, 2026). v1.8.2 got her panel fix wrong: it
 * moved the subtitle INSIDE the panel, in ink. What
 * she asked for was only this: the subtitle stays
 * GOLD, above the panel, exactly where subtitle()
 * has always put it — and the PANEL moves down so
 * it no longer covers the subtitle's lower half,
 * and turns light CREAM. So the five panel screens
 * (loading, the applied beat, the result readout,
 * the message screen and the BEacon error) now draw
 * the gold subtitle as before, and their panels all
 * start at PANEL_TOP (below), clear of the
 * subtitle's bounds, keeping their old bottoms —
 * the panels shrink from the top only. The body
 * text keeps its old inset from the panel top, so
 * it moves down with the panel and nothing crowds
 * the top where v1.8.2 wrongly sat the subtitle.
 * The cream is v1.8.2's one right change and stays.
 * Nothing else changes: the title, the other
 * screens, the dates, rotations and matching are
 * all as v1.8.1 left them.
 *
 * v1.8.2 — THE PANEL SCREENS' SUBTITLE COMES DOWN
 * ONTO THE PANEL, AND THE PANEL IS CREAM (Miraenda,
 * Dec 24, 2026). On the five screens built on the
 * pale panel — loading, the applied beat, the result
 * readout, the message screen and the BEacon error —
 * the gold subtitle sat at the subtitle baseline and
 * the panel was drawn over its lower half, so the
 * subtitle rode half behind the panel. Those screens
 * now share one shape (see panel() below): the panel
 * is CREAM, and the subtitle sits INSIDE it at its
 * top, in ink like the panel's other text, above the
 * body text. The result readout's lines and the
 * error screen's heading move down to make room.
 * Nothing else changes: the title, the other
 * screens, the dates, rotations and matching are
 * all as v1.8.1 left them.
 *
 * v1.8.1 — THE HOLIDAY THEMES WERE RENAMED
 * (Miraenda's standing rule, Dec 24, 2026): a theme
 * that goes with a holiday carries the holiday's
 * name in front of its own name. The matching in
 * config.js follows the new names: the Christmas
 * Day window looks for "Christmas Santa" (was
 * "Santa"), the Christmas Eve split looks for
 * "Christmas Cookie" and "Christmas Gingerbread
 * Cookie" (were "Cookie" and "Gingerbread
 * Cookie"), and Chinese New Year's zodiac matching
 * looks for the full names only — "Chinese New
 * Year Fire Goat", "Chinese New Year Monkey" and
 * so on; the bare-animal fallbacks went away with
 * the old names. Nothing else changes: no dates,
 * rotations, colours or layout.
 *
 * v1.8.0 — THE LUNAR HOLIDAYS ARE CALCULATED, NOT
 * TABLED, AND THREE COLOURS CHANGE (Miraenda's
 * directions, Dec 24, 2026). (1) Chinese New Year,
 * Eid al-Fitr, Holi, Diwali, Hanukkah and Yom Kippur
 * no longer stop at the end of 2035: config.js works
 * their dates out from the calendars themselves, for
 * any year (Eid keeps its published Umm al-Qura table
 * for 2026–2035, where it is exact, and calculates
 * after that). Nothing about when the eyes switch
 * changes — the evening starts stay at 6:00pm, the
 * rotations and the shared-day rules are untouched.
 * (2) Chinese New Year gains its zodiac matching:
 * one regular eye theme per animal, a special fire
 * version only in fire years; the default eyes are
 * looked for fire animal first, then the regular
 * animal, then the plain "Chinese New Year" theme.
 * (3) The three colours Miraenda approved in mocks
 * 66, 65 and 63: the picker's Config button is the
 * action green (GOOD), the Configure home's three
 * menu buttons are light purple with dark text, and
 * the Custom events rows are light blue — her
 * website's light blue — with dark text. The
 * Birthdays rows stay peach. No layout changes.
 *
 * v1.7.0 — THE BUTTON LAYOUT MATCHES THE APPROVED
 * MOCKUPS (Miraenda's layout rules, approved in
 * mocks 44/45, 51, 56-62 on Dec 24, 2026). Layout
 * only: no behaviour, dates, rotations or saved
 * setup change. Her standing rules, now everywhere:
 * (1) QUIT IS ON EVERY SCREEN, always at the UPPER
 * LEFT, always 260x84 centred on (170, 72) — the
 * bottom-row Quits and the picker's top-right spot
 * are gone. (2) EVERY BUTTON IS 84 HIGH — the
 * Configure menu and gender-pick buttons come down
 * from 96, the year buttons from 92; the one
 * deliberate exception is the Custom events bottom
 * row at 96, her explicit choice for that screen.
 * (3) PREV AND NEXT, wherever a screen pages, sit
 * at the BOTTOM RIGHT next to each other (Prev
 * left, Next to its right) — the top-of-screen
 * paging is gone, and the pair is always drawn,
 * greyed where it does not apply, as the picker
 * already did. (4) The Configure home's return
 * button says just "Home" — no arrow in front of
 * it; the three sub-screens' return buttons say
 * "Back" (the Holidays grid's said "Config"
 * before). Screen by screen: the PICKER keeps its
 * page line in the subtitle, with Quit top-left,
 * Config bottom-left (290x84) and Prev/Next
 * bottom-right at 260x84. The CONFIGURE HOME's
 * menu buttons are 620x84 and its bottom-left
 * button is "Home" (260x84); it has no Prev/Next.
 * The HOLIDAYS grid: "Back" bottom-left, Prev/Next
 * bottom-right, the "Page X of Y" line centred
 * under the subtitle. BIRTHDAYS: five buttons
 * across the bottom at 200x84 — Back | "+ Loop" |
 * "Custom" | Prev | Next (the Add buttons renamed,
 * same jobs) — and the birthday bars sit 14px
 * higher than v1.6.5: first row at 248 when the
 * list pages, 196 on a single page (was 262 /
 * 210); the loop list behind "+ Loop" takes the
 * same bottom row minus the Add buttons. CUSTOM
 * EVENTS: the bottom row is Back | "+ Event" |
 * Prev | Next, all 260 wide and 96 high, centred
 * at y=630 (moved up from 648); Prev and Next are
 * always there, even on a single page. The DETAIL
 * screens keep their Back | toggle row, with Quit
 * moved to the top left; the assign grid pages
 * from the bottom right like the rest; the result,
 * message and error screens put Quit top-left and
 * centre their remaining bottom button.
 *
 * v1.6.5 — THREE CHANGES (Miraenda's instructions,
 * Dec 24, 2026). (1) CHRISTMAS DAY GETS SANTA AND
 * EXPLICIT WINDOWS. The Christmas Day rotation is
 * now five themes in fixed windows: Santa from
 * midnight to 6:00am, Christmas Tree 6:00am to
 * noon, Christmas Snowflake noon to 4:00pm,
 * Christmas Snowman 4:00pm to 8:00pm and Christmas
 * Wreath 8:00pm to midnight. The windows are
 * explicit, like the Christmas Eve split: if a
 * window's theme is not installed, that window
 * does nothing — the day no longer splits evenly
 * among the installed themes, and there is no
 * fallback default match. A hand-picked Christmas
 * theme still wins over the rotation. (2) A
 * BIRTHDAY ON A HOLIDAY SHARES THE DAY: the
 * birthday's eyes show from the start of the day
 * until 2:00pm, then the holiday's eyes take the
 * rest of the day — one switch only. If the
 * birthday's eyes are not installed, the holiday's
 * eyes simply stay all day. (3) HANUKKAH AND EID
 * AL-FITR GET EVENING STARTS: Hanukkah's eyes now
 * start at 6:00pm on its first day instead of
 * midnight (it still covers its first day only),
 * and Eid al-Fitr starts at sunset — 6:00pm — on
 * the evening before its first day, then runs
 * through both of its days, as before. Nothing
 * else changes: v1.6.4's Christmas Eve cookie
 * split, thirty-one holidays, screens, headers,
 * sizes, spacing, the other rotations and
 * switching are untouched.
 *
 * v1.6.4 — CHRISTMAS EVE SPLITS ITS COOKIES
 * (Miraenda's instruction, Dec 24, 2026). The
 * Christmas Eve slot no longer shows the regular
 * Cookie all evening: on Dec 24 the regular Cookie
 * theme shows from 6:00pm to 9:00pm, then at 9:00pm
 * it switches to the Gingerbread Cookie theme until
 * midnight — the cookies for Santa — and at midnight
 * the Christmas Day rotation begins, exactly as
 * before. Penguin stays out of Christmas Eve. In
 * each half of the evening, if that half's theme is
 * not installed, that half does nothing, as with
 * every missing theme. Nothing else changes:
 * v1.6.3's thirty-one holidays (Groundhog Day
 * included), screens, headers, sizes, spacing,
 * rotations and switching are untouched.
 *
 * v1.6.3 — GROUNDHOG DAY JOINS THE HOLIDAYS
 * (Miraenda's addition, Dec 24, 2026). Groundhog
 * Day — February 2, every year — is the thirty-first
 * Configure holiday: it sits in the Holidays grid
 * between Father's Day and Halloween, and the
 * calendar treats Feb 2 as its day, like the other
 * fixed dates. Its default eyes are a theme named
 * "Groundhog Day"; none is made yet, so until one
 * is installed Feb 2 changes nothing, exactly as
 * with every holiday whose eyes are missing.
 * Nothing else changes: v1.6.2's headers, sizes,
 * spacing (the +14px rows included), layouts,
 * behaviour and switching are untouched.
 *
 * v1.6.2 — THREE SCREENS SIT A LITTLE LOWER
 * (Miraenda's change, approved in previews 37/38/39
 * on Dec 24, 2026). The first row of the Birthdays
 * list and of the Custom events list sat too close
 * to the subtitle above it, and the Holidays grid's
 * top row all but touched its "Page X of Y" line, so
 * all three move down 14px: the two lists' rows
 * start at 262 when the list pages and at 210 on a
 * single page (was 248 / 196), and the Holidays
 * grid's discs sit at 287 / 487 (was 273 / 473)
 * through a Holidays-only offset — GRID_Y itself is
 * unchanged, so the picker and the pick-different-
 * eyes grid stay exactly where they were. Nothing
 * else changes: v1.6.1's headers, sizes, layouts,
 * behaviour and switching are untouched.
 *
 * v1.6.1 — THE HEADER AND TEXT SIZES MATCH THE
 * APPROVED MOCKS. v1.6.0 kept the old code's header:
 * the "Holiday Eyes" title at 54 and the subtitle at
 * 26, so the title came out smaller than the mock
 * Miraenda approved (mock 28), the spacing changed
 * and the subtitle rode up under the Config button;
 * the button labels were smaller than the mocks'
 * too. Now every screen's header matches mocks
 * 26/27/28: the title at 74 with its glyphs where
 * the mocks put them, the subtitle at the mocks'
 * sizes (30 on the picker, 34 on the Configure
 * lists, 36 on the detail screens) with its baseline
 * where the mocks put it (about y=150, about y=156
 * on the detail screens), "Page X of Y" at 28, the
 * names beside the circles at 26 and "✓ on now" at
 * 24, the detail screens' "Falls on ..." at 42 and
 * "Eyes: ..." at 38, and the button labels at the
 * mocks' sizes (36 on the picker and the top
 * Prev/Next, 34 standard, 40 on the detail screens'
 * bottom row, 38 on "Pick different eyes", 32 on
 * the list rows). Nothing else changes: v1.6.0's
 * layouts, behaviour and switching are untouched.
 *
 * v1.6.0 — THE SCREEN REDESIGN (Miraenda's design,
 * approved in mocks on Dec 24, 2026; mocks 26/27/28 in
 * your_files/holiday-eyes-mockups). The setup screens
 * are rebuilt the way she laid them out; what the skill
 * DOES — all thirty holidays and their dates, the
 * rotations, the Eve slots, the two-day Eid al-Fitr,
 * the Yom Kippur noon overlap, the silent switching,
 * the saved setup's shape — is v1.5.3 unchanged.
 * 1) NAMES BESIDE THE EYES. On every screen that shows
 *    six eyes to a page — the main picker, the
 *    Configure → Holidays grid and the pick-different-
 *    eyes grid — each eye's name now sits to the RIGHT
 *    of its circle instead of underneath it, wrapping
 *    inside its column ("Chinese New" / "Year") and
 *    never running to the screen edge: the grid lives
 *    inside the same left and right margins as the
 *    bottom buttons. The circles are a little bigger
 *    (radius 84, was 78) and both rows sit lower,
 *    moved down from the subtitle into the room the
 *    side names freed. The "✓ on now" line goes under
 *    the name, beside the active eye. The first picker
 *    entry reads "None (stock)".
 * 2) CONFIG, NOT CONFIGURE. Every button that said
 *    "Configure" says "Config" now. The picker's Config
 *    button is the standard button height (84) and sits
 *    at the top right, its top lined up with the top
 *    of the "Holiday Eyes" title and its right edge
 *    over the Next/Quit buttons' right edge.
 * 3) THE DETAIL SCREENS LOSE THE WHITE PANEL. A
 *    holiday's screen — and a birthday's and a custom
 *    event's, which share the shape — shows the eyes
 *    in use as a big circle on the LEFT (the theme's
 *    own eye picture, black kept, like the grid
 *    icons), with "Falls on August 8th" and
 *    "Eyes: Cat Day" to its right (the date only — no
 *    more "the calendar works it out") and "Pick
 *    different eyes" under that text, left-aligned
 *    with it, its bottom lined up with the bottom of
 *    the circle. There is NO "Use default eyes"
 *    button: the bottom row is Back | Turn on /
 *    Turn off | Quit, and turning on uses the default
 *    eyes by itself — the screen already shows what
 *    they are. Turning off keeps a hand pick: the
 *    entry is saved with mode 'off' (theme kept), so
 *    turning back on restores the pick, and
 *    config.js's resolveForDate treats 'off' as not
 *    selected. A birthday's or event's "Turn off"
 *    takes it off the list (they have no off state of
 *    their own — being on the list is being on).
 * 4) BIRTHDAYS ARE PEACH, PAGING MOVES UP. The
 *    birthday rows are peach with dark text — the old
 *    dark purple rows vanished into the dark purple
 *    background. Where a Configure list pages (the
 *    birthdays, the custom events, the loop), the old
 *    small ‹ › arrows by the subtitle are gone: Prev
 *    and Next sit at the TOP of the screen at full
 *    button height, their tops lined up with the top
 *    of the title, Prev directly over Back and Next
 *    directly over Quit, with "Page X of Y" centred
 *    under the subtitle.
 * 5) EVERY BUTTON IS FULL HEIGHT. The standard button
 *    height is 84 and every button on every screen is
 *    84 now — the bottom rows that were 76, the
 *    choice buttons, the day-grid buttons and the
 *    keyboard keys included. No short or narrow
 *    buttons remain.
 *
 * v1.5.3 (one change): THE NEW YEAR'S EVE DISCO BALL
 * SLOT (Miraenda's decision, Dec 24, 2026). Modelled
 * on the Christmas Eve Cookie slot: when New Year's
 * Day is selected, Dec 31 from 6:00pm to midnight
 * shows the disco ball — the installed theme named
 * "New Year's Disco Ball" — and at midnight New
 * Year's Day takes over. Before 6:00pm on Dec 31
 * nothing changes; if the disco ball is not
 * installed, the slot does nothing; birthdays and
 * custom events still outrank it, and a hand pick is
 * never fought. CRITICAL: New Year's Day itself keeps
 * the ORIGINAL New Year's theme (the party hat one,
 * manifest name "New Year's") as its default — never
 * the disco ball, whose name also starts with "New
 * Year's". config.js keeps the disco ball out of the
 * New Year's Day candidates, so the disco ball
 * appears ONLY in the Eve slot. Nothing else changes:
 * the Christmas Day four-theme rotation, the
 * Christmas Eve Cookie slot, the Halloween rotation,
 * the Jibo's Birthday rotation, Yom Kippur with its
 * sundown start and noon overlap switch, the two-day
 * Eid al-Fitr, all thirty holidays, the picker,
 * Birthdays, Custom and the silent switching are
 * v1.5.2 unchanged.
 *
 * v1.5.2 (one change): THE CHRISTMAS DAY ROTATION GAINS
 * A FOURTH THEME (Miraenda's new decision, Dec 24,
 * 2026). There are now four Christmas themes, so when
 * Christmas is on its automatic default, Dec 25 rotates
 * in 6-hour blocks from midnight: Christmas Snowflake
 * 00:00–06:00, Christmas Tree 06:00–12:00, Christmas
 * Snowman 12:00–18:00, Christmas Wreath 18:00–24:00.
 * This replaces the v1.5.0/v1.5.1 three-theme 8-hour
 * rotation (Snowflake/Wreath/Tree). Same rules as
 * before: a hand-picked Christmas theme ("Pick
 * different eyes") still wins over the rotation; if
 * one of the four is not installed, the day splits
 * evenly among the installed ones, in the same order;
 * if none is installed, nothing changes. Nothing else
 * changes: Yom Kippur with its sundown start and noon
 * overlap switch, the Christmas Eve Cookie slot
 * (Dec 24 6:00pm–midnight), the Halloween rotation,
 * the Jibo's Birthday rotation, the two-day Eid
 * al-Fitr, all thirty holidays, the picker, Birthdays,
 * Custom and the silent switching are v1.5.1 unchanged.
 *
 * v1.5.1 (three changes): 1) THE HALLOWEEN ROTATION
 * (Miraenda's decision, Dec 24, 2026): when Halloween
 * is on its automatic default, Oct 31 rotates through
 * her two Halloween themes in 12-hour blocks from
 * midnight: Halloween Bloodshot 00:00–12:00, Halloween
 * Mummy 12:00–24:00. If only one of the two is
 * installed it shows all day; a hand-picked Halloween
 * theme still wins. 2) THE JIBO'S BIRTHDAY ROTATION
 * (Miraenda's instruction, Dec 24, 2026): when Jibo's
 * Birthday (Jan 31) is on its automatic default, the
 * day rotates through three themes in 8-hour blocks
 * from midnight: the realistic Sunflower 00:00–08:00,
 * Penguin 08:00–16:00, Sunflower Illustrated
 * 16:00–24:00. A hand pick still wins; if one of the
 * three is not installed, the day splits evenly among
 * the installed ones, in the same order. 3) THE
 * CHRISTMAS EVE SLOT SHOWS COOKIE NOW, not Penguin
 * (Miraenda changed her mind, Dec 24, 2026 — Cookie
 * is a Christmas theme): Dec 24 from 6:00pm to
 * midnight shows the Cookie theme when it is
 * installed; Penguin now appears only in the Jibo's
 * Birthday rotation. Nothing else changes: Yom
 * Kippur with its sundown start and noon overlap
 * switch, the Christmas Day rotation, the two-day
 * Eid al-Fitr, all thirty holidays, the picker,
 * Birthdays, Custom and the silent switching are
 * v1.5.0 unchanged.
 *
 * v1.5.0 (two changes): 1) YOM KIPPUR JOINS THE HOLIDAYS —
 * the thirtieth. Its date comes from a 2026–2035 table
 * (10 Tishrei, verified against Hebcal). It begins at
 * sundown the evening before its date, so its eyes go
 * on from 6:00pm on the eve day and stay through its
 * date. OVERLAP RULE (Miraenda's decision, Dec 24,
 * 2026): when Yom Kippur's date is also Indigenous
 * Peoples' Day (2027: both Oct 11), the two share the
 * day — Yom Kippur through the morning, then at 12:00
 * noon the Indigenous Peoples' Day eyes take the rest
 * of the day. Its default eyes are the installed theme
 * named "Yom Kippur"; if it is not installed, nothing
 * changes, as with every holiday.
 * 2) THE CHRISTMAS ROTATION (Miraenda's instruction,
 * Dec 24, 2026): when Christmas is on its automatic
 * default, Christmas Day no longer wears one theme all
 * day — it rotates through her three Christmas themes
 * in 8-hour blocks from midnight: Christmas Snowflake
 * 00:00–08:00, Christmas Wreath 08:00–16:00, Christmas
 * Tree 16:00–24:00. A hand-picked Christmas theme still
 * wins; if one of the three is not installed, the day
 * splits evenly among the installed ones, in the same
 * order. And Christmas starts on Christmas Eve: on
 * Dec 24 from 6:00pm to midnight the Penguin theme
 * shows (when it is installed), then at midnight the
 * Christmas Day rotation begins. Nothing else changes: the picker, Birthdays,
 * Custom, the silent switching, the green buttons, the
 * Lunar Odyssey alias, the two-day Eid al-Fitr and all
 * twenty-nine existing holidays and their dates are
 * v1.4.1 unchanged.
 *
 * v1.4.1 (one change): EID AL-FITR COUNTS FOR TWO DAYS.
 * In the U.S. Eid al-Fitr falls across two dates — the
 * table date and the day after (in 2027, March 9 and 10) —
 * because the U.S. is not in the typical Islamic area and
 * observance varies by moon sighting. Miraenda's
 * direction: "just show it for the two dates." So both
 * days get the Eid eyes, and the holiday's screen shows
 * both dates. Every year in the table works this way.
 * Nothing else changes: Hanukkah stays first-day-only,
 * and everything else is v1.4.0 unchanged.
 *
 * v1.4.0 (one change): THE HOLIDAYS LIST IS THE FULL LIST
 * now. Configure → Holidays offered eight holidays in v1.3.2;
 * it offers twenty-nine in v1.4.0 — every holiday Miraenda
 * has an eye set for joined the list (Martin Luther King
 * Junior Day, Eid al-Fitr, Songkran, Earth Day, Holi, May
 * the 4th, Cinco de Mayo, Mother's Day, Memorial Day,
 * Father's Day, Juneteenth, Independence Day, Moon Day,
 * Cat Day, Labor Day, Indigenous Peoples' Day, Halloween,
 * Veterans Day, Diwali, Hanukkah, Kwanzaa). The calendar
 * still works out every date by itself: fixed dates, the
 * Easter computus, weekday-of-month rules, and date tables
 * (2026–2035) for the lunar-calendar holidays. The grid
 * pages through all of them six to a page, exactly as
 * before. Moon Day's default eyes are the "Lunar Odyssey"
 * theme — a full-moon eye from the 5x1 Store — when it is
 * installed, by alias, like the shamrock for St. Patrick's
 * Day. Everything else — the picker, Birthdays, Custom,
 * the silent switching — is v1.3.2 unchanged.
 *
 * v1.3.2 (two changes from Miraenda's on-Jibo test of v1.3.0):
 * 1) THE HOLIDAYS LIST IS A GRID OF CIRCLES now, like the eye
 *    picker — she did not like the upper-to-lower button rows.
 *    Configure → Holidays shows the holidays as round icons in
 *    the same paged grid (six to a page, the same ‹ Prev /
 *    Next › paging and page line in the subtitle), each circle
 *    showing the holiday's default eye picture where that theme
 *    is installed, or the holiday's initials where it is not,
 *    with the holiday's name under its circle. A selected
 *    holiday's circle wears a dark green ring. Tapping a circle
 *    opens that holiday's screen, as tapping its row did.
 * 2) CHOICE BUTTONS SHOW THEIR STATE. On a holiday's screen,
 *    "Use default eyes" gave no sign it had taken. Now the
 *    option buttons that stand for a choice show it the way she
 *    asked: the choice that is on renders DARK GREEN, the ones
 *    that are not render LIGHT GREEN — "light green, and you
 *    click it and then it becomes dark green to tell you that
 *    it's done it". Applied wherever a screen offers a choice
 *    state: a holiday's Use default eyes / Pick different eyes
 *    / Turn off, a birthday's Pick different eyes / Use
 *    automatic eyes, and a custom event's Change eyes (an
 *    event's eyes are always a picked theme, so that button
 *    stands for the current choice and renders dark).
 * Everything else is v1.3.1: the loop fix, the picker layout,
 * the silent configuration-driven background switching.
 *
 * v1.3.1 (bug fix, from Miraenda's real Jibo): "Add from loop"
 * failed — BEacon's GET /api/people answers HTTP 200 with an
 * object keyed by role ("owner", "robot", plus bookkeeping
 * fields), not the array shapes v1.3.0 accepted. The loop is
 * now gathered from any shape (beacon-theme.js collectPeople),
 * and when the loop still can't be read the error screen shows
 * a short summary of what BEacon sent (its top-level keys)
 * instead of a raw dump that ran off the screen.
 *
 * What it does: asks BEacon (Jibo's own control panel, running on
 * Jibo himself at 127.0.0.1:8123) which themes are installed, shows
 * them as a picker, and applies the one that is tapped — including
 * "None (stock eyes)" for the stock look.
 *
 * v1.3.0 — THE CONFIGURE SYSTEM (Miraenda's design, Dec 22,
 * 2026). The picker gains a Configure button. The configure
 * screen offers:
 *   - Holidays: pick from the built-in holiday list (Christmas,
 *     New Year's Day, Valentine's Day, Easter, Chinese New
 *     Year, St. Patrick's Day, Thanksgiving, Jibo's Birthday).
 *     The calendar works out each holiday's date by itself.
 *     Each selected holiday either uses "the default Holiday
 *     Eyes" — the installed theme named after the holiday,
 *     found by name at switch time — or eyes picked by hand
 *     ("pick different eyes"). A selected holiday with no
 *     matching eyes installed changes nothing that day.
 *   - Birthdays: add people from Jibo's loop (BEacon
 *     GET /api/people) or by hand (name typed on an on-screen
 *     keyboard, date picked on a calendar grid). The eyes are
 *     AUTOMATICALLY the birthday cupcake for the person's
 *     gender — girl pink, boy blue, no/unknown gender green —
 *     with a "pick different eyes" override per birthday.
 *   - Custom: an event with a name, a date, and eyes chosen
 *     for it.
 * The setup is stored by config.js (the skill's Knowledge
 * folder); the background script reads the same file and
 * switches the eyes SILENTLY when a configured day arrives —
 * this replaces the old hardcoded Christmas timer, which
 * v1.2.5 had to switch off because it was never finished.
 * The picker also gets its bigger layout in this version
 * (Miraenda's calls): ONLY the round icons change size —
 * radius 54 to 78, comfortably bigger without filling the
 * screen — the first row pulls up and the second row pushes
 * down to spread across the room, the name labels get
 * breathing room from their circles, and the "✓ on now" line
 * goes ABOVE the eye when the active theme is in the top row
 * and BELOW it when it is in the bottom row (as a line always
 * under the name it was covered by the row below). Buttons,
 * title and subtitle are untouched. Six per screen, three to
 * a row, as before.
 *
 * v1.2.5 (two fixes from Miraenda's real Jibo):
 * 1) THE PICKER SOMETIMES STOPPED AT "PEPPERMINT". The picker
 *    trusted a single GET /api/themes answer as the complete
 *    inventory and computed its page count from that one answer.
 *    When BEacon's answer came back short (its theme scan still
 *    under way — only some of the time, which is why the bug was
 *    intermittent), every theme past the cut-off was missing
 *    from the list entirely and Next greyed out at the last
 *    page of the short list. Fix: the list now comes from
 *    beaconTheme.listThemesStable(), which re-asks BEacon, keeps
 *    the longest answer, and only settles when two answers in a
 *    row name the same themes — so all installed themes are
 *    reachable, however many there are. As belt-and-braces, the
 *    page number is clamped into range, pickerEntries() drops
 *    malformed/duplicate entries instead of choking on them,
 *    and each grid cell is built behind a try/catch with a plain
 *    fallback cell, so one bad theme can never take the rest of
 *    the page — or the Back/Next buttons — down with it.
 * 2) THE CHRISTMAS TIMED SWITCH IS OFF. The background timer
 *    (the unfinished 6:05 PM Christmas Wreath test) kept putting
 *    the wreath back on by itself — with the target time already
 *    past, it fired ~1.5 s after every start. background.js now
 *    schedules nothing and applies nothing; the "Timed test"
 *    line is gone from the picker. Eyes change only when a theme
 *    is tapped in the picker.
 *
 * v1.2.3 (bug fix, from Miraenda's real Jibo): the round icons
 * showed, but tapping them did nothing — "Nothing I'm tapping on
 * seems to work." Cause: since the v1.2.0 grid rewrite, the tap
 * ACTION (in the grid cells and in every button) was registered
 * on PIXI's 'pointerup' event. On Jibo's face a real touch is
 * delivered as 'pointertap' — that is the event every skill
 * confirmed working on her Jibo fires its actions from
 * (Listening Library v1.0.3's sources, Go with the Flow, Robot
 * Memory Match all use pointertap for the action and pointerup
 * only to reset the press scale). The off-device harness missed
 * it because it simulated a tap by firing 'pointerup'. Fix: the
 * action now rides on 'pointertap' in button() and iconCell();
 * pointerdown/pointerup/pointerupoutside only do the press
 * scale, exactly as in the working skills. Nothing else changed:
 * same 6 icons a screen (3 x 2), same eye pictures, same sorting,
 * same one-tap apply-and-close, same silent timed switch.
 *
 * v1.2.2 (Miraenda's call): the picker shows SIX icons to a
 * screen instead of nine — round icons, three across x two
 * down. Everything else is exactly as v1.2.1: same alphabetical
 * sorting, same eye pictures in the icons, same one-tap apply
 * (a tap IS the selection — there is no confirm step), same
 * ‹ Back / Next › paging, same silent background switch. The
 * icon and banner in this package are unchanged from v1.2.1.
 *
 * v1.2.1 (Miraenda's calls): ONE TAP applies an eye and that is
 * the whole job — on success the skill shows a brief "is on" beat
 * and closes by itself, so Jibo's face goes straight to the new
 * eyes; there is no readout to dismiss and nothing else to tap.
 * (A failed apply still shows the step-by-step readout, with
 * "Pick eyes" / "Quit", so a tap that did not take is never
 * silent.) Leaving without picking stays deliberate: the Quit
 * button in the bottom row, or swipe down. The skill also has a
 * new icon and banner: a realistic Jibo wearing the New Year's
 * eye, the banner composed with the whole robot inside the
 * frame (the old banner's title ran off the right edge).
 *
 * v1.2.0: the picker is a grid of ROUND ICONS,
 * nine to a screen (3 across x 3 down), each icon showing that
 * theme's own eye picture — fetched from BEacon's theme-asset
 * route (face/eye.png; the theme's banner, cropped to its eye
 * square, when a theme has no eye.png) — with the theme's name
 * under it. The themes are sorted A–Z by name (ignoring a leading
 * "The"/"A"/"An"); "None (stock eyes)" stays first, drawn as
 * Jibo's plain white ball. Tapping an icon applies that theme,
 * exactly as the old buttons did. More than nine entries page
 * with the same ‹ Back / Next › buttons as before.
 *
 * v1 was a hardcoded test (apply the Christmas Wreath theme, prove
 * a skill can change the theme at all). The scheduled background
 * apply is unchanged in what it applies: background.js still fires
 * at TARGET_TIME and applies TARGET_THEME_NAME (the Christmas
 * Wreath test) — and since v1.1.4 it switches the eyes silently
 * and does NOT bring this screen up (Miraenda's call).
 *
 * The BEacon calls themselves live in beacon-theme.js, shared with
 * the background timer. ES2015 only (Jibo is Chrome 53 / Node 6).
 */
const jibo = require('jibo');
const { BeSkill } = require('@be/be-framework');
const beaconTheme = require('./beacon-theme');
const config = require('./config');

/* Jibo's PIXI is a runtime global; read it in open(), when the face
   renderer is up — not at module load (per the working skill examples). */
let PIXI = null;

const W = 1280, H = 720;
const PURPLE = 0x6A1B9A, PURPLE_DEEP = 0x43105F, PURPLE_MID = 0x8E44AD;
const GOLD = 0xC9A227;
const BG = 0xF3EAF9, CREAM = 0xFAF0D7, INK = 0x2E103F, DIM = 0x6D5A7A;
const GOOD = 0x2E7D32, BAD = 0xB23A1D, GREY = 0x5A5A5A;
/* v1.3.2 choice-state greens: GOOD (dark green) is the choice
   that is ON; LIGHT_GREEN is a choice that is not on. */
const LIGHT_GREEN = 0xA5D6A7;
const QUIT_RED = 0xA31621;
/* v1.6.0: the birthday rows are peach with dark text. */
const PEACH = 0xFAD0BD;
/* v1.8.0 (Miraenda's approved mocks 65 and 63, Dec 24,
   2026): the Configure home's menu buttons are this
   light purple with dark text, and the Custom events
   rows are her website's light blue with dark text. */
const LIGHT_PURPLE = 0xC097D3;
const LIGHT_BLUE = 0xD6EAF8;
const FONT_HEAD = 'Proxima Nova Soft', FONT_BODY = 'Proxima Nova';

/* Round icons, six to a screen (3 across x 2 down) — like app
   icons, each one showing the theme's eye. The tap area is the
   whole cell, much bigger than the circle itself.
   v1.6.0 layout (Miraenda's redesign, approved in mocks
   Dec 24, 2026) — the same on every six-eye screen: the main
   picker, the Configure → Holidays grid and the
   pick-different-eyes grid. The name sits to the RIGHT of its
   circle, not underneath, so the circles can be a little
   bigger (radius 84) and both rows sit lower, moved down
   from the subtitle into the room the side names freed:
   row 1's disc spans 189–357, row 2's 389–557, clear of the
   bottom buttons (top edge 606). The grid lives inside the
   same margins as the bottom buttons (40 left, 1240 right):
   the columns are 400 wide starting at the left margin, so
   nothing — circle or wrapped name — runs to the screen
   edge; the right margin matches the left. A name wraps
   inside its column at NAME_W wide ("Chinese New" /
   "Year"), and the "✓ on now" line goes under the name,
   beside the active eye. GRID_X / GRID_Y hold the DISC
   centres. */
const PAGE_SIZE = 6;
const GRID_X = [132, 532, 932];
const GRID_Y = [273, 473];
/* v1.6.2: the Holidays grid alone sits 14px lower
   than GRID_Y (its discs at 287 / 487) — see
   showHolidays. The picker and the assign grid use
   GRID_Y plain and do not move. */
const HOLIDAYS_GRID_Y_OFF = 14;
const ICON_R = 84;
/* The name's offset from its circle's centre, and the width
   it may wrap within (its column's share of the margins). */
const NAME_X = ICON_R + 18;
const NAME_W = 200;
/* v1.6.1: where the subtitle sits, by its size — the
   y that puts its baseline where the approved mocks
   put it (mock 28's subtitle baseline is y=150, mock
   27's is y=150, mock 26's detail subtitle y=156). */
const SUBTITLE_Y = { 30: 140, 34: 138.5, 36: 143 };

/* v1.8.3: where the five panel screens' panels start.
   The size-30 subtitle is centred on y=140 with a
   text height of about 36, so its bounds end at
   y=158; the old panel tops (150 on loading /
   applied / message, 136 on readout / error) ran
   over its lower half. PANEL_TOP = 176 leaves an
   18px clear gap under the subtitle on every panel
   screen. The panels keep their old bottoms (450
   and 536), shrinking from the top only, and each
   screen's body text keeps its old inset from the
   panel top. */
const PANEL_TOP = 176;

function text(str, size, color, opts) {
  opts = opts || {};
  const style = { fontFamily: opts.font || FONT_HEAD, fontSize: size, fill: color,
    fontWeight: opts.weight || 'bold', align: opts.align || 'center' };
  if (opts.wrap) { style.wordWrap = true; style.wordWrapWidth = opts.wrap; }
  if (opts.lineHeight) style.lineHeight = opts.lineHeight;
  const t = new PIXI.Text(str, style);
  t.anchor.set(0.5, 0.5);
  return t;
}

/* Shrink a label until it fits its button. */
function fitText(t, maxW) {
  if (t.width > maxW) {
    const s = maxW / t.width;
    t.scale.set(s, s);
  }
}

/* Wrap a grid name into lines that fit maxW, word by word,
   measured with a throwaway text object — "Chinese New
   Year" becomes ["Chinese New", "Year"] at the grid's
   name width, so a long name wraps inside its column
   instead of running to the screen edge (v1.6.0). */
function wrapLines(str, size, maxW) {
  const words = String(str || '').split(/\s+/).filter(function (w) { return w.length; });
  if (!words.length) return [''];
  const probe = text('', size, CREAM, { font: FONT_BODY, weight: 'normal' });
  const lines = [];
  let line = '';
  words.forEach(function (w) {
    const cand = line ? line + ' ' + w : w;
    probe.text = cand;
    if (line && probe.width > maxW) { lines.push(line); line = w; }
    else { line = cand; }
  });
  if (line) lines.push(line);
  return lines;
}

/* "8th", "21st", "2nd", "3rd" — for the detail screens'
   "Falls on August 8th" line (v1.6.0). */
function ordinal(day) {
  if (day >= 11 && day <= 13) return day + 'th';
  switch (day % 10) {
    case 1: return day + 'st';
    case 2: return day + 'nd';
    case 3: return day + 'rd';
    default: return day + 'th';
  }
}

function fullDate(md) { return config.MONTH_NAMES[md.month - 1] + ' ' + ordinal(md.day); }

class HolidayEyes extends BeSkill {
  constructor() {
    super(...arguments);
    this.closed = false;
    this.view = null;
    this.content = null;
    this.timeouts = [];
    this.entries = [];
    this.page = 0;
    this.applying = false;
    this.logText = null;
    this.iconCache = {};
    /* v1.3.0 configure state */
    this.cfg = null;        /* the saved setup (config.js), loaded lazily */
    this.cfgPage = 0;       /* page within a configure list */
    this.assign = null;     /* { title, onPick, onBack, page } in the assign grid */
    this.form = null;       /* an add-flow in progress (birthday / event) */
    this.kb = null;         /* the on-screen keyboard's state */
    this.people = null;     /* the loop, while adding birthdays from it */
  }

  later(fn, ms) { const id = setTimeout(fn, ms); this.timeouts.push(id); return id; }

  quitSkill() { this.exit({ noElementsOfSurprise: true }); }

  /* ---------- lifecycle ---------- */
  open(result) {
    const self = this;
    this.closed = false;
    if (this.view) return; /* already open (framework refresh) */
    PIXI = global.PIXI;
    const views = jibo.face && jibo.face.views;
    if (!views || !views.createView || !views.changeView || !PIXI) {
      this.exit({ noElementsOfSurprise: true });
      return;
    }
    this.view = views.createView('View', {
      viewConfig: { type: 'View', id: 'holiday-eyes', category: 'gui', ignoreSwipeDown: true, transitionStageOnly: true },
      componentConfigs: []
    });
    if (!this.view) { this.exit({ noElementsOfSurprise: true }); return; }
    try { this.view.viewStateStacked = true; } catch (e) {}
    this.view.addAction(views.ActionData.CALLBACK, { callback: function () {
      self.quitSkill();
    } }, true, false, views.GESTURE.SWIPE_DOWN);
    views.changeView({ addView: this.view, transitionOpen: views.TRANSITION.IN, transitionClose: views.TRANSITION.OUT },
      function () {},
      function () {},
      function () {
        if (self.closed) return;
        self.buildStage();
        /* Opened by the background timer with a finished result?
           Show it instead of going to the picker. */
        const nlu = result && result.nlu;
        if (nlu && nlu.intent === 'background' && nlu.entities && nlu.entities.lines) {
          self.showResult([].concat(nlu.entities.lines),
            'This result came from the background timer.');
          return;
        }
        self.loadThemes();
      });
  }

  close(done) {
    this.closed = true;
    this.timeouts.forEach(function (id) { clearTimeout(id); });
    this.timeouts = [];
    this.view = null;
    this.content = null;
    const finish = function () { done(); };
    try {
      jibo.face.views.changeView({ removeAll: true, leaveEmpty: true }, finish, finish);
    } catch (e) { finish(); }
  }

  /* ---------- stage frame (background + title stay put) ---------- */
  buildStage() {
    const stage = this.view.stage;
    const bg = new PIXI.Graphics();
    bg.beginFill(PURPLE_DEEP); bg.drawRect(0, 0, W, H); bg.endFill();
    bg.beginFill(PURPLE, 0.55); bg.drawCircle(110, 30, 320); bg.endFill();
    bg.beginFill(GOLD, 0.10); bg.drawCircle(1200, 690, 300); bg.endFill();
    bg.beginFill(PURPLE_MID, 0.35); bg.drawCircle(1180, 60, 190); bg.endFill();
    stage.addChild(bg);

    /* v1.6.1: the title at the approved mocks' size
       (74, was 54), centred where the mocks centre it
       — its glyphs land on the mocks' rows, clear of
       the Config / Prev / Next buttons beside it. */
    const title = text('Holiday Eyes', 74, CREAM, {});
    title.position.set(W / 2, 73.5);
    stage.addChild(title);

    this.content = new PIXI.Container();
    stage.addChild(this.content);
  }

  clearContent() {
    if (!this.content) return;
    while (this.content.children.length) {
      this.content.removeChild(this.content.children[0]);
    }
    this.logText = null;
  }

  /* The subtitle, at the approved mocks' sizes
     (v1.6.1): 30 unless a screen passes its mock's
     size — 34 on the Configure lists, 36 on the
     detail screens — and always sitting on the
     mocks' baseline (SUBTITLE_Y), fully below the
     title and the top buttons. */
  subtitle(str, size) {
    size = size || 30;
    const t = text(str, size, GOLD, { font: FONT_BODY, weight: 'normal' });
    t.position.set(W / 2, SUBTITLE_Y[size] || 140);
    this.content.addChild(t);
    return t;
  }

  /* v1.8.3: the panel screens' shared shape — just
     the CREAM panel itself. The screen's subtitle is
     NOT part of it: each of these screens calls
     subtitle() as it always did, so the subtitle
     stays GOLD above the panel, and the panel is
     drawn at PANEL_TOP, below the subtitle's bounds,
     so the two never touch. (v1.8.2 wrongly put the
     subtitle inside the panel in ink; Miraenda
     corrected it the same day: the text stays gold
     above, only the panel moves down, and the panel
     is light cream.) */
  panel(top, height) {
    const panel = new PIXI.Graphics();
    panel.beginFill(CREAM); panel.drawRoundedRect(40, top, W - 80, height, 18); panel.endFill();
    this.content.addChild(panel);
    return panel;
  }

  button(cx, cy, w, h, color, label, onTap, opts) {
    opts = opts || {};
    const c = new PIXI.Container();
    c.position.set(cx, cy);
    const face = new PIXI.Graphics();
    if (opts.border) { face.lineStyle(6, opts.border, 1); }
    face.beginFill(color); face.drawRoundedRect(-w / 2, -h / 2, w, h, 16); face.endFill();
    c.addChild(face);
    const t = text(label, opts.fontSize || 34, opts.textColor || 0xFFFFFF, {});
    fitText(t, w - 48);
    c.addChild(t);
    if (onTap) {
      c.hitArea = new PIXI.Rectangle(-w / 2, -h / 2, w, h);
      c.interactive = true; c.buttonMode = true;
      /* The ACTION rides on 'pointertap', never 'pointerup' —
         the pattern every skill confirmed working on Miraenda's
         Jibo uses (Listening Library v1.0.3, Go with the Flow,
         Robot Memory Match): pointerdown/pointerup only do the
         press-scale feedback. v1.2.0–v1.2.2 fired the action from
         pointerup and taps on the real face did nothing. */
      c.on('pointerdown', function () { c.scale.set(0.96, 0.96); });
      c.on('pointerup', function () { c.scale.set(1, 1); });
      c.on('pointerupoutside', function () { c.scale.set(1, 1); });
      c.on('pointertap', function () { onTap(); });
    }
    return c;
  }

  /* v1.7.0 — the shared layout pieces, Miraenda's
     standing rules (see the header): Quit on every
     screen, always upper left, always 260x84 centred
     on (170, 72); Prev and Next at the bottom right
     next to each other; every button 84 high. */

  /* The one Quit button, where it always sits. */
  quitButton(fontSize) {
    const self = this;
    return this.button(170, 72, 260, 84, QUIT_RED, 'Quit',
      function () { self.quitSkill(); }, { fontSize: fontSize || 34 });
  }

  /* A Prev/Next pair at the bottom right, next to
     each other — Prev left, Next to its right. The
     pair is always drawn: a direction that does not
     apply is grey and untappable (a null handler),
     as the picker has always done. (cxPrev, cy) is
     Prev's centre, (cxNext, cy) Next's. */
  pagerPair(cxPrev, cxNext, cy, w, h, prevFn, nextFn) {
    this.content.addChild(this.button(cxPrev, cy, w, h,
      prevFn ? PURPLE_MID : GREY, '\u2039 Prev', prevFn, { fontSize: 36 }));
    this.content.addChild(this.button(cxNext, cy, w, h,
      nextFn ? PURPLE_MID : GREY, 'Next \u203a', nextFn, { fontSize: 36 }));
  }

  /* "Page X of Y", centred under the subtitle — drawn
     only when the list actually pages. */
  pageLine(pages, pageIdx) {
    if (pages <= 1) return;
    const pg = text('Page ' + (pageIdx + 1) + ' of ' + pages, 28, CREAM,
      { font: FONT_BODY, weight: 'normal' });
    pg.position.set(W / 2, 178.5);
    this.content.addChild(pg);
  }

  /* ---------- loading + fetching the theme list ---------- */
  loadThemes() {
    const self = this;
    this.clearContent();
    this.subtitle('Asking BEacon what eyes are installed\u2026');
    this.panel(PANEL_TOP, 274);
    const msg = text('Talking to BEacon on Jibo himself\u2026', 30, INK, { font: FONT_BODY, weight: 'normal' });
    msg.position.set(W / 2, 326);
    this.content.addChild(msg);
    /* listThemesStable (v1.2.5): a single short answer from
       BEacon must not cap the picker — see beacon-theme.js. */
    beaconTheme.listThemesStable(function (err, inventory) {
      if (self.closed) return;
      if (err) { self.showError(err.message); return; }
      self.entries = beaconTheme.pickerEntries(inventory);
      self.refreshJiboBirthday();
      self.page = 0;
      self.showPicker();
    });
  }

  /* ---------- the picker: a 3 x 2 grid of round eye icons ---------- */
  pageCount() { return Math.max(1, Math.ceil(this.entries.length / PAGE_SIZE)); }

  showPicker() {
    const self = this;
    this.clearContent();
    const themeCount = this.entries.length - 1; /* minus the None entry */
    let sub = themeCount === 1
      ? '1 theme installed \u00b7 tap the eyes you want'
      : themeCount + ' themes installed \u00b7 tap the eyes you want';
    const pages = this.pageCount();
    /* Clamp the page into range (v1.2.5): a stale page number
       must never land on an empty screen with no way forward. */
    if (this.page > pages - 1) this.page = pages - 1;
    if (this.page < 0) this.page = 0;
    if (pages > 1) sub += ' \u00b7 Page ' + (this.page + 1) + ' of ' + pages;
    this.subtitle(sub);

    /* v1.7.0: Quit sits at the upper left, as on every
       screen now (mock 51). */
    this.content.addChild(this.quitButton(36));

    /* The Config button — "Config", not "Configure" —
       bottom left (v1.7.0, mock 51; it sat top-right
       in v1.6.0). It opens the setup for eyes that
       change by themselves on holidays, birthdays
       and custom events. v1.8.0 (mock 66): the button
       is the action green GOOD now, like "+ Loop" /
       "Custom" / "+ Event" — it is a button that
       does something. */
    this.content.addChild(this.button(185, 648, 290, 84, GOOD, 'Config', function () {
      self.showConfigure();
    }, { fontSize: 36 }));

    const start = this.page * PAGE_SIZE;
    const cells = this.entries.slice(start, start + PAGE_SIZE);
    cells.forEach(function (entry, i) {
      const cx = GRID_X[i % 3];
      const cy = GRID_Y[Math.floor(i / 3)];
      /* One bad cell must not abort the rest of the page
         (v1.2.5): if a cell fails to build, put a plain fallback
         cell in its place and carry on — the Back/Quit/Next
         buttons below are added either way. */
      let cell = null;
      try { cell = self.iconCell(entry, cx, cy, null); } catch (e) { cell = null; }
      if (!cell) {
        try { cell = self.fallbackCell(entry, cx, cy, null); } catch (e2) { cell = null; }
      }
      if (cell) self.content.addChild(cell);
    });

    /* v1.7.0: Prev and Next at the bottom right, next
       to each other (mock 51) — the bottom-centre Quit
       and the "Back"-labelled Prev are gone. */
    const prevFn = this.page > 0 ? function () { self.page--; self.showPicker(); } : null;
    const nextFn = this.page < pages - 1 ? function () { self.page++; self.showPicker(); } : null;
    this.pagerPair(830, 1110, 648, 260, 84, prevFn, nextFn);
  }

  /*
   * Fallback cell (v1.2.5): the plainest possible tappable cell —
   * a black disc, the theme's first letter, its name beside it.
   * Used only if iconCell() itself throws for an entry, so that
   * entry stays visible and tappable and the page (and its
   * navigation buttons) still renders in full.
   */
  /* The "✓ on now" line (v1.6.0 placement): under the NAME,
     beside the active eye — the name sits to the right of the
     circle now, so the line goes under it, clear of the row
     below. lineCount is the wrapped name's line count. */
  onNowText(lineCount) {
    /* v1.6.1: at the approved mock's size (24, was 19),
       sitting just under the name's last line, as in
       mock 28. */
    const t = text('\u2713 on now', 24, GOLD, { font: FONT_BODY, weight: 'normal' });
    t.anchor.set(0, 0.5);
    t.position.set(NAME_X, lineCount * 16 + 12);
    return t;
  }

  /* The name beside a grid circle (v1.6.0): wrapped inside
     its column at NAME_W, left-aligned at NAME_X from the
     circle's centre, vertically centred on the circle.
     Returns the wrapped line count (for the on-now line). */
  nameBeside(c, name) {
    const lines = wrapLines(name, 26, NAME_W);
    const label = text(lines.join('\n'), 26, CREAM,
      { font: FONT_BODY, weight: 'normal', align: 'left', lineHeight: 32 });
    label.anchor.set(0, 0.5);
    label.position.set(NAME_X, 0);
    fitText(label, NAME_W);
    c.addChild(label);
    return lines.length;
  }

  fallbackCell(entry, cx, cy, tapFn) {
    const self = this;
    const c = new PIXI.Container();
    c.position.set(cx, cy);
    const disc = new PIXI.Graphics();
    disc.beginFill(0x000000); disc.drawCircle(0, 0, ICON_R); disc.endFill();
    c.addChild(disc);
    const letter = text(String(entry.name || '?').replace(/^(the|a|an)\s+/i, '').charAt(0).toUpperCase() || '?',
      58, CREAM, {});
    letter.position.set(0, 0);
    c.addChild(letter);
    const ring = new PIXI.Graphics();
    if (entry.active) { ring.lineStyle(6, GOLD, 1); } else { ring.lineStyle(3, 0xEAD9FB, 0.65); }
    ring.drawCircle(0, 0, ICON_R);
    c.addChild(ring);
    const lines = this.nameBeside(c, String(entry.name || ''));
    if (entry.active) c.addChild(this.onNowText(lines));
    c.hitArea = new PIXI.Rectangle(-(ICON_R + 8), -(ICON_R + 12), 400, 2 * ICON_R + 24);
    c.interactive = true; c.buttonMode = true;
    c.on('pointerdown', function () { c.scale.set(0.96, 0.96); });
    c.on('pointerup', function () { c.scale.set(1, 1); });
    c.on('pointerupoutside', function () { c.scale.set(1, 1); });
    c.on('pointertap', function () { if (tapFn) tapFn(entry); else self.pick(entry); });
    return c;
  }

  /*
   * One grid cell: a round icon (black disc, the theme's eye
   * picture clipped to the circle, a ring — gold for the theme
   * that is on now) with the theme's name to its RIGHT
   * (v1.6.0). The stock entry is drawn instead of fetched:
   * Jibo's plain white ball on the black disc. A theme whose
   * picture has not arrived yet (or never does) shows its
   * first letter as a placeholder.
   */
  iconCell(entry, cx, cy, tapFn) {
    const self = this;
    const c = new PIXI.Container();
    c.position.set(cx, cy);

    const disc = new PIXI.Graphics();
    disc.beginFill(0x000000); disc.drawCircle(0, 0, ICON_R); disc.endFill();
    c.addChild(disc);

    if (entry.id === null) {
      const ball = new PIXI.Graphics();
      ball.beginFill(0xFFFFFF); ball.drawCircle(0, 0, ICON_R * 0.6); ball.endFill();
      c.addChild(ball);
    } else {
      const letter = text(entry.name.replace(/^(the|a|an)\s+/i, '').charAt(0).toUpperCase() || '?',
        58, CREAM, {});
      letter.position.set(0, 0);
      c.addChild(letter);
      this.fillIcon(entry, c, letter);
    }

    const ring = new PIXI.Graphics();
    if (entry.active) { ring.lineStyle(6, GOLD, 1); } else { ring.lineStyle(3, 0xEAD9FB, 0.65); }
    ring.drawCircle(0, 0, ICON_R);
    c.addChild(ring);

    const lines = this.nameBeside(c, entry.name);
    if (entry.active) c.addChild(this.onNowText(lines));

    c.hitArea = new PIXI.Rectangle(-(ICON_R + 8), -(ICON_R + 12), 400, 2 * ICON_R + 24);
    c.interactive = true; c.buttonMode = true;
    /* Action on 'pointertap' (see button() above): a real touch
       on Jibo's face delivers pointertap; pointerup alone never
       picked anything on the device in v1.2.0–v1.2.2. */
    c.on('pointerdown', function () { c.scale.set(0.96, 0.96); });
    c.on('pointerup', function () { c.scale.set(1, 1); });
    c.on('pointerupoutside', function () { c.scale.set(1, 1); });
    /* tapFn is set only by the configure screens' assign grid,
       where a tap CHOOSES the eyes instead of applying them. */
    c.on('pointertap', function () { if (tapFn) tapFn(entry); else self.pick(entry); });
    return c;
  }

  /* Fetch this theme's picture (once, then cached) and put it in
     its cell. Failures are silent — the placeholder stays.
     radius is the circle the picture fills: the grid's ICON_R,
     or the detail screens' big circle. */
  fillIcon(entry, cell, placeholder, radius) {
    const self = this;
    const r = radius || ICON_R;
    const cached = this.iconCache[entry.id];
    if (cached) { this.placeIcon(cell, placeholder, cached, r); return; }
    beaconTheme.themeIcon(entry.id, function (err, icon) {
      if (err || !icon) return;
      self.iconCache[entry.id] = icon;
      if (self.closed || !cell.parent) return;
      self.placeIcon(cell, placeholder, icon, r);
    });
  }

  placeIcon(cell, placeholder, icon, radius) {
    const r = radius || ICON_R;
    let tex;
    try { tex = PIXI.Texture.fromImage(icon.dataUri); } catch (e) { return; }
    if (icon.banner) {
      /* The banner is 1280x720; the eye sits in it as a 620x620
         square at (330, 50) — the same recipe the theme banners
         are made with. Crop to that square for the icon. */
      tex = new PIXI.Texture(tex.baseTexture,
        new PIXI.Rectangle(330, 50, 620, 620));
    }
    const spr = new PIXI.Sprite(tex);
    spr.anchor.set(0.5, 0.5);
    spr.position.set(0, 0);
    const mask = new PIXI.Graphics();
    mask.beginFill(0xFFFFFF); mask.drawCircle(0, 0, r - 2); mask.endFill();
    cell.addChild(mask);
    spr.mask = mask;
    const size = function () {
      if (!tex.width || !tex.height) return;
      const s = (2 * (r - 2)) / Math.min(tex.width, tex.height);
      spr.scale.set(s, s);
    };
    if (tex.baseTexture.hasLoaded) { size(); } else { tex.baseTexture.once('loaded', size); }
    cell.addChildAt(spr, 1); /* over the disc, under ring + label */
    if (placeholder && placeholder.parent === cell) cell.removeChild(placeholder);
  }

  /* ---------- applying a tap: one tap, straight to the eyes ---------- */
  pick(entry) {
    const self = this;
    if (this.applying || this.closed) return;
    this.applying = true;
    this.showResult(['Putting on: ' + entry.name + '\u2026']);
    beaconTheme.applyThemeById(entry.id, entry.name, function (result) {
      self.applying = false;
      if (self.closed) return;
      if (result.ok) {
        /* One tap is the whole job (v1.2.1, Miraenda's call):
           the eyes are on, so leave — the screen closes and
           Jibo's face shows the new eyes. No second tap, no
           readout to dismiss. A failure keeps the readout, so a
           tap that did not take is never silent. */
        self.showApplied(entry.name);
        return;
      }
      self.showResult(result.lines);
    });
  }

  /* Brief "it's on" beat, then the skill closes by itself. */
  showApplied(name) {
    const self = this;
    this.clearContent();
    this.subtitle('Done');
    this.panel(PANEL_TOP, 274);
    const head = text('\u201c' + name + '\u201d is on', 44, INK, {});
    head.position.set(W / 2, 288);
    this.content.addChild(head);
    const sub = text('Going to the eyes\u2026', 28, DIM, { font: FONT_BODY, weight: 'normal' });
    sub.position.set(W / 2, 356);
    this.content.addChild(sub);
    this.later(function () { self.quitSkill(); }, 1600);
  }

  /* ---------- result readout (v1 style) ---------- */
  showResult(lines, extraLine) {
    const self = this;
    this.clearContent();
    this.subtitle('What BEacon said');
    this.panel(PANEL_TOP, 360);
    const shown = lines.slice(-11);
    if (extraLine) shown.push(extraLine);
    this.logText = text(shown.join('\n'), 25, INK, { font: FONT_BODY, weight: 'normal', align: 'left', wrap: W - 160, lineHeight: 34 });
    this.logText.anchor.set(0, 0);
    /* The lines keep their old inset from the panel
       top: 20px, as when the panel started at 136
       and they started at 156. */
    this.logText.position.set(64, 196);
    this.content.addChild(this.logText);
    /* v1.7.0: Quit at the upper left; "Pick eyes"
       centres the bottom row on its own. */
    this.content.addChild(this.quitButton());
    this.content.addChild(this.button(W / 2, 640, 420, 84, GOOD, 'Pick eyes', function () { self.loadThemes(); }));
  }

  /* ================================================================
   * v1.3.0 — CONFIGURE. The setup for eyes that change by
   * themselves: holidays picked from a list (the calendar
   * works out the dates), birthdays from the loop or by hand
   * (automatic cupcake eyes by gender, overridable), and
   * custom events (a name, a date, chosen eyes). The setup
   * lives in config.js; background.js reads the same file and
   * does the silent switching. Everything below only EDITS
   * the setup — nothing here applies a theme.
   * ================================================================ */

  ensureConfig() {
    if (!this.cfg) this.cfg = config.load();
    return this.cfg;
  }

  saveConfig() { if (this.cfg) config.save(this.cfg); }

  /* v1.8.4: cache the robot's own birthday in the
     setup when a loop answer carries one, so the
     Jibo's Birthday holiday (and its "Falls on"
     line) uses THIS Jibo's date. Best-effort: no
     robot, or no birthday on him, changes nothing. */
  cacheJiboBirthday(people) {
    const found = beaconTheme.jiboBirthdayFromPeople(people);
    if (!found) return;
    const cfg = this.ensureConfig();
    if (!config.sameJiboBirthday(cfg.jiboBirthday, found)) {
      cfg.jiboBirthday = found;
      this.saveConfig();
    }
  }

  /* v1.8.4: ask BEacon for the loop and cache the
     robot's birthday from it (the background does
     the same at every check). Failures are silent —
     the cached date, or the January 31 fallback,
     simply stands. */
  refreshJiboBirthday() {
    const self = this;
    beaconTheme.detectJiboBirthday(function (err, found) {
      if (self.closed || err || !found) return;
      const cfg = self.ensureConfig();
      if (!config.sameJiboBirthday(cfg.jiboBirthday, found)) {
        cfg.jiboBirthday = found;
        self.saveConfig();
      }
    });
  }

  /* The installed themes as picker entries, without None —
     the assign grid never offers the stock look. */
  themesOnly() {
    return this.entries.filter(function (e) { return e && e.id !== null && e.id !== undefined; });
  }

  /* A wide list row, the configure screens' building block.
     textColor is for the peach birthday rows (v1.6.0), whose
     text is dark on the light bar. */
  cfgRow(y, label, color, onTap, textColor) {
    return this.button(W / 2, y, 1040, 84, color, label, onTap,
      { fontSize: 32, textColor: textColor });
  }

  /* Bottom row for the configure screens that do not
     page (v1.7.0): Quit at the upper left, and the
     return button bottom-left at 260x84 — "‹ Back" by
     default; the Configure home passes "Home", with
     no arrow in front of it (Miraenda's rule). */
  cfgBottom(backFn, backLabel) {
    this.content.addChild(this.quitButton());
    this.content.addChild(this.button(170, 648, 260, 84, PURPLE_MID,
      backLabel || '\u2039 Back', backFn));
  }

  /* Paging for the configure lists (v1.7.0): the
     "Page X of Y" line still centres under the
     subtitle, but Prev and Next themselves now sit
     at the bottom right next to each other — each
     list draws them in its own bottom row through
     pagerPair, on its own geometry. (v1.6.0 put the
     pair at the top of the screen; Miraenda moved
     them down.) */
  cfgPageLine(pages) {
    this.pageLine(pages, this.cfgPage);
  }

  /* A simple message screen with a Back button. */
  showMessage(title, lines, backFn) {
    const self = this;
    this.clearContent();
    this.subtitle(title);
    this.panel(PANEL_TOP, 274);
    const body = text(lines.join('\n'), 28, INK, { font: FONT_BODY, weight: 'normal', align: 'center', wrap: W - 200, lineHeight: 40 });
    body.position.set(W / 2, 326);
    this.content.addChild(body);
    /* v1.7.0: Quit at the upper left; Back centres
       the bottom row on its own. */
    this.content.addChild(this.quitButton());
    this.content.addChild(this.button(W / 2, 640, 420, 84, PURPLE_MID, '\u2039 Back', backFn));
  }

  /* ---------- the configure home ---------- */
  showConfigure() {
    const self = this;
    const cfg = this.ensureConfig();
    this.clearContent();
    this.subtitle('Config \u2014 eyes that change by themselves', 34);
    const hCount = Object.keys(cfg.holidays).filter(function (id) {
      return cfg.holidays[id] && cfg.holidays[id].mode !== 'off';
    }).length;
    const status =
      hCount + (hCount === 1 ? ' holiday' : ' holidays') + ' on \u00b7 ' +
      cfg.birthdays.length + (cfg.birthdays.length === 1 ? ' birthday' : ' birthdays') + ' \u00b7 ' +
      cfg.events.length + (cfg.events.length === 1 ? ' custom event' : ' custom events');
    /* v1.7.0 (mock 62): the menu buttons are 620x84 —
       every button is 84 high — and the return button
       says just "Home", no arrow in front of it. This
       screen has no Prev/Next. v1.8.0 (mock 65): the
       three menu buttons are light purple with dark
       ink text. */
    this.content.addChild(this.button(W / 2, 238, 620, 84, LIGHT_PURPLE, 'Holidays', function () {
      self.cfgPage = 0; self.showHolidays();
    }, { textColor: INK }));
    this.content.addChild(this.button(W / 2, 354, 620, 84, LIGHT_PURPLE, 'Birthdays', function () {
      self.cfgPage = 0; self.showBirthdays();
    }, { textColor: INK }));
    this.content.addChild(this.button(W / 2, 470, 620, 84, LIGHT_PURPLE, 'Custom events', function () {
      self.cfgPage = 0; self.showEvents();
    }, { textColor: INK }));
    const st = text(status, 26, GOLD, { font: FONT_BODY, weight: 'normal' });
    st.position.set(W / 2, 562);
    this.content.addChild(st);
    this.cfgBottom(function () { self.showPicker(); }, 'Home');
  }

  /* ---------- holidays ---------- */
  /* The holidays are picked from a grid of CIRCLES, like the
     eye picker (v1.3.2 — Miraenda did not like the
     upper-to-lower button rows), and since v1.6.0 the grid
     uses the picker's layout exactly: the same circles at
     the same size, the same spacing and margins, each
     holiday's name to the RIGHT of its circle, wrapping
     inside its column. Six to a page, the page line in the
     subtitle, Prev / Next in the bottom row. Each circle
     shows the holiday's default eye picture where that
     theme is installed, or the holiday's initials where it
     is not. A holiday that is ON wears a dark green ring
     (the v1.3.2 selected colour); one that is off wears
     the picker's light ring. Tapping a circle opens the
     holiday's screen. */
  showHolidays() {
    const self = this;
    this.ensureConfig();
    this.clearContent();
    const list = config.HOLIDAYS;
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (this.cfgPage > pages - 1) this.cfgPage = pages - 1;
    if (this.cfgPage < 0) this.cfgPage = 0;
    let sub = 'Holidays \u2014 tap one to set it up';
    this.subtitle(sub, 34);
    /* v1.7.0 (mocks 44/45): Quit at the upper left;
       the page line stays centred under the subtitle,
       and Prev/Next move to the bottom row. */
    this.content.addChild(this.quitButton());
    this.cfgPageLine(pages);
    const start = this.cfgPage * PAGE_SIZE;
    list.slice(start, start + PAGE_SIZE).forEach(function (holiday, i) {
      const cx = GRID_X[i % 3];
      /* v1.6.2: this grid alone shifts down 14px —
         its top row all but touched the "Page X of
         Y" line. GRID_Y is shared with the picker
         and the assign grid, which do not move. */
      const cy = GRID_Y[Math.floor(i / 3)] + HOLIDAYS_GRID_Y_OFF;
      /* One bad cell must not abort the rest of the page, as
         in the picker: a failed cell is simply skipped. */
      let cell = null;
      try { cell = self.holidayCell(holiday, cx, cy); } catch (e) { cell = null; }
      if (cell) self.content.addChild(cell);
    });
    /* v1.7.0: the return button says "Back" (it said
       "Config" before), and Prev/Next sit beside it
       at the bottom right. */
    this.content.addChild(this.button(170, 648, 260, 84, PURPLE_MID, '\u2039 Back', function () {
      self.showConfigure();
    }));
    const prevFn = this.cfgPage > 0 ? function () { self.cfgPage--; self.showHolidays(); } : null;
    const nextFn = this.cfgPage < pages - 1 ? function () { self.cfgPage++; self.showHolidays(); } : null;
    this.pagerPair(830, 1110, 648, 260, 84, prevFn, nextFn);
  }

  /* The placeholder for a holiday with no eye set installed:
     the first letters of the name's first two words —
     "CN" for Chinese New Year, "C" for Christmas. */
  holidayInitials(name) {
    const words = String(name || '').split(/\s+/).filter(function (w) { return w.length; });
    let s = '';
    for (let i = 0; i < words.length && i < 2; i++) {
      const ch = words[i].replace(/^[^A-Za-z]+/, '').charAt(0);
      if (ch) s += ch.toUpperCase();
    }
    return s || '?';
  }

  /* One holiday cell: a round icon in the picker's geometry
     and layout (v1.6.0: the name to the RIGHT of the circle,
     wrapped inside its column) — black disc, the default
     eye's picture clipped to the circle when that theme is
     installed (the initials as the placeholder, and as the
     whole picture when it is not), a ring — dark green when
     the holiday is on, the light ring when it is off. The
     tap area is the whole cell, and the action rides on
     'pointertap', as everywhere in this skill. */
  holidayCell(holiday, cx, cy) {
    const self = this;
    const c = new PIXI.Container();
    c.position.set(cx, cy);

    const disc = new PIXI.Graphics();
    disc.beginFill(0x000000); disc.drawCircle(0, 0, ICON_R); disc.endFill();
    c.addChild(disc);

    const initials = this.holidayInitials(holiday.name);
    const letter = text(initials, initials.length > 1 ? 44 : 58, CREAM, {});
    letter.position.set(0, 0);
    c.addChild(letter);
    const match = config.defaultThemeForHoliday(this.entries, holiday, new Date().getFullYear());
    if (match) this.fillIcon(match, c, letter);

    const sel = this.ensureConfig().holidays[holiday.id];
    const selected = !!(sel && sel.mode !== 'off');
    const ring = new PIXI.Graphics();
    if (selected) { ring.lineStyle(6, GOOD, 1); } else { ring.lineStyle(3, 0xEAD9FB, 0.65); }
    ring.drawCircle(0, 0, ICON_R);
    c.addChild(ring);

    this.nameBeside(c, holiday.name);

    c.hitArea = new PIXI.Rectangle(-(ICON_R + 8), -(ICON_R + 12), 400, 2 * ICON_R + 24);
    c.interactive = true; c.buttonMode = true;
    c.on('pointerdown', function () { c.scale.set(0.96, 0.96); });
    c.on('pointerup', function () { c.scale.set(1, 1); });
    c.on('pointerupoutside', function () { c.scale.set(1, 1); });
    c.on('pointertap', function () { self.openHoliday(holiday); });
    return c;
  }

  /* Tapping a holiday opens its screen — whether it is on
     or off. The screen shows the eyes it uses (or would
     use), and its Turn on / Turn off button does the
     selecting (v1.6.0: the first tap no longer selects
     silently — turning on is the button's job, and it
     uses the default eyes by itself). */
  openHoliday(holiday) {
    this.showHolidayEyes(holiday);
  }

  /* ================================================================
   * The detail screens (v1.6.0 layout, Miraenda's design):
   * a holiday's, a birthday's and a custom event's screen
   * share one shape — NO white panel; the eyes in use as a
   * big circle on the LEFT (the theme's own eye picture,
   * its black kept, like the grid icons; the initials when
   * no matching theme is installed), the date and the eyes
   * named in text to the RIGHT of the circle, "Pick
   * different eyes" under that text — left-aligned with
   * it, its bottom lined up with the bottom of the
   * circle — and a bottom row of Back | Turn on/Turn off
   * | Quit at the standard height. There is no "Use
   * default eyes" button anywhere: turning a holiday on
   * uses the default eyes by itself.
   * ================================================================ */

  /* The big eye circle on the left of a detail screen:
     centre (300, 365), radius 160 — the same recipe as a
     grid icon, at the detail size. */
  detailEye(entry, placeholder) {
    const c = new PIXI.Container();
    c.position.set(300, 365);
    const disc = new PIXI.Graphics();
    disc.beginFill(0x000000); disc.drawCircle(0, 0, 160); disc.endFill();
    c.addChild(disc);
    const ph = text(placeholder, 100, CREAM, {});
    ph.position.set(0, 0);
    c.addChild(ph);
    if (entry) this.fillIcon(entry, c, ph, 160);
    this.content.addChild(c);
  }

  /* One left-aligned line of the detail text, at x=540 —
     the text column the circle's right side faces. */
  detailLine(str, y, size) {
    const t = text(str, size || 34, CREAM, { font: FONT_BODY, weight: 'normal', align: 'left' });
    t.anchor.set(0, 0.5);
    t.position.set(540, y);
    fitText(t, W - 540 - 40);
    this.content.addChild(t);
    return t;
  }

  /* The detail screens' bottom row: Back | the on/off
     toggle, all at the standard height 84 — and Quit
     at the upper left (v1.7.0, as on every screen). */
  detailBottom(backFn, toggleLabel, toggleFn) {
    this.content.addChild(this.quitButton(40));
    this.content.addChild(this.button(170, 648, 260, 84, PURPLE_MID, '\u2039 Back', backFn, { fontSize: 40 }));
    this.content.addChild(this.button(W / 2, 648, 290, 84, LIGHT_GREEN, toggleLabel, toggleFn, { fontSize: 40 }));
  }

  showHolidayEyes(holiday) {
    const self = this;
    const cfg = this.ensureConfig();
    const sel = cfg.holidays[holiday.id];
    const on = !!(sel && sel.mode !== 'off');
    this.clearContent();
    this.subtitle(holiday.name, 36);
    const hds = config.holidayDates(holiday.id, new Date().getFullYear(), cfg.jiboBirthday);
    let dateLine = 'The calendar works out the date.';
    if (hds.length > 1) {
      dateLine = 'Falls on ' + fullDate(hds[0]) + ' and ' + fullDate(hds[1]);
    } else if (hds.length === 1) {
      dateLine = 'Falls on ' + fullDate(hds[0]);
    }
    /* The eyes this holiday uses — or would use, when it
       is off: a saved hand pick first, else the default
       eyes (the installed theme named for the holiday). */
    let entry = null, eyesName = null;
    if (sel && sel.themeId) {
      entry = config.entryById(this.entries, sel.themeId);
      eyesName = entry ? entry.name
        : (sel.themeName || 'picked eyes') + ' (not installed)';
    } else {
      entry = config.defaultThemeForHoliday(this.entries, holiday, new Date().getFullYear());
      if (entry) eyesName = entry.name;
    }
    this.detailEye(entry, this.holidayInitials(holiday.name));
    this.detailLine(dateLine, 279, 42);
    this.detailLine(eyesName ? 'Eyes: ' + eyesName : 'Eyes: none installed with this name', 347, 38);
    if (!eyesName) this.detailLine('On the day, nothing will change.', 408, 26);
    /* The choice-state greens, as ever: dark when a hand
       pick is in effect for this holiday, light when the
       default eyes are (or would be) used. */
    const picked = !!(sel && sel.themeId);
    this.content.addChild(this.button(781, 483, 482, 84, picked ? GOOD : LIGHT_GREEN, 'Pick different eyes', function () {
      self.showAssignGrid('Pick eyes for ' + holiday.name, function (entry2) {
        cfg.holidays[holiday.id] = { mode: 'theme', themeId: entry2.id, themeName: entry2.name };
        self.saveConfig();
        self.showHolidayEyes(holiday);
      }, function () { self.showHolidayEyes(holiday); });
    }, { fontSize: 38 }));
    this.detailBottom(function () { self.showHolidays(); },
      on ? 'Turn off' : 'Turn on', function () {
        if (on) {
          /* Turning off keeps a hand pick: the entry stays,
             marked 'off' with its theme, so turning back on
             restores the pick. A default-eyes holiday is
             simply marked off. */
          if (sel.mode === 'theme') { sel.mode = 'off'; }
          else { cfg.holidays[holiday.id] = { mode: 'off' }; }
        } else if (!sel) {
          /* A fresh turn-on uses the default eyes. */
          cfg.holidays[holiday.id] = { mode: 'default' };
        } else {
          /* Back on with whatever was saved for it. */
          sel.mode = sel.themeId ? 'theme' : 'default';
        }
        self.saveConfig();
        self.showHolidayEyes(holiday);
      });
  }

  /* ---------- the assign grid: the picker grid, choosing
     eyes for something instead of putting them on ---------- */
  showAssignGrid(title, onPick, onBack) {
    this.assign = { title: title, onPick: onPick, onBack: onBack, page: 0 };
    this.showAssignPage();
  }

  showAssignPage() {
    const self = this;
    const a = this.assign;
    if (!a) return;
    this.clearContent();
    const entries = this.themesOnly();
    const pages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
    if (a.page > pages - 1) a.page = pages - 1;
    if (a.page < 0) a.page = 0;
    let sub = a.title;
    this.subtitle(sub);
    /* v1.7.0: Quit at the upper left and the page line
       under the subtitle, as everywhere; Prev/Next sit
       in the bottom row (below). (This grid keeps its
       own page in a.page, so its paging is drawn here
       rather than through cfgPageLine.) */
    this.content.addChild(this.quitButton());
    this.pageLine(pages, a.page);
    if (!entries.length) {
      const none = text('No themes are installed.', 30, CREAM, { font: FONT_BODY, weight: 'normal' });
      none.position.set(W / 2, 320);
      this.content.addChild(none);
    }
    const start = a.page * PAGE_SIZE;
    entries.slice(start, start + PAGE_SIZE).forEach(function (entry, i) {
      const cx = GRID_X[i % 3];
      const cy = GRID_Y[Math.floor(i / 3)];
      let cell = null;
      try {
        cell = self.iconCell(entry, cx, cy, function (picked) { a.onPick(picked); });
      } catch (e) { cell = null; }
      if (!cell) {
        try {
          cell = self.fallbackCell(entry, cx, cy, function (picked) { a.onPick(picked); });
        } catch (e2) { cell = null; }
      }
      if (cell) self.content.addChild(cell);
    });
    this.content.addChild(this.button(170, 648, 260, 84, PURPLE_MID, '\u2039 Back', function () {
      const back = a.onBack; self.assign = null; back();
    }));
    const prevFn = a.page > 0 ? function () { a.page--; self.showAssignPage(); } : null;
    const nextFn = a.page < pages - 1 ? function () { a.page++; self.showAssignPage(); } : null;
    this.pagerPair(830, 1110, 648, 260, 84, prevFn, nextFn);
  }

  /* ---------- birthdays ---------- */
  /* What a birthday will wear, in words: the automatic cupcake
     for its gender (resolved against what's installed), or the
     "pick different eyes" override. */
  birthdayEyesText(b) {
    if (b.themeId) {
      const t = config.entryById(this.entries, b.themeId);
      return 'eyes: ' + (t ? t.name : (b.themeName || 'picked eyes') + ' (not installed)');
    }
    const colour = config.birthdayColour(b.gender);
    const t = config.findBirthdayTheme(this.entries, b.gender);
    return t ? 'eyes: ' + t.name + ' (automatic \u2014 ' + colour + ')'
      : 'eyes: ' + colour + ' cupcake (automatic \u2014 not installed)';
  }

  showBirthdays() {
    const self = this;
    const cfg = this.ensureConfig();
    this.clearContent();
    this.subtitle('Birthdays \u2014 eyes change on their day', 34);
    const list = cfg.birthdays;
    if (!list.length) {
      const none = text('No birthdays yet.\nAdd one from Jibo\u2019s loop, or by hand.', 28, CREAM,
        { font: FONT_BODY, weight: 'normal', lineHeight: 40 });
      none.position.set(W / 2, 300);
      this.content.addChild(none);
    }
    const pages = Math.max(1, Math.ceil(list.length / 4));
    if (this.cfgPage > pages - 1) this.cfgPage = pages - 1;
    if (this.cfgPage < 0) this.cfgPage = 0;
    /* v1.7.0 (mock 61): Quit at the upper left; the
       page line stays under the subtitle and Prev/Next
       move into the bottom row. */
    this.content.addChild(this.quitButton());
    this.cfgPageLine(pages);
    /* v1.6.0: the rows are PEACH with dark text — dark
       purple rows on the dark purple background did not
       work. v1.6.2 moved both starts down 14px;
       v1.7.0 moves them back up 14px (Miraenda: the
       bars sat too close to the bottom buttons) — the
       first row now centres at 248 when the list
       pages, 196 on a single page. */
    const rowY = pages > 1 ? 248 : 196;
    list.slice(this.cfgPage * 4, this.cfgPage * 4 + 4).forEach(function (b, i) {
      const label = b.name + ' - ' + config.formatDay(b.month, b.day) + ' - ' + self.birthdayEyesText(b);
      self.content.addChild(self.cfgRow(rowY + i * 96, label, PEACH, function () {
        self.showBirthdayDetail(b);
      }, INK));
    });
    /* v1.7.0 (mock 61): five buttons across the bottom
       at 200x84 — Back | "+ Loop" | "Custom" | Prev |
       Next. The Add buttons are renamed, not changed:
       "+ Loop" adds from Jibo's loop, "Custom" adds
       by hand. */
    this.content.addChild(this.button(140, 648, 200, 84, PURPLE_MID, '\u2039 Back', function () {
      self.showConfigure();
    }));
    this.content.addChild(this.button(390, 648, 200, 84, GOOD, '+ Loop', function () {
      self.showLoopPeople();
    }, { fontSize: 36 }));
    this.content.addChild(this.button(640, 648, 200, 84, GOOD, 'Custom', function () {
      self.startAddBirthday();
    }, { fontSize: 36 }));
    const prevFn = this.cfgPage > 0 ? function () { self.cfgPage--; self.showBirthdays(); } : null;
    const nextFn = this.cfgPage < pages - 1 ? function () { self.cfgPage++; self.showBirthdays(); } : null;
    this.pagerPair(890, 1140, 648, 200, 84, prevFn, nextFn);
  }

  showBirthdayDetail(b) {
    const self = this;
    const cfg = this.ensureConfig();
    this.clearContent();
    this.subtitle(b.name + '\u2019s birthday', 36);
    /* v1.6.0 detail layout, the holiday screen's shape:
       the eyes in use as the big circle on the left — the
       hand-picked eyes when there is an override, else the
       automatic cupcake for the person's gender — and the
       date and eyes in text to its right. The two choice
       buttons stack in the text column: "Use automatic
       eyes" above "Pick different eyes", whose bottom
       lines up with the bottom of the circle. A birthday
       has no off state of its own — being on the list is
       being on — so the bottom row's toggle is "Turn
       off", which takes the birthday off the list (what
       "Remove" did before). */
    const entry = b.themeId
      ? config.entryById(this.entries, b.themeId)
      : config.findBirthdayTheme(this.entries, b.gender);
    this.detailEye(entry, String(b.name || '?').charAt(0).toUpperCase() || '?');
    this.detailLine('Falls on ' + fullDate({ month: b.month, day: b.day }), 252, 32);
    this.detailLine('Eyes: ' + this.birthdayEyesText(b).replace(/^eyes: /, ''), 312, 32);
    /* The choice-state greens, as on the holiday screen:
       the choice that is on is DARK green, the other is
       LIGHT green. "Use automatic eyes" stays untappable
       while automatic is already the choice — shown dark,
       so it reads as the current state rather than as
       broken. */
    if (b.themeId) {
      this.content.addChild(this.button(781, 391, 482, 84, LIGHT_GREEN, 'Use automatic eyes', function () {
        b.themeId = null; b.themeName = null;
        self.saveConfig();
        self.showBirthdayDetail(b);
      }, { fontSize: 38 }));
    } else {
      this.content.addChild(this.button(781, 391, 482, 84, GOOD, 'Use automatic eyes', null, { fontSize: 38 }));
    }
    this.content.addChild(this.button(781, 483, 482, 84, b.themeId ? GOOD : LIGHT_GREEN, 'Pick different eyes', function () {
      self.showAssignGrid('Pick eyes for ' + b.name, function (entry2) {
        b.themeId = entry2.id; b.themeName = entry2.name;
        self.saveConfig();
        self.showBirthdayDetail(b);
      }, function () { self.showBirthdayDetail(b); });
    }, { fontSize: 38 }));
    this.detailBottom(function () { self.showBirthdays(); }, 'Turn off', function () {
      const i = cfg.birthdays.indexOf(b);
      if (i >= 0) cfg.birthdays.splice(i, 1);
      self.saveConfig();
      self.showBirthdays();
    });
  }

  /* Adding from the loop: BEacon's people, with their
     birthdays and genders. A person with no birthday set in
     the loop can't be added (BEacon's add-person flow doesn't
     set one) — their row says so and doesn't tap. */
  showLoopPeople() {
    const self = this;
    const cfg = this.ensureConfig();
    this.clearContent();
    this.subtitle('Jibo\u2019s loop \u2014 tap a person to add their birthday');
    const msg = text('Asking BEacon for the loop\u2026', 30, CREAM, { font: FONT_BODY, weight: 'normal' });
    msg.position.set(W / 2, 300);
    this.content.addChild(msg);
    beaconTheme.listPeople(function (err, people) {
      if (self.closed) return;
      if (err) {
        self.showMessage('Something went wrong',
          ['Holiday Eyes could not get the loop from BEacon.', String(err.message || err)],
          function () { self.showBirthdays(); });
        return;
      }
      self.people = people;
      self.cacheJiboBirthday(people);
      self.cfgPage = 0;
      self.showLoopPeoplePage();
    });
  }

  showLoopPeoplePage() {
    const self = this;
    const cfg = this.ensureConfig();
    this.clearContent();
    this.subtitle('Jibo\u2019s loop \u2014 tap a person to add their birthday', 34);
    const people = this.people || [];
    if (!people.length) {
      const none = text('The loop is empty.', 28, CREAM, { font: FONT_BODY, weight: 'normal' });
      none.position.set(W / 2, 300);
      this.content.addChild(none);
    }
    const pages = Math.max(1, Math.ceil(people.length / 4));
    if (this.cfgPage > pages - 1) this.cfgPage = pages - 1;
    if (this.cfgPage < 0) this.cfgPage = 0;
    /* v1.7.0: Quit at the upper left, the page line
       under the subtitle, Prev/Next in the bottom row
       (below) — the rows themselves do not move. */
    this.content.addChild(this.quitButton());
    this.cfgPageLine(pages);
    const rowY = pages > 1 ? 248 : 196;
    people.slice(this.cfgPage * 4, this.cfgPage * 4 + 4).forEach(function (p, i) {
      const added = cfg.birthdays.some(function (b) {
        return b.source === 'loop' && b.personId !== null && p.id !== null &&
          String(b.personId) === String(p.id);
      });
      let label, color, tap = null;
      if (!p.birthday) {
        label = p.name + ' \u2014 no birthday set in the loop';
        color = GREY;
      } else if (added) {
        label = p.name + ' \u2014 ' + config.formatDay(p.birthday.month, p.birthday.day) + ' \u00b7 added \u2713';
        color = GREY;
      } else {
        label = p.name + ' \u2014 ' + config.formatDay(p.birthday.month, p.birthday.day);
        color = PURPLE;
        tap = function () {
          cfg.birthdays.push({
            id: config.newId('b'), name: p.name,
            month: p.birthday.month, day: p.birthday.day,
            gender: p.gender, source: 'loop', personId: p.id,
            themeId: null, themeName: null
          });
          self.saveConfig();
          self.showBirthdays();
        };
      }
      self.content.addChild(self.cfgRow(rowY + i * 96, label, color, tap));
    });
    /* v1.7.0: the Birthdays bottom row's shape, minus
       its Add buttons — Back at the left, Prev/Next
       at the bottom right (Quit is at the top left,
       added above). */
    this.content.addChild(this.button(140, 648, 200, 84, PURPLE_MID, '\u2039 Back', function () {
      self.showBirthdays();
    }));
    const prevFn = this.cfgPage > 0 ? function () { self.cfgPage--; self.showLoopPeoplePage(); } : null;
    const nextFn = this.cfgPage < pages - 1 ? function () { self.cfgPage++; self.showLoopPeoplePage(); } : null;
    this.pagerPair(890, 1140, 648, 200, 84, prevFn, nextFn);
  }

  /* ---------- adding by hand: name, date, gender ---------- */
  startAddBirthday() {
    const self = this;
    this.form = { kind: 'birthday', name: '', year: null, month: null, day: null, gender: null };
    this.showKeyboard('Whose birthday?', '', function (name) {
      self.form.name = name;
      self.showDateStep('month');
    });
  }

  finishAddBirthday() {
    const cfg = this.ensureConfig();
    const f = this.form;
    cfg.birthdays.push({
      id: config.newId('b'), name: f.name, month: f.month, day: f.day,
      gender: f.gender, source: 'hand', personId: null,
      themeId: null, themeName: null
    });
    this.form = null;
    this.saveConfig();
    this.showBirthdays();
  }

  /* Girl / boy / no gender — the cupcake colour follows. */
  showGenderPick() {
    const self = this;
    this.clearContent();
    this.subtitle('For the birthday cupcake colours');
    const choices = [
      ['Girl \u2014 pink eyes', 'female'],
      ['Boy \u2014 blue eyes', 'male'],
      ['No gender \u2014 green eyes', null]
    ];
    choices.forEach(function (choice, i) {
      /* v1.7.0: 84 high, like every button (was 96). */
      self.content.addChild(self.button(W / 2, 238 + i * 116, 620, 84, PURPLE, choice[0], function () {
        self.form.gender = choice[1];
        self.finishAddBirthday();
      }));
    });
    this.cfgBottom(function () { self.form = null; self.showBirthdays(); });
  }

  /* ---------- custom events ---------- */
  showEvents() {
    const self = this;
    const cfg = this.ensureConfig();
    this.clearContent();
    this.subtitle('Custom events \u2014 a name, a date, chosen eyes', 34);
    const list = cfg.events;
    if (!list.length) {
      const none = text('No custom events yet.', 28, CREAM, { font: FONT_BODY, weight: 'normal' });
      none.position.set(W / 2, 300);
      this.content.addChild(none);
    }
    const pages = Math.max(1, Math.ceil(list.length / 4));
    if (this.cfgPage > pages - 1) this.cfgPage = pages - 1;
    if (this.cfgPage < 0) this.cfgPage = 0;
    /* v1.7.0 (mock 60): Quit at the upper left; the
       page line stays under the subtitle and Prev/Next
       move into the bottom row. */
    this.content.addChild(this.quitButton());
    this.cfgPageLine(pages);
    /* v1.6.2: the same 14px move down as the
       Birthdays list — the first row sat too close
       to the subtitle here too. (The rows do not
       move in v1.7.0.) */
    const rowY = pages > 1 ? 262 : 210;
    list.slice(this.cfgPage * 4, this.cfgPage * 4 + 4).forEach(function (e, i) {
      const t = config.entryById(self.entries, e.themeId);
      const label = e.name + ' \u2014 ' + config.formatDay(e.month, e.day) + ', ' + e.year +
        ' \u00b7 eyes: ' + (t ? t.name : (e.themeName || 'picked eyes') + ' (not installed)');
      /* v1.8.0 (mock 63): the event rows are light
         blue — Miraenda's website blue — with dark
         ink text. The Birthdays rows stay peach. */
      self.content.addChild(self.cfgRow(rowY + i * 96, label, LIGHT_BLUE, function () {
        self.showEventDetail(e);
      }, INK));
    });
    /* v1.7.0 (mock 60): this screen's bottom row is
       the deliberate exception — four buttons 260
       wide and 96 high, centred at y=630: Back |
       "+ Event" | Prev | Next. Prev and Next are
       ALWAYS here, even on a single page (greyed
       when they do not apply). */
    this.content.addChild(this.button(170, 630, 260, 96, PURPLE_MID, '\u2039 Back', function () {
      self.showConfigure();
    }, { fontSize: 36 }));
    this.content.addChild(this.button(483, 630, 260, 96, GOOD, '+ Event', function () {
      self.startAddEvent();
    }, { fontSize: 36 }));
    const prevFn = this.cfgPage > 0 ? function () { self.cfgPage--; self.showEvents(); } : null;
    const nextFn = this.cfgPage < pages - 1 ? function () { self.cfgPage++; self.showEvents(); } : null;
    this.pagerPair(796, 1109, 630, 260, 96, prevFn, nextFn);
  }

  showEventDetail(e) {
    const self = this;
    const cfg = this.ensureConfig();
    this.clearContent();
    this.subtitle(e.name, 36);
    /* v1.6.0 detail layout, the holiday screen's shape:
       the event's eyes as the big circle on the left, its
       date and eyes in text to the right, "Pick different
       eyes" under the text. An event's eyes are always
       eyes picked by hand, so that button renders DARK
       green — it stands for the current choice, as its
       "Change eyes" did before. An event has no off
       state of its own — being on the list is being on —
       so the bottom row's toggle is "Turn off", which
       takes the event off the list (what "Remove" did
       before). */
    const t = config.entryById(this.entries, e.themeId);
    this.detailEye(t, String(e.name || '?').charAt(0).toUpperCase() || '?');
    this.detailLine('Falls on ' + fullDate({ month: e.month, day: e.day }) + ', ' + e.year, 279, 42);
    this.detailLine('Eyes: ' + (t ? t.name : (e.themeName || 'picked eyes') + ' (not installed)'), 347, 38);
    this.content.addChild(this.button(781, 483, 482, 84, GOOD, 'Pick different eyes', function () {
      self.showAssignGrid('Pick eyes for ' + e.name, function (entry) {
        e.themeId = entry.id; e.themeName = entry.name;
        self.saveConfig();
        self.showEventDetail(e);
      }, function () { self.showEventDetail(e); });
    }, { fontSize: 38 }));
    this.detailBottom(function () { self.showEvents(); }, 'Turn off', function () {
      const i = cfg.events.indexOf(e);
      if (i >= 0) cfg.events.splice(i, 1);
      self.saveConfig();
      self.showEvents();
    });
  }

  startAddEvent() {
    const self = this;
    this.form = { kind: 'event', name: '', year: null, month: null, day: null, gender: null };
    this.showKeyboard('Name the event', '', function (name) {
      self.form.name = name;
      self.showDateStep('year');
    });
  }

  finishAddEvent(entry) {
    const cfg = this.ensureConfig();
    const f = this.form;
    cfg.events.push({
      id: config.newId('e'), name: f.name,
      year: f.year, month: f.month, day: f.day,
      themeId: entry.id, themeName: entry.name
    });
    this.form = null;
    this.saveConfig();
    this.cfgPage = 0;
    this.showEvents();
  }

  /* ---------- the date steps: year, month, day grids ---------- */
  showDateStep(step) {
    const self = this;
    const f = this.form;
    if (!f) return;
    f.step = step;
    this.clearContent();
    const backFn = function () {
      self.form = null;
      if (f.kind === 'event') self.showEvents(); else self.showBirthdays();
    };
    if (step === 'year') {
      this.subtitle('Which year?');
      const thisYear = new Date().getFullYear();
      for (let i = 0; i < 6; i++) {
        const year = thisYear + i;
        const cx = 270 + (i % 3) * 370;
        const cy = 280 + Math.floor(i / 3) * 120;
        this.content.addChild(this.button(cx, cy, 320, 84, PURPLE, String(year), function () {
          f.year = year;
          self.showDateStep('month');
        }));
      }
    } else if (step === 'month') {
      this.subtitle(f.kind === 'event' ? 'Which month?' : 'Which month is the birthday?');
      for (let m = 1; m <= 12; m++) {
        const cx = 200 + ((m - 1) % 4) * 293;
        const cy = 250 + Math.floor((m - 1) / 4) * 110;
        this.content.addChild(this.button(cx, cy, 260, 84, PURPLE, config.MONTH_SHORT[m - 1], (function (mm) {
          return function () { f.month = mm; self.showDateStep('day'); };
        })(m)));
      }
    } else {
      this.subtitle('Which day?');
      /* Birthdays may fall on Feb 29; events use their real year. */
      const year = f.kind === 'event' ? (f.year || new Date().getFullYear()) : 2028;
      const days = [31, (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 29 : 28,
        31, 30, 31, 30, 31, 31, 30, 31, 30, 31][f.month - 1];
      for (let d = 1; d <= days; d++) {
        const cx = 110 + ((d - 1) % 8) * 151;
        const cy = 232 + Math.floor((d - 1) / 8) * 100;
        this.content.addChild(this.button(cx, cy, 134, 84, PURPLE, String(d), (function (dd) {
          return function () {
            f.day = dd;
            if (f.kind === 'event') {
              self.showAssignGrid('Pick eyes for ' + f.name, function (entry) {
                self.finishAddEvent(entry);
              }, backFn);
            } else {
              self.showGenderPick();
            }
          };
        })(d)));
      }
    }
    this.cfgBottom(backFn);
  }

  /* ---------- the on-screen keyboard (the Go with the Flow
     pattern: an entry box over QWERTY rows, Del and Space) --- */
  showKeyboard(title, initial, onDone) {
    this.kb = { title: title, text: initial || '', onDone: onDone };
    this.renderKeyboard();
  }

  renderKeyboard() {
    const self = this;
    const kb = this.kb;
    if (!kb) return;
    this.clearContent();
    this.subtitle(kb.title);
    const box = new PIXI.Graphics();
    box.beginFill(BG); box.drawRoundedRect(240, 132, 800, 84, 14); box.endFill();
    this.content.addChild(box);
    const entry = text(kb.text || ' ', 36, INK, { font: FONT_BODY, weight: 'normal' });
    entry.position.set(W / 2, 174);
    this.content.addChild(entry);

    /* v1.6.0: the keys are full-height buttons now (84,
       like every button) and wider to match — the rows
       spread to fill the room between the entry box and
       the bottom row. */
    function key(cx, cy, w, label, value) {
      return self.button(cx, cy, w, 84, PURPLE_MID, label, function () {
        if (value === 'DEL') { kb.text = kb.text.slice(0, -1); }
        else if (kb.text.length < 30) {
          let v = value;
          /* Letters come out capitalised only where a name
             would: at the start, or after a space or hyphen. */
          if (/^[A-Z]$/.test(v)) {
            const t = kb.text;
            v = (t.length === 0 || /[\s\u2019-]$/.test(t)) ? v : v.toLowerCase();
          }
          kb.text += v;
        }
        self.renderKeyboard();
      }, { fontSize: 34 });
    }
    const rows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
    rows.forEach(function (rowStr, r) {
      const y = 262 + r * 92;
      const letters = rowStr.split('');
      const extras = r === 2 ? 2 : 0; /* Del and ' on the last row */
      const totalW = (letters.length + extras) * 108 - 8;
      let cx = W / 2 - totalW / 2 + 50;
      letters.forEach(function (ch) {
        self.content.addChild(key(cx, y, 100, ch, ch));
        cx += 108;
      });
      if (r === 2) {
        self.content.addChild(key(cx, y, 100, '\u2019', '\u2019'));
        cx += 108;
        self.content.addChild(key(cx, y, 100, 'Del', 'DEL'));
      }
    });
    this.content.addChild(key(W / 2, 540, 340, 'Space', ' '));
    this.content.addChild(this.button(420, 648, 420, 84, GREY, 'Cancel', function () {
      const kind = self.form && self.form.kind;
      self.kb = null;
      self.form = null;
      if (kind === 'event') self.showEvents(); else self.showBirthdays();
    }));
    const doneTap = kb.text.trim().length ? function () {
      const value = kb.text.trim();
      const done = kb.onDone;
      self.kb = null;
      done(value);
    } : null;
    this.content.addChild(this.button(860, 648, 420, 84, doneTap ? GOOD : GREY, 'Done', doneTap));
  }

  /* ---------- BEacon trouble, shown plainly ---------- */
  showError(message) {
    const self = this;
    this.clearContent();
    this.subtitle('Something went wrong');
    this.panel(PANEL_TOP, 360);
    const head = text('Holiday Eyes could not reach BEacon.', 30, BAD, {});
    /* The heading keeps its old inset from the panel
       top: 54px, as when the panel started at 136
       and it sat at 190. */
    head.position.set(W / 2, 230);
    this.content.addChild(head);
    const body = text(String(message), 26, INK, { font: FONT_BODY, weight: 'normal', wrap: W - 200, lineHeight: 36 });
    body.position.set(W / 2, 360);
    this.content.addChild(body);
    const hint = text('BEacon is Jibo\u2019s own control panel. If it is not running,\nno theme can be changed.', 24, DIM, { font: FONT_BODY, weight: 'normal', lineHeight: 32 });
    hint.position.set(W / 2, 490);
    this.content.addChild(hint);
    /* v1.7.0: Quit at the upper left; "Try again"
       centres the bottom row on its own. */
    this.content.addChild(this.quitButton());
    this.content.addChild(this.button(W / 2, 640, 420, 84, GOOD, 'Try again', function () { self.loadThemes(); }));
  }
}

module.exports = HolidayEyes;
