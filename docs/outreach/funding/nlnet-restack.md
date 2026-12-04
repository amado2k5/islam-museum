# NLnet Foundation — Restack assessment (watch; founder-written proposals only)

**Sources (all official, read 4 Dec 2026):** nlnet.nl/funding.html ·
nlnet.nl/restack (+ guide for applicants, eligibility, FAQ) · nlnet.nl/codesupply ·
nlnet.nl/opensocial · nlnet.nl/nren · nlnet.nl/OIS/european-dimension · GenAI
Policy v2.0 (nlnet.nl/foundation/policies/generativeAI) + its FAQ + the
20 Oct 2026 announcement.
**Prepared 4 December 2026. Nothing submitted. Decision: WATCH — see §1.**

## 1. Decision, and why

**Do not submit for the 3 January 2027 deadline.** One fund (Restack) has a narrow,
honest fit — a tooling work package only, never the museum's content — and even
that is blocked unless the founder accepts NLnet's GenAI conditions:

- **GenAI Policy v2.0 (in force 20 October 2026), exact:** "It is **not** allowed
  to use generative AI during the writing of proposals, nor when providing answers
  during the interactive evaluation of proposals. This includes LLM generation of
  ideas, as well as restructuring, shortening and translation." (Accessibility
  exception only.) For funded work: "It **is not** allowed to use generative AI
  for producing artefacts of any kind, including code, design, and documentation."
  **Read-only** use is allowed (AI reviews human-written code; the human writes
  all fixes). "Costs incurred for AI usage are not eligible for reimbursement."
  Failure to comply "may result in rejection of the proposal, submitted work not
  being accepted for payment, or ultimately in the termination of the running
  grant."
- The FAQ is explicit that there is no flexibility exception outside the
  accessibility exception and a transitional arrangement for concluding NGI Zero
  programmes: "AI coding assistants write most of the code and/or documentation in
  my project, is this compliant with the GenAI policy? — **No.**"
- Pre-existing AI-generated code is **not** disqualifying, but must be disclosed in
  the form's AI-disclosure section ("Will my proposal be disqualified if my
  codebase contains pre-existing LLM-generated code? — No. But you do need to
  disclose…"). The museum already discloses its AI-assisted build publicly, which
  matches the policy's transparency minimum.

An agent-drafted or agent-submitted proposal would breach the policy on its face.
Deadlines are bimonthly (3rd of every odd month) and Restack runs to 2030, so
waiting costs one cycle: the watch date is **~3 March 2027**, for a proposal the
founder writes himself if he chooses to.

## 2. Active funds (nlnet.nl/funding.html, read 4 Dec 2026)

General frame: "We provide grants between 5.000 and 50.000 euro — with the
possibility to scale them up if there is proven potential." · "In principle anyone
can apply: individuals, research organisations, non-profits, public institutions,
companies of any size and type, etc." · "All projects must be free/libre/open
source." · Cost-recovery, not commercial rates.

| Fund | Theme | Range | Fit |
|---|---|---|---|
| **Restack** | "Operational internet commons across the technology stack"; shared building blocks; full-stack security, supply chain, reproducibility | €5k–€50k first proposal; €7M total to 2030; current call opened 3 Nov 2026, **deadline 3 Jan 2027 12:00 CET** | **Tooling only** (§4) |
| CodeSupply (pilot) | Software **package-metadata** supply-chain security | €5k–€50k; €400k reserved | **No fit** — the museum's licence validator checks content records, not software-package metadata; reframing would stretch the theme |
| Open Social Fund | W3C ActivityPub / Fediverse | €5k–€50k; €480k total | **No fit** — no federation component |
| Research & Higher Education Technology Fund | R&E network initiatives | Not published | **No fit** — no guide/range; founder is not an R&E-network institution |

Concluding funds (NGI Zero Commons Fund etc.) are "running but no more open calls"
— not available despite the Commons theme having been the closest historical match.

## 3. Eligibility — Canada and individuals are NOT the problem

- Restack eligibility page: "There are no categorical exclusions of persons who
  may not receive support from Restack." The project must have a strong "European
  dimension": people from Horizon Europe-eligible countries receiving **at least
  60% of the funds**.
- NLnet's European-dimension page lists **Canada** among the Horizon
  Europe-eligible countries and states people from those countries "can
  participate **on the same terms** as those from EU member states." A solo
  Canadian founder receiving 100% of the funds satisfies the test as published.
  (Caveat, flagged not hidden: Canada's Horizon Europe association is to Pillar II
  and NLnet's page says the Commission's lists lead in case of discrepancy — expect
  the question at stage 2; the factual answer is residence in a country on NLnet's
  own list.)
- FAQ: "Do I need to have a legal entity like a company to apply? — **No.** You
  can apply as an individual, or as a formal or informal organisation of any type."

## 4. The one honest work package — and the scope lines

Restack's knock-outs require proposals that "have research and development as
their primary objective" and fit the Open Internet Stack goal. Also exact: "**AI-related
projects are not within scope** — unless they are already widely used throughout
society (> 1 million active human users)… (This stipulation exclusively concerns
GenAI…)" — with the note that "deterministic and reproducible generation of source
code" and other non-GenAI automation **are** potentially in scope.

- **Content does not fit.** Records, prose, translations and the graph's data are
  content, not stack R&D. Do not propose them to any NLnet fund.
