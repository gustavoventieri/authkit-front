import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal/legal-document";
import { appConfig, routes } from "@/config/app";

export const metadata: Metadata = { title: "Privacy policy" };

const link = "font-medium text-link underline underline-offset-4 hover:decoration-2";

const sections: LegalSection[] = [
  {
    title: "Data we collect",
    content: (
      <>
        <p>We only collect what is needed to create your account, keep it secure and give you access:</p>
        <ul>
          <li>
            <strong className="font-medium">Account:</strong> your name, email address, role, permissions, whether your
            email is verified and when the account was created and last changed.
          </li>
          <li>
            <strong className="font-medium">Password:</strong> stored only as a BCrypt hash. Nobody, including
            administrators, can read your password.
          </li>
          <li>
            <strong className="font-medium">Two-factor authentication:</strong> the secret key of your authenticator app,
            stored encrypted, and your recovery codes, stored only as hashes.
          </li>
          <li>
            <strong className="font-medium">Sessions:</strong> for each sign-in, the IP address, the device and browser
            that made the request, and when the session started, expires or was ended.
          </li>
          <li>
            <strong className="font-medium">Codes sent by email:</strong> one-time codes for email verification,
            password reset and two-factor setup. They expire after a short time and can only be used once.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "How we use it",
    content: (
      <ul>
        <li>to create your account and verify that the email address belongs to you;</li>
        <li>to sign you in, keep your session open and end it when you sign out;</li>
        <li>to show only the links and tools that your role and permissions allow;</li>
        <li>
          to protect your account: limit repeated attempts, detect unusual activity and email you about security events,
          such as a new sign-in (with its IP address and device), a password change or a change to two-factor
          authentication;
        </li>
        <li>to meet legal obligations and respond to requests from authorities when required by law.</li>
      </ul>
    ),
  },
  {
    title: "Legal basis",
    content: (
      <p>
        Under the Brazilian General Data Protection Law (LGPD, Law No. 13,709/2018), we process your data to perform the
        service you use (art. 7, V), to comply with legal obligations (art. 7, II) and for our legitimate interest in
        keeping the service and its users secure (art. 7, IX).
      </p>
    ),
  },
  {
    title: "Cookies and local storage",
    content: (
      <>
        <p>We do not use advertising or analytics cookies. We only use what the service needs to work:</p>
        <ul>
          <li>
            <strong className="font-medium">Session cookies</strong> (<code>access_token</code> and{" "}
            <code>refresh_token</code>): keep you signed in. They are <code>httpOnly</code>, so scripts on the page cannot
            read them.
          </li>
          <li>
            <strong className="font-medium">Security cookie</strong> (<code>XSRF-TOKEN</code>): protects your requests
            against cross-site request forgery.
          </li>
          <li>
            <strong className="font-medium">Theme preference</strong>: your choice between the light and dark theme,
            saved only in your browser.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Sharing",
    content: (
      <>
        <p>We do not sell or rent your personal data. It is only shared:</p>
        <ul>
          <li>with the administrators of your organization, who manage accounts, roles and permissions;</li>
          <li>with the providers that host the service and deliver its emails, only as needed to run it;</li>
          <li>with authorities, when required by law or a court order.</li>
        </ul>
        <p>
          The platforms you open from {appConfig.name} receive data according to their own privacy policies, not this
          one.
        </p>
      </>
    ),
  },
  {
    title: "How long we keep it",
    content: (
      <ul>
        <li>Account data is kept while your account exists.</li>
        <li>Session records are kept until the session expires or is ended, and for a reasonable period after that for security reasons.</li>
        <li>Email codes are deleted or become useless as soon as they are used or expire.</li>
        <li>Some data may be kept longer when the law requires it.</li>
      </ul>
    ),
  },
  {
    title: "Security",
    content: (
      <p>
        Passwords are hashed, authenticator secrets are encrypted, recovery codes and session tokens are stored only as
        hashes, two-factor authentication is mandatory, every connection should use HTTPS and sessions can be revoked at
        any time. No system is completely secure, but we work to protect your data and will tell you, and the
        authorities when required, about any incident that may put you at relevant risk.
      </p>
    ),
  },
  {
    title: "Your rights",
    content: (
      <>
        <p>Under the LGPD, you can ask to:</p>
        <ul>
          <li>confirm whether we process your data and get a copy of it;</li>
          <li>correct data that is incomplete, wrong or out of date;</li>
          <li>delete, anonymize or block data that is unnecessary or processed against the law;</li>
          <li>move your data to another provider;</li>
          <li>know with whom your data is shared;</li>
          <li>delete your account, except for data we must keep by law.</li>
        </ul>
        <p>
          To use any of these rights, contact the administrators of your organization. You can also file a complaint with
          the Brazilian National Data Protection Authority (ANPD).
        </p>
      </>
    ),
  },
  {
    title: "Children",
    content: <p>The service is meant for members of an organization and is not directed at children under 18.</p>,
  },
  {
    title: "Changes to this policy",
    content: (
      <p>
        This policy may be updated from time to time. The date at the top of this page shows the latest version. If a
        change is significant, you will be told by email or on the sign-in page. See also the{" "}
        <Link href={routes.terms} className={link}>
          terms of use
        </Link>
        .
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy policy"
      intro={
        <p>
          This policy explains what personal data {appConfig.name} collects, why, how it is protected and what your rights
          are. The {appConfig.name} software is developed by {appConfig.copyrightHolder}.
        </p>
      }
      sections={sections}
    />
  );
}
