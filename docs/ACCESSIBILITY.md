# Accessibility verification

The Playwright/axe test audits login, dashboard, three search pages, three create forms, three detail pages and the 404 page. Raw results are in accessibility-before.json and accessibility-after.json. The baseline report records its Git commit. Axe reports rule violations rather than a Lighthouse 0-100 score.

The baseline has 47 page/rule violations across 11 pages. The updated application has zero detected violations across 12 pages under WCAG 2 A/AA, WCAG 2.1 A/AA and axe best-practice checks.

Changes include document language, a single main landmark, labeled search controls, descriptive table captions/headers, accessible registration selection, readable contrast, keyboard-activated rows, sorting buttons, a skip link and visible focus. The third-party registration picker was replaced with a native multiple select after its closed dropdown referenced a missing ARIA target.

Unit tests check modal focus trapping, Escape cancellation and focus restoration. Browser tests check keyboard row activation, cancellation without deletion, mobile navigation and horizontal overflow at 375px. Chart data also appears in accessible tables.

Manual screen-reader testing, a full assistive-technology matrix and every native browser/operating-system combination remain unverified. Automated axe results are not a claim of complete accessibility conformance.
