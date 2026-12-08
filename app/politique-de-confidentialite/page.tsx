import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '../components/SiteHeader';
import styles from './privacy.module.css';

export const metadata: Metadata = {
  title: 'Politique de confidentialité — BSN',
  description:
    'Informations sur les données personnelles collectées et utilisées par BSN.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className={styles.page}>
      <SiteHeader />

      <main className={styles.main}>
        <div className={styles.container}>
          <header className={styles.header}>
            <Link href="/" className={styles.back}>
              <span aria-hidden="true">←</span>
              Retour à l’accueil
            </Link>

            <p className={styles.eyebrow}>
              <span className={styles.dot} />
              Informations légales
            </p>

            <h1>Politique de confidentialité.</h1>

            <div className={styles.headerBottom}>
              <p>
                Cette politique explique quelles données personnelles
                peuvent être collectées lorsque vous consultez le site
                BSN ou utilisez notre formulaire de contact.
              </p>
              <span>Dernière mise à jour : décembre 2026</span>
            </div>
          </header>

          <article className={styles.content}>
            <section>
              <span className={styles.number}>01</span>
              <div>
                <h2>Responsable du traitement</h2>
                <p>
                  Le responsable du traitement des données est BSN,
                  studio indépendant de création audiovisuelle.
                </p>
                <p>
                  Pour toute question relative à vos données personnelles,
                  vous pouvez écrire à{' '}
                  <a href="mailto:corybesson0514@gmail.com">
                    corybesson0514@gmail.com
                  </a>
                  .
                </p>
              </div>
            </section>

            <section>
              <span className={styles.number}>02</span>
              <div>
                <h2>Données collectées</h2>
                <p>
                  Lorsque vous utilisez le formulaire de contact, nous
                  collectons les informations que vous fournissez
                  volontairement : votre nom, votre adresse e-mail et le
                  contenu de votre message.
                </p>
                <p>
                  Comme tout service web, notre hébergement peut également
                  traiter des données techniques nécessaires à son
                  fonctionnement, notamment l’adresse IP, les informations
                  du navigateur et les journaux de sécurité.
                </p>
              </div>
            </section>

            <section>
              <span className={styles.number}>03</span>
              <div>
                <h2>Finalités et base juridique</h2>
                <p>
                  Vos données sont utilisées uniquement pour répondre à vos
                  demandes, échanger au sujet d’une éventuelle
                  collaboration et assurer la sécurité et le bon
                  fonctionnement du site.
                </p>
                <p>
                  Le traitement repose sur votre consentement lorsque vous
                  nous adressez un message, ainsi que sur notre intérêt
                  légitime à administrer et sécuriser le site.
                </p>
              </div>
            </section>

            <section>
              <span className={styles.number}>04</span>
              <div>
                <h2>Destinataires et sous-traitants</h2>
                <p>
                  Les messages envoyés depuis le formulaire sont acheminés
                  par le service Resend vers l’adresse e-mail de BSN.
                  Les informations peuvent être traitées par l’hébergeur
                  du site et par les fournisseurs techniques nécessaires
                  à son fonctionnement.
                </p>
                <p>
                  Nous ne vendons pas vos données personnelles. Elles ne
                  sont pas utilisées à des fins publicitaires.
                </p>
              </div>
            </section>

            <section>
              <span className={styles.number}>05</span>
              <div>
                <h2>Durée de conservation</h2>
                <p>
                  Les données de contact sont conservées uniquement pendant
                  la durée nécessaire au traitement de votre demande et aux
                  échanges associés. Elles peuvent ensuite être supprimées
                  ou archivées lorsqu’elles ne sont plus utiles.
                </p>
                <p>
                  Les journaux techniques sont conservés pour une durée
                  limitée selon les exigences de sécurité de l’hébergement.
                </p>
              </div>
            </section>

            <section>
              <span className={styles.number}>06</span>
              <div>
                <h2>Cookies</h2>
                <p>
                  Le site n’a pas vocation à déposer des cookies publicitaires
                  ou à effectuer un suivi marketing. Des technologies
                  strictement nécessaires au fonctionnement ou à la sécurité
                  du site peuvent toutefois être utilisées par l’hébergeur.
                </p>
              </div>
            </section>

            <section>
              <span className={styles.number}>07</span>
              <div>
                <h2>Vos droits</h2>
                <p>
                  Conformément au Règlement général sur la protection des
                  données, vous disposez d’un droit d’accès, de rectification,
                  d’effacement, de limitation, d’opposition et de portabilité
                  concernant vos données personnelles.
                </p>
                <p>
                  Pour exercer ces droits, contactez-nous à l’adresse{' '}
                  <a href="mailto:corybesson0514@gmail.com">
                    corybesson0514@gmail.com
                  </a>
                  . Nous pouvons vous demander de prouver votre identité
                  afin de protéger vos informations.
                </p>
                <p>
                  Vous pouvez également introduire une réclamation auprès de
                  la Commission nationale de l’informatique et des libertés
                  (CNIL) en France.
                </p>
              </div>
            </section>
          </article>
        </div>
      </main>

      <footer className={styles.footer}>
        <Link href="/">BSN. — Accueil</Link>
        <span>© {new Date().getFullYear()} BSN. Tous droits réservés.</span>
      </footer>
    </div>
  );
}
