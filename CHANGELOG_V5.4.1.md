# V5.4.1 - Gemini overload retry and fallback

- Retry once on temporary HTTP 429/500/503 errors.
- Automatic fallback sequence: selected model, gemini-2.5-flash, gemini-2.0-flash (duplicates removed).
- Does not fallback on authentication errors (401/403) or request validation errors (400).
- Timeout/network errors are reported; fallback behavior depends on provider availability.
- Fallback model availability and quota are not guaranteed; check current Google AI Studio model availability.
