import { useEffect, useState } from "react";
import { getRecommendations, searchBooks } from "./api/booksApi";
import FilterBar from "./components/FilterBar";
import { BookIcon } from "./components/Icons";
import RecommendationGrid from "./components/RecommendationGrid";
import SearchBar from "./components/SearchBar";
import SelectedBookCard from "./components/SelectedBookCard";

function LoadingSkeleton() {
  return (
    <div className="skeleton-wrap" aria-busy="true" aria-label="Loading recommendations">
      <div className="skeleton-selected">
        <div className="skeleton-block skeleton-selected-cover" />
        <div className="skeleton-selected-text">
          <div className="skeleton-block skeleton-line short" />
          <div className="skeleton-block skeleton-line lg" />
          <div className="skeleton-block skeleton-line md" />
          <div className="skeleton-block skeleton-line sm" />
        </div>
      </div>

      <div className="book-grid">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-block skeleton-card-cover" />
            <div className="skeleton-block skeleton-line md" />
            <div className="skeleton-block skeleton-line sm" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [filters, setFilters] = useState({
    topN: 10,
    hideBoxsets: true,
    diversifyAuthors: true,
  });

  const [activeBookId, setActiveBookId] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Debounced search autocomplete
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setSuggestions(await searchBooks(trimmed, 8));
      } catch {
        // Ignore transient autocomplete network errors
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  async function loadRecommendations({ title, bookId, nextFilters = filters }) {
    setLoading(true);
    setError("");
    setShowDropdown(false);

    try {
      const data = await getRecommendations({
        title,
        bookId,
        ...nextFilters,
      });
      if (!data) return;
      setResult(data);
      setActiveBookId(data.query_book.book_id);
      setQuery(data.query_book.title);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the Python API at http://localhost:8000. Start it with: python -m uvicorn api:app --reload"
          : err.message
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  function handleFilterChange(patch) {
    const nextFilters = { ...filters, ...patch };
    setFilters(nextFilters);
    if (activeBookId != null) {
      loadRecommendations({ bookId: activeBookId, nextFilters });
    }
  }

  function handleSelectRecommendedBook(book) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    loadRecommendations({ bookId: book.book_id, title: book.title });
  }

  return (
    <div className="page">
      <header className="header">
        <div className="header-inner">
          <div className="header-copy">
            <h1>Book Recommendations</h1>
            <p className="header-sub">
              Search a book you enjoyed to discover similar reads.
            </p>
          </div>

          <SearchBar
            query={query}
            onQueryChange={setQuery}
            suggestions={suggestions}
            showDropdown={showDropdown}
            setShowDropdown={setShowDropdown}
            loading={loading}
            onSubmit={(e) => {
              e.preventDefault();
              loadRecommendations({ title: query });
            }}
            onSelectSuggestion={(book) =>
              loadRecommendations({ bookId: book.book_id, title: book.title })
            }
            onSelectSample={(sample) => loadRecommendations({ title: sample })}
          />

          <FilterBar {...filters} onChange={handleFilterChange} />
        </div>
      </header>

      <main className="main">
        {error && <div className="error-box">{error}</div>}

        {loading && !result && <LoadingSkeleton />}

        {!result && !error && !loading && (
          <div className="empty-state">
            <div className="empty-icon">
              <BookIcon size={28} />
            </div>
            <h2>Start with a book you love</h2>
            <p>
              Pick one of the suggestions above or search any title from the
              10,000-book catalog.
            </p>
          </div>
        )}

        {result && (
          <div className={`results-wrap${loading ? " is-loading" : ""}`}>
            <SelectedBookCard book={result.query_book} />
            <RecommendationGrid
              books={result.recommendations}
              onSelectBook={handleSelectRecommendedBook}
            />
          </div>
        )}
      </main>
    </div>
  );
}
