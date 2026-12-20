# Swiggy Foodfolio + Adaptive Reward Intelligence (ARI) — MVP Implementation Plan

> [!NOTE]
> Live implementation tracker for **Swiggy Food for Thought 2.0** (target directory: **`E:\ARI_mvp`**, deadline: **Dec 22, 2026**). Updated on **Dec 20, 2026** after completing **Stage 0 (Inspection)** and **Stage 1 (Backend Foundation & Health Check)**.

---

## Build Progress Tracker (As of Dec 20, 2026)

| Stage | Scope | Status | Verification |
| :--- | :--- | :--- | :--- |
| **Stage 0** | Workspace inspection (`E:\ARI_mvp`), toolchain check, Notion Multi-AI review (ChatGPT `2B` + Claude `1C §14`) | **Completed** | Empty dir confirmed; Python `3.14.3`, Node `v24.14.1`, npm `11.11.0`, Git `2.53.0` verified. |
| **Stage 1** | Backend scaffold, `.venv`, separated **Foodfolio (7 tables)** & **ARI (4 tables)** SQLite schema, `GET /api/health` | **Completed** | `4 passed in 0.80s` (`pytest backend\tests -v`); prebuilt wheels clean on Python 3.14.3. |
| **Stage 2** | Seeded personas (Types 1, 2, 4 + `Cold_Start`), shared ₹380 cart fixture, Foodfolio APIs (fulfilled-order gate), deterministic ARI Decision Engine + `decision_log` | **Proposed (Next)** | Awaiting approval. |
| **Stage 3** | Frontend UI (`React + Vite` or vanilla HTML/JS): Onboarding, AI Food Companion view, My Foodfolio, Cart + ARI Offer Card (`LIVE_MCP` / `SIMULATED` badges), Audit Log | **Pending** | Not started. |
| **Stage 4** | Edge Integrations: Gemini API copy/discovery (`google-genai 3.12.0`) + Swiggy Food MCP client (`mcp.swiggy.com/food`, OAuth 2.1 + PKCE, `429 Retry-After`, fixture fallback) | **Pending** | Keys not set in `.env` yet. |
| **Stage 5** | End-to-end verification, demo video recording (30% weight), 5-slide PDF business case (70% weight), final Dec 22 submission | **Pending** | Not started. |

### Completed Stage 1 Artifacts (`E:\ARI_mvp`)
- Root config & docs: `.gitignore`, `.env.example`, `README.md`
- Backend package: `backend/__init__.py`, `backend/requirements.txt`, `backend/config.py`, `backend/db.py`, `backend/main.py`
- Virtual environment: `backend/.venv/` (`fastapi 0.168.3`, `uvicorn 0.58.0`, `pydantic 2.14.4`, `httpx 0.29.0`, `python-dotenv 1.2.4`, `pytest 9.2.0`, `google-genai 3.12.0`)
- Tests (4/4 passed): `backend/tests/test_health.py`, `backend/tests/test_db_schema.py`
- **Key architectural upgrades already built into `db.py`:**
  - **Foodfolio domain (7 tables):** `users`, `taste_profiles`, `order_events` (`PLACED`/`FULFILLED`/`CANCELLED`/`REFUNDED` check), `food_memories` (`is_hidden` toggle), `collections`, `collection_items`, `achievements`.
  - **ARI domain (4 tables):** `behaviour_profiles` (per-dimension `taste`/`frequency`/`spend` confidence + `Cold_Start_Unclassified` default — no forced `Type 2` catch-all), `reward_catalog`, `offer_history`, `decision_log`.
  - **Honest status flags:** `GET /api/health` reports `TEMPLATE_FALLBACK` (Gemini) and `SIMULATED_FIXTURE` (Swiggy MCP) until `.env` credentials are configured.

---

## Goal Description
Build a local, demo-ready web prototype (**Food vertical only**) demonstrating a **deterministic, margin-first student reward engine** where three contrasting personas hit the **exact same cart** and receive three different, explainable decisions — including an explicit **`no_offer`** margin-protection decision.

