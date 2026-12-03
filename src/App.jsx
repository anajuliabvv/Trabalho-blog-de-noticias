import { useEffect, useState } from "react";
import {
  atualizarPost,
  criarEscritor,
  criarLeitor,
  criarPost,
  excluirEscritor,
  excluirPost,
  listarEscritores,
  listarLeitores,
  listarPosts,
  registrarLeitura,
} from "./api.js";
import BuscaPosts from "./components/BuscaPosts.jsx";
import FormularioPost from "./components/FormularioPost.jsx";
import ListaPosts from "./components/ListaPosts.jsx";
import PainelPessoas from "./components/PainelPessoas.jsx";
import { filtrarPosts, nomeDoEscritor } from "./utils/posts.js";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [escritores, setEscritores] = useState([]);
  const [leitores, setLeitores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

  const [busca, setBusca] = useState("");
  const [leitorId, setLeitorId] = useState("");
  const [postEmEdicao, setPostEmEdicao] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [erroApi, setErroApi] = useState(null);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    const ctrl = new AbortController();

    async function carregar() {
      try {
        const [listaPosts, listaEscritores, listaLeitores] = await Promise.all([
          listarPosts({ signal: ctrl.signal }),
          listarEscritores({ signal: ctrl.signal }),
          listarLeitores({ signal: ctrl.signal }),
        ]);
        setPosts([...listaPosts].reverse());
        setEscritores(listaEscritores);
        setLeitores(listaLeitores);
        setLeitorId((atual) => atual || listaLeitores[0]?._id || "");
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

  async function marcarComoLido(post) {
    if (!leitorId) {
      setAviso("Cadastre um leitor antes de marcar como lido.");
      return;
    }
    setAviso(null);
    try {
      await registrarLeitura(post._id, leitorId);
      setAviso(`Leitura registrada para ${nomeDoEscritor(leitores, leitorId)}.`);
    } catch (e) {
      setAviso(`Não foi possível registrar a leitura: ${e.message}`);
    }
  }

  async function adicionarEscritor(dados) {
    setAviso(null);
    try {
      const novo = await criarEscritor(dados);
      setEscritores((anterior) => [...anterior, novo]);
      setAviso("Escritor adicionado.");
      return true;
    } catch (e) {
      setAviso(`Não foi possível adicionar o escritor: ${e.message}`);
      return false;
    }
  }

  async function excluirEscritorDaLista(escritor) {
    if (!window.confirm(`Excluir o escritor "${escritor.nome}"?`)) return;
    setAviso(null);
    try {
      await excluirEscritor(escritor._id);
      setEscritores((anterior) => anterior.filter((e) => e._id !== escritor._id));
      setAviso("Escritor excluído.");
    } catch (e) {
      setAviso(`Não foi possível excluir o escritor: ${e.message}`);
    }
  }

  async function adicionarLeitor(dados) {
    setAviso(null);
    try {
      const novo = await criarLeitor(dados);
      setLeitores((anterior) => [...anterior, novo]);
      setLeitorId((atual) => atual || novo._id);
      setAviso("Leitor adicionado.");
      return true;
    } catch (e) {
      setAviso(`Não foi possível adicionar o leitor: ${e.message}`);
      return false;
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
        <h1>Mine Blog</h1>
        <p>A comunidade de minecraft inteira em um blog!</p>
      </header>

      <main className="conteudo">
        <aside className="lateral">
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

          <PainelPessoas
            id="escritores"
            titulo="Escritores"
            rotuloBotao="Adicionar escritor"
            pessoas={escritores}
            ocupado={enviando}
            onAdicionar={adicionarEscritor}
            onExcluir={excluirEscritorDaLista}
          />

          <PainelPessoas
            id="leitores"
            titulo="Leitores"
            rotuloBotao="Adicionar leitor"
            pessoas={leitores}
            ocupado={enviando}
            onAdicionar={adicionarLeitor}
          />
        </aside>

        <section className="regiao-lista" aria-labelledby="titulo-lista">
          <h2 id="titulo-lista">Posts</h2>
          <BuscaPosts valor={busca} onChange={setBusca} />

          <div className="seletor-leitor">
            <label htmlFor="leitor-atual">Lendo como</label>
            <select id="leitor-atual" value={leitorId} onChange={(e) => setLeitorId(e.target.value)}>
              {leitores.length === 0 && <option value="">Nenhum leitor cadastrado</option>}
              {leitores.map((l) => (
                <option key={l._id} value={l._id}>{l.nome}</option>
              ))}
            </select>
          </div>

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
            onLer={marcarComoLido}
          />
        </section>
      </main>
    </div>
  );
}