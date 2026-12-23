import { useEffect, useRef, useState } from "react";

const API_URL = "http://localhost:8000";

const SAMPLE_BOOKS = [
  "The Hunger Games",
  "Harry Potter and the Sorcerer's Stone",
  "The Great Gatsby",
  "The Alchemist",
  "To Kill a Mockingbird",
];

export default function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [topN, setTopN] = useState(10);
  const [hideBoxsets, setHideBoxsets] = useState(true);
  const [diversifyAuthors, setDiversifyAuthors] = useState(true);

  const [activeBookId, setActiveBookId] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchWrapRef = useRef(null);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    function handleOutsideClick(e) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Debounced search autocomplete
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `${API_URL}/books?q=${encodeURIComponent(trimmed)}&limit=8`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
        }
      } catch {
        // Ignore transient autocomplete network errors
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  async function fetchRecommendations({
    title,
    bookId,
    nextTopN = topN,
    nextHideBoxsets = hideBoxsets,
    nextDiversify = diversifyAuthors,
  }) {
    const params = new URLSearchParams({
      top_n: String(nextTopN),
      hide_boxsets: String(nextHideBoxsets),
      max_per_author: String(nextDiversify ? 2 : 0),
    });

    if (bookId != null) {
      params.set("book_id", String(bookId));
    } else if (title && title.trim()) {
      params.set("title", title.trim());
    } else {
      return;
    }

    setLoading(true);
    setError("");
    setShowDropdown(false);

    try {
      const res = await fetch(`${API_URL}/recommend?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Could not find matching book.");
      }
      setResult(data);
      setActiveBookId(data.query_book.book_id);
      setQuery(data.query_book.title);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the Python API at http://localhost:8000. Start it with: uvicorn api:app --reload"
          : err.message
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    fetchRecommendations({ title: query });
  }

  function handleFilterChange(overrides) {
    const nextTopN = overrides.topN ?? topN;
    const nextHide = overrides.hideBoxsets ?? hideBoxsets;
    const nextDiv = overrides.diversifyAuthors ?? diversifyAuthors;

    if (overrides.topN !== undefined) setTopN(nextTopN);
    if (overrides.hideBoxsets !== undefined) setHideBoxsets(nextHide);
    if (overrides.diversifyAuthors !== undefined) setDiversifyAuthors(nextDiv);

    if (activeBookId != null) {
      fetchRecommendations({
        bookId: activeBookId,
        nextTopN,
        nextHideBoxsets: nextHide,
        nextDiversify: nextDiv,
      });
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-inner">
          <h1>Book Recommendation System</h1>
          <p className="hero-sub">
            Type any book title or author to test the hybrid model (80%
            collaborative ratings + 20% content tags &amp; authors) and get
            similar book recommendations instantly.
          </p>

          <div className="search-wrap" ref={searchWrapRef}>
            <form className="search-form" onSubmit={handleSubmit}>
              <input
                type="text"
                className="search-input"
                value={query}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder="Search a book title (e.g. The Hunger Games, The Great Gatsby)..."
              />
              <button
                type="submit"
                className="search-btn"
                disabled={loading || !query.trim()}
              >
                {loading ? "Recommending..." : "Recommend"}
              </button>
            </form>

            {showDropdown && suggestions.length > 0 && (
              <ul className="suggestions">
                {suggestions.map((book) => (
                  <li
                    key={book.book_id}
                    className="suggestion-item"
                    onClick={() =>
                      fetchRecommendations({
                        bookId: book.book_id,
                        title: book.title,
                      })
                    }
                  >
                    <img
                      src={book.image_url}
                      alt={book.title}
                      className="suggestion-thumb"
                    />
                    <div>
                      <div className="suggestion-title">{book.title}</div>
                      <div className="suggestion-meta">
                        {book.authors} • ⭐ {book.average_rating}
                        {book.year ? ` • ${book.year}` : ""}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="quick-row">
            <span className="quick-label">Try:</span>
            {SAMPLE_BOOKS.map((sample) => (
              <button
                key={sample}
                type="button"
                className="chip"
                onClick={() => fetchRecommendations({ title: sample })}
              >
                {sample}
              </button>
            ))}
          </div>

          <div className="controls-bar">
            <label className="control-item">
              Results:
              <select
                className="control-select"
                value={topN}
                onChange={(e) =>
                  handleFilterChange({ topN: Number(e.target.value) })
                }
              >
                <option value={5}>Top 5</option>
                <option value={10}>Top 10</option>
                <option value={15}>Top 15</option>
              </select>
            </label>

            <label className="control-item">
              <input
                type="checkbox"
                checked={hideBoxsets}
                onChange={(e) =>
                  handleFilterChange({ hideBoxsets: e.target.checked })
                }
              />
              Hide boxsets &amp; collections
            </label>

            <label className="control-item">
              <input
                type="checkbox"
                checked={diversifyAuthors}
                onChange={(e) =>
                  handleFilterChange({ diversifyAuthors: e.target.checked })
                }
              />
              Diversify authors (max 2)
            </label>
          </div>
        </div>
      </header>

      <main className="main">
        {error && <div className="error-box">{error}</div>}

        {!result && !error && (
          <div className="empty-state">
            <h2>Search for a book to test your model</h2>
            <p>
              Pick one of the quick examples above or start typing any title
              from the 10,000-book Goodbooks catalog.
            </p>
          </div>
        )}

        {result && (
          <>
            <section className="selected-card">
              <img
                src={result.query_book.image_url}
                alt={result.query_book.title}
                className="selected-cover"
              />
              <div>
                <span className="selected-tag">Selected Book</span>
                <h2 className="selected-title">{result.query_book.title}</h2>
                <p className="selected-author">{result.query_book.authors}</p>
                <div className="selected-stats">
                  <span>⭐ {result.query_book.average_rating}</span>
                  <span>
                    {result.query_book.ratings_count.toLocaleString()} ratings
                  </span>
                  {result.query_book.year && (
                    <span>Published {result.query_book.year}</span>
                  )}
                  <span className="blend-pill">
                    {Math.round(result.alpha * 100)}% Collaborative •{" "}
                    {Math.round((1 - result.alpha) * 100)}% Content
                  </span>
                </div>
              </div>
            </section>

            <div className="section-header">
              <h2>Top {result.recommendations.length} Recommended Books</h2>
              <span className="section-hint">
                Click any book card to explore its recommendations
              </span>
            </div>

            <div className="book-grid">
              {result.recommendations.map((book, idx) => (
                <article
                  key={book.book_id}
                  className="book-card"
                  onClick={() =>
                    fetchRecommendations({
                      bookId: book.book_id,
                      title: book.title,
                    })
                  }
                >
                  <span className="rank-badge">#{idx + 1}</span>
                  <img
                    src={book.image_url}
                    alt={book.title}
                    className="book-cover"
                    loading="lazy"
                  />
                  <h3 className="book-title" title={book.title}>
                    {book.title}
                  </h3>
                  <p className="book-author" title={book.authors}>
                    {book.authors}
                  </p>
                  <div className="book-footer">
                    <span className="rating">⭐ {book.average_rating}</span>
                    <span className="match-pill">
                      {Math.round(book.hybrid_score * 100)}% match
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
