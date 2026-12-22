"use client";

import { useEffect, useRef, useState } from "react";

type Item = { id: string; label: string };

/**
 * Menu das homes, com a seção que está na tela marcada.
 * Os itens precisam estar na mesma ordem das seções na página.
 */
export function SectionNav({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const passed = items.filter(({ id }) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top <= line;
      });
      // a última seção pode ser curta demais para alcançar a linha
      const { scrollHeight } = document.documentElement;
      const atEnd =
        window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 2;
      setActive((atEnd ? items.at(-1) : passed.at(-1))?.id ?? null);
    };
    // No celular o menu rola para o lado: mantém o item marcado à vista. Só
    // depois que a página para, porque mexer no menu antes disso interrompe a
    // rolagem suave de quem tocou num item.
    let settle: ReturnType<typeof setTimeout> | undefined;
    const center = () => {
      const ul = list.current;
      if (!ul) return;
      const link = ul.querySelector<HTMLElement>("[aria-current]");
      const left = link
        ? link.getBoundingClientRect().left - ul.getBoundingClientRect().left + ul.scrollLeft
        : 0;
      ul.scrollTo({ left: left - (ul.clientWidth - (link?.offsetWidth ?? 0)) / 2 });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
      clearTimeout(settle);
      settle = setTimeout(center, 150);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  return (
    <nav className="bar-sections" aria-label={label}>
      <ul className="bar-nav" ref={list}>
        {items.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
