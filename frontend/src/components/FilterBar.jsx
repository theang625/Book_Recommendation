export default function FilterBar({
  topN,
  hideBoxsets,
  diversifyAuthors,
  onChange,
}) {
  return (
    <div className="controls-bar">
      <label className="control-item">
        Results:
        <select
          className="control-select"
          value={topN}
          onChange={(e) => onChange({ topN: Number(e.target.value) })}
        >
          <option value={5}>Top 5</option>
          <option value={10}>Top 10</option>
          <option value={15}>Top 15</option>
        </select>
      </label>

      <label className="control-item">
        <input
          type="checkbox"
          checked={hideBoxsets}
          onChange={(e) => onChange({ hideBoxsets: e.target.checked })}
        />
        Hide boxsets &amp; collections
      </label>

      <label className="control-item">
        <input
          type="checkbox"
          checked={diversifyAuthors}
          onChange={(e) => onChange({ diversifyAuthors: e.target.checked })}
        />
        Diversify authors (max 2)
      </label>
    </div>
  );
}
