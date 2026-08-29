# PRD: Frontend Internationalization (i18n) & French Translation

## Introduction

Add full internationalization (i18n) support to the Mike AI web application and provide complete French translations for the frontend interface. Users will be able to seamlessly toggle between English and French via a language selector located in the User Settings/Profile section (`/settings`). The selected language is persisted in client storage (`localStorage` and cookies) and applied immediately without requiring a full page refresh.

## Goals

- Implement client-side internationalization using `i18next` and `react-i18next` with support for English (`en`) and French (`fr`).
- Provide complete, accurate French translations across all major UI modules (navigation, authentication, dashboard, assistant chat, document viewers, review tables, workflows, settings).
- Integrate an accessible language selector dropdown / radio group within the user profile/settings view (`/settings`).
- Persist language selection in `localStorage` and a cookie so user preference survives sessions and browser restarts.
- Ensure fallback to English (`en`) for missing keys with no broken layout or runtime exceptions.

## User Stories

### US-001: Set up i18n infrastructure with i18next
**Description:** As a developer, I want to establish the i18n infrastructure in the Next.js frontend so that translation keys and locale switching are available throughout the application.

**Acceptance Criteria:**
- [ ] Install and configure `i18next` and `react-i18next` in `frontend/package.json`.
- [ ] Define modular dictionary resource structures (e.g. `common`, `auth`, `settings`, `chat`, `documents`, `workflows`, `tabular`).
- [ ] Create `i18n` configuration module that initializes with default language `en` and fallback `en`.
- [ ] Support language persistence reading from and writing to `localStorage` and `cookie`.
- [ ] Typecheck/lint passes (`npm run lint --prefix frontend`).

### US-002: Add Language Selector in User Profile Settings
**Description:** As a user, I want to change my interface language in my profile settings so that the app displays in my preferred language.

**Acceptance Criteria:**
- [ ] Add a "Language" / "Langue" section to the main Settings page (`/settings`).
- [ ] Render a dropdown or option selector showing "English" and "Français".
- [ ] Highlight the currently active language.
- [ ] Changing the selection immediately updates the app locale and stores the new preference.
- [ ] Accessible focus indicators and keyboard navigation are preserved.
- [ ] Typecheck/lint passes.
- [ ] **[UI]** Verify in browser using dev-browser skill.

### US-003: Translate Shell, Navigation & Common Components
**Description:** As a French-speaking user, I want the sidebar, header, global actions, modals, and status badges in French so that I can navigate the application comfortably.

**Acceptance Criteria:**
- [ ] Translate navigation items (Projects, Library, Workflows, History, Settings, Support).
- [ ] Translate project directory controls, folder management, search bars, and creation dialogs.
- [ ] Translate shared modals (confirmation dialogs, delete popups, upload modals).
- [ ] Typecheck/lint passes.
- [ ] **[UI]** Verify in browser using dev-browser skill.

### US-004: Translate Assistant Chat & Document Workspace
**Description:** As a French-speaking user, I want the AI chat interface, prompt inputs, model selector labels, citation popups, document cards, and diff viewers to display in French.

**Acceptance Criteria:**
- [ ] Translate chat starter prompts, placeholder texts, send buttons, and streaming states.
- [ ] Translate AskInput popups (questions, choices, skip/confirm buttons).
- [ ] Translate document preview headers, page counters, and diff action buttons ("Accept", "Reject").
- [ ] Translate citation popups and source document previews.
- [ ] Typecheck/lint passes.
- [ ] **[UI]** Verify in browser using dev-browser skill.

### US-005: Translate Tabular Review, Workflows & Settings
**Description:** As a French-speaking user, I want tabular review tables, workflow catalogs, and all settings sub-pages to display in French.

**Acceptance Criteria:**
- [ ] Translate Tabular Review toolbar, column headers, cell summaries, status pills, and export options.
- [ ] Translate Workflow catalog cards, pack details, runner interface, and run history.
- [ ] Translate all settings tabs (Profile, Appearance, BYOK / API Keys, Connectors, Features, Models, Personalisation, Privacy, Security).
- [ ] Typecheck/lint passes.
- [ ] **[UI]** Verify in browser using dev-browser skill.

