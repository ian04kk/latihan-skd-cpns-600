# Al Faiz 2024 — canonical 550-source-item status matrix

This matrix resolves runtime record IDs to the **printed source question number**, using `sourceQuestionNumber` overrides for shifted OCR IDs and the `num` field for independent reconstructions. It is not a new verification pass; existing visual verification provenance is carried through.

## Unique source-question status

| Status | Unique source items |
|---|---:|
| Active and visually verified | **296** |
| Known-defect quarantine | **79** |
| Pending OCR/source verification | **173** |
| Reconstruction queue (TIU only) | **2** |
| **Total** | **550** |

The runtime still has **81 quarantined record IDs**. Two quarantined raw IDs (`ALF-TWK-03-007` and `ALF-TWK-03-011`) point to print-number 7 and 11 items that have since been restored under corrected runtime IDs (`ALF-TWK-03-008` and `ALF-TWK-03-013`). Those are counted as active source items, not as additional unique held source questions. Therefore, runtime record counts (81 quarantine IDs / 188 pending archive records) must not be presented as a disjoint partition of the 550 unique source questions.

## Runtime-to-source ID aliases

The 109 independent reconstruction records are not 109 additional unique source questions: some replace shifted/malformed OCR records. Every reconstructed record is mapped to a unique printed question number. The matrix contains its active or hold runtime ID.

## By section

| Section | Total | Active | Quarantine | Pending OCR | Reconstruction |
|---|---:|---:|---:|---:|---:|
| TIU | 275 | 86 | 53 | 134 | 2 |
| TKP | 90 | 66 | 14 | 10 | 0 |
| TWK | 185 | 144 | 12 | 29 | 0 |

## By theme

| Section | Theme | Total | Active | Quarantine | Pending OCR | Reconstruction |
|---|---:|---:|---:|---:|---:|---:|
| TIU | 1 | 30 | 14 | 9 | 7 | 0 |
| TIU | 2 | 28 | 3 | 8 | 17 | 0 |
| TIU | 3 | 30 | 1 | 7 | 22 | 0 |
| TIU | 4 | 20 | 1 | 2 | 17 | 0 |
| TIU | 5 | 30 | 3 | 4 | 23 | 0 |
| TIU | 6 | 27 | 8 | 14 | 6 | 0 |
| TIU | 7 | 25 | 7 | 5 | 13 | 0 |
| TIU | 8 | 20 | 20 | 0 | 0 | 0 |
| TIU | 9 | 20 | 18 | 0 | 1 | 1 |
| TIU | 10 | 30 | 10 | 2 | 18 | 0 |
| TIU | 11 | 15 | 1 | 2 | 11 | 1 |
| TKP | 1 | 15 | 12 | 2 | 1 | 0 |
| TKP | 2 | 15 | 11 | 2 | 2 | 0 |
| TKP | 3 | 15 | 10 | 3 | 2 | 0 |
| TKP | 4 | 15 | 12 | 3 | 0 | 0 |
| TKP | 5 | 15 | 9 | 2 | 4 | 0 |
| TKP | 6 | 15 | 12 | 2 | 1 | 0 |
| TWK | 1 | 25 | 7 | 2 | 16 | 0 |
| TWK | 2 | 25 | 6 | 9 | 10 | 0 |
| TWK | 3 | 25 | 22 | 0 | 3 | 0 |
| TWK | 4 | 25 | 25 | 0 | 0 | 0 |
| TWK | 5 | 25 | 24 | 1 | 0 | 0 |
| TWK | 6 | 20 | 20 | 0 | 0 | 0 |
| TWK | 7 | 20 | 20 | 0 | 0 | 0 |
| TWK | 8 | 20 | 20 | 0 | 0 | 0 |

## Per-item matrix

`alfaiz_550_master_review_matrix.csv` has 550 unique rows with:
- printed question number and PDF page locators for question/explanation;
- unique source status, active runtime record ID and key index;
- raw quarantined alias IDs, reasons and whether a corrected active record supersedes them;
- OCR match ID, similarity, parsed option count, candidate key and extraction method;
- flags for missing stems, non-five option parses, missing/sequential keys, key mismatch, missing explanation and low stem similarity;
- next required source-review action.

## Interpretation

- Status is assigned at the **unique printed source question** level, not by counting runtime IDs.
- An active runtime record with a source-number override is mapped to the printed question number rather than its trailing ID digits.
- `sequential-ocr` is only an OCR sequence candidate, not visual confirmation of a key.
- This is a source-review control matrix, not a substitute for PDF inspection and not permission to activate OCR-only candidates.


