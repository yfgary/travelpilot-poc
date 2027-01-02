# TravelPilot V2 — Conversation / Session Handoff

## 02/01/2027 — poc.66–68 weather and photography

Weather panels start with the current summary, keep warnings and stale-data messages visible and expand on active alerts. Use the forecast toggle for full metrics. PhotoViewer is shared by galleries and place cards. Mobile supports swiping and the controls also support keyboard navigation.

The jp2027.3 photo manifest records the 19 new local Wikimedia Commons files, authors, licences, source pages and hashes. It targets the POC account snapshot only. After Pages publishes the assets, switch from jp2027.2 in one transaction and retain the previous version. The separate historical Review fixture remains unchanged. Use tests/japanPhotos68.spec.ts to reconstruct the candidate and verify the checksum, 37 covers and nine galleries.

## 02/01/2027 — poc.63–65 mobile navigation

The mobile header carries the connection indicator. Settings retains the version. TripLayout owns explicit day selection across itinerary, camera filters and Today until the trip changes. Camera All clears that selection. Today keeps manual item progress in the existing session store. Mobile controls sit inside the current activity, with automatic timing available only for the active day. Desktop retains its progress layout. Test with mobileTripNavigation.spec.ts. No changes to the trip payload, account, sync, schema or camera catalogue.

## 02/01/2027 — poc.62 normal POC camera directory

PR #32 first CI passed 3,723 tests and failed two stalled-image assertions at 320 and 390. The old test advanced browser time after observing a request, which could precede visible timer setup. The new test waits for the visible loading state before advancing nine seconds and still checks the eight-second warning, request count and recovery. After deployment enter the normal account itinerary, choose Live Cam and verify the additional 44 choices. Actual provider playback and Gifu image freshness still require verification.

## 02/01/2027 — poc.61 camera sources and fallback links

Confirm the PR head and Pages version before testing any new feed. On the deployed review, check each changed view against its operator page and observe advancing frames or image timestamps. Capture the result separately on mobile. Eight new video IDs keep the intended view, two Goryu views changed to the terrace and entrance, and the former west angle now links out to a panorama. The source inventory in V2_R6_LIVE_CAM_AUDIT.md remains a historical record.

Operator references checked on 02/01/2027

