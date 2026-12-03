import { useState } from "react";

export default function PainelPessoas({ id, titulo, rotuloBotao, pessoas, ocupado = false, onAdicionar, onExcluir }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState(null);

  async function enviar(e) {
    e.preventDefault();
    if (!nome.trim()) return setErro("O nome é obrigatório.");
    if (!email.includes("@")) return setErro("Informe um e-mail válido.");
    setErro(null);
    const sucesso = await onAdicionar({ nome: nome.trim(), email: email.trim() });
    if (sucesso) {
      setNome("");
      setEmail("");
    }
  }

  return (
    <section className="regiao-pessoas" aria-labelledby={`titulo-${id}`}>
      <h2 id={`titulo-${id}`}>{titulo}</h2>
      <form onSubmit={enviar} noValidate aria-label={rotuloBotao}>
        <div className="campo">
          <label htmlFor={`${id}-nome`}>Nome</label>
          <input id={`${id}-nome`} value={nome} onChange={(e) => setNome(e.target.value)} />
        </div>
        <div className="campo">
          <label htmlFor={`${id}-email`}>E-mail</label>
          <input id={`${id}-email`} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {erro && <p role="alert" className="erro-form">{erro}</p>}
        <button type="submit" disabled={ocupado}>{rotuloBotao}</button>
      </form>

      {pessoas.length === 0 ? (
        <p className="estado">Ninguém por aqui ainda.</p>
      ) : (
        <ul className="pessoas">
          {pessoas.map((p) => (
            <li key={p._id} className="pessoa">
              <span>{p.nome} <small>({p.email})</small></span>
              {onExcluir && (
                <button type="button" className="perigo" disabled={ocupado} onClick={() => onExcluir(p)} aria-label={`Excluir ${p.nome}`}>
                  Excluir
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}