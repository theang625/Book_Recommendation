import { CheckIcon } from "./Icons";

export default function FilterBar({
  topN,
  hideBoxsets,
  diversifyAuthors,
  onChange,
}) {
  return (
    <div className="controls-bar">
      <label className="control-select-wrap">
        <span className="control-label">Show</span>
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

      <button
        type="button"
        className={`filter-pill${hideBoxsets ? " is-active" : ""}`}
        aria-pressed={hideBoxsets}
        onClick={() => onChange({ hideBoxsets: !hideBoxsets })}
      >
        {hideBoxsets && <CheckIcon size={13} />}
        <span>Hide boxsets</span>
      </button>

      <button
        type="button"
        className={`filter-pill${diversifyAuthors ? " is-active" : ""}`}
        aria-pressed={diversifyAuthors}
        onClick={() => onChange({ diversifyAuthors: !diversifyAuthors })}
      >
        {diversifyAuthors && <CheckIcon size={13} />}
        <span>Diversify authors</span>
      </button>
    </div>
  );
}
