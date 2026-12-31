import { Form, useNavigation, Link } from "react-router";
import { Aviso } from "./aviso";

interface Categoria {
  id: number;
  nome: string;
}

interface ProdutoFormProps {
  categorias: Categoria[];
  produto?: {
    nome: string;
    categoria_id: number | null;
    unidade_medida: string;
    quantidade_minima: string;
    preco_custo: string;
    preco_venda: string;
  };
  erro?: string;
}

export function ProdutoForm({ categorias, produto, erro }: ProdutoFormProps) {
  const enviando = useNavigation().state !== "idle";

  return (
    <Form method="post" className="cartao formulario formulario-largo">
      <fieldset>
        <legend>Identificação</legend>
        <div className="campo">
          <label htmlFor="nome">Nome</label>
          <input
            id="nome"
            name="nome"
            type="text"
            defaultValue={produto?.nome}
            maxLength={150}
            required
          />
        </div>
        <div className="campos">
          <div className="campo">
            <label htmlFor="categoria_id">Categoria</label>
            <select id="categoria_id" name="categoria_id" defaultValue={produto?.categoria_id ?? ""}>
              <option value="">Sem categoria</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </div>
          <div className="campo">
            <label htmlFor="unidade_medida">Unidade de medida</label>
            <input
              id="unidade_medida"
              name="unidade_medida"
              type="text"
              defaultValue={produto?.unidade_medida}
              placeholder="saco, kg, unidade"
              maxLength={20}
              required
            />
          </div>
        </div>
      </fieldset>

      <fieldset>
        <legend>Estoque e preços</legend>
        <div className="campos">
          <div className="campo">
            <label htmlFor="quantidade_minima">Quantidade mínima</label>
            <input
              id="quantidade_minima"
              name="quantidade_minima"
              type="number"
              step="1"
              min="0"
              defaultValue={produto?.quantidade_minima}
              aria-describedby="minima_dica"
              required
            />
            <span id="minima_dica" className="dica">
              Abaixo disso, o produto entra na lista de reposição.
            </span>
          </div>
          <div className="campo">
            <label htmlFor="preco_custo">Preço de custo (R$)</label>
            <input
              id="preco_custo"
              name="preco_custo"
              type="number"
              step="0.01"
              min="0"
              defaultValue={produto?.preco_custo}
              required
            />
          </div>
          <div className="campo">
            <label htmlFor="preco_venda">Preço de venda (R$)</label>
            <input
              id="preco_venda"
              name="preco_venda"
              type="number"
              step="0.01"
              min="0"
              defaultValue={produto?.preco_venda}
              required
            />
          </div>
        </div>
      </fieldset>

      {erro && <Aviso tipo="erro">{erro}</Aviso>}

      <div className="acoes-formulario">
        <Link to="/produtos" className="botao-secundario">Cancelar</Link>
        <button type="submit" disabled={enviando} className="botao-primario">
          {enviando ? "Salvando..." : produto ? "Salvar alterações" : "Salvar produto"}
        </button>
      </div>
    </Form>
  );
}
