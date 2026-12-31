import { Link, useSearchParams } from "react-router";

interface PaginacaoProps {
  pagina: number;
  totalPaginas: number;
  total: number;
  /** Plural usado no resumo, ex.: "produtos", "usuários". */
  rotulo: string;
  /** Nome do parâmetro na URL — telas com duas listas usam nomes diferentes. */
  param?: string;
}

export function Paginacao({ pagina, totalPaginas, total, rotulo, param = "pagina" }: PaginacaoProps) {
  const [searchParams] = useSearchParams();

  if (totalPaginas <= 1) return null;

  const linkPara = (destino: number) => {
    const params = new URLSearchParams(searchParams);
    params.set(param, String(destino));
    return { search: `?${params.toString()}` };
  };

  const passo = (texto: string, destino: number, disponivel: boolean) =>
    disponivel ? (
      <Link to={linkPara(destino)} className="botao-secundario">{texto}</Link>
    ) : (
      <span className="botao-secundario indisponivel" aria-disabled="true">{texto}</span>
    );

  return (
    <nav className="paginacao" aria-label={`Páginas de ${rotulo}`}>
      <span className="texto-suave">
        {total} {rotulo}, página {pagina} de {totalPaginas}
      </span>
      <div>
        {passo("Anterior", pagina - 1, pagina > 1)}
        {passo("Próxima", pagina + 1, pagina < totalPaginas)}
      </div>
    </nav>
  );
}
