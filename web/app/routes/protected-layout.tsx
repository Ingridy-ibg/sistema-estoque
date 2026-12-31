import { useEffect, useRef, useState } from "react";
import { Outlet, redirect, NavLink } from "react-router";
import { Icone } from "../components/icone";
import { Marca } from "../components/marca";
import { getToken, clearToken, getPapel } from "../lib/session";

export async function clientLoader() {
    const token = getToken();
    if (!token){
        throw redirect("/login");
    }
    return null;
}

// NavLink aceita função no className: marca o item da rota atual
const classeLink = ({ isActive }: { isActive: boolean }) =>
  isActive ? "link-nav ativo" : "link-nav";

export default function ProtectedLayout (){

  const [menuAberto, setMenuAberto] = useState(false);
  const fecharMenu = () => setMenuAberto(false);

  const botaoMenuRef = useRef<HTMLButtonElement>(null);
  const botaoFecharRef = useRef<HTMLButtonElement>(null);
  const jaAbriu = useRef(false);

  const ehAdmin = getPapel() === "admin";

  // trava a rolagem do fundo enquanto a gaveta está aberta. A regra só vale
  // no mobile (ver CSS), então redimensionar para desktop não deixa a página
  // presa sem rolagem.
  useEffect(() => {
    document.body.classList.toggle("sem-rolagem", menuAberto);
    return () => document.body.classList.remove("sem-rolagem");
  }, [menuAberto]);

  useEffect(() => {
    if (!menuAberto) return;
    const aoTeclar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") fecharMenu();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [menuAberto]);

  // leva o foco para dentro da gaveta ao abrir e devolve para o hambúrguer ao
  // fechar; `jaAbriu` evita roubar o foco na primeira renderização
  useEffect(() => {
    if (menuAberto) {
      jaAbriu.current = true;
      botaoFecharRef.current?.focus();
    } else if (jaAbriu.current) {
      botaoMenuRef.current?.focus();
    }
  }, [menuAberto]);

  return (
    <div className="app">
      <header className="cabecalho-app">
        <div className="cabecalho-app-topo">
          <Marca />

          {/* só aparece no mobile; no desktop o menu fica sempre visível */}
          <button
            type="button"
            ref={botaoMenuRef}
            className="botao-menu"
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
            aria-controls="menu-lateral"
            onClick={() => setMenuAberto(true)}
          >
            <Icone nome="menu" tamanho={24} />
          </button>
        </div>

        {/* escurece o conteúdo atrás da gaveta; o Esc e o botão de fechar
            cobrem quem não usa toque */}
        <div
          className={menuAberto ? "overlay-menu visivel" : "overlay-menu"}
          onClick={fecharMenu}
          aria-hidden="true"
        />

        <div id="menu-lateral" className={menuAberto ? "menu aberto" : "menu"}>
          <div className="menu-topo">
            <span>Menu</span>
            <button
              type="button"
              ref={botaoFecharRef}
              className="botao-fechar-menu"
              aria-label="Fechar menu"
              onClick={fecharMenu}
            >
              <Icone nome="fechar" tamanho={24} />
            </button>
          </div>

          {/* sem `end`, as telas internas (/produtos/novo, /movimentacoes/nova)
              também destacam a seção a que pertencem */}
          <nav className="menu-principal" aria-label="Menu principal">
            <NavLink to="/" end className={classeLink} onClick={fecharMenu}>
              <Icone nome="inicio" />Início
            </NavLink>
            <NavLink to="/produtos" className={classeLink} onClick={fecharMenu}>
              <Icone nome="produtos" />Produtos
            </NavLink>
            <NavLink to="/categorias" className={classeLink} onClick={fecharMenu}>
              <Icone nome="categorias" />Categorias
            </NavLink>
            <NavLink to="/movimentacoes" className={classeLink} onClick={fecharMenu}>
              <Icone nome="historico" />Histórico
            </NavLink>
          </nav>

          <nav className="menu-conta" aria-label="Conta">
            {ehAdmin && (
              <NavLink to="/usuarios" className={classeLink} onClick={fecharMenu}>
                <Icone nome="usuarios" />Usuários
              </NavLink>
            )}

            <NavLink to="/minha-senha" className={classeLink} onClick={fecharMenu}>
              <Icone nome="senha" />Minha senha
            </NavLink>

            <button
              type="button"
              className="link-nav"
              onClick={() => {
                clearToken();
                window.location.href = "/login";
              }}
            >
              <Icone nome="sair" />Sair
            </button>
          </nav>
        </div>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>
    </div>
  );
}
