---
title: "RFM-Analysis-ORTD"
description: "A Jupyter notebook that cleans an online retail transactions dataset, explores sales patterns, and segments customers with RFM (Recency, Frequency, Monetary) scoring. The output is a set of customer groups — loyal…"
editUrl: "https://github.com/wh1skeyy/RFM-Analysis-ORTD/edit/main/README.md"
sidebar: {"label":"Overview","order":0}
head: [{"tag":"meta","attrs":{"name":"repo","content":"RFM-Analysis-ORTD"}},{"tag":"meta","attrs":{"name":"group","content":"Data & ML"}}]
prev: false
next: false
---

<p class="sr-only">Repository: RFM-Analysis-ORTD. Group: Data &amp; ML.</p>

<div class="repo-facts not-content">
<dl>
<div class="fact"><dt>Group</dt><dd><a href="../../groups/data-and-ml/">Data &amp; ML</a></dd></div>
<div class="fact"><dt>Language</dt><dd>Jupyter Notebook</dd></div>
<div class="fact"><dt>License</dt><dd>none declared</dd></div>
<div class="fact"><dt>Stars</dt><dd>0</dd></div>
<div class="fact"><dt>Forks</dt><dd>0</dd></div>
<div class="fact"><dt>Last push</dt><dd><time datetime="2026-12-03T02:25:24Z">2026-12-03</time></dd></div>
<div class="fact"><dt>Links</dt><dd><a href="https://github.com/wh1skeyy/RFM-Analysis-ORTD">GitHub</a> · <a href="https://github.com/wh1skeyy/RFM-Analysis-ORTD/issues">Issues</a></dd></div>
</dl>
</div>

A Jupyter notebook that cleans an online retail transactions dataset, explores sales
patterns, and segments customers with RFM (Recency, Frequency, Monetary) scoring. The
output is a set of customer groups — loyal, potential loyal, cost-conscious, high-value,
recent and inactive — plus the charts and tables behind each one.

## Quick start

1. Download `Online Retail Dataset.xlsx` from
   [Kaggle](https://www.kaggle.com/datasets/abhishekrp1517/online-retail-transactions-dataset)
   and put it next to the notebook.
2. Install the dependencies:

   ```bash
   python -m venv .venv
   pip install -r requirements.txt
   ```

3. Open `rfm-analysis.ipynb` and run the cells from the top.

The last section (product clustering with sentence embeddings and KMeans) needs the
optional ML packages and downloads a model on first run. You can skip it.

## What is in here

| Path | Purpose |
|---|---|
| `rfm-analysis.ipynb` | The whole analysis: cleaning, exploration, RFM scoring, segments, optional clustering. |
| `requirements.txt` | Python dependencies, core and optional. |
| `docs/` | Setup, usage, architecture and troubleshooting notes. |

## Docs

- [RFM analysis report](https://github.com/wh1skeyy/RFM-Analysis-ORTD/blob/main/docs/rfm-report.md) — the written findings: methodology, every
  customer segment with its numbers, cross-sell patterns and recommendations.
- [Getting started](https://github.com/wh1skeyy/RFM-Analysis-ORTD/blob/main/docs/getting-started.md) — dependencies and dataset setup.
- [Usage](https://github.com/wh1skeyy/RFM-Analysis-ORTD/blob/main/docs/usage.md) — running the notebook and reading the segments.
- [Architecture](https://github.com/wh1skeyy/RFM-Analysis-ORTD/blob/main/docs/architecture.md) — how the notebook is laid out and the data flow.
- [Troubleshooting](https://github.com/wh1skeyy/RFM-Analysis-ORTD/blob/main/docs/troubleshooting.md) — the errors that actually come up.

## Data

The dataset is the Online Retail Transactions Dataset from Kaggle (Abhishek RP). Kaggle
lists the data files as © Original Authors and I could not find any further license
details, so treat it as reference material and check Kaggle's terms before reusing it.
The raw data is not in this repository.

## License

No license file is included. All rights remain with the repository owner.

