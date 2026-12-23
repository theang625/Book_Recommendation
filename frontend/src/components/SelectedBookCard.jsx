export default function SelectedBookCard({ book, alpha }) {
  return (
    <section className="selected-card">
      <img
        src={book.image_url}
        alt={book.title}
        className="selected-cover"
      />
      <div>
        <span className="selected-tag">Selected Book</span>
        <h2 className="selected-title">{book.title}</h2>
        <p className="selected-author">{book.authors}</p>
        <div className="selected-stats">
          <span>⭐ {book.average_rating}</span>
          <span>{book.ratings_count.toLocaleString()} ratings</span>
          {book.year && <span>Published {book.year}</span>}
        </div>
      </div>
    </section>
  );
}
