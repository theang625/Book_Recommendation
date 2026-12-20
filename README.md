# Book Recommendation System

A hybrid book recommendation system built with Python, scikit-learn, and Streamlit using the **Goodbooks-10k** dataset. It combines **content-based filtering** (book authors and community tags) with **collaborative filtering** (user rating patterns) to recommend similar books along with their cover images.

## Table of Contents

- [Overview](#overview)
- [Dataset](#dataset)
- [Project Structure](#project-structure)
- [Pipeline & Progress](#pipeline--progress)
- [Recommendation Approach](#recommendation-approach)
- [Installation](#installation)
- [Usage](#usage)

## Overview

This project helps readers discover books similar to titles they already enjoy. Using metadata, community-assigned genre/topic tags, and ~6 million user ratings across 10,000 books, the pipeline cleans the raw Goodbooks-10k tables, engineers both content and collaborative representations, and serves top-10 book recommendations through a Streamlit web app.

## Dataset

This project uses the **Goodbooks-10k** dataset (10,000 books and ~6M user ratings). Raw and processed datasets are excluded from Git via `.gitignore` due to file size.

Place the raw CSV files inside `data/raw/`:

| File | Description |
| --- | --- |
| `data/raw/books.csv` | Metadata for 10,000 books (`book_id`, `goodreads_book_id`, `title`, `authors`, `average_rating`, `ratings_count`, `language_code`, `image_url`, etc.) |
| `data/raw/book_tags.csv` | Tag counts assigned by Goodreads users to each book (~1M rows) |
| `data/raw/tags.csv` | Mapping from `tag_id` to `tag_name` (~34k tags) |
| `data/raw/ratings.csv` | User ratings (1–5) across 53,424 users and 10,000 books (~6M rows) |

## Project Structure

```text
Book_Recommendation/
├── Book_Recommendation_System.ipynb   # EDA, data cleaning, feature engineering, modeling & evaluation
├── app.py                             # Streamlit web application
├── requirements.txt                   # Python dependencies
├── .gitignore                         # Ignores raw/processed datasets and model artifacts
├── models/                            # Saved compact recommender artifact (book_recommender.pkl)
└── data/                              # Local only (not tracked in Git)
    ├── raw/                           # Original Goodbooks-10k CSVs
    └── processed/                     # Cleaned datasets and engineered features
```

## Pipeline & Progress

- [x] **Step 1 — Data Inspection & Cleaning**: Audited missing values, duplicates, rating bounds, and key integrity; removed non-positive tag counts, deduplicated `(goodreads_book_id, tag_id)` pairs, normalized tag synonyms (`ya`, `sci-fi`, `nonfiction`), filtered non-genre shelf noise (`to-read`, `currently-reading`, `owned`, etc.), standardized `language_code`, and saved cleaned tables to `data/processed/`.
- [x] **Step 2 — Feature Engineering**: Built content feature soup (normalized author tokens + top 20 tags per book + Bayesian weighted rating) and a user-centered sparse Book × User rating matrix (`data/processed/books_features.csv` and `book_user_matrix.npz`).
- [x] **Step 3 — Hybrid Modeling**: Combined L2-normalized TF-IDF content similarity with user-centered collaborative similarity and exported compact top-K neighbor artifacts (`models/book_recommender.pkl`).
- [x] **Step 4 — Hybrid Validation & Testing**: Tuned `ALPHA` strictly on 500 Validation users, verified unbiased performance on 1,000 untouched Test users (`ALPHA = 0.8`), and added boxset/author diversity filtering.
- [x] **Step 5 — 5 Classroom ML Algorithms**: Evaluated Linear Regression (Rating Prediction: `MAE`, `RMSE`) and Logistic Regression, KNN, Decision Tree, and Random Forest (Like vs. Dislike Classification: `Accuracy`, `Precision`, `Recall`, `F1`, `Macro F1`) using 4 training-only summary features.
- [x] **Step 6 — Generalization & Validation Curve**: Verified low Train–Test gaps and plotted a Decision Tree `max_depth` validation curve to confirm no overfitting.
- [x] **Step 7 — Streamlit App**: Updated `app.py` to serve hybrid book recommendations with book covers directly from `image_url`, book previews, and diversity/boxset toggles.

## Recommendation Approach

1. **Content-Based Filtering**: Vectorizes each book's cleaned author tokens and top community genre tags using TF-IDF and computes cosine similarity between books.
2. **Collaborative Filtering**: Constructs a user-centered sparse Book × User rating matrix from `ratings.csv` so item–item similarity reflects genuine reader taste overlap rather than rating scale bias.
3. **Hybrid Blending**: Combines content similarity and collaborative similarity to produce more accurate and diverse top-10 recommendations.

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/theang625/Book_Recommendation.git
   cd Book_Recommendation
   ```

2. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```

3. Download the Goodbooks-10k dataset CSVs (`books.csv`, `book_tags.csv`, `tags.csv`, `ratings.csv`) and place them in `data/raw/`.

## Usage

1. Run the notebook (`Book_Recommendation_System.ipynb`) to inspect, clean, engineer features, evaluate, and export `models/book_recommender.pkl`.
2. Launch the Streamlit app:
   ```bash
   streamlit run app.py
   ```
3. Open `http://localhost:8501` in your browser, pick a book, and click **Recommend**.