- **The tooling can fit**, framed truthfully as a reusable building block: (a) the
  TypeScript validator suite (schema / dates / links / licences / content-safety
  blocklist) for large git-based structured corpora; (b) the deterministic
  static-publishing pipeline (git knowledge graph → static site + versioned static
  JSON API with OpenAPI spec + graph exports) as a local-first/static-first
  pattern; (c) WCAG 2.2 AA remediation of the generated templates (Restack's own
  scale-up conditions require WCAG-compliant deliverables; accessibility audits
  are a support service). The API/graph exports being AI-*consumable* does not make
  this an AI project — the GenAI FAQ treats infrastructure that "contains no AI
  itself" and is useful outside AI ecosystems as likely in scope.

## 5. Mechanics (guide + FAQ, read 4 Dec 2026)

- Scale-up: >€50k requires a successfully concluded smaller project; max per
  proposal €150k (Restack); max per third party over the programme €500k.
- Grants are **donations formalised in a Memorandum of Understanding**; the final
  amount is set in the MoU; withdrawal before signing is possible.
- **Payments are in arrears, by milestone**: "No, the grant is not paid out up
  front. Instead you divide your project into milestones… Once you reach a
  milestone you send in a request for payment." Work before official selection
  cannot be paid.
- Assessment takes **3–5 months** from the deadline. Two stages; stage-1
  knock-outs are fund alignment, R&D as primary objective, European dimension.
  Scoring: technical excellence/feasibility **30%**, relevance/impact/strategic
  potential **40%**, cost effectiveness **30%**; weighted score must exceed
  **5.0/7** to reach stage 2 (interactive questions).
- Facilities & administrative (overhead) costs "are generally not considered
  eligible expenses" (capped at 25% in exceptional circumstances). Default project
  duration 12 months from MoU. Deliverables must be published under recognised
  open licences; WCAG compliance and security-audit handling condition later
  funding.
- The form (nlnet.nl/propose) asks: fund, title, websites/repos, summary
  (≤1,000 chars), amount + budget breakdown (≤4,000), comparison with existing
  efforts (≤4,000), technical challenges (≤4,000), ecosystem/users (≤2,000),
  background (≤2,000), other funding (≤1,000), and an **AI disclosure section**.
  Its header reads: "Proposals and projects should be made **by humans, not AI**."

## 6. Internal planning skeleton — NOT proposal text

> ⚠ Under GenAI Policy v2.0 the founder must write any actual proposal himself, in
> his own words, without AI drafting, restructuring or translation. This skeleton
> exists so he can decide *whether* to apply and *what* to write. **It must not be
> copied into the application form.**

**Working title:** GitGraph Commons Toolkit — reusable validation, static API and
graph-export tooling for git-based open knowledge graphs.
**Problem:** open-knowledge projects that keep a corpus in git each rebuild their
own validation, publishing and API layer. islam.museum runs such a pipeline at
unusual scale (91,634 records; 128,275 edges; 279,675 prose files; static site +
OpenAPI-specified static JSON API + graph exports; no application server), but the
tooling is museum-specific and undocumented for reuse.
**Approach (all funded code/docs human-written; GenAI read-only review only,
disclosed):** extract and generalise (1) the validator suite as a configurable
package; (2) the deterministic static-API generator; (3) WCAG 2.2 AA remediation
of the generated-site templates, verified by an independent accessibility audit;
pilot re-adoption by islam.museum as the reference deployment.

| Milestone | Deliverable | Indicative |
|---|---|---|
| M1 | Validator suite as standalone configurable package; tests; docs | €9,000 |
| M2 | Static-API + OpenAPI generator generalised; versioning documented | €10,000 |
| M3 | Graph-export module (incl. Neo4j/MCP-compatible export) as reusable component | €8,000 |
| M4 | WCAG 2.2 AA remediation of templates; independent audit; fixes | €8,000 |
| M5 | Reference deployment; external pilot feedback; docs; release 1.0 | €7,000 |
| **Total** | | **€42,000** (inside the €5k–€50k first-proposal range) |

Amounts are planning placeholders apportioned by effort; the budget basis is the
founder's real cost-recovery rate. No AI-tool costs; no overhead claimed. A smaller
first slice (M1+M2, ~€19k) is the lower-risk way to prove delivery under the
human-only condition.
**Mandatory disclosures in the form:** proposal written by the founder without
GenAI; pre-existing codebase contains significant AI-generated code (publicly
disclosed by the project); funded work human-produced with read-only AI review;
applicant an individual resident in Canada receiving 100% of funds; no other
funding for this work package.

## 7. Adversarial review — three likeliest rejection reasons

1. **Relevance (40% of the score) against core-infrastructure competitors.** A
   knowledge-publishing toolkit competes with proposals for the stack itself. The
   honest pitch is the reuse case (other git-based open corpora), not the museum's
   traffic. Residual risk: high.
2. **Any AI involvement in the proposal text or funded artefacts is disqualifying
   in effect** — and this project's established method is AI-assisted. The only
   compliant path is genuinely human execution of the funded package, at toolkit
   scope, with disclosure. If the founder cannot commit to that, the correct
   decision is not to apply.
3. **Solo capacity**: one founder, full-time employed, milestone model. Mitigated
   by the arrears structure (no payment is due for undelivered milestones) and by
   scoping to M1+M2 first — but reviewers will weigh it.

## 8. Odds

Not estimable: no compliant proposal text exists yet, and none can be drafted by
an agent. If the founder writes the M1+M2 slice himself, the application is
eligible and honestly framed; competitiveness against the Restack field is modest.
