import { useEffect, useState } from "react";
import { MAX_PALAVRAS, contarPalavras, validarPost } from "../utils/posts.js";

const VAZIO = { titulo: "", conteudo: "", escritorId: "" };

export default function FormularioPost({ escritores, postEmEdicao, enviando, erroApi, onSalvar, onCancelar }) {
  const [dados, setDados] = useState(VAZIO);
  const [erroForm, setErroForm] = useState(null);
  const editando = Boolean(postEmEdicao);

  useEffect(() => {
    setErroForm(null);
    if (postEmEdicao) {
      setDados({
        titulo: postEmEdicao.titulo,
        conteudo: postEmEdicao.conteudo,
        escritorId: String(postEmEdicao.escritorId),
      });
    } else {
      setDados(VAZIO);
    }
  }, [postEmEdicao]);

  function alterar(campo, valor) {
    setDados((anterior) => ({ ...anterior, [campo]: valor }));
  }

  async function enviar(e) {
    e.preventDefault();
    setErroForm(null);

    try {
      validarPost(dados, { exigirEscritor: !editando });
    } catch (erro) {
      setErroForm(erro.message);
      return;
    }

    const sucesso = await onSalvar(dados);
    if (sucesso && !editando) setDados(VAZIO);
  }

  const palavras = contarPalavras(dados.conteudo);
  const mensagem = erroForm || erroApi;

  return (
    <form onSubmit={enviar} noValidate aria-label={editando ? "Editar post" : "Novo post"}>
      <div className="campo">
        <label htmlFor="titulo">Título</label>
        <input id="titulo" value={dados.titulo} onChange={(e) => alterar("titulo", e.target.value)} />
      </div>

      <div className="campo">
        <label htmlFor="escritor">Escritor</label>
        <select
          id="escritor"
          value={dados.escritorId}
          disabled={editando}
          onChange={(e) => alterar("escritorId", e.target.value)}
        >
          <option value="">Selecione…</option>
          {escritores.map((escritor) => (
            <option key={escritor._id} value={escritor._id}>{escritor.nome}</option>
          ))}
        </select>
        {escritores.length === 0 && (
          <p className="ajuda">Nenhum escritor na API. Rode a API com <code>npm run start:seed</code> ou cadastre um escritor.</p>
        )}
      </div>

      <div className="campo">
        <label htmlFor="conteudo">Conteúdo</label>
        <textarea id="conteudo" rows={7} value={dados.conteudo} onChange={(e) => alterar("conteudo", e.target.value)} />
        <p className={palavras > MAX_PALAVRAS ? "ajuda excedeu" : "ajuda"}>
          {palavras} de {MAX_PALAVRAS} palavras
        </p>
      </div>

      {mensagem && <p role="alert" className="erro-form">{mensagem}</p>}

      <div className="form-acoes">
        <button type="submit" disabled={enviando}>
          {enviando ? "Enviando…" : editando ? "Salvar alterações" : "Publicar"}
        </button>
        {editando && (
          <button type="button" className="secundario" onClick={onCancelar} disabled={enviando}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
