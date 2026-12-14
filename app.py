import math
from pathlib import Path
import pickle
import re
import streamlit as st

st.set_page_config(
    page_title="Book Recommendation System",
    page_icon="📚",
    layout="wide",
)

MODEL_PATH = Path(__file__).parent / "models" / "book_recommender.pkl"
BOXSET_RE = re.compile(
    r"\b(box\s*set|boxed\s*set|boxset|collection\s+\d|trilogy\s+box)\b", re.I
)


@st.cache_resource
def load_model(path: Path):
    with open(path, "rb") as f:
        return pickle.load(f)


def get_recommendations(
    book_idx: int,
    books,
    top_k_indices,
    top_k_scores,
    top_n: int = 10,
    hide_boxsets: bool = True,
    max_per_author: int | None = 2,
):
    chosen = []
    chosen_ids = set()
    author_counts = {}

    for cid, score in zip(top_k_indices[book_idx], top_k_scores[book_idx]):
        cid = int(cid)
        row = books.iloc[cid]
        author = str(row["authors"]).split(",")[0].strip()

        if hide_boxsets and BOXSET_RE.search(str(row["title"])):
            continue
        if max_per_author is not None and author_counts.get(author, 0) >= max_per_author:
            continue

        author_counts[author] = author_counts.get(author, 0) + 1
        chosen.append((cid, float(score)))
        chosen_ids.add(cid)
        if len(chosen) == top_n:
            break

    # Fallback: fill remaining slots if strict filters left fewer than top_n items
    if len(chosen) < top_n:
        for cid, score in zip(top_k_indices[book_idx], top_k_scores[book_idx]):
            cid = int(cid)
            if cid in chosen_ids:
                continue
            chosen.append((cid, float(score)))
            chosen_ids.add(cid)
            if len(chosen) == top_n:
                break

    ids = [c[0] for c in chosen]
    scores = [c[1] for c in chosen]
    recs = books.iloc[ids].copy().reset_index(drop=True)
    recs["hybrid_score"] = scores
    return recs


# --- Load Model ---
if not MODEL_PATH.exists():
    st.error(
        f"Model file not found at `{MODEL_PATH}`. "
        "Run Step 3 in `Book_Recommendation_System.ipynb` to generate it."
    )
    st.stop()

artifact = load_model(MODEL_PATH)
books = artifact["books"]
top_k_indices = artifact["top_k_indices"]
top_k_scores = artifact["top_k_scores"]
alpha = artifact.get("alpha", 0.6)

# --- Sidebar Controls ---
with st.sidebar:
    st.header("Settings")
    top_n = st.slider("Number of recommendations", min_value=5, max_value=15, value=10, step=5)
    hide_boxsets = st.checkbox("Hide boxsets & collections", value=True)
    diversify_authors = st.checkbox("Diversify authors (max 2 per author)", value=True)
    st.divider()
    st.caption(
        f"Hybrid model blend: **{round(alpha * 100)}% collaborative** + "
        f"**{round((1 - alpha) * 100)}% content** across {len(books):,} books."
    )

# --- Main UI ---
st.title("📚 Book Recommendation System")
st.write("Pick a book you love to get hybrid recommendations powered by reader ratings, authors, and genres.")

labels = [
    f"{title} — {authors}"
    for title, authors in zip(books["title"], books["authors"])
]
selected_idx = st.selectbox(
    "Select or search a book:",
    options=range(len(books)),
    format_func=lambda i: labels[i],
)

# Preview selected book
selected = books.iloc[selected_idx]
raw_year = selected["original_publication_year"]
year = int(raw_year) if raw_year is not None and not math.isnan(raw_year) else "N/A"

preview_col1, preview_col2 = st.columns([1, 5])
with preview_col1:
    st.image(selected["image_url"], width=110)
with preview_col2:
    st.subheader(selected["title"])
    st.write(f"**Author:** {selected['authors']}")
    st.write(
        f"**Rating:** ⭐ {selected['average_rating']:.2f} "
        f"({int(selected['ratings_count']):,} ratings)  •  **Year:** {year}"
    )

st.divider()

if st.button("Recommend Books", type="primary"):
    recs = get_recommendations(
        selected_idx,
        books,
        top_k_indices,
        top_k_scores,
        top_n=top_n,
        hide_boxsets=hide_boxsets,
        max_per_author=2 if diversify_authors else None,
    )

    st.subheader(f"Top {len(recs)} Recommended Books")

    cols_per_row = 5
    for row_start in range(0, len(recs), cols_per_row):
        cols = st.columns(cols_per_row)
        for col, idx in zip(cols, range(row_start, row_start + cols_per_row)):
            if idx < len(recs):
                book = recs.iloc[idx]
                with col:
                    st.image(book["image_url"], width=130)
                    st.markdown(f"**{book['title']}**")
                    st.caption(book["authors"])
                    st.caption(
                        f"⭐ {book['average_rating']:.2f} • Match {book['hybrid_score']:.0%}"
                    )
