---
title: "Getting Started"
description: "Set up Python dependencies and place the dataset required by the RFM analysis notebook."
editUrl: "https://github.com/wh1skeyy/RFM-Analysis-ORTD/edit/main/docs/getting-started.md"
sidebar: {"label":"Getting Started","order":2}
head: [{"tag":"meta","attrs":{"name":"repo","content":"RFM-Analysis-ORTD"}},{"tag":"meta","attrs":{"name":"group","content":"Data & ML"}}]
prev: false
next: false
---

<p class="sr-only">Repository: RFM-Analysis-ORTD. Group: Data &amp; ML.</p>

## Prerequisites

- Python 3.10+ (the notebook was originally developed on Python 3.10; later Python versions may work with compatible packages).
- A Jupyter environment (JupyterLab, Jupyter Notebook, or VS Code with the Jupyter extension).
- The dataset file `Online Retail Dataset.xlsx`.

## Get the data

Download the dataset from Kaggle: [Online Retail Transactions Dataset](https://www.kaggle.com/datasets/abhishekrp1517/online-retail-transactions-dataset) by Abhishek RP.

Place the file in the repository root as:

```txt
RFM-Analysis-ORTD/
  Online Retail Dataset.xlsx
  rfm-analysis.ipynb
```

The raw dataset is not included in this repository. Obtain and use it according to Kaggle and the dataset’s terms.

## Install dependencies

Create a virtual environment, then install packages from `requirements.txt`:

```bash
python -m venv .venv
# Windows PowerShell
.\.venv\Scripts\Activate.ps1
# macOS/Linux
# source .venv/bin/activate

pip install -r requirements.txt
```

`requirements.txt` includes core analysis packages and optional ML packages used by the basket-analysis section. If you only need the RFM analysis, you can skip installing `sentence-transformers`, `tensorflow`, and `tf-keras`, but the final basket-analysis cells will not run.

## Open the notebook

```bash
jupyter lab
# or
jupyter notebook
```

Open `rfm-analysis.ipynb` and run cells from top to bottom.