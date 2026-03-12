# CLAUDE.md — GTO Poker Solver & Assistant

## Project Overview

Build a **real-time GTO (Game Theory Optimal) poker assistant** as a single-page React application. The tool helps a player make optimal decisions during live online poker by calculating win equity, pot odds, expected value (+EV/-EV), and recommending actions (fold, call, raise) at every street (pre-flop, flop, turn, river). It also maintains a running hand history log for post-session review.

The app must be **fast** — calculations should feel instant upon input. Use efficient Monte Carlo simulation (minimum 10,000 iterations for equity, more when time permits) running in a Web Worker so the UI never blocks.

---

## Tech Stack

- **Framework**: React 18+ with Vite
- **Styling**: Tailwind CSS 3+ (utility-first, no component libraries)
- **State Management**: Zustand (lightweight, fast)
- **Computation**: Web Workers for Monte Carlo equity simulation
- **Charts**: Recharts (for hand history stats/visualizations)
- **No backend** — everything runs client-side in the browser
- **Persistence**: localStorage for hand history log (survives refresh)

---

## Application Structure

```
src/
├── main.jsx                  # App entry
├── App.jsx                   # Root layout + tab routing
├── stores/
│   ├── gameStore.js          # Current hand state (Zustand)
│   └── historyStore.js       # Hand history log (Zustand + localStorage)
├── workers/
│   └── equityWorker.js       # Monte Carlo equity calculator (Web Worker)
├── engine/
│   ├── deck.js               # Card/deck utilities
│   ├── handEvaluator.js      # 7-card poker hand ranking engine
│   ├── equityCalc.js         # Monte Carlo simulation logic
│   ├── gto.js                # GTO decision engine (fold/call/raise + EV)
│   ├── potOdds.js            # Pot odds & implied odds math
│   └── constants.js          # Ranks, suits, hand rankings, position data
├── components/
│   ├── layout/
│   │   ├── Header.jsx        # App header + session info (blinds, stack)
│   │   ├── TabBar.jsx        # Solver | Hand Log tabs
│   │   └── Footer.jsx        # Status bar / calc speed indicator
│   ├── setup/
│   │   ├── SessionSetup.jsx  # Modal on first load: blinds, stack, # players, position
│   │   └── PositionSelect.jsx# Visual position selector (BTN, SB, BB, UTG, etc.)
│   ├── input/
│   │   ├── CardSelector.jsx  # Single card picker (rank dropdown + suit dropdown)
│   │   ├── HoleCards.jsx     # Your 2 hole cards input
│   │   ├── CommunityCards.jsx# Flop (3) + Turn (1) + River (1) input
│   │   ├── VillainAction.jsx # What did villain do? (fold/check/bet/raise + amount)
│   │   └── PotInput.jsx      # Current pot size + villain's bet to you
│   ├── display/
│   │   ├── PokerTable.jsx    # Visual felt table showing all cards
│   │   ├── CardGraphic.jsx   # Single card SVG/visual component
│   │   ├── ResultsPanel.jsx  # Win %, GTO action, EV, pot odds — the main output
│   │   ├── EquityBar.jsx     # Visual win/tie/loss equity bar
│   │   ├── HandStrength.jsx  # Current hand name + kickers
│   │   └── OutsDisplay.jsx   # Number of outs + what cards improve you
│   ├── history/
│   │   ├── HandLog.jsx       # Scrollable list of logged hands
│   │   ├── HandEntry.jsx     # Single hand log card
│   │   ├── LogForm.jsx       # Post-hand result input (won/lost, actual outcome)
│   │   ├── SessionStats.jsx  # Aggregated stats from logged hands
│   │   └── HandReplay.jsx    # Visual replay of a logged hand
│   └── shared/
│       ├── Tooltip.jsx       # Info tooltips for GTO concepts
│       └── Badge.jsx         # Colored badges (FOLD, CALL, RAISE, +EV, -EV)
├── utils/
│   ├── format.js             # Number/percent/currency formatting
│   └── cardUtils.js          # Card string ↔ display helpers
└── styles/
    └── cards.css             # Card suit colors + custom card styling
```

---

