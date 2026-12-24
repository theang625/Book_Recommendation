import BookCard from "./BookCard";

export default function RecommendationGrid({ books, onSelectBook }) {
  return (
    <section className="recommendations">
      <div className="section-header">
        <div className="section-title-group">
          <h2>Recommended for you</h2>
          <span className="section-count">
            {books.length} {books.length === 1 ? "book" : "books"}
          </span>
        </div>
        <span className="section-hint">Click a book to explore</span>
      </div>

      <div className="book-grid">
        {books.map((book, idx) => (
          <BookCard
            key={book.book_id}
            book={book}
            rank={idx + 1}
            onSelect={onSelectBook}
          />
        ))}
      </div>
    </section>
  );
}
