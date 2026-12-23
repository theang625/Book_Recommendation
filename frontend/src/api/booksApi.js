const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function searchBooks(query, limit = 8) {
  const res = await fetch(
    `${API_URL}/books?q=${encodeURIComponent(query)}&limit=${limit}`
  );
  if (!res.ok) return [];
  return res.json();
}

export async function getRecommendations({
  title,
  bookId,
  topN = 10,
  hideBoxsets = true,
  diversifyAuthors = true,
}) {
  const params = new URLSearchParams({
    top_n: String(topN),
    hide_boxsets: String(hideBoxsets),
    max_per_author: String(diversifyAuthors ? 2 : 0),
  });

  if (bookId != null) {
    params.set("book_id", String(bookId));
  } else if (title && title.trim()) {
    params.set("title", title.trim());
  } else {
    return null;
  }

  const res = await fetch(`${API_URL}/recommend?${params.toString()}`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.detail || "Could not find a matching book.");
  }
  return data;
}
