# Test report — V6.0.0

The release test result is generated locally by `node tests/run-all.cjs`. The test suite contains static converter regression tests, curated pack/manifest validation, Gemini client mocks and archive guard limit tests. It cannot execute the actual FNF V-Slice 0.8.8 Android runtime or validate a user's private Gemini API project.

Required checks:
- Both HTML entry points are byte-for-byte identical.
- All registered knowledge pack files exist and match exact manifest byte counts.
- Every pack is ≤25 MB and declared aggregate ≤500 MB.
- Gemini 404 fallback, 401/403 stop, 429 retry, legacy compatibility and successful Interactions response are mocked.
- Archive upload ceiling, file count, expanded bytes, individual file size and compression-ratio checks are tested.
- Every generated JSON artifact is parsed before ZIP export; final ZIP hard limit is 500 MB.