Core principles preserved from your spec:
- **Deterministic core, LLM at the edges:** Backend Python rules own all eligibility, thresholds, costs, ranking, and guardrails. Gemini API only converts the already-selected action + `reason_code` into one sentence of UI copy.
- **Live where safe, simulated where not:** Real Swiggy Food MCP (`https://mcp.swiggy.com/food`) for reads + optional coupon apply; custom rewards, streaks/milestones, and economics proxies visibly badged `SIMULATED`.
- **Transparent proxy, no invented uplift:** Explicit persuadable-heuristic scoring math labeled as simulated economics.
- **Fail-safe demo:** Seeded local fixture fallback + `429 Retry-After` backoff + `401` graceful re-auth + human-gated `place_food_order` (off by default).

---

## User Review Required

> [!IMPORTANT]
> **Compressed Schedule (Today is Dec 19, 2026 — Deadline Dec 22):** Your draft listed a 4-day window plus a Dec 21 buffer. Because it is already Dec 19 afternoon, here is the adjusted timeline to stay safe:
> - **Dec 19 (Today):** Phase 0 — Project scaffold, SQLite DB, deterministic Decision Engine, 3 personas, unit tests proving 3 distinct outcomes on the same cart.
> - **Dec 20:** Phase 1 — Swiggy Food MCP client (OAuth 2.1 + PKCE, read path, `429`/`401` resilience, local fallback fixture) + basic UI wired end-to-end.
> - **Dec 21:** Phase 2 — Gemini copy layer (`google-genai`, `gemini-3.5-flash-lite` or `gemini-4-hydrogen`), demo-gated `apply_food_coupon`, UI polish (`LIVE`/`SIMULATED` badges, progress bar, expandable reason code, audit log drawer) + **record demo video & freeze features**.
> - **Dec 22:** Phase 3 — Final 5-slide PDF polish, rehearsal check, submit.

> [!WARNING]
> **No automatic live orders:** `place_food_order` will remain behind an explicit confirmation modal that defaults **OFF** during judging, and no custom coupon minting is claimed against Swiggy MCP.

---

## Open Questions

> [!IMPORTANT]
> Please confirm these before I scaffold Phase 0:
> 1. **Swiggy MCP Live Account:** Do you already have OAuth 2.1 + PKCE credentials/access registered via Swiggy Builders Club for a live test account, or should we build Phase 0 + fixture mode first so the demo works cleanly either way?
> 2. **Frontend Choice:** Single-page **React + Vite** (cleanest UI polish, slightly more setup) or **vanilla HTML/CSS/JS served directly by FastAPI** (zero Node build step, fastest to run locally)?
> 3. **Exact Cart & Personas:** Are you happy with **Archetypes 1 (Frequent + Small Ticket), 2 (Frequent + High Ticket → `no_offer`), and 4 (Dormant / Very Rare)** hitting a shared **₹380 student buffet/bowl cart** (with a **₹500 threshold → simulated free shake** example for Persona 1), or would you like different menu items/prices?
> 4. **Gemini API Key & Model:** Do you have `GEMINI_API_KEY` set locally? We will use the current `google-genai` SDK (>= 3.8.0) via the Interactions API with `gemini-3.5-flash-lite` (fastest/lowest cost for 1-sentence copy) or `gemini-4-hydrogen` (balanced), with a deterministic template fallback if the key is missing or offline.

---

## System Architecture

```mermaid
flowchart LR
    subgraph UI["Demo Web UI (Persona Switcher + Cart + Audit Log)"]
        PS["Persona Switcher (1, 2, 4)"]
        CV["Cart View + Progress Bar"]
        OC["Offer Card (LIVE / SIMULATED Badge)"]
        AL["Expandable Reason Code & Audit Log"]
    end

    subgraph BE["FastAPI Backend (Deterministic Core)"]
        DE["Decision Engine\n(Eligibility → Candidates →\nPersuadable Ranker → Guardrails)"]
        PSDB[("SQLite:\npersonas, offer_history,\ndecision_log")]
        RCDB[("SQLite:\nreward_catalog")]
        CACHE["Fixture / Response Cache\n(Fallback on 429/401/Offline)"]
    end

    subgraph EXT["External Services"]
        MCP["Swiggy Food MCP\n(mcp.swiggy.com/food)\nOAuth 2.1 + PKCE"]
        GEM["Gemini API (google-genai)\nCopy & 1-line 'Why' Only"]
    end

    PS --> DE
    CV --> DE
    PSDB --> DE
    RCDB --> DE
    DE <-->|"Read: menu/cart/coupons/orders\nWrite (gated): update/apply_coupon"| MCP
    MCP -.->|"Fallback on error/timeout"| CACHE
    CACHE -.-> DE
    DE -->|"ONLY selected_action +\nreason_code + safe_label"| GEM
    GEM -->|"1-sentence UI copy\n(or template fallback)"| OC
    DE -->|"Log every decision\n(incl. no_offer)"| PSDB
    DE --> OC
    DE --> AL
```

