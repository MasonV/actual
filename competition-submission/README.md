# Sidebar redesign — competition submission

Entry for the [sidenav design competition](https://actualbudget.org/blog/design-competition-sidenav/). Rebuilds the sidebar around three snap widths (Rail / Compact / Full), a data-driven Transactions widget, collapsible account groups, per-account connection + reconciliation status, and a consolidated Settings destination — fully wired to real app state, no mocked data.

## The problem

Going in, the sidebar had a specific list of issues:

- Only fully collapsible — no option for tweaking width in between
- On-budget and off-budget account groups couldn't be collapsed
- Where to actually go to view transactions was unclear (`All accounts` / `On budget` / `Off budget` — which one?)
- `More` was a catch-all that didn't need to be its own menu
- Two different "Settings" buttons that did the same thing (sidebar `More → Settings` and the budget-name dropdown's `Settings`)

Plus a short wishlist: a configurable widget up top (net worth, money left to budget), and some indicator of whether accounts are fully reconciled.

## What changed

**Three snap widths, not free-resize.** Rail (68px, icon-only) / Compact (216px) / Full (312px). Drag-to-resize still works but snaps to the nearest of the three on release; a footer button and (on desktop/Electron) `Cmd+\` also cycle through them.

**Nav cut to three tiles: Budget / Reports / Settings.** Schedules moved under Transactions (see below) since it's really a subsection of it, not a peer destination.

**Transactions is a data widget, not a link.** Pending / last-30-days / scheduled counts, each deep-linking into a filtered register (or Schedules). Two more stat tiles — Payees and Tags counts — link into their new Settings tabs, so nothing that used to have a sidebar presence lost one.

**Net worth summary widget**, cycleable (click to switch metric: net worth / to-budget / on-budget total), user-configurable in Settings, full visual weight at Full/Compact width, abbreviated at Rail.

**Collapsible on/off-budget groups**, with the group balance total still visible when collapsed. Grouped account rows — including the closed-accounts list — are indented to line up under their group header's collapse chevron, and every balance right-aligns to a common edge.

**Two independent status marks per account:**

- A left dot for bank-sync connection state (green = connected & synced, amber = syncing, red = failed, hollow ring = manual account, no bank link)
- A right glyph for reconciliation state (check = reconciled, amber warning = activity since last reconcile) — backed by a real `last_reconciled` write on the existing reconcile-complete flow, not a stub
- Plus a `n/m synced` count and a "Synced ␣ago" line (which doubles as the resync button) above the account list, and a small wrench hotlink straight into Settings → Bank Sync

**Rail width** carries pinned accounts as icons (drag-to-reorder, same mechanism as full-list reordering) plus group icons that surface the worst status in that group via a corner dot and a flyout on click.

**Settings fully consolidates Payees, Rules, Bank Sync, and Tags** into tabs under one `/settings/*` destination, removing the duplicate Settings entry from the budget-name menu. Old bookmarked URLs (`/payees`, `/rules`, etc.) still resolve directly.

**Closed accounts** get their own collapsed section beneath the groups, with the same row treatment (indentation, right-aligned balance) as the rest of the list.

**Theming & accessibility:** everything is driven by existing theme tokens (light/dark/midnight all work unmodified), with one dark-mode contrast bug found and fixed along the way (a widget label was under WCAG AA at ~2:1 against its own tile background). All new interactive elements are real `<button>`/`Link`/`Menu` primitives with visible focus states, keyboard/Escape-dismissable flyouts.

## Screenshots

**Full width, light theme:**
![Full width, light theme](screenshots/pr-full-light.png)

**Full width, dark theme:**
![Full width, dark theme](screenshots/pr-full-dark.png)

**Compact width, dark theme:**
![Compact width, dark theme](screenshots/pr-compact-dark.png)

**Rail width, dark theme:**
![Rail width, dark theme](screenshots/pr-rail-dark.png)

**Consolidated Settings (Payees / Rules / Bank Sync / Tags tabs):**
![Settings tabs](screenshots/pr-settings-tabs.png)

**Closed accounts** (shown after closing an account — the demo budget ships with none by default):
![Closed accounts](screenshots/pr-closed-accounts.png)

## How this meets the competition's requirements

The brief is explicit that the sidenav has to keep the full set of destinations reachable: _"budget, reports, schedules, payees, rules, settings, and bank sync, alongside the list of accounts (incl. closed)."_ Every one of those is still reachable here, just redistributed instead of flattened into one long list:

| Destination             | Where it lives now                                                    |
| ----------------------- | --------------------------------------------------------------------- |
| Budget                  | Nav tile                                                              |
| Reports                 | Nav tile                                                              |
| Settings                | Nav tile                                                              |
| Schedules               | Transactions widget's "scheduled" stat                                |
| Payees                  | Transactions widget's "payees" stat, and a Settings tab               |
| Rules                   | Settings tab                                                          |
| Bank Sync               | Settings tab, plus a wrench hotlink next to the sync status line      |
| Tags                    | Transactions widget's "tags" stat, and a Settings tab                 |
| Accounts (incl. closed) | Full account list, with a dedicated collapsed Closed accounts section |

Beyond just reachability, it also directly answers the original criticism list point-for-point (variable width instead of collapse-or-nothing, collapsible groups, an unambiguous transactions entry point, no more catch-all `More` menu, one Settings) and both wishlist items (a configurable top widget, a reconciliation indicator).

## Notes / deliberate deviations

- The rail pin slot is accounts-only (not reports/saved filters) and drag-reorderable among already-pinned accounts; pinning happens via right-click or a rail-native picker, unpinning currently requires right-click (not yet available directly from the rail icon).
- Global keyboard shortcuts (including the new `Cmd+\` width-cycle) only fire in the Electron build — that's a pre-existing app constraint (`Platform.isBrowser` early-return in `GlobalKeys.ts`), not something this PR changes.
- VRT (visual regression) snapshots for the new sidebar test file are included, but the many _existing_ whole-page VRT snapshots across the rest of the test suite are now stale (the sidebar is global chrome, so its redesign shows up in nearly every page-level screenshot). Deliberately not bulk-regenerating those here — that's better handled via this repo's `/update-vrt` CI workflow once this is live as a PR.

## What could be added next

- A tooltip on the connection dot explaining what each state means (useful even before any account is actually bank-linked)
- Unpinning an account directly from its rail icon, without needing to switch to Compact/Full and right-click
- Expanding the rail pin slot beyond accounts (e.g. a pinned report or saved filter), which the original design exploration flagged as a natural next step
- More widget metrics to cycle through beyond net worth / to-budget / on-budget total
- Mobile-specific tuning of the same patterns (the redesign is desktop-sidebar-scoped; mobile's bottom nav was intentionally left untouched)
- A real end-to-end smoke test against an actual bank-linked account once a sync server is available, to validate the connection-dot states beyond the demo budget's all-manual accounts
- Full VRT rebaseline across the suite once this lands, via `/update-vrt`
