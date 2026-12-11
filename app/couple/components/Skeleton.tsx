/**
 * Skeletons do MoDan: o formato da tela aparece enquanto os dados chegam, no lugar
 * de "Carregando…". Cada peça imita a peça de verdade (mesmas classes de layout),
 * então nada pula de lugar quando o conteúdo entra.
 */

/** Um "osso": barra cinza com brilho. `w` em % ou px. */
export function Osso({ w = "100%", h = 12, className = "" }: { w?: number | string; h?: number; className?: string }) {
  return <span aria-hidden className={`cs-osso ${className}`} style={{ width: w, height: h }} />;
}

/** Avisa leitores de tela uma vez, sem mostrar texto. */
const Lendo = () => <span className="cs-sr">Carregando…</span>;

/** Linhas de uma lista (afazeres, lançamentos, agenda). */
export function OssoLista({ linhas = 3, valor = false, data = true }: { linhas?: number; valor?: boolean; data?: boolean }) {
  const larguras = ["62%", "45%", "70%", "52%", "38%"];
  return (
    <ul className="mg-list" aria-busy="true">
      <Lendo />
      {Array.from({ length: linhas }, (_, i) => (
        <li key={i}>
          {data ? (
            <div className="mg-date"><Osso w={34} h={14} /><Osso w={44} h={9} className="cs-osso-2" /></div>
          ) : (
            <Osso w={18} h={18} />
          )}
          <span className="mg-grow"><Osso w={larguras[i % larguras.length]} /></span>
          {valor ? <Osso w={84} h={14} /> : <Osso w={44} h={10} />}
        </li>
      ))}
    </ul>
  );
}

/** Os três totais do mês (entrou, saiu, saldo). */
export function OssoTotais() {
  return (
    <div className="mg-sheet mg-totals" aria-busy="true">
      <Lendo />
      {[0, 1, 2].map((i) => (
        <div key={i}><Osso w={46} h={13} /><Osso w="70%" h={24} className="cs-osso-valor" /></div>
      ))}
    </div>
  );
}

/** Lista curta dos blocos do resumo. */
export function OssoMini({ linhas = 3 }: { linhas?: number }) {
  return (
    <div className="cs-osso-mini" aria-busy="true">
      <Lendo />
      {Array.from({ length: linhas }, (_, i) => <Osso key={i} w={["80%", "60%", "70%"][i % 3]} />)}
    </div>
  );
}

/** Barras de "onde foi o dinheiro". */
export function OssoBarras({ linhas = 3 }: { linhas?: number }) {
  return (
    <div className="cs-osso-mini" aria-busy="true">
      <Lendo />
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="cs-osso-barra"><Osso w={64} h={10} /><Osso w={`${80 - i * 22}%`} h={10} /></div>
      ))}
    </div>
  );
}

/** Tela inicial inteira (antes de ler o login). */
export function OssoHub() {
  return (
    <div className="mg cs-page" aria-busy="true">
      <Lendo />
      <div className="cs-hub">
        <header className="cs-hub-head">
          <div><Osso w={56} h={12} /><Osso w={220} h={34} className="cs-osso-2" /></div>
        </header>
        <div className="cs-hub-cards">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`mg-sheet cs-hub-card ${i === 1 ? "cs-hub-card--casal" : ""}`}>
              <Osso w={110} h={22} />
              <Osso w={120} h={11} className="cs-osso-2" />
              <OssoCard />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Miolo de um card da tela inicial: contagem e prévia dos afazeres. */
export function OssoCard() {
  return (
    <>
      <span className="cs-hub-count"><Osso w={130} h={12} /></span>
      <span className="cs-hub-preview"><Osso w="85%" h={10} /><Osso w="65%" h={10} /></span>
    </>
  );
}

/** Painel (Daniel, Monique ou Casal) antes de ler o login: barra lateral e conteúdo. */
export function OssoPainel({ secoes = 4 }: { secoes?: number }) {
  return (
    <div className="mg" aria-busy="true">
      <Lendo />
      <aside className="mg-rail">
        <div><Osso w={52} h={10} /><Osso w={90} h={18} className="cs-osso-2" /><Osso w={100} h={10} className="cs-osso-2" /></div>
        <div className="cs-osso-nav">
          {Array.from({ length: secoes }, (_, i) => <Osso key={i} w={[96, 78, 104, 70, 88, 92, 74][i % 7]} h={14} />)}
        </div>
      </aside>
      <main className="mg-main">
        <div className="mg-page">
          <Osso w={110} h={12} />
          <Osso w={280} h={36} className="cs-osso-2" />
          <div style={{ height: 28 }} />
          <OssoTotais />
          <div className="mg-sheet"><OssoLista linhas={4} valor /></div>
        </div>
      </main>
    </div>
  );
}
