# Abilities

| System | What decides it |
| --- | --- |
| Racial ability | The race. Never rolled (`data/authoring/racial-authoring.mjs`). |
| Additional ability eligibility | Wheel: Yes / No, 50/50. |
| Ability count | Wheel: one 50%, two 27%, three 14%, four 6%, five 3%. |
| Ability type | Wheel of about 340 types in five tiers (`data/authoring/ability-authoring.mjs`). No repeats. |
| Power, Power mastery | Their own wheels (see CHARACTER_PROFILE.md). |
| Name and description | Written afterwards from the rolls. Text never changes a roll. |

These are creation ruleset 5, on their own `gifts` random stream. On the journey, **Learn a Power** reopens the ability wheel. When Power or mastery changes, descriptions are rewritten and names are kept.

Each ability slice is tiny, so wheel effects and reactions use the tier's odds (`option.odds`). The recorded probability and the landing are still `weight / total`.

## Writers

No AI service is needed. All 320 additional abilities and 94 race disciplines have hand-written text (`src/abilities/ability-flavor.js`, `src/abilities/discipline-flavor.js`), scaled by the character's Power and mastery (`src/abilities/abilities.js`). With a provider configured, AI text replaces it in the background. It is stored with the character (`abilityText`) and cached by request (`.runtime/abilities/`, or the edge cache).

The validator drops entries for unrequested abilities, missing or oversized fields, markup and links, and scale words above the rolled Power. It cannot judge every sentence, so treat AI text as flavor, never as rules.

## Providers

Set any of these in the environment before `npm start`. They are tried in this order (override with `AI_PROVIDER=groq,gemini`).

| Provider | Variables |
| --- | --- |
| gemini | `GEMINI_API_KEY` |
| groq | `GROQ_API_KEY` |
| openrouter | `OPENROUTER_API_KEY` |
| cloudflare | `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_API_TOKEN` |
| custom (any OpenAI-compatible URL) | `AI_BASE_URL`, `AI_MODEL`, optional `AI_API_KEY` |
| openai (paid) | `OPENAI_API_KEY` |

Each default model can be overridden with `<NAME>_MODEL`. Model ids and free limits change often; check the provider's own pages.

## Playing with the computer off

`server.mjs` only runs while your computer does. `worker/index.js` hosts the whole game on Cloudflare Workers and writes abilities with Workers AI, which needs no API key and has a daily free allowance.

```powershell
npm.cmd run build
npx wrangler login
npx wrangler deploy
```

The site is public to anyone with its address. Requests are rate limited per visitor, but visitors share your daily allowance. To add another provider, use `npx wrangler secret put GEMINI_API_KEY`. Portraits and AI commentary are not available in this deployment, and saved characters stay in each browser (export to move them).

This has not been deployed or run on Cloudflare.
