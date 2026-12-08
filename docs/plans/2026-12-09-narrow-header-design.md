# Keep flight controls inside a narrow viewport

The December8 report capture suggested clipping. An actual Android16/API36 run of immutable APK15 at logical320px confirms the English language selector reaches328.33px in active play. In the result view, the document/inner width grows to328px, so testing against innerWidth alone incorrectly reports a fit. Home already fits with40px-wide,44px-high icon controls.

Keep the illustrated single-row header and its existing recognizable controls. Retain the existing40–44px icon widths and44px target height below381px, reduce the nav gap from7px to4px and the header gap from10px to8px. Allow the language control to shrink within remaining space and make it a44px-high target with12px text. Preserve the brand size, selected language, native picker, RTL, keyboard focus and existing desktop layout.

Alternatives considered: hiding a control would reduce access to help/log/sound; wrapping to two rows would shift the active flight HUD and introduce new safe-area interactions. Consistent flex sizing fixes the measured collision with a small CSS-only change, served by Cloudflare with no backend migration.

Acceptance uses the actual client/visual viewport rather than an expanded innerWidth. Check home, active flight and completed report at320px, then localized reports including Arabic and long language names. Verify each button and language selector stays inside the viewport and retains its target height; keep active input and clocks, native sharing, offline history, readable home actions and normal wider screens. Preserve public/uploaded15 and14. Build1.0.13/code16 for the changed native runtime; iOS distribution still needs actual native acceptance.