- [Karuizawa](https://www.town.karuizawa.lg.jp/page/1427.html) lists ten town pages. Camera 2, 3, 6 and 9 had changed IDs.
- [Nagano INC](https://catv.nagano-inc.co.jp/inc/) lists the JR station feed. [Goryu](https://www.hakubagoryu.jp/live-camera/) lists the panorama, terrace, entrance, car park and gondola station. [Shinhotaka](https://shinhotaka-ropeway.jp/) links to a new stream.
- The [national road office](https://www.cbr.mlit.go.jp/takayama/cctv/cctv_awa.html) displayed Hirayu and Nakanoyu images stamped 02/01/2027 07:28. It describes a nominal 15-minute interval with possible delays. [Shirakawa](https://shirakawa-going.jp/) provides regional traffic information. These alternatives cannot confirm the exact nine road views. The original stills and manual retry remain available.

## 02/01/2027 — poc.60 place guides for item 23

Review the six sections in each Place dialog, including the backup stops and Nawate. Confirm the seasonal details again before travel. The placeGuides60 evidence entry preserves the previous fields and added sources for exact draft 15 reconstruction. Check PR validation before merge. Item 23 awaits manual acceptance. No production or Supabase update.

## 02/01/2027 — poc.57–59 camera playback, fares and rest stops

Check PR #30 and its exact deployment SHA. Recheck the two players and Gifu stills on the deployed review. Player loading and successful decoding alone cannot establish live status. Record actual playback separately. The corrected review data shows the optional timed projection and separate untimed Nawate Bonus. Both flight amounts exclude the unallocated pass. The content ledger records the route evidence and earlier draft checksum. Item 23 remains outstanding.

## 02/01/2027 — poc.56 daily vehicle details and camera sources

Issue #22 item 25 remains open. On the deployed .55 POC in cloud Chrome, the Heiwa and Obuse bridge stills decoded at 720px wide. All nine Gifu stills showed a load error. Matsumoto Castle and Shinhotaka embeds logged writeEmbed errors and playback was unconfirmed. The other 31 videos were not individually checked. These observations do not establish source outages or image freshness. Check on a physical device before accepting playback. The .56 draft prioritises source access and keeps the frame sandbox intact.

## 02/01/2027 — poc.55 shared itinerary navigation and spacing

PR #29 combines the .54 review galleries with .55 shared timeline improvements. Check the latest head and Pages run before reporting deployment. Test the trip scroller and title pins on a physical phone. Live Cam playback and user acceptance remain open. No production or Supabase changes.

## 01/01/2027 — poc.54 daily galleries

Check content/poc54-day-galleries and the first QA result for .54. Latest verified POC deployment is .53, PR #28. Gallery changes are limited to Japan review draft 14. No promotion of published data, Supabase or production change. Live Cam verification remains open.

## 01/01/2027 — poc.53 manual camera refresh

PR #28 is still draft. Run 53148142541 failed on the initial .53 head. Check the latest branch SHA and its own QA before considering a POC merge. Keep #22 item 25 open for real playback and route verification.

## 01/01/2027 — poc.53 on-demand Live Cam directory

Review ui/poc53-live-cameras and its first QA result. Last approved merge was .52. Confirm actual cross-origin image and video playback from a permitted origin before considering Issue #22 item 25 complete. The directory uses the V1 reference dates, which require route review. Keep the existing draft, production and Supabase unchanged.

## 01/01/2027 — poc.52 Today navigation and time limits

The user authorized .52 followed by merge of PR #27 to the POC. Verify the latest PR head, merge SHA and Pages result on GitHub. Keep Japan draft 13 isolated. No publication to Supabase, production changes or Step 15D.

## 01/01/2027 — poc.51 Today transport summary

Check the ui/poc51-today-summary Draft and its first QA result before continuing. The POC base is .50 at efccaa4. Japan draft 13, published data, Supabase and production are unchanged. PR #26 approval was for that release only.

## 01/01/2027 — poc.50 mobile photo captions, local QA

The latest verified deployment is .49 at 670f533. The mobile gallery change is on ui/poc50-mobile-gallery locally. Check GitHub for a later draft before continuing. The prior merge approval covered PR #25 only. No published data changes.

## 01/01/2027 — PR #25 release scope

The user authorized the extra castle daylight change followed by a POC merge. Check the latest PR #25 head and Pages run. The Japan review route uses draft 13, while the normal account route still reads published trip data. Do not infer approval for Supabase, production or Step 15D.

## 01/01/2027 — after PR #24

POC main at `a258c50` is deployed. Work on `content/poc48-japan-review` applies only to the isolated Japan draft and its validation. Check the latest Current State and the draft manifest before continuing. The previous PR merge approval covered #24 only.

## 01/01/2027 — V1-style weather and layout review

PR #21 is merged. The starting POC main is `96f4fab` (poc.46). The user approved a new Draft PR on `ui/poc47-v1-weather-density` for GitHub testing only. See the latest Current State and Issue #23. Inspect the first CI result and report any failure before further work. Keep the PR in draft for review. No merge, deployment, production, backend or trip data changes are authorized in this pass.

Check both desktop and small screens with all three font sizes. Compare forecast rows, region scores, navigation, gallery crops, stay details and checklist targets. Weather in the isolated review remains simulated. The historical #21 handoffs below describe the earlier branch.

This file exists so the project does not depend on chat memory.

## Latest handoff — 16/10/2026, PR #21 Draft-first CI

Read [Issue #23](https://github.com/yfgary/travelpilot-poc/issues/23), [user-approved override](https://github.com/yfgary/travelpilot-poc/pull/21#issuecomment-6198853855) and the newest Current State section before the historical handoffs below. The existing branch is `content/jp2027-vnext-unpublished-draft`; preparation starts at8d46bd1df3c9691d123d015da175a7ce7d5b3fb8. Test/docs-only Draft snapshot, App v2.0.0-poc.45 unchanged; no release.

- Local-full-PASS is no longer required before a reviewed Draft branch push. Review diff/secrets, build/TypeScript/diff and runnable focused evidence; disclose red/blocked results. Existing unchanged-source build and focused records may be reused.
- Latest complete local result is **3,185 PASS /15 FAIL /3,200**, exit1; no skip/retry/interruption. Affected focused70/70 and205-item2/2 are passing controls, not proof the15 failures are fixed. Do not repeat the full suite in the blocked local browser environment.
- Playwright1.63.0 requires bundled Chromium153; local system151 differs, bundled download is proxy CONNECT403-blocked. GitHub CI uses matching browsers; current PR QA35-minute timeout may still be insufficient. Do not alter workflow/test budgets without a separate reviewed task.
- Preserve all16 reviewed source files, Foundation/37-Place/font/viewport/cache/history assertions, Packet source-count repair and opt-in diagnostics. Only intended tests/docs plus this policy update are staged. Raw work/Trace/credentials/archive stay local and ignored.
- Local backup SHA256 `6888c7dcfcf0f08aa37314a48ed7d1dd275f7723e4f9d3c2260f36cfdccbf2bd` validated; external archive backup remains OPEN. Authorized remote commit protects committed source only. Never reset/recreate the original workspace to obtain a clean checkout.
- After Draft push: verify remote HEAD and source inventory; inspect first GitHub CI run/steps/logs/artifacts and report exact conclusion, including failure/cancellation/timeout. Then STOP for GPT-6 High review; no speculative fixes or extra full local run.
- No main, merge, deploy, Preview, Production, Supabase, published Japan/content/assets changes or Step15D. Critical automated safeguards and separate user UAT still gate Preview/release; all28 items are not accepted. Default Codex GPT-6.1 Sol Medium.

## Source of truth
Repository documentation is authoritative for project state:
- `AGENTS.md`
- `docs/V2_MASTER_SPEC.md`
- `docs/V2_ARCHITECTURE.md`
- `docs/V2_DATABASE_SCHEMA.md`
- `docs/V2_DECISIONS.md`
- `docs/V2_ROADMAP.md`
- `docs/V2_CURRENT_STATE.md`
- `docs/V2_SCHEMA_VALIDATION.md`

## Recommended first message in a new ChatGPT conversation
> 繼續 TravelPilot V2。先讀 repo 內 AGENTS.md 同所有 docs/V2_*.md，尤其 V2_CURRENT_STATE.md 同 V2_DECISIONS.md。讀完先總結而家做到邊、已完成、未完成、known issues 同下一個 bounded task；未確認之前唔好改 code。Production 唔准改，只用 travelpilot-poc。

## End-of-task rule
Before finishing any implementation task:
- update `V2_CURRENT_STATE.md`
- record any changed decision in `V2_DECISIONS.md`
- record newly discovered high-risk/complex requirements
- identify the next bounded task
- state tests run and remaining known issues

## Why
Chat memory is useful but is not guaranteed to carry every technical detail into a new conversation. The repository documents are the durable handoff mechanism for ChatGPT, Codex, and future sessions.


## Continuity rule
Do not rely on ChatGPT Memory as the authoritative project record. At the beginning of a new conversation, read the repository documents first.

If `V2_CURRENT_STATE.md` contains a **Pending architecture review** section, explicitly summarize those pending items and ask/confirm before treating them as final decisions.

A recommendation discussed in chat is not a final project decision until it is either:
- explicitly approved by the user and recorded in `V2_DECISIONS.md`, or
- purely factual/documentation correction that does not change product behaviour.

## Minimal restart prompt
> 繼續 TravelPilot V2。先讀 travelpilot-poc 入面 AGENTS.md 同所有 docs/V2_*.md，尤其 V2_CURRENT_STATE.md、V2_DECISIONS.md 同 V2_SCHEMA_VALIDATION.md。先總結 Current Phase、已完成、Pending Review、Known Issues 同下一個 bounded task。未確認之前唔好改 code；Production 唔准改。

## Current immediate handoff — 10/10/2026

- POC baseline: **v2.0.0-poc.26**.
- POC main before this documentation-only handoff update: 6c8737fb09699de684b3eddb9058a86c520efcb8.
- Step 15C Japan repository/frontend integration is complete and CI/Pages passed **2,465 tests**.
- Exact Japan jp2027.1 Schema-5 payload is published/current in Supabase.
- Production remains untouched.
- **Do NOT start Step 15D yet.**
- The active task is **Pre-15D UI / Presentation / Function QA Round 1**, containing 28 user-reported items recorded in docs/V2_CURRENT_STATE.md.
- Highest-level theme: shared UI is too vertically sparse; sticky navigation, weather layout, Today Mode, itinerary presentation, attraction detail, Live Cam parity and V1 content fidelity need refinement.
- Treat this as a generic shared-component/data-model task. No Japan/day/country-specific UI branching.
- User has said there will be another QA round after this one.

Recommended new-chat first action:
1. Read AGENTS.md and all docs/V2_*.md.
2. Read the full Pre-15D Round-1 section in V2_CURRENT_STATE.md.
3. Summarize the 28 items grouped by shared UI, weather/Today, itinerary/data, attractions, Live Cam and content fidelity.
4. Inspect V1 production read-only where fidelity is questioned.
5. Do not modify production. Do not start Step 15D.
6. Before code changes, propose a bounded implementation order/release split so the 28 items are not patched as one uncontrolled rewrite.

## Approved Pre-15D R1 implementation handoff — 10/10/2026

- User approved **8 bounded QA rounds** and authorized only R1 now (items 1/3/4/5/21/28). POC App Version candidate **v2.0.0-poc.27**.
- Branch `qa/pre15d-r1-shared-shell`: shared sticky icon trip navigation; computed spacing for existing sticky selectors; scroll-aware Back-to-Top; technical trip identifiers/source/versions moved to quiet footer; global + checklist density; green/red connection indicator. Focused browser tests added.
- Confirm full POC CI suite and Pages deployment before declaring R1 verified; no local npm runner is available in this connector-driven session.
- Original `jp2027.1` data stays published/current and immutable for this change. Trip Schema 5 and all older readers unchanged. Production and live Supabase remain untouched. **Do not begin Step 15D.**
- Next implementation only after R1 gate: R2 Weather + Today, with user-requested **today's actual five-day data shown as explicitly-labelled simulated POC weather** for layout/score testing in out-of-horizon January 2027 dates. No claim of actual 2027 meteorological forecast.

## R1 CI repair handoff

- First R1 CI run [37992256506](https://github.com/yfgary/travelpilot-poc/actions/runs/37992256506): 2,465 PASS / 20 FAIL across five viewports; build green, deployment skipped. Only four unique failure causes (stale hardcoded version test; sticky test not accounting for main padding; two trip-information quick-nav headings short of sticky offset).
- Candidate R1 hotfix version **v2.0.0-poc.28**; wait for full CI & Pages green. Fixes test semantics precisely and increases info heading scroll clearance. No production/Trip Data/Supabase change.
- R2 staged Draft PR #9 currently also uses `poc.28` from the pre-hotfix parent. **Before merging R2, rebase/update it onto the new R1 main and advance R2 to the next unique App Version (at least poc.29).** Do not merge until R1 is verified.

## R2 Draft rebased after R1 hotfix (10/10/2026)

- R1 first suite 2,465 pass / 20 fail; corrective POC v2.0.0-poc.28 merged as `1474036`. Its new full CI run is the release gate; do not merge R2 while pending/failing.
- R2 is Draft PR #9 from `qa/pre15d-r2-weather-today`, rebased onto the R1 hotfix main, and separately versioned `v2.0.0-poc.29`.
- R2 has weather density/alignment/five-column desktop, colored score, clearly-labelled POC-only current-weather simulation for out-of-horizon planned days, Today navigation consolidation, and focused tests. Build/full suite and visual checks must still be completed before R2 merge.
- No production/Supabase/jp2027.1 changes. Do not start Step 15D.

### R2 validation correction (10/10/2026)

- Initial PR QA run `37996092829`: Build PASS, **2,495 passed / 5 failed**. Sole distinct failure: old Today visual test expects the removed out-of-range blank view for all five widths.
- R2 candidate corrected to **v2.0.0-poc.30**; test now verifies POC-only simulation warning, actual sample metrics/score and that matching-date real forecasts remain unsimulated. No UI/source payload change in the correction.
- Rerun full PR CI and keep PR #9 Draft until PASS. Production/jp2027.1 and Step 15D remain untouched.

## R3 Detailed Itinerary layout candidate — 10/10/2026

- User said go next after R2 PR QA. R2 `poc.30` complete pre-merge QA PASS and was squash-merged to POC `main` (`d20b341`); the R2 main CI+Pages gate must be checked before declaring deployed.
- R3 candidate v2.0.0-poc.31 on `qa/pre15d-r3-itinerary-layout`: day-jump D number + `day.title`, 3/2/1 image gallery geometry, inline mapped title action, compact timeline/cards and full-information accommodation presentation. Covers #7, #10, #11, #12, #17 only.
- R3 has new Playwright assertions and existing day jump snapshot expectations updated. Run entire PR QA before merge. Production repo, Supabase and published/current `jp2027.1` unchanged, Step 15D on hold.

## R4 metadata presentation stage A — 10/10/2026

- POC-only `qa/pre15d-r4-metadata`, candidate `v2.0.0-poc.32`; stage A code for #18 visible truthful transport prices and #19 Chinese accommodation type codes with unchanged original data, plus regression coverage.
- #15 requires user approval of an optional versioned **native-language name** field and verified content-authoring plan because strict Schema 5 has no such field. Do not pretend a Chinese name is a verified Japanese name, and do not change the already published `jp2027.1` snapshot.
- Check the R3 `poc.31` main CI+Pages gate; run R4 independent PR QA; do not merge an incomplete R4 or start Step 15D.

## R4 Schema 6 approved continuation — 10/10/2026

- User authorized POC Schema 6 + optional local/native name field while preserving Schema 1–5 and explicitly **prohibited publishing or editing Supabase trip data**. Current candidate App Version **v2.0.0-poc.33** on existing Draft PR #12.
- Schema6 extends Schema5 without rewriting older readers. Only optional `localName` on Place/Accommodation/Transport/NavigationTarget; generic UI renders a second line only when populated.
- Schema6 has Weather and exact-timing feature parity; readers/schema validation/remote/cache tests updated. POC Test fixture only, not a new Japan snapshot. Published `jp2027.1` remains byte-identical Schema 5; no Supabase requests made to publish/mutate.
- R4 #18 & #19 were already staged, retained in this PR. Complete GitHub PR QA and review before Merge. Follow-on to reach actual native names in Japan trip is a **separate content authoring + verified-source + new Trip Data Version + publication approval** decision.
- R3 main CI Pages gate must be verified. V1/Production untouched; Step 15D remains on hold.

- R4 QA fixture correction: v2.0.0-poc.34; Day 2 explicitly opened for Place native-name display, Day 1 lodging scoped. Prior PR CI was superseded; latest run must pass.

- Final R4 premerge audit: v2.0.0-poc.35, updated last stale TodayArchitecture schema assertion and added exact timing inheritance test; only latest PR QA counts.

- R4 pre-merge CI [38005282470](https://github.com/yfgary/travelpilot-poc/actions/runs/38005282470) failed 10 of 2,550 Playwright tests (only two outdated hardcoded Schema6-as-unsupported Loader cases repeated at all five widths). Updated both to CURRENT_TRIP_SCHEMA_VERSION+1 while retaining no-cache assertions; release candidate **v2.0.0-poc.36**. Need new full PR QA green before R4 Merge.

## Pre-15D R5 candidate and boundaries (10/10/2026)
- POC-only branch `qa/pre15d-r5-attractions`, App Version `v2.0.0-poc.37`. R4 `poc.36` merged `1914295` after green PR QA, main CI/Pages pending.
- R5 #24: two sticky shortcuts—day (canonical referenced days), location/region—below trip tab bar; status/day is intersected per occurrence. R5 #23: generic full paragraph renderer in shared Place Detail. No heuristic summaries/translations, no per-trip branches.
- **Data gap:** authentic Japan long-form Place content is not altered; separate verified new Trip Data Version authoring/publication authorization required to fully satisfy #23 on real Japan itinerary. Do not declare complete V1 content parity on presentation tests alone.
- New `tests/r5AttractionsQA.spec.ts` runs across five widths. Run R4 main deployment + R5 PR full tests, review mobile/desktop/fontrender, then merge POC only when green. Production/Supabase/jp2027.1 untouched; Step 15D blocked.

- R5 first QA Build failed due to importing a TSX renderer into Node tests; fixed by moving pure paragraph splitting to `src/data/richText.ts`. Candidate App Version v2.0.0-poc.38; rerun full PR CI before merge.

- R5 CI 38063368198: Build PASS, 2,552 Pass / 13 Fail; 5 minimal view excess h3, 5 incorrectly scoped test locator, 3 phone scroll not at sticky threshold. UI omits extra heading without rich detail; test scopes by section parent and computes viewport-specific scroll. Candidate v2.0.0-poc.39; full PR QA rerun required. R4 main CI/Pages PASS.


## R6 Live Cam — Draft-only handoff (11/10/2026)

- Existing R6 branch `qa/pre15d-r6-livecam` is based on R5 main `5f24bb66f1e31c544cb2bd3767e3db5f5ddfcbbe`. Before editing, R5 run **38070578671** build **114266971801** and Pages **114269689108** were verified successful. Candidate **v2.0.0-poc.41**, canonical package/lock version; no R6 deployment or merge.
- Read [V2_R6_LIVE_CAM_AUDIT.md](V2_R6_LIVE_CAM_AUDIT.md): V1 has **44 distinct media references**, but current immutable Japan **jp2027.1** has only **five external records**. Do not claim Japan camera-count/playback parity. All nine real native-browser attempts were **environment-tunnel blocked**; availability and real-provider framing/referrer restrictions remain unverified. Historical V1 dynamic camera/day associations must not override locked D6 village / D7 summit / D8 cave → city.
- Generic viewer merges exact same media source/capability (distinct external previews kept), preserves all context/actions without snapshot mutation, adds truthful load-vs-playback states and explicit fallback/retry. Conservative source security is retained. Still/preview timestamps are device load only, no auto-refresh/fake livestream.
- New `tests/r6LiveCamQA.spec.ts` uses visibly labelled intercepted test documents/images; Chromium actually enforces fixture CSP frame-ancestors and X-Frame-Options. They prove browser/UI mechanics, not real camera playback. Covers stalled visible frame, image failure/retry, deduplication, physical Schema5/6 offline cache, all five widths × three font sizes, keyboard/touch and immutable-scope audit. Existing Schema1–4 media/cache and all prior tests remain.
- Focused media/schema **320 PASS** and corrected R6/architecture **105 PASS**, clean install/build and visual review PASS. First full local run had **2,630 PASS / 10 source-guard failures**; guard corrections preserve no polling/network fetch, authorize only the R6 viewer, and fingerprint unaffected R5 files for shallow CI. Final complete local regression: **2,640/2,640 PASS (38.5m)**; build/typecheck and `git diff --check` PASS. See Current State for detailed evidence and history. Fresh Draft PR QA must be green separately; user has explicitly prohibited merge/deploy. Preserve all R1–R5 work.
- Production reference stays **8b5129b381d6ace94030b51c7b8de5c4e3d5f533**, exact Japan archive SHA **09a0bc1a5b75e50b579fd5ec4596912026cf8311fdf262df0c14ca6e235ea57e**, Schema6/readers1–6, demo versions and protected assets unchanged. No Supabase read/write or Trip Data publication occurs in this task. Real-provider verification and any newly approved immutable camera data version are separate future work. R7/R8 and **Step15D not started**.

## R7 Japan fidelity — Draft-only handoff (11/10/2026)

- R6 main **718b19d06fa779d9a343bebc480de6ceffa7113d / poc.41**: full CI **2,640 PASS**, Pages successful in run **38080139375**, build **114295176217**, deploy **114297224265**, verified before R7 edits. R7 stays on existing `qa/pre15d-r7-japan-fidelity`, candidate **v2.0.0-poc.42**; no merge/deploy.
- Read [R7 audit/proposals](V2_R7_JAPAN_FIDELITY_AUDIT.md) and its exact 36-Place field matrix. It distinguishes safe renderer fix, verified repository/canonical copy proposals, obsolete V1 route advice and uncertain facts needing decisions/verification. Prior external authoring origin is not known: jp2027.1 already lacks Nawate in earliest archive commit 6c8737f; V1 actually has both projection and separate Nawate backup.
- Only runtime edit: full Today activity rows now show existing authored descriptions via shared RichText, making check-in/buffer/rest instructions visible outside current focus. No highlights/times/data/logic generated or changed. New focused real-browser suite **75 PASS (1.4m)** across five widths/all fonts; exact Schema1–6 cached reads and immutable Japan D1/D9 prove presentation-only behavior. Existing focused regressions **320 PASS (5.4m)**; complete local regression **2,715/2,715 PASS (37.3m)**, original run recovered after conversation interruption without rerun. Clean install, build/typecheck and diff check PASS. Japan and synthetic responsive screenshots inspected; V1 browser reference read-only. Fresh Draft PR CI remains a separate review gate.
- **Do not claim Japan content parity complete:** Chinese labels, deeper attraction prose, Nawate, daytime castle-image mapping and SA/PA details are **unpublished docs-only proposals**. No new image, schema or dataVersion; seasonal/route/licence claims need verification. R5 #23 data gap and R6 #25 camera coverage/availability remain open.
- Production SHA **8b5129b381d6ace94030b51c7b8de5c4e3d5f533**, Supabase, exact jp2027.1 bytes, Schema6/readers1–6, demo versions, assets, stores/auth/checklist/weather/JMA/Today derivation and R1–R6 remain unchanged. Only an explicit one-file R7 fingerprint override permits the authorized shared Today presentation; all other prior fingerprints stay enforced.
- R7 Draft review and separate content publication authorization are next gates. R8 final cross-trip QA still pending. **Do not begin Step15D.**

## R8/8 final QA — review boundary (11/10/2026)

- Existing `qa/pre15d-r8-final-regression` is based on R7 squash **ef356cb75c597706321525c722995e4bd624ca26 / poc.42**. Before tracked edits, R7 main CI/Pages **38088143574** passed: **2,715 tests**, build **114318877866**, deploy **114321120443**.
- Candidate **v2.0.0-poc.43** fixes only known generic `onsen hotel` / `apartment hotel` category labels (space/hyphen variants), preserving case/whitespace normalization and unknown authored values. Actual Chromium exposed English type facts before correction. No schema/native-name inference, data, CSS, engine or cache change.
- Read [R8 acceptance](V2_R8_FINAL_ACCEPTANCE.md): **19 PASS / 8 PARTIAL / 1 BLOCKED**, not full Japan parity. In addition to the R7 gaps, six of seven canonical transport records lack verified prices. Issue 25 remains unverified camera coverage/playback. No fresh real-provider research or publication is authorized.
- Seven pages × five widths × three fonts: **105 diagnostics PASS**, 240 PNG captures plus measured sticky/overflow/status data; five contact sheets inspected. Patch-focused **60 PASS** and install/build PASS. Initial four-worker baseline had four 30s monolithic font-case timeouts; unchanged cases passed alone **5/5**. Four-worker full attempt stopped early after the same timeout; final complete local regression **2,745/2,745 PASS (36.9m), exit 0**, using proven two-worker resources. No failures/skips/retries or timeout/assertion weakening; diff/immutable/Production checks PASS. Post-fix 320 Large/1440 Medium screenshots inspected. Draft PR QA remains separate.
- All previous R1–R7 source fingerprints, protected assets, exact Japan checksum, UUID, Schema5 and fixed D6–D8 are preserved. Current reader **6**, supported **1–6**, demo Data Versions unchanged. Production **8b5129b381d6ace94030b51c7b8de5c4e3d5f533**, live Supabase and actual user state untouched.
- **One Draft PR after final local PASS; no merge/deploy.** Content source verification, Nawate itinerary choice, approved daytime asset, authentic names/long prose, roadside routes/fares and camera availability require a separate verified immutable Trip Data version and explicit publication approval. Step15D remains blocked.
