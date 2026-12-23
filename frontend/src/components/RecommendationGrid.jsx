import BookCard from "./BookCard";

export default function RecommendationGrid({ books, onSelectBook }) {
  return (
    <>
      <div className="section-header">
        <h2>Top {books.length} Recommended Books</h2>
        <span className="section-hint">
          Click any book card to explore its recommendations
        </span>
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
    </>
  );
}
