import { useEffect, useRef, useState } from "react";
import { Form, Link, useActionData, useLoaderData, useNavigation } from "react-router";
import { Aviso } from "../../components/aviso";
import { Icone } from "../../components/icone";
import { ListaVazia } from "../../components/lista-vazia";
import { Regua } from "../../components/regua";
import { apiFetch } from "../../lib/api-client";
import {
  estaBaixo,
  lerQuantidade,
  preverSaldo,
  type TipoMovimentacao,
} from "../../lib/estoque";
import { quantidade as formatar } from "../../lib/formato";
import type { Route } from "./+types/nova";

interface Produto {
  id: number;
  nome: string;
  unidade_medida: string;
  quantidade_atual: string;
  quantidade_minima: string;
}

export async function clientLoader({ request }: Route.ClientLoaderArgs) {
  const params = new URL(request.url).searchParams;
  const produtos: Produto[] = await apiFetch("/produtos/selecao");
  const tipoInicial: TipoMovimentacao = params.get("tipo") === "saida" ? "saida" : "entrada";

  return { produtos, produtoIdInicial: Number(params.get("produto_id")) || null, tipoInicial };
}

export async function clientAction({ request }: Route.ClientActionArgs) {
  const formData = await request.formData();
  const produtoId = Number(formData.get("produto_id"));
  const tipo = formData.get("tipo") as TipoMovimentacao;
  const quantidade = lerQuantidade(formData.get("quantidade") as string);

  if (quantidade === null) return { erro: "Informe uma quantidade válida." };

  try {
    await apiFetch("/movimentacoes", {
      method: "POST",
      body: JSON.stringify({
        produto_id: produtoId,
        tipo,
        quantidade,
        motivo: formData.get("motivo") || undefined,
      }),
    });
    // fica na tela: o React Router recarrega os saldos depois da ação
    return { registrada: { produtoId, tipo, quantidade } };
  } catch (erro) {
    return { erro: erro instanceof Error ? erro.message : "Erro ao registrar movimentação" };
  }
}

const ehCelular = () => window.matchMedia("(max-width: 700px)").matches;

