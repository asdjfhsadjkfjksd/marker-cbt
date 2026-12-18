# MARKER CBT Workspace Rules

## Tech Stack & Language
- This app uses React + TypeScript + Vite.
- All user-facing UI text, labels, buttons, empty states, and error messages MUST be natural Korean.

## Strict Protected Zones (Read-Only unless explicitly requested)
- Do not modify `src/data/packs/*`, `src/data/questions.ts`, or `src/data/choiceExplanations.ts`.
- Do not modify `BrandLogo.tsx` SVG geometry or `public/favicon.svg`.
- Do not modify any of the 6 `scoringType` grading or subject-fail (과락) formulas.
- Preserve existing `localStorage` key schemas for backward compatibility; always wrap storage access in `try/catch`.

## Design System & Typography Guardrails
- Never hardcode raw hex or Tailwind colors (for example, `bg-red-500` or `text-green-600`) for status/surface styling. Use the project's theme CSS variables: `--bg`, `--card`, `--text`, `--border`, `--card-correct-*`, `--card-wrong-*`, `--choice-*`, and `--badge-*`.
- Enforce `word-break: keep-all; overflow-wrap: break-word;` on Korean prose, and `font-variant-numeric: tabular-nums;` on counters, timers, and scores.
- Reserve `font-mono` strictly for `<code>` and `<pre>`.
- Respect global font scaling (85%–135%) and avoid horizontal overflow on 360px mobile viewports. Use `overflow-x: clip`; never use `overflow-x: hidden` on sticky ancestors.

## Execution & Credit Efficiency
- Do NOT open browser previews or visual browser tools unless explicitly requested.
- Minimize broad workspace greps; inspect only relevant files.
- Before modifying more than 3 files, state a brief 3–5 line plan first.

## Mandatory Verification & Honest Reporting
- Run `npx tsc --noEmit` and `npm run build` after code changes.
- Never claim UI/visual correctness you did not verify. Report modified files with line-level evidence (`git diff --stat` or an exact file list), and note any remaining edge cases honestly.