### US-006: Translate Authentication & Onboarding Flows
**Description:** As a French-speaking user, I want the login, signup, password reset, MFA verification, and onboarding screens in French.

**Acceptance Criteria:**
- [ ] Translate Login and Signup forms, OAuth buttons ("Continue with Google"), and validation messages.
- [ ] Translate Forgot Password and Reset Password views.
- [ ] Translate Onboarding profile and practice selection steps.
- [ ] Typecheck/lint passes.
- [ ] **[UI]** Verify in browser using dev-browser skill.

## Functional Requirements

- **FR-1**: The application must support English (`en`) and French (`fr`), defaulting to `en`.
- **FR-2**: The user can change the active language via a selector in `/settings`.
- **FR-3**: Language preference must be persisted to `localStorage` (key: `mike_locale`) and a cookie (`mike_locale`) for server-side / initial-render awareness.
- **FR-4**: UI components must react dynamically to language changes without requiring a browser page reload.
- **FR-5**: All dynamic text formatting (dates, numbers, lists) must use locale-aware formatters (`Intl.DateTimeFormat`, `Intl.NumberFormat`) matching the active language.
- **FR-6**: Missing keys in French must cleanly fall back to the English string without rendering raw key paths or breaking React hydration.
- **FR-7**: The root HTML `lang` attribute (`<html lang="fr">` or `<html lang="en">`) must reflect the active language for accessibility and screen reader support.

## Non-Goals (Out of Scope)

- Translating document contents or uploaded user files (PDFs, DOCX, XLSX).
- Changing backend LLM generation language automatically (chat model generates responses in the language of the prompt or document unless specified in prompt/workflow).
- Translating backend server log messages or database error codes directly at the database layer.
- Database schema changes to `user_profiles` (language preference is managed client-side in browser storage for this phase).
- Translating Microsoft Word Add-in native taskpane menus outside the shared UI components.

## Design Considerations

- **Visual Alignment**: French text strings are typically 15–30% longer than English equivalents. Ensure buttons, table headers, sidebar labels, and pill controls have appropriate flex-wrapping or truncation with tooltips to prevent visual overflow.
- **Design System Tokens**: Language selector must match the existing Liquid Glass design system, utilizing `LIQUID_GLASS_SUBTLE_CLASS`, `PillButton`, or shadcn select primitives as defined in `docs/design-system.md`.
- **Icons**: Use existing Lucide icons (`Languages`, `Globe`, or `Check`).

## Technical Considerations

- **Package Dependencies**: Add `i18next`, `react-i18next`, and `i18next-browser-languagedetector` to `frontend/package.json`.
- **Turbopack & Cloudflare Compatibility**: Ensure translation files are bundled statically (e.g. standard JSON/TypeScript dictionary modules) so they work seamlessly with Next.js Turbopack, Docker production builds, and OpenNext Cloudflare deployments.
- **Component Organization**: Translations organized in `frontend/src/locales/en/` and `frontend/src/locales/fr/` split by domain (`common.json`, `auth.json`, `chat.json`, `settings.json`, `workflows.json`, `tabular.json`).

## Success Metrics

- 100% of static and dynamic UI copy translated into natural, professional French legal terminology.
- 0 layout breaks or overlapping text across supported screen sizes.
- Instant (<50ms) UI language switching with zero page reload.
- 100% test pass rate with no TypeScript or lint regressions.

## Resolved Decisions

- **Date Formatting**: Adheres to the French standard (`DD/MM/YYYY` / `DD MMM YYYY`) when the French locale is selected, and English format (`MMM DD, YYYY` / `MM/DD/YYYY`) when English is active, powered by `@/app/lib/formatDate`.
- **Sidebar Quick Toggle**: A quick language switch button (`FR` / `EN`) is included in the sidebar user menu in addition to the full selector in `/settings`.