export default function NovaMovimentacao() {
  const { produtos, produtoIdInicial, tipoInicial } = useLoaderData<typeof clientLoader>();
  const actionData = useActionData<typeof clientAction>();
  const enviando = useNavigation().state !== "idle";

  const [produtoId, setProdutoId] = useState(produtoIdInicial);
  const [tipo, setTipo] = useState<TipoMovimentacao>(tipoInicial);
  const [texto, setTexto] = useState("");
  const [motivo, setMotivo] = useState("");
  const [busca, setBusca] = useState("");
  // no celular a lista e o formulário se alternam; no computador ficam lado a lado
  const [escolhendo, setEscolhendo] = useState(!produtos.some((p) => p.id === produtoIdInicial));
  // resultado do último envio, que some quando a pessoa começa outro lançamento
  const [retorno, setRetorno] = useState<typeof actionData>(undefined);

  const buscaRef = useRef<HTMLInputElement>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const selecionadoRef = useRef<HTMLButtonElement>(null);
  const enviadoRef = useRef(false);

  useEffect(() => {
    if (!actionData) return;
    setRetorno(actionData);
    if ("registrada" in actionData) {
      setTexto("");
      setMotivo("");
    }
  }, [actionData]);

  // `enviando` só muda depois que o React redesenha; a ref barra o segundo
  // clique que chega antes disso e duplicaria a movimentação
  useEffect(() => {
    if (!enviando) enviadoRef.current = false;
  }, [enviando]);

  // vindo de "Repor", o produto pode estar no fim da lista rolável
  useEffect(() => {
    selecionadoRef.current?.scrollIntoView({ block: "nearest" });
  }, []);

  if (produtos.length === 0) {
    return (
      <div className="pagina">
        <h1>Nova movimentação</h1>
        <ListaVazia
          titulo="Ainda não há produtos"
          explicacao="Cadastre um produto antes de registrar entradas e saídas."
        >
          <Link to="/produtos/novo" className="botao-primario">
            <Icone nome="mais" />Novo produto
          </Link>
        </ListaVazia>
      </div>
    );
  }

  const produto = produtos.find((p) => p.id === produtoId);
  const encontrados = produtos.filter((p) => p.nome.toLowerCase().includes(busca.trim().toLowerCase()));

  const valor = lerQuantidade(texto);
  const previsto = produto && valor !== null ? preverSaldo(produto.quantidade_atual, tipo, valor) : null;
  const passaDoSaldo = previsto !== null && previsto < 0;
  const temPrevisao = previsto !== null && !passaDoSaldo;
  const podeRegistrar = temPrevisao && !enviando;

  const escolher = (id: number) => {
    setProdutoId(id);
    setEscolhendo(false);
    setRetorno(undefined);
    // a lista some no celular e levaria o foco junto
    if (ehCelular()) requestAnimationFrame(() => tituloRef.current?.focus());
  };

  const trocar = () => {
    setEscolhendo(true);
    requestAnimationFrame(() => buscaRef.current?.focus());
  };

  const mudarTexto = (novo: string) => {
    setTexto(novo);
    setRetorno(undefined);
  };

  const somar = (passo: number) => {
    const novo = preverSaldo(valor ?? 0, "entrada", passo);
    if (novo > 0) mudarTexto(String(novo).replace(".", ","));
  };

  const aoEnviar = (evento: React.FormEvent) => {
    if (!podeRegistrar || enviadoRef.current) {
      evento.preventDefault();
      return;
    }
    enviadoRef.current = true;
  };

  function mensagem() {
    if (retorno && "erro" in retorno) return <Aviso tipo="erro">{retorno.erro}</Aviso>;

    if (retorno && "registrada" in retorno && retorno.registrada) {
      const { registrada } = retorno;
      const nome = produtos.find((p) => p.id === registrada.produtoId)?.nome;
      return (
        <Aviso tipo="sucesso">
          {registrada.tipo === "entrada" ? "Entrada" : "Saída"} de {formatar(registrada.quantidade)}{" "}
          registrada{nome && ` em ${nome}`}.
        </Aviso>
      );
    }

    if (!produto) return <p className="aviso aviso-neutro">Escolha um produto da lista.</p>;

    const atual = formatar(produto.quantidade_atual);
    let frase = "Informe a quantidade para ver como o estoque vai ficar.";
    let alerta = false;

    if (passaDoSaldo) {
      frase = `Só há ${atual} em estoque. Diminua a quantidade.`;
      alerta = true;
    } else if (previsto !== null) {
      alerta = estaBaixo(previsto, produto.quantidade_minima);
      frase = `O estoque passa de ${atual} para ${formatar(previsto)}${alerta ? ", abaixo do mínimo" : ""}.`;
    } else if (texto.trim()) {
      frase = "Use um número maior que zero, com até duas casas decimais. Exemplo: 2,5.";
      alerta = true;
    }

    return (
      <p className={`aviso ${alerta ? "aviso-erro" : "aviso-neutro"}`} role="status">
        {frase}
      </p>
    );
  }

  return (
    <div className="pagina">
      <h1>Nova movimentação</h1>

      <div className={`movimentacao ${escolhendo ? "escolhendo" : "escolhido"}`}>
        <section className="cartao escolha-produto">
          <div className="campo">
            <label htmlFor="busca">Qual produto?</label>
            <input
              id="busca"
              ref={buscaRef}
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar pelo nome"
            />
          </div>

          {encontrados.length === 0 ? (
            <p className="texto-suave">Nenhum produto com esse nome.</p>
          ) : (
            <ul className="opcoes-produto">
              {encontrados.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    ref={p.id === produtoId ? selecionadoRef : undefined}
                    aria-pressed={p.id === produtoId}
                    onClick={() => escolher(p.id)}
                  >
                    <span>{p.nome}</span>
                    <span>{formatar(p.quantidade_atual)} {p.unidade_medida}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Form method="post" className="cartao dados-movimentacao" onSubmit={aoEnviar}>
          <input type="hidden" name="produto_id" value={produtoId ?? ""} />

          <fieldset className="seletor-tipo" aria-label="Tipo de movimentação">
            {(["entrada", "saida"] as const).map((opcao) => (
              <label key={opcao}>
                <input
                  type="radio"
                  name="tipo"
                  value={opcao}
                  checked={tipo === opcao}
                  onChange={() => {
                    setTipo(opcao);
                    setRetorno(undefined);
                  }}
                />
                <Icone nome={opcao} />
                {opcao === "entrada" ? "Entrada" : "Saída"}
              </label>
            ))}
          </fieldset>

          {produto && (
            <div>
              <div className="produto-escolhido">
                <h2 ref={tituloRef} tabIndex={-1}>{produto.nome}</h2>
                <button type="button" className="botao-secundario botao-trocar" onClick={trocar}>
                  Trocar
                </button>
              </div>
              <Regua
                saldo={temPrevisao ? previsto : produto.quantidade_atual}
                minimo={produto.quantidade_minima}
              />
              <div className="legenda-regua">
                <span>
                  {formatar(temPrevisao ? previsto : produto.quantidade_atual)}{" "}
                  {produto.unidade_medida} {temPrevisao ? "depois de registrar" : "em estoque agora"}
                </span>
                <span>mínimo {formatar(produto.quantidade_minima)}</span>
              </div>
            </div>
          )}

          <div className="campo">
            <label htmlFor="quantidade">
              Quantidade {produto && <span>({produto.unidade_medida})</span>}
            </label>
            <div className="quantidade">
              <button
                type="button"
                className="botao-secundario"
                aria-label="Diminuir uma unidade"
                onClick={() => somar(-1)}
              >
                <Icone nome="menos" tamanho={24} />
              </button>
              <input
                id="quantidade"
                name="quantidade"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={texto}
                onChange={(e) => mudarTexto(e.target.value)}
              />
              <button
                type="button"
                className="botao-secundario"
                aria-label="Aumentar uma unidade"
                onClick={() => somar(1)}
              >
                <Icone nome="mais" tamanho={24} />
              </button>
            </div>
          </div>

          <div className="campo">
            <label htmlFor="motivo">Motivo <span>(opcional)</span></label>
            <input
              id="motivo"
              name="motivo"
              type="text"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ex.: compra do fornecedor"
            />
          </div>

          {mensagem()}

          <div className="acoes-formulario">
            <Link to="/" className="botao-secundario">Cancelar</Link>
            <button type="submit" disabled={!podeRegistrar} className="botao-primario">
              {enviando ? "Registrando..." : tipo === "entrada" ? "Registrar entrada" : "Registrar saída"}
            </button>
          </div>
        </Form>
      </div>
    </div>
  );
}
