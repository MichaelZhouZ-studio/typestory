# UI Atoms & Legacy Audit (v0.1.2 P0-4 / P0-4B)

This file is the single registry for reusable UI/command atoms and for the
"forward audit" of every button shipped so far. Two rules govern it:

1. **Atom-first**: any new button / dropdown / popover / panel must first look up
   this registry (all legally introduced base + reference sources) and attach to
   an existing atom or API. Writing a second equivalent UI is forbidden.
2. **Forward audit**: every round re-audits already-shipped controls, not only
   the new ones.

License layers (route consensus #5):

| Layer | Source | What may be used |
|---|---|---|
| Base (MIT, vendored) | Tylina v0.15.2 (`@tylina/editor`, `@tylina/editor-host`) | UI atoms + pure syntax transforms may be extracted / reused directly |
| Base runtime (Apache-2.0) | Tinymist (`tinymist.getResources`) | command / resource APIs |
| Read-only references | `Explosion-Scratch/typst-wysiwyg` (no LICENSE), `flatflax` (GPL-3.0), `Texpile` / `PPTist` (AGPL-3.0), Typewave (commercial), Word help/screenshots | ideas, capability lists and layout paradigms only — **no code, no assets** |

## 1. Registered atoms

| Atom | Source / license | Location | Input | Output | Attached at | Status |
|---|---|---|---|---|---|---|
| `TextColorControl` (`documentTextColorPopover`) | Tylina (MIT), extracted from `selection-toolbar.tsx` in v0.1.2 | `packages/editor/src/document/text-color-control.tsx` | `contextKey`, `labels`, `onColor` | hex color string | Selection toolbar + Ribbon 字体颜色 button (`ts-cmd-text-color`) | **Reused** (single picker implementation) |
| `TEXT_COLOR_SWATCHES` palette | Tylina (MIT) | same file | — | swatch list | inside `TextColorControl` | Reused |
| `normalizeFontResource` / `FontFamily` | Tylina (MIT) | `packages/editor/src/fonts/model.ts` | `tinymist.getResources('/fonts')` payload | sorted `FontFamily[]` | Font browser modal + Ribbon 字体 dropdown data source | **Reused** (single normalizer) |
| `tinymist.getResources('/fonts')` | Tinymist (Apache-2.0) | `source-editor/language-service/session.ts` → `FontBrowserModal`, `use-typestory-ribbon.ts` | `['/fonts']` | font resource JSON | Ribbon font dropdown EnumSource | **Reused** |
| `executeSyncedCommand` | Tylina (MIT) | `source-editor/language-service/session.ts` | workspace, document, command | response | same | Reused |
| `editorCommands.dispatchUndo/Redo/SelectAll` | Tylina (MIT) | preload bridge | — | command dispatch | Ribbon 剪贴板 group | Reused |
| `unified source command plan` (`preparePureSyntaxCommand` → `validateDocumentSourceCommandCandidate` → `applySourceCommandPlanPreservingSelection`) | TypeStory own (BSL 1.1) | `packages/editor-host/src/typestory-ribbon-syntax.ts`, `use-typestory-ribbon.ts` | Typst source + offsets + command | `SourceCommandPlan` | all Ribbon text/paragraph buttons | Reused |
| `inspectTypstTextContext` | TypeStory own (BSL 1.1) | `typestory-ribbon-syntax.ts` | source + offsets + revision | `TypeStoryRibbonState` (button states read back from source) | every button state | Reused |
| Lucide icon set (ISC, 34 icons) | Lucide v1.98.0 | `apps/desktop/src/renderer/src/assets/icons/lucide/` | icon name | SVG | Ribbon / appearance controls | Reused |
| `FontBrowserModal` | Tylina (MIT) | `packages/editor/src/fonts/ui.tsx` | session | — | existing tool modal (not Ribbon) | Kept as-is; Ribbon does not re-implement it |
| Styling / typography / undo helpers | Tylina | `packages/editor/src/**` | — | — | — | Pending reuse (not attached this round) |

### Not adopted (registry only)

| Candidate | Reason |
|---|---|
| `typst-wysiwyg` `font_collection.go` / `fonts.go` | No LICENSE: idea only — "font collection organised as one normalizer"; not copied. Tylina's `normalizeFontResource` already fulfils this role. |
| `flatflax`, `Texpile`, `PPTist` | GPL-3.0 / AGPL-3.0 — excluded, no code or assets. |
| Typewave | Commercial — excluded. |
| Word / Fluent icon assets | Microsoft trademarks — never used; classic skin uses original tokens only. |

## 2. Legacy Audit (forward audit, P0-4B)

Scope: all controls that are visible and already shipped — the 29 controls of the
v0.1.1 Home tab (clipboard 3, font 3 selects + 8 toggles + color 1, paragraph 4 align + 4 list + 2 spacing selects, style 1 select + 3 heading buttons).
v0.1.0 shell had no visible controls (0 functional buttons).

Verdict key: **A** = attach to existing atom; **B** = fix data source; **C** = self-built required, documented here (no base equivalent); **D** = bug / degraded visual.

| # | Control ID | Original source | Base / reference counterpart | Verdict | Correction | Status |
|---|---|---|---|---|---|---|
| 1 | `ts-cmd-undo` | self-built ribbon button | base `editorCommands.dispatchUndo` (command reused); no base Ribbon button atom | C | Command already reused; presentation kept (base has no Ribbon atom) | Accepted exception |
| 2 | `ts-cmd-redo` | self-built | `dispatchRedo` | C | same | Accepted exception |
| 3 | `ts-cmd-select-all` | self-built | `dispatchSelectAll` | C | same | Accepted exception |
| 4 | `ts-cmd-font-family` | self-built `<select>` + hardcoded 5-font list | `normalizeFontResource` + `tinymist.getResources('/fonts')` | **B (data incomplete)** | Dropdown now fed by FontBook via `TypeStoryRibbonState.fontFamilies`; validation accepts any plausible family name | **Fixed** |
| 5 | `ts-cmd-font-size` | self-built `<select>` | none (base has no ribbon size dropdown) | C | Presentation kept; values are pure `#text(size:)` syntax | Accepted exception |
| 6 | `ts-cmd-font-weight` | self-built `<select>` | none | C | same | Accepted exception |
| 7 | `ts-cmd-bold` | self-built button | base AST command `toggleStrong` + readback | C | Command reused from base | Accepted exception |
| 8 | `ts-cmd-italic` | self-built button | `toggleEmphasis` | C | same | Accepted exception |
| 9 | `ts-cmd-underline` | self-built button | `toggleUnderline` | C | same | Accepted exception |
| 10 | `ts-cmd-strike` | self-built button | `toggleStrikethrough` | C | same | Accepted exception |
| 11 | `ts-cmd-highlight` | self-built button | `toggleHighlight` | C | same | Accepted exception |
| 12 | `ts-cmd-raw` | self-built button | `toggleRaw` | C | same | Accepted exception |
| 13 | `ts-cmd-superscript` | self-built button | `toggleSuperscript` | C | same | Accepted exception |
| 14 | `ts-cmd-subscript` | self-built button | `toggleSubscript` | C | same | Accepted exception |
| 15 | `ts-cmd-text-color` | self-built 6-value `<select>` | base `DocumentTextColorControl` (swatches / palette / hex / RGB / ✓) | **A + D (two pickers)** | Replaced select with the shared `TextColorControl` atom | **Fixed** |
| 16 | `ts-cmd-align-left` | self-built button | `setTextAlign:left` pure syntax | C | no base ribbon atom | Accepted exception |
| 17 | `ts-cmd-align-center` | self-built button | `setTextAlign:center` | C | same | Accepted exception |
| 18 | `ts-cmd-align-right` | self-built button | `setTextAlign:right` | C | same | Accepted exception |
| 19 | `ts-cmd-align-justify` | self-built button | `setTextAlign:justify` | C | same | Accepted exception |
| 20 | `ts-cmd-bullet-list` | self-built button | `setBulletList` | C | same | Accepted exception |
| 21 | `ts-cmd-numbered-list` | self-built button | `setNumberedList` | C | same | Accepted exception |
| 22 | `ts-cmd-indent-increase` | self-built button | dispatch: `indentList` / `indentLines` | C | same | Accepted exception |
| 23 | `ts-cmd-indent-decrease` | self-built button | dispatch: `outdentList` / `outdentLines` | C | same | Accepted exception |
| 24 | `ts-cmd-line-spacing` | self-built `<select>` | `#set par(leading:)` pure syntax | C | same | Accepted exception |
| 25 | `ts-cmd-paragraph-spacing` | self-built `<select>` | `#set par(spacing:)` pure syntax | C | same | Accepted exception |
| 26 | `ts-cmd-style` | self-built `<select>` | AST `setParagraph` / `setHeading1-6` / list commands | C | same | Accepted exception |
| 27 | `ts-cmd-heading-1` | self-built button | `setHeading1` | C | same | Accepted exception |
| 28 | `ts-cmd-heading-2` | self-built button | `setHeading2` | C | same | Accepted exception |
| 29 | `ts-cmd-heading-3` | self-built button | `setHeading3` | C | same | Accepted exception |

### Audit summary

- Controls audited: **29** (+0 from v0.1.0 — skeleton had no visible controls).
- "No reference, generated from scratch, and a base-equivalent atom existed": **1** (`ts-cmd-text-color`) → corrected by attaching `TextColorControl`.
- Data incomplete: **1** (`ts-cmd-font-family` hard-coded 5 families) → corrected by FontBook enumeration via `normalizeFontResource`.
- Remaining self-built controls: **27** — all are Ribbon-strip controls for which Tylina v0.15.2 has no equivalent atom (base is a web-style toolbar, not a Ribbon). They are accepted as documented exceptions until a later round decides whether to introduce a shared Ribbon atom layer.
- Gate: `verify-contracts` asserts the audit table has 29 rows, the color atom is shared, and the font list comes from FontBook.