## Visual reconstruction batch — TIU Tema 1 (PDF pages 146–157)

Fourteen source items are now reconstructed and active: printed numbers 1, 3, 5, 6, 7, 9, 10, 11, 12, 15, 16, 17, 20, and 24. Their five options, printed keys and worked explanations were checked against the scanned pages. Number 9's explanation locator spans PDF pages 152–153. Printed number 13 remains held because its worked result is 1 1/12 (option C), whereas the printed key says E (1 3/12). This source contradiction is preserved rather than silently corrected.


## Visual reconstruction batch — TIU Tema 2 (PDF pages 160–166; explanations 167–175)

Five queued items were transcribed from the question pages and compared with their worked explanations. Numbers 2, 11, and 14 were activated after the calculations and answer keys agreed. Numbers 5 and 28 remain quarantined: number 5's worked values make every printed option false, and number 28's displayed fraction includes a numerator 1 omitted by the explanation (which then reports equality). The two conflicts are preserved as source holds, not silently repaired.


## Visual reconstruction batch — TKP Tema 1–2

Thirteen items were transcribed from the scanned question pages and checked against their explanation-page answer and A–E score rubric. Tema 1: printed items 6, 7, 8, 11, 12, 13, 14, and 15. Tema 2: printed items 1, 2, 4, 5, and 15. Each has five distinct options, a key matching the source rubric's score 5, and page-range locators. Active TKP count is now 29; remaining reconstruction queue is 18 TIU and 21 TKP.


## Visual reconstruction batch — TKP Tema 3

Eighteen queue items were transcribed and checked against the question pages and explanation-page score rubrics. Tema 4: printed items 14–15; Tema 5: 1, 2, 8–10, and 12–15; Tema 6: 1, 2, 10–11, and 13–15. Their keys and A–E rubrics are respectively C (3,4,5,1,2), E (1,2,3,4,5), and A (5,4,3,2,1). The active TKP bank now has 50 items; the remaining source reconstruction queue is 18 TIU.


## Visual reconstruction batch — TKP Tema 4–6

The original PDF question and explanation pages were inspected for the final 18 TKP queue items. Tema 4: items 14–15; Tema 5: items 1, 2, 8, 9, 10, 12, 13, 14, and 15; Tema 6: items 1, 2, 10, 11, 13, 14, and 15. All have five distinct options, source-derived answer keys and complete A–E score arrays. The two final Tema 6 explanation locators include PDF page 434, which carries the score table and rationale for item 15. Active TKP count is 50; remaining reconstruction queue is 18 TIU.


## Visual reconstruction batch — TIU Themes 3–7, 10–11

Sixteen items were reconstructed from the scanned question pages and checked against the worked explanations: Tema 3 item 30; Tema 4 item 20; Tema 5 items 3 and 5; Tema 6 items 20–27; Tema 7 items 8 and 18; Tema 10 item 30; Tema 11 item 6. The numeric sequences and comparison calculations were independently recomputed against the printed workings. Active TIU count is 86. Two items remain in the queue: Tema 9 item 9 requires a validated figure crop, while Tema 11 item 15 is a motivational closing note rather than a question. Tema 9 item 20 was verified against the source and linked to atlas tile 39. All 20 Tema 8 figures and 17 Tema 9 archive figures were also visually reconciled.


## Visual reconstruction batch — TIU Tema 9 item 20

Printed question 20 on PDF page 288 and its explanation on page 299 were checked. The source shows a 90-degree counter-clockwise rotation; option C is the answer. The matching illustration is already present in figural atlas tile 39, now linked to the reconstructed record. Active TIU count after that batch was 49; subsequent figural review increased it to 86. Remaining queue: TIU 9-009 and TIU 11-015.


## Visual verification batch — TIU Figural Themes 8–9

Twenty Tema 8 items were checked against PDF explanations 270–279 and the corresponding source figure atlas tiles. Seventeen Tema 9 archive items (1–8, 10–16, 18–19) were checked against explanations 289–299; the printed key was applied where OCR keys conflicted. Tema 9 item 17 remains pending because the source explanation accepts both B and C. Item 9 remains in reconstruction queue because its atlas crop is absent. Active TIU count is 86; total active 280.


## Visual verification batch — TKP Themes 2–4 and 6

Sixteen archive records were checked against printed A–E score tables and explanation paragraphs: Tema 2 items 3, 6, 8, 11, 12, 13; Tema 3 items 12, 13; Tema 4 items 3, 4, 13; Tema 6 items 3, 5, 6, 7, 8. The source rubric scores were added to the visual verification allowlist, including original OCR key provenance where the printed key overrides the archive key. Active TKP count is 66.
