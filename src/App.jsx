import { useEffect, useState } from "react";
import { listarEscritores, listarPosts } from "./api.js";
import ListaPosts from "./components/ListaPosts.jsx";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [escritores, setEscritores] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [tentativa, setTentativa] = useState(0);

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

  return (
    <div className="pagina">
      <header className="cabecalho">
        <h1>Blog de Notícias</h1>
        <p>Escritores publicam, leitores acompanham. Cada artigo tem até 500 palavras.</p>
      </header>

      <main className="conteudo">
        <section className="regiao-lista" aria-labelledby="titulo-lista">
          <h2 id="titulo-lista">Posts</h2>
          <ListaPosts
            posts={posts}
            totalGeral={posts.length}
            termo=""
            escritores={escritores}
            carregando={carregando}
            erro={erro}
            onTentarNovamente={tentarNovamente}
            onEditar={() => {}}
            onExcluir={() => {}}
          />
        </section>
      </main>
    </div>
  );
}
