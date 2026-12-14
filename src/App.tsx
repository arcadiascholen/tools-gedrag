import logoLight from '../design-system/assets/Logos/arcadia-logo.svg';
import logoDark from '../design-system/assets/Logos/arcadia-logo-dark.svg';

const steps = [
  { title: 'Basis', description: 'Kies de kern van je feedback over waarneembaar gedrag.' },
  { title: 'Observaties', description: 'Verdiep met concrete observaties en eventueel een eigen voorbeeld.' },
  { title: 'Groei', description: 'Formuleer een haalbare volgende stap voor de leerling.' },
  { title: 'Commentaar', description: 'Lees na, pas aan en kopieer je tekst voor het rapport.' },
];

export default function App() {
  return (
    <>
      <a className="skip-link" href="#inhoud">Naar de inhoud</a>
      <header className="ai-header">
        <div className="ai-header__inner">
          <a className="ai-header__brand" href="#inhoud" aria-label="Gedragapp — naar de inhoud">
            <img className="ai-logo--light" src={logoLight} alt="Arcadia scholen" />
            <img className="ai-logo--dark" src={logoDark} alt="Arcadia scholen" />
            <span className="app-name">Gedragapp</span>
          </a>
          <span className="header-note">Voor leerkrachten</span>
        </div>
      </header>
      <main id="inhoud">
        <section className="intro" aria-labelledby="page-title">
          <p className="eyebrow">Rapportcommentaar over gedrag</p>
          <h1 id="page-title">Feedback die helpt groeien.</h1>
          <p className="intro-lead">Van concrete observaties naar respectvolle, ontwikkelingsgerichte feedback. Gedragapp helpt je straks stap voor stap een passend rapportcommentaar op te bouwen.</p>
          <p className="intro-note">Jij kent de leerling. Jij houdt de eindredactie.</p>
          <a className="overview-link" href="#werkwijze">Ontdek de vier stappen <span aria-hidden="true">↓</span></a>
        </section>
        <section id="werkwijze" className="steps-section" aria-labelledby="steps-title">
          <div className="section-heading">
            <p className="eyebrow">Een heldere werkwijze</p>
            <h2 id="steps-title">In vier stappen naar je commentaar</h2>
            <p>Dit is de start van Gedragapp. De interactieve stappen worden in een volgende versie toegevoegd.</p>
          </div>
          <ol className="steps">
            {steps.map((step, index) => (
              <li className="step" key={step.title}>
                <span className="step-number" aria-hidden="true">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>
        <aside className="privacy" aria-labelledby="privacy-title">
          <span className="privacy-mark" aria-hidden="true">✓</span>
          <div><h2 id="privacy-title">Zorgvuldig met je feedback</h2>
            <p>Deze basisversie bewaart geen gegevens en gebruikt geen AI. De latere invoer blijft alleen tijdelijk op de pagina. Vermeld geen namen of herkenbare leerlinggegevens.</p>
          </div>
        </aside>
      </main>
      <footer className="page-footer">Gedragapp <span aria-hidden="true">·</span> Concrete woorden. Ruimte voor groei.</footer>
    </>
  );
}
