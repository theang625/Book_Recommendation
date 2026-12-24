import { StarIcon } from "./Icons";

export default function SelectedBookCard({ book }) {
  return (
    <section className="selected-card">
      <div className="selected-cover-wrap">
        <img
          src={book.image_url}
          alt={book.title}
          className="selected-cover"
        />
      </div>
      <div className="selected-info">
        <span className="selected-tag">Based on</span>
        <h2 className="selected-title">{book.title}</h2>
        <p className="selected-author">{book.authors}</p>
        <div className="selected-stats">
          <span className="meta-rating">
            <StarIcon size={13} className="star-icon" />
            <strong>{book.average_rating}</strong>
          </span>
          <span className="meta-dot" aria-hidden="true">·</span>
          <span>{book.ratings_count.toLocaleString()} ratings</span>
          {book.year && (
            <>
              <span className="meta-dot" aria-hidden="true">·</span>
              <span>Published {book.year}</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
