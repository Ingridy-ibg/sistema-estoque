import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import { Marca } from "./components/marca";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Semi+Condensed:wght@500;600;700&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Estoque</title>
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let titulo = "Não foi possível abrir esta tela";
  let detalhe = "Recarregue a página. Se continuar, verifique sua conexão e tente mais tarde.";
  let pilha: string | undefined;

  if (isRouteErrorResponse(error)) {
    if (error.status === 404) {
      titulo = "Página não encontrada";
      detalhe = "O endereço pode ter mudado ou estar incompleto.";
    }
  } else if (error instanceof Error) {
    if (error.message) detalhe = error.message;
    if (import.meta.env.DEV) pilha = error.stack;
  }

  return (
    <main className="tela-cheia">
      <h1>{titulo}</h1>
      <p>{detalhe}</p>
      {/* <a> em vez de <Link>: recarrega tudo e descarta o estado com erro */}
      <a href="/" className="botao-primario">Ir para o início</a>
      {pilha && (
        <pre>
          <code>{pilha}</code>
        </pre>
      )}
    </main>
  );
}

export function HydrateFallback() {
  return (
    <main className="tela-cheia" role="status">
      <Marca />
      <p>Carregando...</p>
    </main>
  );
}
