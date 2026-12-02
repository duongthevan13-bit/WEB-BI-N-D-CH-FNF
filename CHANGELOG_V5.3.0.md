# V5.3.0 — Gemini FNF Assistant

- Replaced DeepSeek integration with Google Gemini API REST `generateContent`.
- Default model: `gemini-2.5-flash` (free tier eligibility and quotas depend on account/model).
- Gemini API key remains in the page session; no Local Storage/GitHub persistence.
- Consent gate retained; sends scan metadata only, not ZIP/audio/images/source files.
- Converter and offline FNF knowledge tools retained.
