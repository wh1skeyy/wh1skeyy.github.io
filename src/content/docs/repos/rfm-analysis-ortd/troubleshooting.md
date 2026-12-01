---
title: "Troubleshooting"
description: "Common setup, data, and runtime issues when running the RFM analysis notebook."
editUrl: "https://github.com/wh1skeyy/RFM-Analysis-ORTD/edit/main/docs/troubleshooting.md"
sidebar: {"label":"Troubleshooting","order":4}
head: [{"tag":"meta","attrs":{"name":"repo","content":"RFM-Analysis-ORTD"}},{"tag":"meta","attrs":{"name":"group","content":"Data & ML"}}]
prev: false
next: false
---

<p class="sr-only">Repository: RFM-Analysis-ORTD. Group: Data &amp; ML.</p>

## `FileNotFoundError: Online Retail Dataset.xlsx`

The notebook loads `Online Retail Dataset.xlsx` from the repository root. Confirm the file exists next to `rfm-analysis.ipynb` and the filename matches exactly.

## `ModuleNotFoundError` for pandas/numpy/matplotlib/seaborn/openpyxl

Install the dependencies into the active environment:

```bash
pip install -r requirements.txt
```

If you use Jupyter, make sure the kernel points to the same virtual environment where packages were installed.

## Basket-analysis cells fail or are slow

The final section requires optional ML packages (`scikit-learn`, `sentence-transformers`, `tensorflow`, `tf-keras`) and downloads the `intfloat/e5-large` model on first run. These cells are optional for the RFM analysis. Skip them if you do not need clustering output.

## TensorFlow installation issues

TensorFlow support varies by Python version and platform. If installation fails, install only the core dependencies first and run the notebook through the RFM sections. Use a Python version supported by the TensorFlow build for your platform when you need the basket-analysis section.

## Plots do not display

Run the notebook in a Jupyter environment that supports inline matplotlib output. If plots are missing, ensure `%matplotlib inline` is not required by your environment and that cells were executed in order.

## `clustered_products.xlsx` appears after running

This is a local artifact created by the basket-analysis export cell. It is ignored by `.gitignore` and should not be committed.

## Notebook output looks stale

Re-run cells from the top after changing data-cleaning or RFM-binning logic. The notebook keeps state in memory; out-of-order execution can produce inconsistent intermediate results.