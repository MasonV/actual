# Actual — sidebar redesign

> **This branch is a competition entry.** It rebuilds Actual's sidebar for the
> [sidenav design competition](https://actualbudget.org/blog/design-competition-sidenav/).
> For the project's normal README, see
> [`master`](https://github.com/actualbudget/actual/blob/master/README.md) —
> everything below describes this branch.

The sidebar is rebuilt around three snap widths (Rail / Compact / Full), a data-driven Transactions widget, collapsible account groups, per-account connection and reconciliation status, and a single consolidated Settings destination. Every count, balance, status mark, and deep link reads live app state — there is no mocked data anywhere in it.

This document covers three things:

1. [**The criticisms this set out to fix**](#1-the-criticisms-this-set-out-to-fix) — the specific complaints the redesign started from, and what each one turned into.
2. [**How this meets the competition's requirements**](#2-how-this-meets-the-competitions-requirements) — destination-by-destination coverage, plus deliberate deviations.
3. [**What this opens up next**](#3-what-this-opens-up-next) — where the new mechanisms lead.

---

## The three widths, in all three themes

Collapsed to expanded, left to right; light, dark and midnight top to bottom. Click any image for full size.

|              | Rail — 68px                                                                           | Compact — 216px                                                                          | Full — 312px                                                                          |
| ------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| **Light**    | <img src="competition-submission/screenshots/sidebar-rail-light.png" height="430">    | <img src="competition-submission/screenshots/sidebar-compact-light.png" height="430">    | <img src="competition-submission/screenshots/sidebar-full-light.png" height="430">    |
| **Dark**     | <img src="competition-submission/screenshots/sidebar-rail-dark.png" height="430">     | <img src="competition-submission/screenshots/sidebar-compact-dark.png" height="430">     | <img src="competition-submission/screenshots/sidebar-full-dark.png" height="430">     |
| **Midnight** | <img src="competition-submission/screenshots/sidebar-rail-midnight.png" height="430"> | <img src="competition-submission/screenshots/sidebar-compact-midnight.png" height="430"> | <img src="competition-submission/screenshots/sidebar-full-midnight.png" height="430"> |

Each width is a different layout, not the same layout squeezed:

- **Rail** — icons only. The summary metric abbreviates to `43.1K`, nav becomes three icons, and the account list is replaced by pinned accounts plus one icon per group, each carrying that group's worst status as a corner dot.
- **Compact** — full nav and the whole account list, but inline balances move into the hover tooltip (they don't fit at 216px) and the Transactions widget collapses to a single row.
- **Full** — everything, with the summary widget at full visual weight and the stat tiles expanded.

### In the app

**Full width, light theme:**
![Full width, light theme](competition-submission/screenshots/app-full-light.png)

**Full width, dark theme:**
![Full width, dark theme](competition-submission/screenshots/app-full-dark.png)

**Full width, midnight theme:**
![Full width, midnight theme](competition-submission/screenshots/app-full-midnight.png)

**Rail width** — the main content area reclaims the space:
![Rail width, dark theme](competition-submission/screenshots/app-rail-dark.png)

**Consolidated Settings**, with Payees / Rules / Bank Sync / Tags as tabs:
![Settings tabs, light theme](competition-submission/screenshots/app-settings-light.png)

**Closed accounts** get their own collapsed section, shown here after closing an account — the demo budget ships with none:

<img src="competition-submission/screenshots/sidebar-closed-accounts-dark.png" height="500">

---

## 1. The criticisms this set out to fix

The redesign started from a concrete list of complaints about the existing sidebar, not from a blank canvas. Each one below is a problem that was named up front, followed by what the redesign does about it.

### Width was all-or-nothing

**The criticism:** the sidebar could only be fully expanded or fully collapsed. There was no way to trade horizontal space for detail — you either gave up the whole sidebar or kept all of it.

**What changed:** three snap widths, each a designed layout in its own right (see the grid above).

Drag-to-resize still works, but releases snap to the nearest of the three, so the sidebar can never land in a half-broken in-between state. A footer button cycles the widths, and on desktop/Electron `Cmd+\` does the same from the keyboard.

Snapping rather than free resizing is a deliberate call: three designed states are maintainable and testable, whereas an arbitrary pixel width means every component has to degrade gracefully at every possible size.

### Account groups couldn't be collapsed

**The criticism:** on-budget and off-budget were fixed headers. With a long account list, there was no way to fold away the half you weren't looking at.

**What changed:** both groups collapse, and the group's balance total stays visible in the collapsed header — so folding a group hides the detail without hiding the number that made you look. Closed accounts get their own section below, collapsed by default.

While fixing this, account rows were also brought into a consistent alignment: every grouped row (including closed accounts) indents to line up under its group header's collapse chevron, and every balance right-aligns to a shared edge, so the numbers form a scannable column instead of a ragged one.

### "Where do I go to see transactions?" was ambiguous

**The criticism:** `All accounts`, `On budget`, and `Off budget` sat next to each other as three near-identical links. Nothing told you which one to click to just _look at transactions_, and the answer depended on what you were trying to see.

**What changed:** Transactions became a widget instead of a link. It carries stat tiles — pending, last 30 days, scheduled, payees, tags — each showing a live count and each deep-linking into the register already filtered to that view (or into Schedules). The question stops being "which of these three links?" and becomes "which of these numbers is interesting?", which is the question you actually had.

### `More` was a catch-all menu

**The criticism:** `More` existed because things had to go somewhere, not because those things belonged together. A menu whose defining trait is "everything else" makes users hunt.

**What changed:** `More` is gone. Nav is three tiles — **Budget**, **Reports**, **Settings** — and everything that lived under `More` moved to where it belongs. Schedules folded under Transactions, because it is a subsection of transactions rather than a peer destination. Payees, Rules, Bank Sync, and Tags moved into Settings tabs, with Payees and Tags also reachable directly from the Transactions widget.

### Two different Settings buttons doing the same thing

**The criticism:** the sidebar's `More → Settings` and the budget-name dropdown's `Settings` went to the same place. Two doors, one room.

**What changed:** one Settings destination, reached from the nav tile. The duplicate entry in the budget-name menu is removed. Settings now genuinely consolidates Payees, Rules, Bank Sync, and Tags as tabs under `/settings/*` — and old bookmarked URLs (`/payees`, `/rules`, and friends) still resolve, so nothing anyone saved breaks.

### The wishlist: a configurable top widget, and a reconciliation indicator

Two things were asked for rather than complained about, and both are in.

**Summary widget:** a cycleable metric at the top of the sidebar — click to switch between net worth, to-budget, and on-budget total. Which metrics it cycles through is configurable in Settings (visible in the Settings screenshot above). It renders at full visual weight in Full and Compact, and abbreviates at Rail.

**Reconciliation status:** each account row carries two independent status marks, deliberately kept separate because they answer different questions:

- **Left dot — connection state.** Green = connected and synced, amber = syncing, red = failed, hollow ring = manual account with no bank link.
- **Right glyph — reconciliation state.** A check when reconciled, an amber warning when there's been activity since the last reconcile. This is backed by a real `last_reconciled` write on the existing reconcile-complete flow, not a stubbed value.

Above the list, an `n/m synced` count and a "Synced ␣ago" line (which doubles as the resync button) give the at-a-glance answer for all accounts at once, with a wrench hotlink straight into Settings → Bank Sync.

---

## 2. How this meets the competition's requirements

The brief is explicit that the sidenav must keep the full set of destinations reachable: _"budget, reports, schedules, payees, rules, settings, and bank sync, alongside the list of accounts (incl. closed)."_

Every one of them still is. The redesign redistributes them rather than flattening them into one long list:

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

Reachability is the floor, though, not the goal. The organising principle is that **a destination should be reached from the context that makes you want it**: you go to Payees because you were looking at transactions, and to Bank Sync because an account's connection dot is red. So most destinations have two routes — a contextual one where the need arises, and a canonical one in Settings for when you're going there on purpose.

Against the rest of the brief:

- **Every original criticism is answered point-for-point** — variable width instead of collapse-or-nothing, collapsible groups, an unambiguous transactions entry point, no catch-all `More`, one Settings.
- **Both wishlist items are implemented** — the configurable top widget and the reconciliation indicator.
- **It's real, not a mockup.** Every count, balance, status dot, and deep link reads live app state. It runs against the demo budget as-is, which is what every screenshot above shows.
- **All three themes work**, driven entirely by existing theme tokens. Producing the grid above surfaced three light-theme contrast bugs, all now fixed: the summary widget's headline figure, the Transactions widget's stat counts, and the active Settings tab were each using `pageText` — near-black in the light theme — against backgrounds that stay navy in every theme. The worst sat at 1.3:1; they now use `sidebarItemText` at 8.8:1. A fourth was the selected nav tile, whose hover background overrode its selected background and left dark-on-dark text.
- **Accessibility is built in.** All new interactive elements are real `<button>` / `Link` / `Menu` primitives with visible focus states, and flyouts are keyboard-navigable and Escape-dismissable.
- **It's covered by tests.** Unit tests for the new sidebar logic and e2e coverage for the redesigned navigation, including the consolidated Settings routes.

### Notes and deliberate deviations

Worth stating plainly rather than leaving to be discovered:

- The rail pin slot is **accounts-only** for now (not reports or saved filters) and is drag-reorderable among already-pinned accounts. Pinning happens via right-click or a rail-native picker; unpinning still requires right-click and isn't yet available directly from the rail icon.
- Global keyboard shortcuts — including the new `Cmd+\` width cycle — only fire in the Electron build. That's a pre-existing app constraint (the `Platform.isBrowser` early-return in `GlobalKeys.ts`), not something this work introduces.
- The **Bank Sync** Settings tab only renders once a sync server is configured (or in a test environment, which is how the screenshot above shows it). Without a server there is nothing for it to configure; the wrench hotlink beside the sync status line goes to the same place.
- At **Compact** width an account's balance moves into its hover tooltip rather than staying inline — 216px isn't enough for a long account name and a right-aligned figure without one truncating the other.
- VRT snapshots for the new sidebar test file are included, but the many _existing_ whole-page snapshots across the rest of the suite are now stale — the sidebar is global chrome, so redesigning it shows up in nearly every page-level screenshot. Bulk-regenerating those here would have buried the real changes in noise; that's better handled through this repo's `/update-vrt` workflow.

---

## 3. What this opens up next

The redesign is deliberately a foundation rather than a finished surface. Two mechanisms it introduces — **the cycleable summary widget** and **the rail pin slot** — are more general than the way they're currently used, and the most interesting follow-on work is generalising them.

### Pinning, as a general idea

The summary widget currently cycles between net worth, to-budget, and on-budget total. But those are just summary lines, and there's nothing special about them: **any single-value report line could go in that slot.** Once that's true, the widget stops being "the net worth box" and becomes a pin target — and the natural next step is **pinning a report to the sidebar**, so the number you're watching this month is on screen everywhere in the app instead of behind a trip to the Reports page.

The same reasoning extends past reports:

- **Pin a tag.** Keep a running total for a tag you're actively watching — a renovation, a trip, a side project — visible while you work anywhere else.
- **Pin a payee.** Watch spend at one merchant without building a filter every time you want to check.
- **Pin a saved filter.** The rail pin slot already handles accounts; a saved filter is the same kind of object from the sidebar's point of view.

That turns the top of the sidebar into a small user-composed dashboard: not a fixed widget the app chose, but the two or three numbers _this_ user cares about right now. It's a meaningful step up from a static summary, and the width-aware layout is already built to accommodate it — pinned items abbreviate at Rail and expand at Full.

### Smaller follow-ups

- A tooltip on the connection dot explaining what each state means — useful even before any account is bank-linked.
- Unpinning an account directly from its rail icon, without switching to Compact/Full and right-clicking.
- More metrics in the widget's cycle beyond net worth / to-budget / on-budget total (a natural stepping stone toward pinned reports above).
- Mobile-specific tuning of the same patterns. This pass is scoped to the desktop sidebar; mobile's bottom nav was intentionally left alone.
- A real end-to-end smoke test against an actual bank-linked account once a sync server is available, to exercise the connection-dot states beyond the demo budget's all-manual accounts.
- A full VRT rebaseline across the suite via `/update-vrt`.

---

## Trying it yourself

```bash
yarn install
yarn start
```

Then pick **Don't use a server** → **Try the demo** for a budget with realistic sample data. The width toggle is the button in the sidebar's bottom-right corner.

To run the checks:

```bash
yarn typecheck
yarn test
yarn workspace @actual-app/web e2e sidebar.test.ts
```
