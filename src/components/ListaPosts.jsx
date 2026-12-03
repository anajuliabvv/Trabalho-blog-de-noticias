import CartaoPost from "./CartaoPost.jsx";
import { nomeDoEscritor } from "../utils/posts.js";

export default function ListaPosts({
  posts,
  totalGeral,
  termo,
  escritores,
  carregando,
  erro,
  ocupado = false,
  onTentarNovamente,
  onEditar,
  onExcluir,
  onLer,
}) {
  if (carregando) {
    return <p role="status" className="estado">Carregando posts…</p>;
  }

  if (erro) {
    return (
      <div role="alert" className="estado estado-erro">
        <p>{erro}</p>
        <button type="button" onClick={onTentarNovamente}>Tentar novamente</button>
      </div>
    );
  }

  if (totalGeral === 0) {
    return <p className="estado">Nenhum post publicado ainda. Use o formulário para escrever o primeiro.</p>;
  }

  if (posts.length === 0) {
    return <p className="estado">Nenhum post encontrado para “{termo}”.</p>;
  }

  return (
    <div className="lista">
      {posts.map((post) => (
        <CartaoPost
          key={post._id}
          post={post}
          nomeEscritor={nomeDoEscritor(escritores, post.escritorId)}
          desabilitado={ocupado}
          onEditar={onEditar}
          onExcluir={onExcluir}
          onLer={onLer}
        />
      ))}
    </div>
  );
}