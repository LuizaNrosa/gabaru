"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { Wordmark } from "@/components/logo";
import { EM_CONSTRUCAO } from "@/lib/construcao";
const links = [
  ["Vestibulinho ETEC", "/etec"],
  ["Vestibulinhos", "/pre-vestibulinho"],
  ["Nota de corte", "/nota-de-corte"],
  ["ENEM", "/enem"],
  ["Questões", "/questoes"],
  ["Livros", "/livros"],
  ["Videoaulas", "/videoaulas"],
] as const;

/** A seção está ativa quando a rota atual é ela mesma ou um filho. */
function secaoAtiva(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  return <SiteNavigation key={pathname} pathname={pathname} />;
}

function SiteNavigation({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  function current(href: string) {
    if (pathname === href) return "page";
    if (secaoAtiva(pathname, href)) return "location";
  }

  return (
    <header
      className="gb-header"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.preventDefault();
        setOpen(false);
        menuButton.current?.focus();
      }}
    >
      {EM_CONSTRUCAO && (
        <div className="gb-announcement">
          Estamos construindo o Gabaru.{" "}
          <Link href="/provas">
            Encontre sua prova e comece a treinar <ArrowRight className="inline size-3" aria-hidden="true" />
          </Link>
        </div>
      )}
      <div className="gb-nav">
        <Link
          href="/"
          aria-label="Gabaru, página inicial"
          onClick={() => setOpen(false)}
        >
          <Wordmark />
        </Link>
        <nav className="gb-desktop-nav" aria-label="Navegação principal">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={current(href)}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link href="/login" className="gb-login" onNavigate={() => setOpen(false)}>
          Entrar <ArrowRight className="inline size-4" aria-hidden="true" />
        </Link>
        <button
          ref={menuButton}
          type="button"
          className="gb-menu-toggle"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          aria-controls="gb-mobile-nav"
          onClick={() => setOpen(previous => !previous)}
        >
          {open ? "Fechar −" : "Menu +"}
        </button>
      </div>
        <nav
          id="gb-mobile-nav"
          className="gb-mobile-nav"
          aria-label="Navegação móvel"
          hidden={!open}
        >
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              onNavigate={() => {
                setOpen(false);
                if (pathname === href) menuButton.current?.focus();
              }}
              aria-current={current(href)}
            >
              {label}
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </nav>
    </header>
  );
}
