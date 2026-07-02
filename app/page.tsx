import Link from 'next/link';
import { AmbientMotion } from '@/components/ambient-motion';

export default function Home() {
  return (
    <div className="ky-home-wrap">
      <AmbientMotion />
      <section className="ky-home-scroll-scene">
        <div className="ky-home-sticky">
          <div className="ky-home-depth-lines" aria-hidden>
            {Array.from({ length: 6 }).map((_, index) => (
              <span key={index} className="ky-depth-line" style={{ ['--line-index' as string]: index }} />
            ))}
          </div>

          <div className="ky-home-content px-4">
            <p className="ky-chip">kyc compliance</p>
            <h1 className="ky-home-title">Kyno</h1>
            <p className="ky-home-subtitle">
              Un parcours de verification vivant: au scroll, vous traversez les couches de controle KYC comme un flux de decision.
            </p>

            <div className="ky-home-cta">
              <Link href="/dashboard" className="ky-btn ky-btn-primary">
                Acceder au dashboard
              </Link>
              <Link href="/dossier/create" className="ky-btn ky-btn-secondary">
                Creer un dossier
              </Link>
            </div>
          </div>

          <div className="ky-home-cards" aria-hidden>
            <article className="ky-flow-card ky-flow-card-a">
              <p className="ky-flow-label">Collecte</p>
              <p className="ky-flow-value">Identite client</p>
            </article>
            <article className="ky-flow-card ky-flow-card-b">
              <p className="ky-flow-label">Verification</p>
              <p className="ky-flow-value">Pieces justificatives</p>
            </article>
            <article className="ky-flow-card ky-flow-card-c">
              <p className="ky-flow-label">Controle</p>
              <p className="ky-flow-value">Incoherences detectees</p>
            </article>
            <article className="ky-flow-card ky-flow-card-d">
              <p className="ky-flow-label">Decision</p>
              <p className="ky-flow-value">Dossier pret</p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
