export default function BookCard({ book, rank, onSelect }) {
  return (
    <article className="book-card" onClick={() => onSelect(book)}>
      <span className="rank-badge">#{rank}</span>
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
  );
}
