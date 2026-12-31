export function Marca() {
  return (
    <span className="marca">
      <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32">
        <rect className="marca-fundo" width="32" height="32" rx="8" />
        <path className="marca-traco" d="M8 9h9M8 16h16M8 23h12" />
      </svg>
      Estoque
    </span>
  );
}
