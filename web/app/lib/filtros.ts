import { useEffect, useRef } from "react";

/**
 * Mantém os campos de um formulário de filtros iguais aos valores da URL.
 *
 * Os campos usam `defaultValue`, que só vale na montagem. Sem isto, "Limpar
 * filtros" e o botão voltar do navegador mudariam a lista sem mudar os campos.
 * O campo em foco fica de fora, para não desfazer o que a pessoa digita.
 */
export function useCamposDaUrl(valores: Record<string, string | boolean>) {
  const formRef = useRef<HTMLFormElement>(null);
  const chave = JSON.stringify(valores);

  useEffect(() => {
    const atuais = JSON.parse(chave) as Record<string, string | boolean>;
    for (const [nome, valor] of Object.entries(atuais)) {
      const campo = formRef.current?.elements.namedItem(nome);
      if (campo === document.activeElement) continue;
      if (campo instanceof HTMLInputElement && typeof valor === "boolean") campo.checked = valor;
      else if (campo instanceof HTMLInputElement || campo instanceof HTMLSelectElement)
        campo.value = String(valor);
    }
  }, [chave]);

  return formRef;
}
