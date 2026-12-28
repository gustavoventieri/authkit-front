import type { Metadata } from "next";
import Link from "next/link";
import { LegalDocument, type LegalSection } from "@/components/legal/legal-document";
import { appConfig, routes } from "@/config/app";

export const metadata: Metadata = { title: "Terms of use" };

const link = "font-medium text-link underline underline-offset-4 hover:decoration-2";

const sections: LegalSection[] = [
  {
    title: "The service",
    content: (
      <p>
        {appConfig.name} is a single access point to the platforms your organization uses. After signing in, you see the
        links and tools that your role and permissions allow. Access is granted and managed by the administrators of your
        organization.
      </p>
    ),
  },
  {
    title: "Your account",
    content: (
      <ul>
        <li>You must give your real name and an email address you control. The email must be verified before first use.</li>
        <li>
          Your password must follow the password policy shown on the sign-up form. Do not reuse a password from another
          service.
        </li>
        <li>
          Two-factor authentication with an authenticator app is mandatory. Keep your recovery codes in a safe place: each
          one works only once.
        </li>
        <li>You are responsible for everything done with your account. Do not share your credentials with anyone.</li>
        <li>If you think someone else used your account, change your password right away and tell an administrator.</li>
      </ul>
    ),
  },
  {
    title: "Acceptable use",
    content: (
      <>
        <p>When using the service, you agree not to:</p>
        <ul>
          <li>access accounts, data or platforms you were not given permission to use;</li>
          <li>try to get around authentication, two-factor authentication, rate limits or any other security control;</li>
          <li>probe, scan or test the service for vulnerabilities without written authorization;</li>
          <li>send automated traffic meant to overload, disrupt or slow the service;</li>
          <li>use the service to break the law or the rules of your organization.</li>
        </ul>
      </>
    ),
  },
  {
    title: "Roles and permissions",
    content: (
      <p>
        Administrators decide which role and permissions each account has, which links are shown and who can see them.
        They can also reset your two-factor authentication when you lose access to it. Every request is authorized by
        the server: what you can see on the screen never grants extra access by itself.
      </p>
    ),
  },
  {
    title: "Third-party platforms",
    content: (
      <p>
        The links shown after you sign in lead to platforms run by others. Each one has its own terms and privacy rules,
        and {appConfig.name} is not responsible for their content, availability or the way they handle your data.
      </p>
    ),
  },
  {
    title: "Suspension and termination",
    content: (
      <p>
        Your access may be suspended or ended, without prior notice, if you break these terms, if your organization
        removes your access, or to protect the security of the service and its users. Active sessions can be revoked at
        any time.
      </p>
    ),
  },
  {
    title: "Availability and warranty",
    content: (
      <p>
        The service is provided &quot;as is&quot; and &quot;as available&quot;. We work to keep it secure and online, but
        we do not promise that it will be free of errors or interruptions. To the extent allowed by law, we are not
        liable for indirect damages or losses resulting from the use of, or the inability to use, the service.
      </p>
    ),
  },
  {
    title: "Intellectual property",
    content: (
      <p>
        The {appConfig.name} software, its design and its source code belong to {appConfig.copyrightHolder}. All rights
        reserved. Using the service does not give you any right over them beyond what is needed to use it as intended.
      </p>
    ),
  },
  {
    title: "Privacy",
    content: (
      <p>
        How your personal data is collected, used and protected is described in the{" "}
        <Link href={routes.privacy} className={link}>
          privacy policy
        </Link>
        , which is part of these terms.
      </p>
    ),
  },
  {
    title: "Changes to these terms",
    content: (
      <p>
        These terms may be updated from time to time. The date at the top of this page shows the latest version. If a
        change is significant, you will be told by email or on the sign-in page. Continuing to use the service after a
        change means you accept it.
      </p>
    ),
  },
  {
    title: "Governing law",
    content: (
      <p>
        These terms are governed by the laws of the Federative Republic of Brazil, including the Brazilian Civil Rights
        Framework for the Internet (Law No. 12,965/2014) and the General Data Protection Law (LGPD, Law No.
        13,709/2018).
      </p>
    ),
  },
  {
    title: "Contact",
    content: <p>If you have questions about these terms, contact the administrators of your organization.</p>,
  },
];

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of use"
      intro={
        <p>
          These terms explain the rules for using {appConfig.name}. By creating an account or signing in, you agree to
          them. If you do not agree, do not use the service.
        </p>
      }
      sections={sections}
    />
  );
}
