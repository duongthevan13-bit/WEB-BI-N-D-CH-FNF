# V6.0.0 — Full rebuild and hardening

- Replaced inline Gemini request loop with a separately testable client using Interactions API first and GenerateContent compatibility fallback.
- Handles model 404 by moving to fallback models, retries transient errors a bounded number of times, and stops on authentication errors.
- Added ZIP preflight size guard before `arrayBuffer()`, file-count/expanded-size/per-entry/compression-ratio checks, and 500 MB output cap.
- Added a focused conversion-workbench knowledge pack with 26 practical validation rules.
- Bumped service-worker caches and added both helper modules to the offline app shell.
- Revalidated manifests and updated all version metadata/docs.
- Test suite includes mocked Gemini and ZIP safety regression tests; actual Gemini key and Android game runtime are not part of automated tests.
