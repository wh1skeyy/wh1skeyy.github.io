---
title: "Architecture"
description: "How the RFM notebook is organized, from raw data through cleaning, scoring, segmentation, and optional clustering."
editUrl: "https://github.com/wh1skeyy/RFM-Analysis-ORTD/edit/main/docs/architecture.md"
sidebar: {"label":"Architecture","order":3}
head: [{"tag":"meta","attrs":{"name":"repo","content":"RFM-Analysis-ORTD"}},{"tag":"meta","attrs":{"name":"group","content":"Data & ML"}}]
prev: false
next: false
---

<p class="sr-only">Repository: RFM-Analysis-ORTD. Group: Data &amp; ML.</p>

The repository is intentionally small: one notebook performs the analysis end-to-end.

## Repository layout

| Path | Purpose |
|---|---|
| `rfm-analysis.ipynb` | Main analysis notebook. |
| `requirements.txt` | Python dependencies for core and optional notebook sections. |
| `docs/` | Project documentation. |
| `README.md` | Short project overview. |

## Data flow

1. **Load** — reads `Online Retail Dataset.xlsx` into a pandas DataFrame.
2. **Clean** — filters rows with missing descriptions, removes duplicates, excludes zero-price rows, and handles missing `CustomerID` values. Separates returned/cancelled invoices (prefix `C`) and excludes bad-debt markers (prefix `A`) from the revenue analysis subset.
3. **Explore** — computes descriptive aggregates and plots (country volume, returns, repeat purchases, popular products, profit drivers, monthly invoice counts).
4. **Score** — derives RFM inputs per customer:
   - `RVC`: days since last purchase, binned into 5 levels.
   - `FVC`: number of unique invoices, binned into 5 levels.
   - `MVC`: total expenditure, binned into 5 levels.
   - `RFM`: concatenated level label (for example `153`).
5. **Segment** — filters customers by RFM-level combinations into groups such as loyal, potential loyal, cost-conscious, high-value, recent, and inactive.
6. **Basket analysis (optional)** — encodes product descriptions with `SentenceTransformer('intfloat/e5-large')`, clusters with KMeans (`n_clusters=300`, `random_state=42`), and writes `clustered_products.xlsx` when the export cell is run.

## Key data columns

The notebook expects the common Online Retail columns: `InvoiceNo`, `StockCode`, `Description`, `Quantity`, `InvoiceDate`, `UnitPrice`, `CustomerID`, `Country`. It derives `Expenditure = Quantity * UnitPrice` and the RFM fields used for segmentation.

## Design notes

- The notebook is exploratory and stateful: later cells depend on DataFrames created earlier.
- The basket-analysis section is computationally heavier than the RFM section and requires optional ML packages/model download.
- Generated files such as `clustered_products.xlsx` are treated as local artifacts and ignored by git.