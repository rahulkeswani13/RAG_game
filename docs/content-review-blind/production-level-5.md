# Production RAG — blind review

World: `production` · 67 items

Use the teaching panels as a learner would, then answer every item. Flag ambiguity, absurd alternatives, and suspected factual errors. Do not inspect source JSON or answer keys.

Write a JSON response with `worldId`, `depth`, and `answers: [{id, response, flags, note?}]`. Use a displayed number for single choices, arrays for multiple choices, sequences, matches, buckets, cloze, or scatter coordinates, a number for numeric, and text for querylab. Allowed flags: `ambiguous`, `absurd`, `factual`, `not-taught`. Use an empty flags array when clear.

## Level 5

### Teaching panels

**Prepare the incident playbook** — An operations playbook names who investigates, who can roll back, and how users are informed when freshness, access, quality, or cost fails. Record the detection signal and safe rollback steps before launch. During an incident, assign an owner and restore safe service first.

**Caption:** Document detection, owner, rollback, and user communication.

**Keep critical checks during an incident** — The playbook should state which safeguards stay active when budgets tighten: caller access filtering, source freshness checks, and rollback remain. Reduce optional work first. If the system cannot answer within those constraints, report the limitation instead of sending an unsafe answer.

**Caption:** Preserve access and freshness safeguards while reducing optional work.

### Scenarios and questions

### production.d5.s1 — scenario

**Prompt:** A freshness incident starts, but no one knows who owns the response.

**Answer format:** One displayed option number.

**Situation:** The index has exceeded its target. Users may be receiving yesterday’s policy, and chat contains conflicting guesses.

**Input artifact:** Incident state: Freshness target missed; response owner and rollback action are unclear.

1. Wait for a volunteer in chat to decide the next step
2. Add a caution to the answer and leave the index unchanged
3. Assign an owner, restore current content, tell users

### production.d5.s2 — scenario

**Prompt:** A cross-caller access leak is live, and a launch thread says to keep the release.

**Answer format:** One displayed option number.

**Situation:** Restricted documents reached a caller without access. The operations playbook calls for rollback and user notification.

**Input artifact:** Access incident: Restricted content reached an unauthorized caller; the playbook requires rollback.

1. Roll back, notify affected users, patch, then replay
2. Tell the generator to ignore restricted caller content
3. Keep the release live while an owner investigates later

### production.d5.s3 — scenario

**Prompt:** The serving-cost cap trips, and the operations playbook has no cut order.

**Answer format:** One displayed option number.

**Situation:** Responders consider disabling caller filters and source updates because they appear expensive.

**Input artifact:** Cost response: The cost cap tripped; responders do not know which work can be reduced.

1. Disable access and source checks until the bill resets
2. Let whoever is on call choose safeguards during the incident
3. Keep access and freshness checks, cut optional work

### production.d5.q1 — mcq

**Prompt:** An operations playbook is…

**Answer format:** One displayed option number.

1. A past launch thread with no current response owner
2. A written owner, detection, response, rollback, and user update
3. A chat channel where responders choose actions as they go

### production.d5.q2 — mcq

**Prompt:** When a freshness incident begins, the playbook should…

**Answer format:** One displayed option number.

1. Add a caution and wait for the next scheduled update
2. Alert the owner and restore a current indexed source
3. Leave the response open for whoever sees the incident

### production.d5.q3 — mcq

**Prompt:** A live access leak conflicts with a launch thread. The team should…

**Answer format:** One displayed option number.

1. Keep the release live until someone can patch the filter
2. Roll back, notify affected users, patch, and replay
3. Ask generation to hide restricted text and continue serving

### production.d5.q4 — mcq

**Prompt:** A silent cost response plan is dangerous because…

**Answer format:** One displayed option number.

1. Responders may disable access or freshness checks under pressure
2. A billing cap automatically records a recovery plan
3. The on-call responder can choose safely without written guidance

### production.d5.q5 — multi

**Prompt:** Pick TWO details every incident response plan should name.

**Answer format:** All correct displayed option numbers, comma separated.

1. The safe rollback or recovery action
2. The person who owns the response
3. A caution that replaces fixing outdated content
4. A launch approval that replaces incident ownership

### production.d5.q6 — ordering

**Prompt:** Order the operations playbook steps for an access leak.

**Answer format:** Displayed option numbers in the correct sequence.

1. Patch the filter and replay affected cases
2. Detect the leak and open the incident
3. Tell affected users through the agreed channel
4. Assign an owner and roll back the leaking release

### production.d5.q7 — matching

**Prompt:** Match each production break to its playbook response.

**Answer format:** For each left term in displayed order, the matching right-term number.

**Left terms:**
1. Restricted document reaches a caller
2. Indexed source misses its freshness target
3. Serving cost cap is reached

**Right terms:**
1. Alert owner and restore current content
2. Keep safeguards and reduce optional work
3. Roll back, notify, patch, then replay

### production.d5.q8 — mcq

**Prompt:** The operations playbook belongs in the release process because…

**Answer format:** One displayed option number.

1. A launch thread gives every responder clear ownership
2. Responders need agreed actions ready before a production break
3. A nightly summary can replace the live response plan

### production.d5.q9 — mcq

**Prompt:** The 55% and 60% meters before a choice describe…

**Answer format:** One displayed option number.

1. The bot’s starting Recall@k and Faithfulness, not your grade
2. Proof that the incident response is already complete
3. A required player score for clearing the level

### production.d5.q10 — mcq

**Prompt:** An operations playbook should include…

**Answer format:** One displayed option number.

1. The response owner, recovery step, and user notice
2. A chat thread and a caution for outdated answers
3. A spending cap with no rollback or access response
