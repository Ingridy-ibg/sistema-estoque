import { useEffect, useRef } from "react";

interface AvisoProps {
  tipo: "erro" | "sucesso";
  children: React.ReactNode;
}

export function Aviso({ tipo, children }: AvisoProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  // em listas longas a ação pode falhar longe do aviso: traz a mensagem à vista
  useEffect(() => {
    if (tipo === "erro") ref.current?.scrollIntoView({ block: "nearest" });
  }, [tipo, children]);

  return (
    <p ref={ref} className={`aviso aviso-${tipo}`} role={tipo === "erro" ? "alert" : "status"}>
      {children}
    </p>
  );
}
