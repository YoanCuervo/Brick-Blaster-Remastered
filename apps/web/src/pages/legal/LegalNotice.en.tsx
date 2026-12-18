import { Link } from "../../router";
import { ROUTES } from "../../routes";
import { ContactEmail, LegalPage, LegalSection } from "./LegalPage";

/** Translation of LegalNotice.tsx: change both together. */
export function LegalNoticeEn() {
  return (
    <LegalPage title="Legal notice">
      <LegalSection title="Publisher">
        <p>
          Brick Blaster Remastered is a personal, non-commercial project published by a private
          individual. Under article 6, III, 2 of French law no. 2004-575 of 21 June 2004 on
          confidence in the digital economy (LCEN), the publisher has chosen to remain anonymous:
          their contact details have been given to the host below.
        </p>
        <p>
          Publication director: the site's publisher.
          <br />
          Contact: <ContactEmail />
        </p>
      </LegalSection>

      <LegalSection title="Host">
        <address>
          <strong>OVH SAS</strong>, simplified joint-stock company with a share capital of
          €50,000,000
          <br />
          Registered in Lille Métropole under RCS 424 761 419
          <br />
          Head office: 2 rue Kellermann, 59100 Roubaix, France
          <br />
          Phone: 1007 (from France), +33 9 72 10 10 07 (from abroad)
        </address>
      </LegalSection>

      <LegalSection title="Intellectual property">
        <p>
          Brick Blaster is a game released in 1999, made by the company Carapace (Softplace) and
          published by Média Pocket. It was created by members of the Eclipse demomaker team:
        </p>
        <ul>
          <li>Rez (Christophe Résigné): music</li>
          <li>Profil (Frédéric Box): graphics</li>
          <li>Hacker Croll (Marc Radermacher): code (Brick Blaster and WinEOS)</li>
          <li>Light Show (Régis Vidal): code (WinEOS)</li>
        </ul>
        <p>
          The game, its name, graphics, sounds, music and levels belong to their authors and rights
          holders.
        </p>
        <p>
          This site is an unofficial remake made by an amateur, with no link to the authors, studio
          or publisher of the original game, and with no commercial purpose. Anyone holding rights
          over an element of the site can write to the contact address: that element will be removed
          without delay.
        </p>
        <p>
          The Quantico and Poppins fonts are distributed under the SIL Open Font License and served
          by the site itself.
        </p>
      </LegalSection>

      <LegalSection title="Personal data">
        <p>
          How players' data is handled is described in the{" "}
          <Link className="link" to={ROUTES.privacy}>
            privacy policy
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
