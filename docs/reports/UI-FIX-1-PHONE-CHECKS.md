# UI-FIX-1 web and phone checks

UNVERIFIED: These are manual acceptance instructions, not a claim that a phone was tested.

## Open the app

1. On the PC, open http://localhost:8081 for web.
2. Connect the phone and PC to the same Wi-Fi.
3. Open Expo Go. Scan the QR code shown by the current Expo server, or open exp://192.168.254.168:8081. This is the PC LAN address found in this session; it can change.
4. Sign in with your existing account. Do not create test records in your real account.
5. If connection fails, check that Expo is still running and the phone can reach the PC. Do not replace the phone backend address with localhost.

Repeat each screen check on WEB and PHONE. Android and iPhone acceptance must be recorded separately.

## Planning tabs

1. Open an existing project. Open Planning.
2. Scroll to the planning navigation tiles.
3. Expect two columns for the six core sections, with Project guide in its own row. The selected tile is purple. The bottom navigation is unchanged.

## Character match

1. Tap Character match.
2. Expect a short subtitle and a catalog-count chip.
3. Type an unmatched name in the search box. Expect No catalog match, an icon and Add pieces myself.
4. Clear the search. Expect existing recommendation cards again. Do not save a selection for this check.

## Attire analysis

1. Tap Attire & materials.
2. Expect one filled Analyze attire button and a quiet Manual entry and component review link.
3. Tap More options. Expect Refresh analysis availability and Choose or replace reference. Tap again to close it.
4. Tap About this analysis to read the longer explanation.
5. If Analyze attire is available, tapping it opens consent. Choose Decline. Do not send a real image in Part 1.
6. Error and success flows were checked with browser stubs only. They remain UNVERIFIED on Expo Go. A stubbed failure should show one friendly card, Try again, Add pieces myself, and a grey code if supplied. Do not trigger a live failure to test it.

## Characters

1. Open Characters from the existing app navigation or Home shortcut.
2. If you have no saved characters, expect No characters yet, a round icon, a sentence and Add My Character.
3. Expect catalog characters below when catalog entries exist. Do not create or delete a character for this check.

## My Items

1. Open My Items from the existing app navigation or Home shortcut.
2. Expect chips above My Inventory, with clear space between them.
3. Scroll the list. Expect equal-height cards, names up to two lines, entry tags and Condition ratings.
4. A usable photo should appear. No photo uses a shirt icon. An unusable saved photo says Photo unavailable.
5. Scroll to the last card. Expect the bottom Log an owned item button below the list, without covering the card.
6. Existing dead blob/file URLs cannot be recovered by a UI fix. Report the affected item; do not change its stored data for this check.

## Materials

1. Open an existing project with confirmed pieces. Tap Attire & materials.
2. Scroll to a piece card. Tap its name to expand it.
3. Expect a plain piece-name title, a confidence chip, and Colors, Material, Tools, Quantity and Price rows.
4. Missing quantity and price stay Unknown. No chosen material says Material: not chosen yet.
5. Tap again to collapse. Repeat on another piece.
6. Recommend approved catalog materials uses the existing catalog. No materials were approved in this work. An empty approved catalog should show its existing empty message.

## Record the result

For each screen record WEB pass/fail and PHONE pass/fail, device/OS, and a screenshot. Phone screenshots belong in docs/evidence/UI-FIX-1/phone/. Browser widths are not proof of native behavior.
