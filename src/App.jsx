import { useEffect, useState } from "react";
import {
  atualizarPost,
  criarPost,
  excluirPost,
  listarEscritores,
  listarPosts,
} from "./api.js";
import BuscaPosts from "./components/BuscaPosts.jsx";
import FormularioPost from "./components/FormularioPost.jsx";
import ListaPosts from "./components/ListaPosts.jsx";
import { filtrarPosts } from "./utils/posts.js";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [escritores, setEscritores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  const [busca, setBusca] = useState("");
  const [postEmEdicao, setPostEmEdicao] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [erroApi, setErroApi] = useState(null);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();

    async function carregar() {
      try {
        const [listaPosts, listaEscritores] = await Promise.all([
          listarPosts({ signal: ctrl.signal }),
          listarEscritores({ signal: ctrl.signal }),
        ]);
        setPosts([...listaPosts].reverse());
        setEscritores(listaEscritores);
        setErro(null);
      } catch (e) {
        if (e.name === "AbortError") return;
        setErro(e.message);
      } finally {
        if (!ctrl.signal.aborted) setCarregando(false);
      }
    }

    carregar();
    return () => ctrl.abort();
  }, [tentativa]);

  function tentarNovamente() {
    setErro(null);
    setCarregando(true);
    setTentativa((t) => t + 1);
  }

  async function salvarPost(dados) {
    setEnviando(true);
    setErroApi(null);
    setAviso(null);

    try {
      if (postEmEdicao) {
        const atualizado = await atualizarPost(postEmEdicao._id, {
          titulo: dados.titulo.trim(),
          conteudo: dados.conteudo.trim(),
        });
        setPosts((anterior) => anterior.map((p) => (p._id === atualizado._id ? atualizado : p)));
        setPostEmEdicao(null);
        setAviso("Post atualizado.");
      } else {
        const novo = await criarPost({
          titulo: dados.titulo.trim(),
          conteudo: dados.conteudo.trim(),
          escritorId: dados.escritorId,
        });
        setPosts((anterior) => [novo, ...anterior]);
        setAviso("Post publicado.");
      }
      return true;
    } catch (e) {
      setErroApi(e.message);
      return false;
    } finally {
      setEnviando(false);
    }
  }

  async function excluir(post) {
    if (!window.confirm(`Excluir o post "${post.titulo}"?`)) return;

    setEnviando(true);
    setErroApi(null);
    setAviso(null);

    try {
      await excluirPost(post._id);
      setPosts((anterior) => anterior.filter((p) => p._id !== post._id));
      if (postEmEdicao?._id === post._id) setPostEmEdicao(null);
      setAviso("Post excluído.");
    } catch (e) {
      setAviso(`Não foi possível excluir: ${e.message}`);
    } finally {
      setEnviando(false);
    }
  }

  function iniciarEdicao(post) {
    setErroApi(null);
    setAviso(null);
    setPostEmEdicao(post);
  }

  function cancelarEdicao() {
    setErroApi(null);
    setPostEmEdicao(null);
  }

  const postsVisiveis = filtrarPosts(posts, busca);

  return (
    <div className="pagina">
      <header className="cabecalho">
        <h1>Blog de Notícias</h1>
        <p>Escritores publicam, leitores acompanham. Cada artigo tem até 500 palavras.</p>
      </header>

      <main className="conteudo">
        <section className="regiao-form" aria-labelledby="titulo-form">
          <h2 id="titulo-form">{postEmEdicao ? "Editar post" : "Novo post"}</h2>
          <FormularioPost
            escritores={escritores}
            postEmEdicao={postEmEdicao}
            enviando={enviando}
            erroApi={erroApi}
            onSalvar={salvarPost}
            onCancelar={cancelarEdicao}
          />
        </section>

        <section className="regiao-lista" aria-labelledby="titulo-lista">
          <h2 id="titulo-lista">Posts</h2>
          <BuscaPosts valor={busca} onChange={setBusca} />
          {aviso && <p role="status" className="aviso">{aviso}</p>}
          <ListaPosts
            posts={postsVisiveis}
            totalGeral={posts.length}
            termo={busca}
            escritores={escritores}
            carregando={carregando}
            erro={erro}
            ocupado={enviando}
            onTentarNovamente={tentarNovamente}
            onEditar={iniciarEdicao}
            onExcluir={excluir}
          />
        </section>
      </main>
    </div>
  );
}
