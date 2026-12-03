export default function BuscaPosts({ valor, onChange }) {
  return (
    <div className="busca">
      <label htmlFor="busca-titulo">Buscar por título</label>
      <div className="busca-linha">
        <input
          id="busca-titulo"
          type="search"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Digite parte do título"
        />
        {valor && (
          <button type="button" className="secundario" onClick={() => onChange("")}>
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}
