# ElevenLabs post-call scoring fields

TeachBack builds its existing `Report` from ElevenLabs Conversational AI post-call data collection. Configure every companion agent with the fields below. Scores use numeric fields; structured values use JSON encoded into string fields because ElevenLabs data collection values support scalar JSON Schema types rather than nested arrays and objects.

Post-call analysis is an illustrative estimate of how clearly the learner taught the topic, not a formal or scientifically validated grade. Judge only the teacher/user lines. Keep phrases short and encouraging, but be honest about scientific accuracy.

| Field             | ElevenLabs type | Description                                                                                                                                                                                   |
| ----------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `overall`         | number          | Overall teaching score from 0–100.                                                                                                                                                            |
| `accuracy`        | number          | Scientific/factual accuracy from 0–100.                                                                                                                                                       |
| `clarity`         | number          | Clarity of the explanation from 0–100.                                                                                                                                                        |
| `depth`           | number          | Depth of understanding from 0–100.                                                                                                                                                            |
| `examples`        | number          | Quality and usefulness of examples from 0–100.                                                                                                                                                |
| `explained`       | string (JSON)   | JSON array of short strings naming concepts explained correctly.                                                                                                                              |
| `missing`         | string (JSON)   | JSON array of short strings naming important concepts not covered.                                                                                                                            |
| `misconceptions`  | string (JSON)   | JSON array of incorrect teacher statements; use `[]` when none were found.                                                                                                                    |
| `struggles`       | string (JSON)   | JSON array of `{ "quote": string, "note": string }`. Every quote must be verbatim teacher text; notes are short, friendly corrections.                                                        |
| `recommendations` | string (JSON)   | JSON array of short, concrete next steps.                                                                                                                                                     |
| `concepts`        | string (JSON)   | JSON array of exactly six objects with `id`, `label`, and `mastery`. Mastery must be `understood`, `partial`, or `missing`. Put the most fundamental concept first and use unique stable IDs. |

Example structured value:

```json
[{ "id": "force-pairs", "label": "Forces come in pairs", "mastery": "understood" }]
```

The server validates every field, clamps numeric scores to 0–100, and supplies the fixed concept-map positions and edges. Missing, timed-out, failed, or malformed analysis returns no live report so the existing sample-report fallback remains visible.
