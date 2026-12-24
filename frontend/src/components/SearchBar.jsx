import { useEffect, useRef } from "react";
import { CloseIcon, SearchIcon, StarIcon } from "./Icons";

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
  const inputRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [setShowDropdown]);

  function handleClear() {
    onQueryChange("");
    setShowDropdown(false);
    inputRef.current?.focus();
  }

  function handleKeyDown(e) {
    if (e.key === "Escape") {
      setShowDropdown(false);
    }
  }

  return (
    <div className="search-section">
      <div className="search-wrap" ref={wrapRef}>
        <form className="search-form" onSubmit={onSubmit}>
          <SearchIcon size={17} className="search-icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            value={query}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={handleKeyDown}
            onChange={(e) => {
              onQueryChange(e.target.value);
              setShowDropdown(true);
            }}
            placeholder="Search by book title or author..."
          />
          {query.length > 0 && (
            <button
              type="button"
              className="search-clear"
              onClick={handleClear}
              aria-label="Clear search"
            >
              <CloseIcon size={14} />
            </button>
          )}
          <button
            type="submit"
            className="search-btn"
            disabled={loading || !query.trim()}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>

        {showDropdown && suggestions.length > 0 && (
          <ul className="suggestions" role="listbox">
            {suggestions.map((book) => (
              <li
                key={book.book_id}
                role="option"
                className="suggestion-item"
                onClick={() => onSelectSuggestion(book)}
              >
                <img
                  src={book.image_url}
                  alt={book.title}
                  className="suggestion-thumb"
                />
                <div className="suggestion-text">
                  <div className="suggestion-title">{book.title}</div>
                  <div className="suggestion-meta">
                    <span className="suggestion-author">{book.authors}</span>
                    <span className="meta-dot" aria-hidden="true">·</span>
                    <span className="meta-rating">
                      <StarIcon size={11} className="star-icon" />
                      {book.average_rating}
                    </span>
                    {book.year && (
                      <>
                        <span className="meta-dot" aria-hidden="true">·</span>
                        <span>{book.year}</span>
                      </>
                    )}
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
    </div>
  );
}
