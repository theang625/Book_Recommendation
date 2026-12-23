import { useEffect, useRef } from "react";

const SAMPLE_BOOKS = [
  "The Hunger Games",
  "Harry Potter and the Sorcerer's Stone",
  "The Great Gatsby",
  "The Alchemist",
  "To Kill a Mockingbird",
];

export default function SearchBar({
  query,
  onQueryChange,
  suggestions,
  showDropdown,
  setShowDropdown,
  loading,
  onSubmit,
  onSelectSuggestion,
  onSelectSample,
}) {
  const wrapRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [setShowDropdown]);

  return (
    <>
      <div className="search-wrap" ref={wrapRef}>
        <form className="search-form" onSubmit={onSubmit}>
          <input
            type="text"
            className="search-input"
            value={query}
            onFocus={() => setShowDropdown(true)}
            onChange={(e) => {
              onQueryChange(e.target.value);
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
                onClick={() => onSelectSuggestion(book)}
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
            onClick={() => onSelectSample(sample)}
          >
            {sample}
          </button>
        ))}
      </div>
    </>
  );
}
