"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Página que a prévia mostra. */
  src: string;
  /** Retrato estático, exibido até o iframe ser acordado. */
  poster: string;
  title: string;
  /** O card em destaque carrega ao vivo de saída; os demais esperam o hover. */
  eager?: boolean;
};

/**
 * Só `allow-scripts` deixa o documento da prévia com origem opaca, então tudo
 * que ele pede chega ao servidor como cross-site e sem Referer. Em produção
 * isso não importa, mas o `next dev` bloqueia esses pedidos a `/_next/*` (e o
 * `allowedDevOrigins` não ajuda, porque não há host para liberar): as demos que
 * são rotas do próprio app (como foi o `/mabi`) abriam sem CSS nem JS. Em dev a
 * prévia ganha `allow-same-origin`; em produção o sandbox continua o mesmo.
 */
const SANDBOX =
  process.env.NODE_ENV === "development"
    ? "allow-scripts allow-same-origin"
    : "allow-scripts";

/**
 * Mostra um poster estático e só cria o iframe quando o ponteiro chega.
 *
 * Sem isso a galeria abre oito documentos completos de uma vez. O poster
 * pesa uma imagem; o iframe pesa um documento com fontes e fotos externas.
 *
 * O deslocamento do hover só é liberado depois do `load`: se o iframe já
 * nascesse com o transform final, não haveria quadro anterior para animar
 * e ele saltaria em vez de deslizar.
 *
 * Mesmo o card `eager` só cria o iframe depois da hidratação. Se ele viesse
 * no HTML do servidor, podia terminar de carregar antes de o React ligar o
 * `onLoad`; o evento se perdia e a prévia ficava presa em opacity 0.
 */
export function LabPreview({ src, poster, title, eager }: Props) {
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- de propósito: o iframe precisa nascer no cliente, já com o onLoad ligado
    if (eager) setLive(true);
  }, [eager]);

  return (
    <div className="labs-frame" onPointerEnter={() => setLive(true)}>
      {/* eslint-disable-next-line @next/next/no-img-element --
          o poster ja sai de scripts/make-posters.mjs no tamanho exato da
          previa e em webp; passar pelo otimizador do Next so acrescentaria
          uma volta de rede e custo medido, sem ganho de peso relevante. */}
      <img
        className="labs-poster"
        src={poster}
        alt=""
        loading="lazy"
        decoding="async"
      />
      {live && (
        <iframe
          className={`labs-live${loaded ? " is-loaded" : ""}`}
          src={src}
          title={title}
          loading="lazy"
          tabIndex={-1}
          aria-hidden="true"
          sandbox={SANDBOX}
          onLoad={() => setLoaded(true)}
        />
      )}
    </div>
  );
}
