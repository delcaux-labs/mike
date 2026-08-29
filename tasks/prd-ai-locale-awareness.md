# PRD: AI Locale Awareness

## Introduction

The frontend has a multi-lingual feature (currently English and French) allowing
users to switch the UI language at any time. The AI agents are not yet aware of
this preference — they always reply in English, even when the user has selected
French as their UI language.

This feature propagates the user's active locale from the frontend to the
backend so that AI agents reply in the user's chosen language, and chat titles
are generated in that same language.

---

## Goals

- Agents reply in the same language the user has selected in the UI.
- Chat titles are generated in the user's chosen language.
- The feature covers all three interactive AI surfaces: main chat, project chat,
  and Word add-in chat.
- The implementation is minimal: a locale field sent in the request body, injected
  as a single instruction in the system prompt — no database migration required.
- Only the two supported UI locales (`en`, `fr`) trigger a language instruction;
  any other or missing value silently falls back to English (no instruction).

---

## User Stories

### US-001: Send locale in main chat request
**Description:** As the frontend, I want to include the user's current locale in
each chat stream request so the backend can act on it.

**Acceptance Criteria:**
- [ ] `mikeApi.ts` reads the current i18n locale from `i18n.language` at call
  time and includes it as `locale: "en" | "fr"` in the JSON body of the
  `POST /chat/messages` request.
- [ ] The field is omitted (or `undefined`) when the locale is not one of the
  supported values, not just when it is missing — no spurious values reach the
  backend.
- [ ] Typecheck passes (`npm run build --prefix frontend`).

### US-002: Send locale in project chat request
**Description:** As the frontend, I want to include the locale in project chat
stream requests for the same reason.

**Acceptance Criteria:**
- [ ] The same `locale` field is added to the project chat stream request body
  in `mikeApi.ts`.
- [ ] Typecheck passes.

### US-003: Send locale in Word add-in chat request
**Description:** As the Word add-in, I want to include the locale in the Word
chat request so the add-in replies match the user's language choice.

**Acceptance Criteria:**
- [ ] The Word add-in's chat request to `POST /word-chat/messages` includes the
  `locale` field drawn from its own i18n state.
- [ ] The field is omitted when not one of the two supported values.
- [ ] Typecheck passes (`npm run typecheck --prefix word-addin`).

### US-004: Parse and validate locale on the backend (shared)
**Description:** As the backend, I want to parse and whitelist the incoming
`locale` field so only known values influence behaviour.

**Acceptance Criteria:**
- [ ] A `parseOptionalLocale` helper is added to
  `backend/src/lib/chat/requestValidation.ts`.
- [ ] It accepts `"en"` or `"fr"` and returns the value; anything else (missing,
  unknown string, wrong type) returns `undefined` — it never returns a 400.
- [ ] Unit tests for the helper cover: `"en"`, `"fr"`, `undefined`, `null`,
  `"es"`, and a non-string value.
- [ ] Typecheck passes (`npm run build --prefix backend`).

### US-005: Inject language instruction into chat system prompt
**Description:** As the backend, I want to append a language instruction to the
system prompt when the locale is `"fr"`, so the agent replies in French.

**Acceptance Criteria:**
- [ ] A `buildLocaleInstruction(locale: string | undefined): string` helper is
  added in (or exported from) `backend/src/lib/chat/prompts.ts`.
- [ ] Returns the French instruction when `locale === "fr"`, empty string otherwise.
- [ ] `buildMessages` in `contextBuilders.ts` accepts an optional `locale`
  parameter and appends the locale instruction to the assembled system prompt
  (after personalisation, before the AVAILABLE DOCUMENTS block).
- [ ] `runLLMStream` in `streaming.ts` accepts an optional `locale` parameter
  and forwards it to `buildMessages`.
- [ ] The chat route, project chat route, and word-chat route each parse the
  incoming `locale` field and pass it through to `runLLMStream` / `buildMessages`.
- [ ] Unit tests cover `buildLocaleInstruction("fr")`, `"en"`, and `undefined`.
- [ ] Typecheck passes for backend.

### US-006: Generate chat title in the user's locale
**Description:** As a user, I want the auto-generated chat title to be in the
same language I have selected, not always in English.

**Acceptance Criteria:**
- [ ] `generateAssistantChatTitle` accepts an optional `locale` parameter.
- [ ] When `locale` is `"fr"`, the title generation prompt instructs the model
  to produce a French title.
- [ ] When `locale` is `"en"` or `undefined`, the existing English-title prompt
  is used unchanged.
- [ ] The chat and project-chat routes forward the parsed `locale` to the title
  generation call.
- [ ] Typecheck passes.

---

## Functional Requirements

- **FR-1:** The frontend must read `i18n.language` at request time and include
  `locale` in the body of every chat stream call (main chat, project chat,
  Word add-in), limited to values in `["en", "fr"]`.
- **FR-2:** The backend must whitelist the `locale` field; any value not in
  `["en", "fr"]` is silently ignored (treated as `undefined`), never a 400.
- **FR-3:** A non-empty locale instruction must be appended to the assembled
  system prompt only when `locale === "fr"`. English requires no instruction
  (the model defaults to English).
- **FR-4:** The locale instruction must appear after the personalisation block
  and before the `--- AVAILABLE DOCUMENTS` section so it does not interact with
  the untrusted-content fence.
- **FR-5:** The chat title generation prompt must be adapted per locale so that
  auto-generated titles appear in the user's language.
- **FR-6:** The Word add-in must source the locale from its own i18n state.

---

## Non-Goals (Out of Scope)

- Storing the locale preference in the database or user profile.
- Supporting locales other than `"en"` and `"fr"` in this iteration.
- Translating existing persisted messages or historical chat titles.
- Localising tool output (file names, citation markers, etc.).
- Any change to the database schema or migrations.

---

## Technical Considerations

### Frontend propagation path

`mikeApi.ts` imports `i18n` from `@/i18n` and reads `i18n.language` at call time.
Only values in `SUPPORTED_LOCALES` (`"en"` | `"fr"`) are forwarded as `locale`.

### Backend propagation path

```
POST /chat/messages (body: { ..., locale?: "en"|"fr" })
  -> chat.ts: parseOptionalLocale(body.locale)
  -> buildMessages(..., locale)          [contextBuilders.ts]
     -> buildLocaleInstruction(locale)   [prompts.ts]
     -> injected into systemContent
```

Same path for /project-chat/messages and /word-chat/messages.

### System prompt placement

Locale instruction is appended after the personalisation block (step 2) and
before the AVAILABLE DOCUMENTS block (step 3) in `buildMessages`. This keeps
it inside the trusted system section and does not risk interfering with the
spotlight fence.

### Title generation

`generateAssistantChatTitle` receives the locale and adds a one-line instruction:
> "Generate the title in French."

---

## Success Metrics

- When the UI is set to French, AI replies are in French within one message turn.
- Auto-generated chat titles appear in French when the UI is in French.
- Switching back to English causes the next assistant turn to reply in English.
- No regression in English-only usage (no change in prompt, no extra instruction).
- All existing backend and frontend tests continue to pass.

---

## Open Questions

- **Word add-in locale source:** Confirm that `i18n.language` is accessible at
  the point where the chat POST is built in the add-in, or identify the correct
  import path.
- **Locale drift mid-conversation:** If the user switches language mid-chat, each
  new request will carry the updated locale. Previous turns remain in the previous
  language — acceptable for this iteration?
