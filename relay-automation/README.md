# Relay automation examples

[Interactive portfolio and one-minute walkthroughs](https://jeffrey-nesperos.almondfinch19.chatgpt.site)

Five workflow decisions extracted from my independent portfolio. The sample events, identifiers and test scenarios are synthetic. Run locally with Node.js 24. No credentials, dependencies, cloud writes or outgoing messages are required.

Download this directory and run `node check.mjs` from it. The test runner supplies only inputs to the rules. It checks each result against the expected fields after processing the batch. Every batch starts with a fresh state.

| Project | Events | What to inspect |
|---|---:|---|
| LeadFlow | 20 | Compare events 1, 3 and 4. A replay differs from a new inquiry by a returning contact. |
| LedgerFlow | 25 | Compare the same invoice number across vendors, incorrect totals and missing identifiers. |
| SupportPilot | 15 | Check whether each question earns an answer with a source, clarification or human review. |
| CutReview | 28 | Reject a cut, open a newer one and repeat the approval. Only one handoff should be created. |
| SyncOps | 24 | Simulate a rate limit and a late update. Verify the transition to won raises one alert. |

The included benchmark reports median time per in-memory batch over 21 samples of 500 runs after warmup. It excludes networks, databases, OCR and external integrations. Results depend on hardware. These checks measure the supplied cases only. They do not establish field accuracy or financial savings.

The full app uses persistent storage and was tested separately. This directory contains only the decision logic and tests. The support example uses explicit keyword rules. The simulated sales and delivery flags do not send messages or publish media.
