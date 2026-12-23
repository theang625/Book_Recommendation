import { useEffect, useState } from "react";
import { getRecommendations, searchBooks } from "./api/booksApi";
import FilterBar from "./components/FilterBar";
import RecommendationGrid from "./components/RecommendationGrid";
import SearchBar from "./components/SearchBar";
import SelectedBookCard from "./components/SelectedBookCard";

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
            <SelectedBookCard book={result.query_book} alpha={result.alpha} />
            <RecommendationGrid
              books={result.recommendations}
              onSelectBook={(book) =>
                loadRecommendations({ bookId: book.book_id, title: book.title })
              }
            />
          </>
        )}
      </main>
    </div>
  );
}
