import math
from pathlib import Path
import pickle
import re
from typing import Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

MODEL_PATH = Path(__file__).parent / "models" / "book_recommender.pkl"
BOXSET_RE = re.compile(
    r"\b(box\s*set|boxed\s*set|boxset|collection\s+\d|trilogy\s+box)\b", re.I
)

app = FastAPI(title="Book Recommendation API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if not MODEL_PATH.exists():
    raise RuntimeError(
        f"Model file not found at {MODEL_PATH}. "
        "Run Step 3 in Book_Recommendation_System.ipynb first."
    )

with open(MODEL_PATH, "rb") as f:
    artifact = pickle.load(f)

books = artifact["books"].reset_index(drop=True)
top_k_indices = artifact["top_k_indices"]
top_k_scores = artifact["top_k_scores"]
ALPHA = float(artifact.get("alpha", 0.8))

book_id_to_row = {int(bid): idx for idx, bid in enumerate(books["book_id"])}


def serialize_book(row, score: Optional[float] = None) -> dict:
    raw_year = row["original_publication_year"]
    year = (
        int(raw_year)
        if raw_year is not None and not math.isnan(float(raw_year))
        else None
    )
    item = {
        "book_id": int(row["book_id"]),
        "title": str(row["title"]),
        "authors": str(row["authors"]),
        "year": year,
        "average_rating": round(float(row["average_rating"]), 2),
        "ratings_count": int(row["ratings_count"]),
        "image_url": str(row["image_url"]),
    }
    if score is not None:
        item["hybrid_score"] = round(float(score), 4)
    return item


@app.get("/health")
def health():
    return {
        "status": "ok",
        "books_count": len(books),
        "alpha": ALPHA,
        "top_k_available": int(top_k_indices.shape[1]),
    }


@app.get("/books")
def search_books(
    q: str = Query(..., min_length=1, description="Search query for title or author"),
    limit: int = Query(8, ge=1, le=25),
):
    query = q.strip()
    title_mask = books["title"].str.contains(query, case=False, na=False, regex=False)
    author_mask = books["authors"].str.contains(query, case=False, na=False, regex=False)
    matches = books[title_mask | author_mask].sort_values("ratings_count", ascending=False).head(limit)
    return [serialize_book(row) for _, row in matches.iterrows()]


@app.get("/recommend")
def recommend_books(
    title: Optional[str] = Query(None, description="Book title (exact or partial)"),
    book_id: Optional[int] = Query(None, description="Exact book_id from /books"),
    top_n: int = Query(10, ge=1, le=20),
    hide_boxsets: bool = Query(True),
    max_per_author: int = Query(2, ge=0, le=20),
):
    if book_id is not None:
        if book_id not in book_id_to_row:
            raise HTTPException(status_code=404, detail=f"No book found with book_id={book_id}")
        idx = book_id_to_row[book_id]
    elif title and title.strip():
        q = title.strip()
        exact = books[books["title"].str.lower() == q.lower()]
        matches = (
            exact
            if not exact.empty
            else books[books["title"].str.contains(q, case=False, na=False, regex=False)]
            .sort_values("ratings_count", ascending=False)
        )
        if matches.empty:
            raise HTTPException(status_code=404, detail=f"No book found matching '{q}'")
        idx = int(matches.index[0])
    else:
        raise HTTPException(status_code=400, detail="Provide either 'title' or 'book_id'")

    chosen = []
    chosen_ids = set()
    author_counts: dict[str, int] = {}

    for cid, score in zip(top_k_indices[idx], top_k_scores[idx]):
        cid = int(cid)
        row = books.iloc[cid]
        primary_author = str(row["authors"]).split(",")[0].strip()

        if hide_boxsets and BOXSET_RE.search(str(row["title"])):
            continue
        if max_per_author > 0 and author_counts.get(primary_author, 0) >= max_per_author:
            continue

        author_counts[primary_author] = author_counts.get(primary_author, 0) + 1
        chosen.append((cid, float(score)))
        chosen_ids.add(cid)
        if len(chosen) == top_n:
            break

    # Fallback: fill remaining slots if strict filters left fewer than top_n books
    if len(chosen) < top_n:
        for cid, score in zip(top_k_indices[idx], top_k_scores[idx]):
            cid = int(cid)
            if cid in chosen_ids:
                continue
            chosen.append((cid, float(score)))
            chosen_ids.add(cid)
            if len(chosen) == top_n:
                break

    return {
        "alpha": ALPHA,
        "query_book": serialize_book(books.iloc[idx]),
        "recommendations": [serialize_book(books.iloc[c], s) for c, s in chosen],
    }