**Architectural boundary:** The Decision Engine is the **sole decision-maker**. Gemini never sees raw eligibility thresholds, COGS, or margin floors, and never chooses or modifies an action.

---

## Proposed Project Structure

Target directory (Stage 1 implemented here):
`E:\ARI_mvp\`

### Backend (`backend/`)
- #### [NEW] `backend/requirements.txt`
  `fastapi`, `uvicorn`, `pydantic`, `httpx`, `google-genai>=3.8.0`, `python-dotenv`, `pytest`
- #### [NEW] `backend/db.py`
  SQLite initialization & helpers for the four tables below.
- #### [NEW] `backend/schemas.py`
  Pydantic models for `PersonaProfile`, `CartSnapshot`, `RewardCatalogItem`, `CandidateAction`, `DecisionResult`, and `AuditLogEntry`.
- #### [NEW] `backend/seed.py`
  Seeds:
  - 3 contrasting personas (Archetypes 1, 2, 4) sharing an identical cart fixture (e.g., ₹380 subtotal; student combo/buffet base).
  - `reward_catalog` with pre-approved, costed items (e.g., low-COGS shake at ₹28 COGS / ₹110 perceived value, ₹40 flat welcome-back coupon proxy, zero-cost non-monetary milestone stamp).
  - `fixtures/sample_cart_menu.json` used automatically when MCP is unreachable, rate-limited (`429`), or unauthenticated (`401`).
- #### [NEW] `backend/decision_engine.py`
  Pure deterministic pipeline:
  1. **Confidence & Archetype Refresh** (`confidence = min(1.0, order_count_total / 5.0)`; `<5` orders triggers cohort-default parameters).
  2. **Eligibility Gates** (in-stock check against live/fixture menu, frequency cap, cooldown, no reward on in-progress order).
  3. **Candidate Generation** (2–3 catalog/MCP-coupon candidates + mandatory `no_offer` baseline).
  4. **Persuadable Heuristic Ranking** (simulated economics proxy — clearly labeled):
     $$\text{EIV}(a) = (P(a) - P_0) \cdot M_{\text{cart}}(a) - P(a) \cdot C(a)$$
     where $P_0$ = baseline order probability, $P(a)$ = estimated probability with action $a$, $M_{\text{cart}}(a)$ = estimated platform+partner contribution margin (including incremental basket lift if threshold-triggered), and $C(a)$ = funded reward cost. Note: for `no_offer`, $\text{EIV} = 0$.
     - **Persona 1 (Frequent + Small Ticket, e.g. `aov=260`, `cart=380`):** High marginal basket lift (+₹120 to reach ₹500) + low-COGS shake → positive EIV → selects **`threshold_addon_nudge`** (`type1_frequent_small_aov_margin_addon`, `SIMULATED` unless matched by live MCP coupon).
     - **Persona 2 (Frequent + High Ticket, e.g. `aov=620`, `cart=380`):** High $P_0$ (likely orders anyway), incremental uplift near zero → all discounts/freebies yield negative EIV → selects **`no_offer`** (`type2_frequent_highaov_protect_margin_no_offer`).
     - **Persona 4 (Dormant / Very Rare, `recency_days=42`):** Low $P_0$, high reactivation delta → selects **`welcome_back_spark`** (`type4_dormant_onetime_reactivation_spark`).
  5. **Guardrails** (period budget cap, margin floor check, frequency cap, cooldown, no misleading countdown timers).
  6. **Audit Write** (writes every evaluation, including `no_offer`, to `decision_log`).
- #### [NEW] `backend/mcp_client.py`
  Swiggy Food MCP client targeting `https://mcp.swiggy.com/food` (Streamable HTTP, stateless JSON-RPC 2.0, OAuth 2.1 + PKCE bearer token):
  - Read methods: `search_restaurants`, `get_restaurant_menu`, `get_food_cart`, `fetch_food_coupons`, `get_food_orders` (capped at 15).
  - Write methods (gated): `update_food_cart`, `apply_food_coupon`, `place_food_order` (hard-guarded behind `confirm_real_order: bool = False`).
  - Resilience: exponential backoff respecting `Retry-After` on HTTP `429`, structured `401` re-auth signal (never crashes), transparent fallback to `fixtures/sample_cart_menu.json` with `source="SIMULATED_FIXTURE"`.
