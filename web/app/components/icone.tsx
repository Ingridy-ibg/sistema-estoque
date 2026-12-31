// Traços em uma grade de 24x24. O ícone é sempre decorativo: quem dá o nome
// da ação é o texto ou o aria-label do controle em volta.
const TRACOS = {
  inicio: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6",
  produtos: "M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9",
  categorias: "M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v5H4zM14 15h6v5h-6z",
  historico: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  usuarios: "M17 20c0-3-2-5-5-5s-5 2-5 5M15 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  senha: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  sair: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
  entrada: "M12 5v14M6 13l6 6 6-6",
  saida: "M12 19V5M6 11l6-6 6 6",
  mais: "M12 5v14M5 12h14",
  menos: "M5 12h14",
  voltar: "M19 12H5M11 6l-6 6 6 6",
  editar: "M4 20l1-4L16 5l3 3L8 19zM13 8l3 3",
  excluir: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  menu: "M4 7h16M4 12h16M4 17h16",
  fechar: "M6 6l12 12M18 6L6 18",
} as const;

export type NomeIcone = keyof typeof TRACOS;

export function Icone({ nome, tamanho = 20 }: { nome: NomeIcone; tamanho?: number }) {
  return (
    <svg
      className="icone"
      aria-hidden="true"
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={TRACOS[nome]} />
    </svg>
  );
}
