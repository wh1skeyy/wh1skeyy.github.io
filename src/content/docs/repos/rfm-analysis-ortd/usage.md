---
title: "Usage"
description: "Run the RFM notebook, interpret its segments, and optionally run the basket-analysis section."
editUrl: "https://github.com/wh1skeyy/RFM-Analysis-ORTD/edit/main/docs/usage.md"
sidebar: {"label":"Usage","order":2}
head: [{"tag":"meta","attrs":{"name":"repo","content":"RFM-Analysis-ORTD"}},{"tag":"meta","attrs":{"name":"group","content":"Data & ML"}}]
prev: false
next: false
---

<p class="sr-only">Repository: RFM-Analysis-ORTD. Group: Data &amp; ML.</p>

## Run the analysis

1. Complete the [Getting started](https://github.com/wh1skeyy/RFM-Analysis-ORTD/blob/main/docs/getting-started.md) steps.
2. Open `rfm-analysis.ipynb`.
3. Run cells in order from top to bottom.

The notebook is organized as: setup/imports, data cleaning, exploratory analysis, RFM scoring, segment analysis, and optional basket analysis.

## RFM levels

The notebook computes three per-customer metrics and bins them into five levels:

| Metric | Meaning | Level direction in notebook |
|---|---|---|
| RVC (Recency) | Days since last purchase | Lower level = more recent |
| FVC (Frequency) | Number of unique invoices | Higher level = more frequent |
| MVC (Monetary) | Total expenditure | Higher level = higher spend |

The combined `RFM` label concatenates `RVC Level`, `FVC Level`, and `MVC Level`. For example, `153` means RVC level 1, FVC level 5, MVC level 3.

## Segment definitions

The notebook defines segments using level combinations:

- **Loyal** — `FVC` in {3,5}, `MVC` in {3,4,5}, `RVC` in {1,2}.
- **Potential loyal** — `FVC` in {1,2,3}, `MVC` in {3,4,5}, `RVC` in {1,2}, excluding `FVC == 1`.
- **Cost-conscious** — `FVC` in {3,5}, `MVC` in {1,2,3}, `RVC` in {1,2}.
- **High-value** — `MVC == 5`.
- **Inactive** — `RVC` in {4,5}.
- **Recent** — `RVC == 1`.

Adjusting bins or level thresholds changes segment membership; rerun from the affected cell onward after edits.

## Customer detail output

The per-segment detail cells loop over `Loyal`, `potential_Loyal`, and `cost_conscious` and call `analyze_customer_behavior` for each customer. Each of those cells starts with a `SAMPLE_SIZE` setting:

```python
SAMPLE_SIZE = 5   # print detail for the first 5 customers only
```

Set `SAMPLE_SIZE = None` in a cell to print every customer in that segment; expect a large amount of output.

## Basket analysis (optional)

The final section uses `sentence-transformers` and `scikit-learn` to cluster product descriptions. It can:

- download the `intfloat/e5-large` embedding model on first run;
- take significant time and memory depending on machine;
- export `clustered_products.xlsx` when the export cell is executed.

Run this section only when the optional ML dependencies are installed. For each cluster the notebook reports the cluster size and the product whose embedding is closest to the cluster center.

## Outputs

- Charts and tables are rendered inline in the notebook.
- `clustered_products.xlsx` is created locally by the basket-analysis export cell if you run it. It is ignored by git.