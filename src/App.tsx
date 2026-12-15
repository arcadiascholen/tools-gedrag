import { useLayoutEffect, useRef, useState } from 'react';
import logoLight from '../design-system/assets/Logos/arcadia-logo.svg';
import logoDark from '../design-system/assets/Logos/arcadia-logo-dark.svg';
import { basisChoices, observationChoices, domains, type BasisGroup, type Tone, type Domain } from './data/feedback';
import { suggestGrowth } from './growth';
import { generateComment, type FeedbackInput } from './generator';
import { useAiComment } from './use-ai-comment';
import { AiAccess } from './AiAccess';

/** Shared transient input for the growth and comment generators. Never persisted. */
const steps = ['Basis', 'Observaties', 'Groei', 'Commentaar'];
const groups: [BasisGroup, string][] = [['positive', 'Positief'], ['neutral', 'Neutraal'], ['workpoint', 'Werkpunten']];

export default function App() {
  const [step, setStep] = useState(0);
  const [input, setInput] = useState<FeedbackInput>({ basisId: '', observationIds: [], example: '' });
  const [tone, setTone] = useState<Tone>('positive');
  const [closedDomains, setClosedDomains] = useState<Partial<Record<Domain, boolean>>>({});
  const [error, setError] = useState('');
  // null means untouched: derive the latest suggestion without overwriting edits.
  const [growthOverride, setGrowthOverride] = useState<string | null>(null);
  const [acceptedSuggestion, setAcceptedSuggestion] = useState('');
  const proposal = suggestGrowth(input.basisId, input.observationIds);
  const growthText = growthOverride ?? proposal;
  const changedProposal = growthOverride !== null && acceptedSuggestion !== proposal;
  const generated = generateComment({ ...input, growth: growthText });
  const signature = JSON.stringify({ ...input, growth: growthText });
  const { session, state: ai, stale } = useAiComment(signature, generated.text, step === 3);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  type CopyStatus = 'idle' | 'copying' | 'success' | 'fallback';
  const [copyEvent, setCopyEvent] = useState<{ status: CopyStatus; text: string }>({ status: 'idle', text: '' });
  const [confirmReset, setConfirmReset] = useState(false);
  const comment = ai.text;
  const copyState = copyEvent.text === comment ? copyEvent.status : 'idle';
  const setCopyState = (status: CopyStatus) => setCopyEvent({ status, text: comment });
  const commentField = useRef<HTMLTextAreaElement>(null);
  const copyAttempt = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstChoice = useRef<HTMLInputElement>(null);
  const previousStep = useRef(step);
  useLayoutEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    // Finish navigation focus before the next keyboard action can start.
    heading.current?.focus();
  }, [step]);
  const chosen = input.observationIds.map(id => observationChoices.find(choice => choice.id === id)!);
  function navigate(next: number) {
    if (next > 0 && !input.basisId) {
      setError('Kies één basispunt om verder te gaan.');
      const category = firstChoice.current?.closest('details');
      if (category) category.open = true;
      firstChoice.current?.focus();
      return;
    }
    setStep(next);
  }
  async function copyComment() {
    const attempt = ++copyAttempt.current;
    const text = comment;
    setCopyState('copying');
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      if (attempt !== copyAttempt.current || session.snapshot().text !== text) return;
      setCopiedText(text); setCopyState('success');
    } catch {
      if (attempt !== copyAttempt.current || session.snapshot().text !== text) return;
      setCopyState('fallback');
      commentField.current?.focus(); commentField.current?.select();
    }
  }
  function reset() {
    copyAttempt.current++;
    setInput({ basisId: '', observationIds: [], example: '' });
    setGrowthOverride(null); setAcceptedSuggestion(''); session.reset();
    setCopiedText(null); setCopyState('idle');
    setConfirmReset(false); setError(''); setTone('positive'); navigate(0);
    setClosedDomains({});
  }
  function toggleObservation(id: string) {
    setInput(current => ({ ...current, observationIds: current.observationIds.includes(id)
      ? current.observationIds.filter(value => value !== id)
      : current.observationIds.length < 2 ? [...current.observationIds, id] : current.observationIds }));
  }
  return <>
    <a className="skip-link" href="#inhoud">Naar de inhoud</a>
    <header className="ai-header"><div className="ai-header__inner"><a className="ai-header__brand" href="#inhoud" aria-label="Gedragapp — naar de inhoud">
      <img className="ai-logo--light" src={logoLight} alt="Arcadia scholen" /><img className="ai-logo--dark" src={logoDark} alt="Arcadia scholen" /><span className="app-name">Gedragapp</span>
    </a><span className="header-note">Voor leerkrachten</span></div></header>
    <main id="inhoud"><section className="intro"><p className="eyebrow">Rapportcommentaar over gedrag</p><h1>Feedback die helpt groeien.</h1><p className="intro-lead">Kies wat je zag. Bouw stap voor stap respectvolle feedback op. Jij houdt de eindredactie.</p></section>
      <nav aria-label="Voortgang"><ol className="progress">{steps.map((title, index) => <li key={title} aria-current={step === index ? 'step' : undefined}><span>{index + 1}</span>{title}</li>)}</ol></nav>
      <section className="wizard" aria-labelledby="step-title"><p className="eyebrow">Stap {step + 1} van 4</p><h2 id="step-title" tabIndex={-1} ref={heading}>{steps[step]}</h2>
        {step === 0 && <><p>Kies één basisbouwsteen die het gedrag het best omschrijft.</p><p role="alert" id="basis-error">{error}</p>
          {groups.map(([group, label]) => <details key={group} open><summary>{label}</summary><fieldset aria-describedby="basis-error"><legend className="sr-only">Basis — {label}</legend><div className="choices">{basisChoices.filter(choice => choice.group === group).map((choice, index) => <label className="choice" key={choice.id}>
            <input aria-label={`${choice.label} — ${choice.description}`} ref={group === 'positive' && index === 0 ? firstChoice : undefined} type="radio" name="basis" value={choice.id} checked={input.basisId === choice.id} onChange={() => { setInput({ ...input, basisId: choice.id }); setError(''); }} /><span><strong>{choice.label}</strong><small>{choice.description}</small></span>
          </label>)}</div></fieldset></details>)}
        </>}
        {step === 1 && <><p>Verdiep je feedback met maximaal twee observaties. Je kunt positieve observaties en werkpunten combineren.</p>
          <aside className="selection" aria-label="Gekozen observaties"><p role="status">Gekozen ({chosen.length} van 2){chosen.length === 2 ? ' · Maximum bereikt. Verwijder eerst een keuze om een andere toe te voegen.' : ''}</p>
            {chosen.length === 0 && <p>Nog geen observaties gekozen. Je mag deze stap overslaan.</p>}
            <ul>{chosen.map(choice => <li key={choice.id}><span>{choice.label} <small>({choice.tone === 'positive' ? 'Positief' : 'Werkpunt'})</small></span><button type="button" onClick={() => toggleObservation(choice.id)} aria-label={`Verwijder ${choice.label}`}>Verwijder</button></li>)}</ul>
          </aside>
          <fieldset className="filters"><legend>Toon observaties</legend>{(['positive', 'workpoint'] as Tone[]).map(value => <label key={value}><input type="radio" name="tone" checked={tone === value} onChange={() => setTone(value)} />{value === 'positive' ? 'Positief' : 'Werkpunten'}</label>)}</fieldset>
          {(Object.entries(domains) as [Domain, string][]).map(([domain, label]) => <details key={domain} open={!closedDomains[domain]} onToggle={event => {
            const closed = !event.currentTarget.open;
            setClosedDomains(current => Boolean(current[domain]) === closed ? current : { ...current, [domain]: closed });
          }}><summary>{label}</summary><div className="choices">{observationChoices.filter(choice => choice.domain === domain && choice.tone === tone).map(choice => <label className="choice" key={choice.id}>
            <input aria-label={`${choice.label} — ${choice.description}`} type="checkbox" checked={input.observationIds.includes(choice.id)} disabled={chosen.length === 2 && !input.observationIds.includes(choice.id)} onChange={() => toggleObservation(choice.id)} /><span><strong>{choice.label}</strong><small>{choice.description}</small></span>
          </label>)}</div></details>)}
          <label className="example-label" htmlFor="example">Eigen voorbeeld of aanvulling (optioneel)</label><textarea id="example" rows={3} value={input.example} onChange={event => setInput({ ...input, example: event.target.value })} aria-describedby="example-hint" /><p id="example-hint">Noteer kort wat je zag. Laat namen en herkenbare details weg.</p>
        </>}
        {step === 2 && <><p>Een haalbare volgende stap of gerichte aanmoediging, op basis van je keuzes. Pas de zin gerust aan.</p>
          <label className="example-label" htmlFor="growth">Groeizin</label><textarea id="growth" rows={3} value={growthText} onChange={event => { setGrowthOverride(event.target.value); setAcceptedSuggestion(proposal); }} aria-describedby="growth-hint" />
          <p id="growth-hint">Je eigen tekst blijft behouden wanneer je teruggaat.</p>
          {changedProposal && <aside className="selection" aria-label="Nieuw groeivoorstel"><p role="status">Je keuzes zijn gewijzigd. Je eigen groeizin is behouden.</p><p>{proposal}</p><button type="button" onClick={() => setGrowthOverride(null)}>Nieuw voorstel gebruiken</button></aside>}
          {!growthText.trim() && <><p role="status">De groeizin is leeg. Herstel een voorstel of ga bewust zonder groeizin door.</p><button type="button" onClick={() => setGrowthOverride(null)}>Voorstel herstellen</button></>}
          <p className="ai-notice">In de volgende stap maakt AI automatisch je commentaar zodra je proefcode actief is. Je keuzes, eigen aanvulling en groeizin gaan daarvoor naar Cloudflare en OpenAI. Zonder AI-toegang krijg je een lokaal voorstel. <a href="#ai-uitleg">Meer over AI en je gegevens</a>.</p>
        </>}
        {step === 3 && <><p>Lees je commentaar na en pas het aan voordat je het gebruikt.</p>
          {!ai.authorized && <AiAccess onAuthorized={token => session.authorize(token)} />}
          <section className="ai-state" aria-label="Tekstvoorstel" aria-busy={ai.status === 'loading'}>
            <p role="status">{ai.status === 'loading' ? ai.proposalLoading ? 'AI maakt een nieuw voorstel. Je eigen tekst blijft behouden…' : 'AI schrijft je commentaar… Je kunt de huidige tekst blijven bewerken.' : ai.status === 'error' ? ai.error === 'limit' ? 'De AI-gebruikslimiet is bereikt. Je huidige tekst blijft behouden.' : ai.error === 'unauthorized' ? 'Je AI-toegang is verlopen. Open de toegang opnieuw; je tekst blijft behouden.' : ai.error === 'interrupted' ? 'De AI-aanvraag is onderbroken. Je tekst blijft behouden; probeer opnieuw als je dat wilt.' : 'AI kon nu geen passend voorstel maken. Je huidige tekst blijft behouden.' : ai.source === 'ai' ? 'AI-voorstel klaar. Controleer zelf de inhoud.' : ai.source === 'manual' ? 'Je eigen tekst is behouden.' : 'Lokaal voorstel: deze tekst is zonder AI samengesteld.'}</p>
            {ai.status === 'error' && <button type="button" disabled={!ai.authorized} onClick={() => session.retry()}>Opnieuw proberen</button>}
            {(ai.status === 'error' || ai.source === 'ai') && <button type="button" onClick={() => session.useLocal()}>Lokaal voorstel gebruiken</button>}
            <button type="button" disabled={!ai.previous || ai.status === 'loading'} onClick={() => session.restore()}>Vorige versie herstellen</button>
          </section>
          <aside className="selection" aria-label="Samenvatting"><h3>Je gekozen inhoud</h3><ul><li>{basisChoices.find(choice => choice.id === input.basisId)?.label}</li>{chosen.map(choice => <li key={choice.id}>{choice.label}</li>)}</ul>{input.example.trim() && <p>Eigen aanvulling: {input.example}</p>}<p>Groeizin: {growthText || 'Geen groeizin'}</p></aside>
          {generated.omitted.length > 0 && <p>Herhaling beperkt: {generated.omitted.join(', ')} is al in een andere bouwsteen verwerkt.</p>}
          <aside aria-label="Inhoudscontrole"><p>Dit hulpmiddel herkent alleen bekende overlappingen en mogelijke tegenstrijdigheden. Controleer zelf de volledige inhoud.</p>{generated.warnings.map(warning => <p role="status" key={warning.ids.join('-')}>Mogelijke tegenstrijdigheid: {warning.reason} Ga terug om je keuzes te wijzigen of behoud ze bewust en verduidelijk je commentaar.</p>)}</aside>
          {(stale || ai.proposal !== null) && <aside className="selection">{stale && <><p role="status">Je keuzes zijn gewijzigd. Je eigen commentaar is behouden en kan verouderd zijn.</p><button type="button" disabled={ai.status === 'loading'} onClick={() => session.preview()}>Nieuw voorstel bekijken</button></>}
            {ai.proposal !== null && <><h3>Nieuw voorstel</h3><p style={{ whiteSpace: 'pre-wrap' }}>{ai.proposal}</p><button type="button" onClick={() => { session.accept(); setCopyState('idle'); }}>Nieuw voorstel overnemen</button></>}
            <button type="button" onClick={() => session.keep()}>Eigen tekst behouden</button></aside>}
          <label className="example-label" htmlFor="comment">Rapportcommentaar</label><textarea id="comment" ref={commentField} rows={10} value={comment} onChange={event => { session.edit(event.target.value); setCopyState('idle'); copyAttempt.current++; }} />
          <div className="navigation"><button className="primary" type="button" disabled={!comment.trim() || copyState === 'copying'} onClick={copyComment}>Kopieer commentaar</button><button type="button" onClick={() => { if (comment.trim() && copiedText !== comment) setConfirmReset(true); else reset(); }}>Volgende leerling</button></div>
          <p role="status">{copyState === 'success' && copiedText === comment ? 'Commentaar gekopieerd.' : copyState === 'copying' ? 'Bezig met kopiëren…' : copyState === 'fallback' ? 'Automatisch kopiëren lukt niet. De tekst is geselecteerd. Gebruik Ctrl+C (Windows) of Command+C (Mac), of houd de tekst ingedrukt en kies Kopieer.' : ''}</p>
          {confirmReset && <section role="group" aria-label="Invoer wissen"><p role="alert">Dit commentaar is nog niet gekopieerd. Wil je alle invoer en tekst weggooien?</p><button type="button" autoFocus onClick={reset}>Alles wissen</button><button type="button" onClick={() => setConfirmReset(false)}>Verder bewerken</button></section>}
        </>}
        <div className="navigation">{step > 0 && <button type="button" onClick={() => navigate(step - 1)}>Vorige</button>}{step < 3 && <button className="primary" type="button" onClick={() => navigate(step + 1)}>{step === 2 && !growthText.trim() ? 'Zonder groeizin doorgaan' : step === 1 && !chosen.length && !input.example.trim() ? 'Overslaan' : 'Volgende'}</button>}</div>
      </section>
      <aside className="privacy"><div><h2>Zorgvuldig met je feedback</h2><p>Je invoer en tekstversies blijven alleen op deze pagina. Herladen wist ze. Vermeld geen namen of herkenbare leerlinggegevens.</p><details id="ai-uitleg"><summary>Hoe AI je gegevens verwerkt</summary><p>Met een actieve proefcode verstuurt stap 4 je gekozen gedrag, aanvulling en groeizin via Cloudflare naar OpenAI. Bij een gevraagde herschrijving gaat ook je actuele tekst mee. De app bewaart geen feedback op de server; technische gebruikstellers bewaken de kosten. OpenAI kan inhoud tijdelijk bewaren voor misbruikcontrole, doorgaans tot 30 dagen. Dit is geen garantie op nulbewaring. Lees elke AI-tekst zelf na.</p><p>Zonder AI-toegang kun je de lokale tekst blijven gebruiken. Je AI-toegang blijft maximaal één uur in het geheugen van deze pagina en wordt niet op je toestel opgeslagen.</p></details></div></aside>
    </main><footer className="page-footer">Gedragapp · Concrete woorden. Ruimte voor groei.</footer>
  </>;
}