## UI/UX Design Direction

### Aesthetic: Dark Casino Luxury
- **Dark background**: Rich near-black (#0B0E11) with subtle felt-green (#1a3a2a) accents
- **Primary accent**: Emerald green (#10B981) for positive/call actions
- **Danger**: Deep red (#EF4444) for folds and -EV indicators
- **Gold**: Warm amber (#F59E0B) for raise recommendations and highlights
- **Cards**: Clean white cards with crisp suit colors (spades/clubs = black, hearts/diamonds = red) on a slight card-shadow
- **Typography**: Use `JetBrains Mono` for numbers/stats (monospace, sharp). Use `DM Sans` or `Outfit` for UI text. Bold weight for key outputs.
- **Border/glow effects**: Subtle green glow around the recommended action. Soft card shadows.
- **Animations**: Smooth card slide-in when added. Results panel fades in. Equity bar animates to final value.

### Layout (Solver Tab)
```
┌──────────────────────────────────────────────────────┐
│  HEADER: Session info (Blinds: $1/$2 | Stack: $200)  │
├──────────────────────────────────────────────────────┤
│  [Solver Tab]  [Hand Log Tab]                        │
├─────────────────────┬────────────────────────────────┤
│                     │                                │
│   YOUR HAND         │     RESULTS PANEL              │
│  [Card][Card]       │   ┌────────────────────┐       │
│                     │   │  WIN: 67.3%        │       │
│   COMMUNITY CARDS   │   │  TIE: 2.1%         │       │
│  [F][F][F] [T] [R]  │   │  LOSE: 30.6%       │       │
│                     │   ├────────────────────┤       │
│  ┌───────────────┐  │   │  ★ RAISE (GTO)     │       │
│  │  POKER TABLE   │  │   │  +EV: $14.20       │       │
│  │  VISUAL        │  │   │  Pot Odds: 3.2:1   │       │
│  │  (felt green   │  │   │  Outs: 9           │       │
│  │   with cards)  │  │   │  Hand: Flush Draw   │       │
│  └───────────────┘  │   └────────────────────┘       │
│                     │                                │
│  VILLAIN ACTION     │   EXPLANATION                  │
│  [Bet $15] [Pot $45]│   "You have 9 outs to the     │
│                     │    nut flush. Pot odds of..."  │
│                     │                                │
├─────────────────────┴────────────────────────────────┤
│  FOOTER: Calc time: 12ms | 50,000 sims              │
└──────────────────────────────────────────────────────┘
```

---

## Session Setup (First-Load Modal)

On app launch, show a clean modal that collects:

1. **Small Blind** ($) — e.g. $1
2. **Big Blind** ($) — e.g. $2
3. **Your Stack Size** ($) — e.g. $200
4. **Number of Players at Table** — dropdown: 2 (heads-up) to 10
5. **Your Position** — visual selector: BTN, SB, BB, UTG, UTG+1, MP, MP+1, HJ, CO
6. **Game Type** — No Limit Hold'em (default, can add PLO later)

Store in Zustand. Allow editing via header click at any time during the session.

---

## Card Input System

### Card Selector Component
Each card is selected via **two dropdowns side-by-side**:
- **Rank dropdown**: A, K, Q, J, 10, 9, 8, 7, 6, 5, 4, 3, 2
- **Suit dropdown**: Spades, Hearts, Diamonds, Clubs (show colored suit symbols)

Once a card is selected, it becomes **unavailable** in all other dropdowns (no duplicate cards in any selection).

Show the selected card as a **mini card graphic** next to the dropdown (white card face, rank in corner, suit symbol, colored).

### Input Sections
- **Your Hole Cards**: 2 card selectors — always visible
- **Flop**: 3 card selectors — show after hole cards are fully entered
- **Turn**: 1 card selector — show after flop is fully entered
- **River**: 1 card selector — show after turn is entered

Progressive reveal: sections appear as previous street is completed. Each street auto-triggers recalculation immediately.

### Quick-Clear Buttons
- "Clear River" / "Clear Turn" / "Clear Flop" / "New Hand" (resets everything)

---

## Calculation Engine

### Hand Evaluator (`handEvaluator.js`)
Implement a fast 7-card poker hand evaluator. Given up to 7 cards, determine the best 5-card hand:
- Royal Flush, Straight Flush, Four of a Kind, Full House, Flush, Straight, Three of a Kind, Two Pair, One Pair, High Card
- Return a numeric rank so hands can be compared directly (higher number = better hand)
- Must handle all edge cases: wheel straight (A-2-3-4-5), ace-high straight, broadway, etc.

### Monte Carlo Equity Calculator (`equityCalc.js`)
Run inside a **Web Worker** for non-blocking calculation:

```
function calculateEquity(holeCards, communityCards, numOpponents, numSimulations):
    wins = 0, ties = 0, total = 0
    for i in 1..numSimulations:
        deck = fullDeck minus knownCards
        shuffle(deck)
        // Deal remaining community cards
        board = communityCards + deal(deck, 5 - communityCards.length)
        // Deal opponent hands
        opponents = []
        for j in 1..numOpponents:
            opponents.push(deal(deck, 2))
        // Evaluate all hands
        myRank = evaluate(holeCards + board)
        bestOpponent = max(evaluate(opp + board) for opp in opponents)
        if myRank > bestOpponent: wins++
        elif myRank == bestOpponent: ties++
        total++
    return { win: wins/total, tie: ties/total, lose: 1 - wins/total - ties/total }
```

**Simulation counts by street:**
- Pre-flop: 20,000 simulations (more variance, need more samples)
- Flop: 15,000 simulations
- Turn: 10,000 simulations
- River: Exact calculation (enumerate remaining opponent hands, no Monte Carlo needed)

### GTO Decision Engine (`gto.js`)

Implement simplified GTO-based recommendations using these factors:

#### Inputs Required
- `equity` (win %)
- `potSize` (current pot before your action)
- `betToCall` (how much you need to put in to continue, 0 if checked to you)
- `stackSize` (your remaining chips)
- `position` (early/middle/late/blinds)
- `street` (preflop/flop/turn/river)
- `numOpponents` (how many players still in)

#### Pot Odds Calculation
```
potOdds = betToCall / (potSize + betToCall)
```

#### Expected Value (EV) Calculation
```
EV = (equity * (potSize + betToCall)) - ((1 - equity) * betToCall)
```
- If EV > 0: **+EV** (profitable long-term)
- If EV < 0: **-EV** (losing long-term)
- If EV is approximately 0: **Marginal** (breakeven)

#### GTO Action Decision Matrix
```
if betToCall == 0 (checked to you):
    if equity > 0.65: RAISE (value bet)
    elif equity > 0.45: CHECK or small BET (thin value / protection)
    else: CHECK

if betToCall > 0:
    requiredEquity = potOdds (minimum equity to call profitably)
    
    if equity > requiredEquity + 0.20:
        RAISE (strong hand, extract value)
        suggestedRaiseSize = 2.5x to 3x the bet (adjust by position and street)
    elif equity > requiredEquity + 0.05:
        CALL (profitable but not dominant)
    elif equity > requiredEquity AND has draws (outs > 6):
        CALL (drawing hand with implied odds)
    else:
        FOLD (-EV, not enough equity)
```

#### Raise Sizing (GTO Guidelines)
- Pre-flop open: 2.5x-3x BB (+ 1BB per limper)
- 3-bet pre-flop: 3x-3.5x the open raise
- Flop c-bet: 33%-75% of pot
- Turn bet: 50%-75% of pot
- River bet: 66%-100% of pot
- Always cap raise recommendation at reasonable stack-to-pot ratio

#### Position Adjustments
- Early position (UTG, UTG+1): Tighten ranges, need ~5% more equity to continue
- Middle position (MP, HJ): Neutral adjustments
- Late position (CO, BTN): Loosen ranges, can continue with ~5% less equity
- Blinds (SB, BB): Already invested, factor in pot odds from blind money

#### Additional Outs Analysis
Calculate drawing outs:
- Count cards that improve your hand to a likely winner
- Show what draws are available (flush draw = 9 outs, open-ended straight draw = 8 outs, gutshot = 4 outs, etc.)
- Factor outs into implied odds consideration

---

## Results Panel — What to Display

After every card input or action input, instantly show:

### Primary Output
1. **Win Equity**: XX.X% (big, bold number)
2. **Tie Equity**: XX.X%
3. **Loss Equity**: XX.X%
4. **Equity Bar**: Visual horizontal bar (green=win, yellow=tie, red=loss)

### GTO Recommendation
5. **Recommended Action**: FOLD / CALL / RAISE (big colored badge)
   - FOLD = red badge
   - CALL = blue/green badge
   - RAISE = gold/amber badge with suggested sizing (e.g., "RAISE to $45")
6. **Confidence Note**: Brief text like "Strong value raise" or "Marginal call, close to breakeven"

### EV & Odds
7. **Expected Value**: +$XX.XX or -$XX.XX (green if positive, red if negative)
8. **Pot Odds**: X.X : 1 (and required equity %)
9. **Outs**: X outs to improve (list the draw type: "9 outs — nut flush draw")

### Hand Info
10. **Current Hand**: "Pair of Kings" / "Flush Draw" / "Two Pair, Aces and Tens"
11. **Best Possible Hand**: If draw completes, what would you have?

### Explanation Box
12. A **2-3 sentence natural language explanation** of WHY the recommendation is what it is. Example:
    > "You have a 35% chance to win, but you only need 25% equity to call profitably (pot odds 3:1). This is a +EV call of $8.50. You also have 9 outs to the nut flush, giving strong implied odds if you hit."

---

## Villain Action Input

Before each decision point, prompt the user for:

1. **What did the player before you do?**
   - Fold (reduces opponents)
   - Check (no bet to you)
   - Bet — **How much?** ($XX input)
   - Raise — **To how much?** ($XX input)
   - All-in — **For how much?** ($XX input)

2. **Current pot size** (auto-track from actions if possible, or allow manual override)

3. **Number of players still in hand** (auto-decrement on folds, or manual adjustment)

This contextual input feeds directly into the pot odds and EV calculations.

---

## Hand History Log (Tab 2)

### After Each Hand — Log Prompt
When user clicks **"Log Hand & New Deal"**, show a quick form:

1. **Result**: Won / Lost / Split (radio buttons)
2. **Amount Won/Lost**: $XX (auto-calculate from pot if tracked)
3. **Villain's Hand** (optional): 2 card selectors — for post-hand analysis
4. **Notes**: Free text field — "Villain was bluffing" / "Bad beat" etc.
5. **Did you follow GTO?**: Yes / No — auto-fill based on whether you took the recommended action

Save the complete hand data: hole cards, community cards, all actions at each street, pot size, equity at each street, GTO recommendation vs. actual action taken, and result.

### Hand Log View
- Scrollable list of hands, newest first
- Each entry shows: Hand #, hole cards (mini graphics), result ($+/-), whether GTO was followed
- Click to expand: full hand details, street-by-street equity, community cards, villain hand if logged
- **Color coding**: Green border = won, Red border = lost, Yellow = split

### Session Stats Panel (top of log tab)
- **Hands played**: total count
- **Win rate**: % of hands won
- **Total P/L**: net $ won/lost
- **GTO compliance**: % of hands where you followed the GTO recommendation
- **Average EV**: mean expected value of your decisions
- **Biggest win / Biggest loss**
- **Chart**: Small line chart of cumulative P/L over hands (Recharts)

---

## Performance Requirements

- **Calculation speed**: Results must appear within **200ms** of final input
- **Web Worker**: All Monte Carlo simulation runs off the main thread
- **Progressive results**: Show preliminary equity after 5,000 sims, refine as more complete
- **Memoization**: Cache equity results for identical card combinations
- **Debounce**: Input changes debounced at 100ms before triggering recalc
- **No spinners on fast calcs**: If calc < 100ms, show result directly with no loading state

---

## Pre-flop Hand Strength Reference

Include a built-in pre-flop hand strength table for quick reference. Map starting hands to categories:

- **Premium** (always raise): AA, KK, QQ, JJ, AKs, AKo
- **Strong** (raise, 3-bet): TT, 99, AQs, AQo, AJs, KQs
- **Playable** (raise or call depending on position): 88-22, ATs-A2s, KJs, QJs, JTs, T9s, etc.
- **Marginal** (play from late position only): suited connectors, small suited aces
- **Fold** (from early/mid position): off-suit disconnected hands, low cards

Show this as a small collapsible reference grid if the user wants to consult it.

---

## Key UX Flows

### Flow 1: New Session
1. Open app → Session Setup modal appears
2. Enter blinds ($1/$2), stack ($200), players (6), position (BTN)
3. Click "Start Session" → Solver tab opens, ready for input

### Flow 2: Play a Hand
1. Select hole cards (e.g., A-spades K-hearts)
2. Pre-flop equity + recommendation appears instantly
3. Input villain action (e.g., "Raise to $6")
4. Updated recommendation shows (e.g., "RAISE to $18 — +EV $4.50")
5. Enter flop cards (e.g., K-spades 7-diamonds 2-clubs)
6. New equity + recommendation calculates instantly
7. Input villain action on flop
8. Repeat for turn and river
9. At showdown: click "Log Hand" → enter result
10. Click "New Hand" → cards clear, ready for next hand

### Flow 3: Review Session
1. Click "Hand Log" tab
2. See all logged hands with results
3. Review session stats: P/L, GTO compliance, trends
4. Click any hand to see full breakdown
5. Export session (optional: JSON download)

---

## Implementation Priority

Build in this order:

1. **Card system**: Deck, card selector, card graphics
2. **Hand evaluator**: 7-card evaluation engine with comprehensive tests
3. **Monte Carlo Worker**: Equity calculation in Web Worker
4. **Poker table visual**: Felt table with card positions
5. **GTO engine**: Decision logic + EV + pot odds
6. **Results panel**: All stats display
7. **Villain action input**: Bet/raise/fold tracking
8. **Session setup**: Blinds, stack, position modal
9. **Hand logging**: Save/review hands
10. **Session stats**: Aggregated analytics + charts
11. **Polish**: Animations, tooltips, responsive design

---

## Edge Cases to Handle

- Duplicate card selection (prevent via disabling already-selected cards in all dropdowns)
- All-in scenarios (cap bet sizes at stack size, adjust EV calc accordingly)
- Heads-up vs. multi-way pots (equity changes significantly with more opponents)
- Split pot / tie hands
- Pre-flop all-in (run full board out in simulation)
- User changes cards after results shown (recalculate immediately)
- Very small or very large bet sizes relative to pot
- Position changes between hands (allow quick update)

---

## Error Handling

- If fewer than 2 hole cards selected: show "Select your hole cards to begin"
- If invalid card combination: show warning and prevent calculation
- If Web Worker fails: fall back to main-thread calculation with fewer simulations
- If localStorage is full for hand log: warn user and offer export/clear option

---

## Accessibility & Responsiveness

- Full keyboard navigation for card selection
- High contrast text on dark background (WCAG AA minimum)
- Responsive: works on desktop (primary) and tablet
- Suit symbols should use color AND shape (not color alone) for color-blind users
- All numbers use monospace font for clean alignment

---

## Coding Standards

- All components should be functional React with hooks
- Use `useCallback` and `useMemo` where performance matters
- Keep engine code (hand evaluation, equity, GTO) in pure functions with no React dependencies — these must be testable independently
- Write unit tests for the hand evaluator covering all hand types and edge cases
- Write unit tests for the GTO engine covering all decision branches
- Use ESLint + Prettier for consistent formatting
- Descriptive variable names — no single-letter variables except loop counters
- Comment complex poker logic (hand evaluation tiebreakers, GTO thresholds, etc.)

---

## Future Enhancements (Out of Scope for V1 but Architect For)

- Multi-table tracking
- Range vs. range analysis (villain hand ranges instead of random)
- HUD-style opponent tracking (VPIP, PFR, aggression factor)
- ICM calculations for tournament play
- PLO (Pot Limit Omaha) support
- Import hand histories from PokerStars/GGPoker format
- AI-powered villain tendency profiling using Claude API
- Hotkey support for ultra-fast input during live play