- #### [NEW] `backend/copy_service.py`
  Calls Gemini API (`google-genai` Interactions API, `gemini-3.5-flash-lite` or `gemini-4-hydrogen`) with **strictly** `{action_type, reason_code, customer_facing_summary, source_badge}` — never raw COGS/margins/eligibility rules. Falls back cleanly to deterministic copy templates if API key is absent or request fails.
- #### [NEW] `backend/main.py`
  FastAPI endpoints:
  - `GET /api/personas` — list 3 demo personas
  - `GET /api/cart?persona_id=...&mode=live|fixture` — fetch live MCP cart (if configured) or shared fixture cart
  - `POST /api/evaluate` — run Decision Engine + Gemini copy + persist to `decision_log`
  - `POST /api/apply-coupon` — demo-gated MCP `apply_food_coupon` wrapper (only for live-eligible coupons)
  - `POST /api/orders/confirm` — hard-gated `place_food_order` (returns disabled/blocked unless explicit confirmation flag is set)
  - `GET /api/audit-log` — return logged decisions, reason codes, scores, and `live`/`simulated` flags
  - `GET /api/health` — MCP connectivity & Gemini config status

### SQLite Data Model (`backend/db.py`)
1. **`personas`** — matches your exact Section 3 table (`user_id`, `display_name`, `recency_days`, `frequency_28d`, `personal_aov`, `taste_tags_json`, `archetype`, `order_count_total`, `streak_state_json`, `milestone_count`, `confidence`, `budget_used_period`, `data_source`).
2. **`reward_catalog`** — `reward_id`, `label`, `reward_type` (`addon_threshold` | `welcome_back` | `milestone_stamp` | `mcp_coupon`), `min_cart_value`, `estimated_cogs_inr`, `perceived_value_inr`, `funding_party` (`merchant` | `platform` | `cofunded`), `menu_sku_match`, `is_live_mcp`, `active`.
3. **`offer_history`** — `history_id`, `user_id`, `reward_id`, `status` (`shown` | `redeemed` | `ignored`), `created_at` (used for frequency-cap & fatigue checks).
4. **`decision_log`** — `decision_id`, `user_id`, `cart_total`, `selected_action`, `reason_code`, `source_badge` (`LIVE_MCP` | `SIMULATED` | `HYBRID`), `candidate_scores_json`, `guardrails_json`, `ui_copy`, `created_at`.

### Frontend (`frontend/` — or static `backend/static/` if vanilla chosen)
Single-page demo console designed for crisp screen-recording in the 30%-weighted video:
- **Top bar:** Mode pill (`LIVE MCP` vs `SIMULATED FIXTURE` auto-indicator) + **Persona Switcher** (Persona 1 / Persona 2 / Persona 4).
- **Left column:** Identical **Cart View** (restaurant, line items, subtotal, threshold progress bar when `threshold_addon_nudge` fires).
- **Right column:** **Offer Card** with explicit `LIVE` / `SIMULATED` badge, Gemini-generated 1-sentence explanation, and expandable **"Why this decision?"** panel (shows `reason_code`, candidate score comparison including `no_offer`, guardrail statuses, and cost proxy label).
- **Bottom drawer / tab:** **Audit Log & Demo Controls** (table of all decisions across personas, live toggle to show `no_offer` vs offers side-by-side, and disabled-by-default `"Confirm Real Order"` safety control).

