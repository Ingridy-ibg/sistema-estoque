interface ListaVaziaProps {
  titulo: string;
  explicacao?: string;
  /** Link ou botão com o próximo passo. */
  children?: React.ReactNode;
}

export function ListaVazia({ titulo, explicacao, children }: ListaVaziaProps) {
  return (
    <div className="vazio">
      <p className="vazio-titulo">{titulo}</p>
      {explicacao && <p>{explicacao}</p>}
      {children}
    </div>
  );
}
