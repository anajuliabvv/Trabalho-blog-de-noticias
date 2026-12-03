import { formatarData, resumir } from "../utils/posts.js";

export default function CartaoPost({ post, nomeEscritor, onEditar, onExcluir, onLer, desabilitado = false }) {
  return (
    <article className="cartao">
      <h3>{post.titulo}</h3>
      <p className="cartao-meta">
        <span>Por {nomeEscritor}</span>
        <span>{formatarData(post.criadoEm)}</span>
        <span>{post.palavras} palavras</span>
      </p>
      <p className="cartao-texto">{resumir(post.conteudo)}</p>
      <div className="cartao-acoes">
        <button type="button" className="secundario" disabled={desabilitado} onClick={() => onEditar(post)} aria-label={`Editar post ${post.titulo}`}>
          Editar
        </button>
        <button type="button" className="perigo" disabled={desabilitado} onClick={() => onExcluir(post)} aria-label={`Excluir post ${post.titulo}`}>
          Excluir
        </button>
        {onLer && (
  <button type="button" disabled={desabilitado} onClick={() => onLer(post)} aria-label={`Marcar post ${post.titulo} como lido`}>
    Marcar como lido
  </button>
)}
      </div>
    </article>
  );
}