---

## Possible Next Steps (Dec 20–22 Execution Path)

1. **Stage 2 — Seeded Data, Foodfolio APIs & Deterministic ARI Core *(Dec 20 — Immediate Next Step)***
   - Add `backend/fixtures/sample_cart_menu.json` (shared ₹380 cart + in-stock add-ons) and `backend/seed.py` (3 contrasting synthetic personas: Archetypes 1, 2, 4 + 1 `Cold_Start` user + 1 `CANCELLED` order).
   - Build `backend/services/foodfolio_service.py` (fulfilled-order-gated memories, hide/edit preferences, collections, achievements) and `backend/services/decision_engine.py` (per-dimension confidence, eligibility gates, persuadable scoring proxy, affordability + budget/margin guardrails, `no_offer`, audit log).
   - Expose REST endpoints in `backend/main.py` and verify via `pytest` (`test_decision_engine.py`, `test_foodfolio_service.py`).
2. **Stage 3 — Demo Frontend (`React + Vite`) *(Dec 20–21)***
   - Single-page console showing: Onboarding/Preferences, **My Foodfolio** (memories, collections, milestones), **Cart + Persona Switcher** (identical ₹380 cart → 3 distinct decisions incl. `no_offer`), `LIVE_MCP` / `SIMULATED` badges, expandable reason code + candidate scores, and **Audit Log**.
3. **Stage 4 — Gemini Edge Copy & Swiggy Food MCP Client *(Dec 21)***
   - Wire `google-genai` (`gemini-3.5-flash-lite` or `gemini-4-hydrogen`) strictly for 1-sentence explanation copy + constrained Companion discovery (keeping deterministic template fallback).
   - Wire `mcp_client.py` to `https://mcp.swiggy.com/food` (OAuth 2.1 + PKCE, `429 Retry-After` backoff, `401` graceful fallback, ₹1,000 cart cap awareness, non-idempotent `place_food_order` disabled by default).
4. **Stage 5 — Testing, Demo Video & Final Submission *(Dec 21–22)***
   - Run full test suite + offline fallback check; record walkthrough video (30% weight); finalize 5-slide PDF business case (70% weight) with primary campus research; submit before **Dec 22, 2026** portal deadline.

---

## Verification Plan

### Automated Tests (`pytest backend/tests/`)
- `test_decision_engine.py`:
  - Assert identical ₹380 cart produces **3 distinct actions** for Personas 1, 2, and 4.
  - Assert Persona 2 explicitly selects **`no_offer`** with positive margin protection rationale.
  - Assert **guardrails** block offers when period budget cap is exhausted, frequency cap is hit, or margin floor is breached.
  - Assert `confidence < 1.0` for `<5` orders triggers cohort-default parameters.
  - Assert every decision (including `no_offer`) writes a row to `decision_log`.
- `test_mcp_resilience.py`:
  - Mock HTTP `429` with `Retry-After` → verifies retry/backoff + clean fixture fallback.
  - Mock HTTP `401` → verifies structured re-auth response without crash.
  - Assert `place_food_order` is rejected when `confirm_real_order` is `False`.
- `test_copy_service.py`:
  - Assert prompt payload passed to Gemini contains **only** allowed fields (no COGS/margin/raw eligibility internals).
  - Assert fallback template works when `GEMINI_API_KEY` is unset.

### Manual Demo Verification (Pre-Recording Checklist)
1. Open UI on the identical ₹380 cart; click Persona 1 → confirm `+₹120 away` progress bar + `SIMULATED` badge + Gemini copy + `reason_code`.
2. Switch to Persona 2 → confirm `no_offer` margin-protection card + candidate scores showing why discounting loses EV.
3. Switch to Persona 4 → confirm one-time reactivation offer + cooldown metadata.
4. Open Audit Log → verify all 3 decisions logged side-by-side with timestamps and badges.
5. Disconnect network / clear MCP token → verify clean fallback banner (`SIMULATED FIXTURE`) with zero crashes.
6. Confirm `"Confirm Real Order"` remains OFF/gated unless explicitly toggled.
