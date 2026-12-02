# FNF Knowledge sources & version policy

## Official FNF sources
- FNFC specification: https://github.com/FunkinCrew/Funkin/blob/main/docs/FNFC-SPEC.md — FNFC package, metadata/chart split, variation IDs, difficulties and song playData.
- Official chart guide: https://funkincrew.github.io/funkin-modding-docs/02-custom-songs-and-custom-levels/02-01-creating-a-chart.html — chart editor and `.fnfc` as a ZIP containing manifest, metadata, chart and audio stems.
- Variations guide: https://funkincrew.github.io/funkin-modding-docs/02-custom-songs-and-custom-levels/02-04-what-are-variations.html — variation grouping and file naming.
- Adding variations: https://funkincrew.github.io/funkin-modding-docs/02-custom-songs-and-custom-levels/02-05-adding-variations-to-existing-songs.html — variation assets and JSON merge patch.
- Stage guide: https://funkincrew.github.io/funkin-modding-docs/04-custom-stages/04-01-creating-a-stage.html — stage props, zIndex, position, scale, alpha, scroll, and animation fields.
- Using stage in song: https://funkincrew.github.io/funkin-modding-docs/04-custom-stages/04-02-using-a-stage-in-a-song.html — stage selection through song metadata.
- Character in song: https://funkincrew.github.io/funkin-modding-docs/03-custom-characters/03-02-using-a-character-in-a-song.html — player/girlfriend/opponent references.
- CharacterData source: https://github.com/FunkinCrew/Funkin/blob/main/source/funkin/data/character/CharacterData.hx — render types and character schema reference. This is `main`, not guaranteed to match 0.8.8.
- HScript guide: https://funkincrew.github.io/funkin-modding-docs/20-using-hscript/20-00-using-hscript.html and https://funkincrew.github.io/funkin-modding-docs/20-using-hscript/20-01-what-is-hscript.html.

## Psych source
- Psych Engine Lua Script API wiki: https://github.com/ShadowMario/FNF-PsychEngine/wiki/Lua-Script-API — archived by repository owner; use as a legacy reference only. The exact API varies by Psych build.

## Fixed target vs. live documentation
- Converter target is pinned to **FNF V-Slice 0.8.8** because that is the user's installed target.
- The live modding docs and GitHub `main` source can describe newer schema versions/features. The knowledge base labels these as reference evidence, not proof of support in the 0.8.8 build.
- Prefer evidence from the exact APK/build's bundled manifest/assets or the user's runtime test for target-specific decisions.
- `confidence: high` indicates a rule is directly supported by its listed source or directly checkable structure. `curated` marks engineering guidance/test advice rather than a guaranteed engine specification.

## External AI model data policy
Google's API pricing documentation describes which models have Free tier and states Free-tier submitted content may be used to improve Google products. Verify current terms and quotas before sending metadata.

Retrieved/checked for this build: 2026-12-02. Gemini Free-tier model availability should be rechecked against the live Google pricing page: https://ai.google.dev/gemini-api/docs/pricing. The selected default is `gemini-3.8-flash` according to Google's published Free-tier pricing entry at build time.


## V6.0.0 runtime/API notes

The Gemini client uses the Google Interactions API first and the GenerateContent compatibility endpoint as fallback. Model availability, quotas and API surface can change; the app reports the model and endpoint actually returned by the API. The browser client has mocked fallback tests but no real-key smoke test is included.


### Gemini V6.0.0 request references

- Gemini Interactions API REST reference: https://ai.google.dev/api/interactions-api — `POST /v1beta/interactions`, request fields include `model`, `input`, `system_instruction`, `generation_config`, and `store`; response exposes `steps` / `output_text`.
- Gemini current model catalog: https://ai.google.dev/gemini-api/docs/models — model availability should be checked against the user's project at runtime.
