# Figma foundations assets

Source: design file `23gHEhf4ikacM9zOqymcAQ`, foundations node `2:9494`.
Downloaded 2026-11-11 through the exact asset links returned by Figma MCP.

The 19 SVG exports are archived originals. Step 1 does not render navigation,
task-row icons or costume illustrations. They are not imported into production
code; sample costume content is not seeded into the application. No screenshot
is used as a UI asset. Original SVG dimensions are recorded in
`docs/evidence/figma-step1/assets.json`.

`InterVariable.ttf` is Inter v4.1 from the upstream rsms/inter repository,
`docs/font-files/InterVariable.ttf`, with its included SIL Open Font License.
It supplies the same font family used by Figma, not an export of a Figma font.
`src/theme/useComponentFont.ts` uses the already installed expo-font runtime;
system fallback remains available during loading or failure. Native font loading
and variable weight rendering still require Android/iPhone acceptance.
