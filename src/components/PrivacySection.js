import React from "react";
import LegalLayout, { LegalSection, LegalList } from "./LegalLayout";

const PrivacySection = () => {
  return (
    <LegalLayout
      title="Privacy Policy"
      lastUpdated="October 2026"
      description="Learn how we collect, use, and protect your personal and pet information."
    >
      <section>
        <p>
          Vet Doctor AI ("Vet Doctor AI," "we," "us," or "our") is operated by
          AI Veterinary Solutions Limited. Website:{" "}
          <a
            href="https://aivetdoctor.com/"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            https://aivetdoctor.com/
          </a>
          .
        </p>

        <p className="mt-4">
          We respect your privacy. This Privacy Policy explains how information
          may be collected, used, disclosed, and protected when you use our
          website and available AI-powered veterinary information tools.
        </p>

        <p className="mt-4">
          By accessing or using our website, you acknowledge that you have had
          the opportunity to review this Privacy Policy. Where applicable law
          requires consent for a particular processing activity, we will request
          that consent separately. Use of the website does not, by itself,
          constitute consent to every type of data processing described in this
          Policy.
        </p>
      </section>

      <LegalSection heading="1. Information We Collect">
        <h3 className="text-xl font-bold mt-2 mb-3 text-gray-800">
          1.1 Account Information
        </h3>

        <p>
          Depending on how you use our website, we may collect your name, email
          address, authentication information, profile details you provide,
          account activity, and usage information. We use this information to
          manage accounts, provide services, communicate with users, and protect
          account security.
        </p>

        <h3 className="text-xl font-bold mt-6 mb-3 text-gray-800">
          1.2 Animal and Pet Information
        </h3>

        <p className="mb-3">
          You may choose to provide information about an animal, including its
          name, species, breed, age, sex, weight, symptoms, medical history,
          vaccinations, medications, allergies, laboratory results, veterinary
          records, and other animal-health information.
        </p>

        <p>
          Please avoid including unnecessary personal information about yourself
          or another person in animal-health submissions.
        </p>

        <h3 className="text-xl font-bold mt-6 mb-3 text-gray-800">
          1.3 Images, Documents, and User Content
        </h3>

        <p className="mb-3">
          Depending on the features available, you may submit animal
          photographs, eye or skin images, X-rays, ultrasound or ECG/EKG images,
          prescriptions, laboratory reports, veterinary documents, prompts, and
          other content.
        </p>

        <p>
          Submitted content may be processed by our systems and, where
          necessary, by service providers to deliver the feature you request.
          You are responsible for ensuring you have the right or permission to
          upload content belonging to another person.
        </p>
      </LegalSection>

      <LegalSection heading="2. Payments and Prepaid Credits">
        <p className="mb-3">
          Vet Doctor AI uses prepaid credit packages purchased through one-time
          payments. Credit purchases do not automatically renew. Customers use
          credits for eligible premium AI features, and the number of credits
          required may vary by feature as shown on the website.
        </p>

        <p className="mb-3">
          Current package information is intended to be: $5 — 2 credits; $10 —
          6 credits; $20 — 16 credits; $29 — 50 credits; and $50 — 100 credits.
          Confirm these values against the live pricing page, checkout, and
          credit-allocation system before publishing. Package details shown at
          checkout should accurately reflect the purchase being made.
        </p>

        <p>
          Payments and refunds may be handled by payment providers. We do not
          intend to store complete payment-card numbers or card security codes
          on our own servers. We may receive transaction information such as
          transaction identifiers, payment status, amount, currency, date,
          refund status, and limited billing information.
        </p>
      </LegalSection>

      <LegalSection heading="3. Automatically Collected Information">
        <p className="mb-3">
          Depending on the technologies used on the website, we or our service
          providers may collect technical and usage information such as IP
          address, browser and device type, operating system, approximate
          location derived from IP address, pages and features accessed, access
          times, referring website, session information, error reports, and
          security logs.
        </p>

        <p>
          We use this information to operate, maintain, secure, troubleshoot,
          and improve the website.
        </p>
      </LegalSection>

      <LegalSection heading="4. Cookies and Similar Technologies">
        <p className="mb-3">
          The website may use cookies, local storage, session technologies,
          pixels, and similar technologies to maintain sessions, keep users
          signed in, remember preferences, support functionality, analyze
          performance, and help detect fraud or abuse.
        </p>

        <p>
          You may control some cookies through browser settings. Where
          applicable law requires consent for non-essential cookies or tracking,
          we will seek consent as required. Disabling certain technologies may
          affect website functionality. Please also review our Cookie Policy, if
          available on the website.
        </p>
      </LegalSection>

      <LegalSection heading="5. How We Use Information">
        <p className="mb-3">We may use information to:</p>

        <LegalList
          items={[
            "Create and manage user accounts",
            "Provide available AI-powered veterinary information and image-analysis features",
            "Process user-submitted images and documents",
            "Maintain credit balances and usage records",
            "Process payments and refunds",
            "Provide customer support and respond to inquiries",
            "Monitor performance and troubleshoot errors",
            "Improve and secure the platform",
            "Detect fraud or unauthorized activity",
            "Comply with legal obligations",
            "Enforce our Terms of Service and other policies",
          ]}
        />
      </LegalSection>

      <LegalSection heading="6. Artificial Intelligence Processing">
        <p className="mb-3">
          When you submit a prompt, animal-health information, image, or
          document to an AI feature, the content is processed to generate the
          result you request. Depending on the feature, this may involve service
          providers that supply AI, cloud, image-processing, or
          document-processing technology.
        </p>

        <p className="mb-3">
          Only features currently available on the website should be understood
          as operational. Features identified as "coming soon" are not
          currently available unless and until launched.
        </p>

        <p>
          AI-generated information and image-analysis results may contain errors
          or omissions and are provided for informational and educational
          purposes. They do not replace an examination, diagnosis, treatment, or
          emergency care from a qualified veterinarian. Do not rely solely on
          AI-generated information when making decisions about an animal's
          health.
        </p>
      </LegalSection>

      <LegalSection heading="7. Model Training and Service Improvement">
        <p className="mb-3">
          Information may be processed by technology providers according to the
          terms, privacy practices, and settings applicable to those services.
        </p>

        <p className="mb-3">
          We may use information that is appropriately aggregated, de-identified,
          or otherwise lawfully available to monitor performance, troubleshoot
          problems, improve functionality, and maintain security. We will provide
          notices and obtain consent where required by applicable law.
        </p>

        <p>
          We do not make a blanket guarantee that every service provider
          excludes submitted content from all model-improvement or training
          processes. We will describe our own data practices accurately and
          update this policy if those practices change.
        </p>
      </LegalSection>

      <LegalSection heading="8. Sharing of Information">
        <p className="mb-3">
          Vet Doctor AI does not sell personal information to third parties.
        </p>

        <p className="mb-3">
          We may share information with service providers when necessary to
          operate our website, process payments, deliver AI-powered features,
          maintain security, or provide technical support.
        </p>

        <p className="mb-3">
          Information shared with service providers is limited to what is
          reasonably necessary for the relevant purpose, subject to applicable
          contractual obligations and law.
        </p>

        <p>
          We may also disclose information when required by law or when
          reasonably necessary to protect our rights, users, or the security of
          our services.
        </p>
      </LegalSection>

      <LegalSection heading="9. Legal and Safety Disclosures">
        <p>
          We may disclose information when reasonably necessary to comply with
          applicable law or legal process, respond to lawful governmental
          requests, protect our rights or property, investigate fraud or
          unauthorized activity, protect users or the public, or enforce our
          agreements and policies.
        </p>
      </LegalSection>

      <LegalSection heading="10. Data Security">
        <p className="mb-3">
          We use reasonable technical and organizational measures designed to
          protect information against unauthorized access, alteration,
          disclosure, misuse, or destruction.
        </p>

        <p>
          However, no online transmission or storage system can be guaranteed to
          be completely secure, and we cannot guarantee absolute security.
        </p>
      </LegalSection>

      <LegalSection heading="11. Data Retention">
        <p className="mb-3">
          We retain information for as long as reasonably necessary for the
          purposes described in this policy, including providing services,
          maintaining accounts and credit balances, processing transactions and
          refunds, supporting users, protecting the platform, preventing fraud,
          resolving disputes, and complying with legal obligations.
        </p>

        <p>
          Retention periods may vary by information type and legal requirements.
          When information is no longer reasonably required, we may delete,
          anonymize, or securely dispose of it, subject to applicable law and
          legitimate retention requirements.
        </p>
      </LegalSection>

      <LegalSection heading="12. Privacy Rights">
        <p className="mb-3">
          Depending on your location and applicable law, you may have rights to
          request access to, correction of, or deletion of certain personal
          information; receive information about processing; withdraw consent
          where processing is based on consent; object to or restrict certain
          processing; or request a copy of certain information.
        </p>

        <p>
          To make a privacy request, contact{" "}
          <a
            href="mailto:support@aivetdoctor.com"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            support@aivetdoctor.com
          </a>
          . We may need to verify your identity before responding. Some requests
          may be subject to legal exceptions.
        </p>
      </LegalSection>

      <LegalSection heading="13. Account Deletion">
        <p className="mb-3">
          To request account deletion or deletion of information associated with
          your account, contact{" "}
          <a
            href="mailto:support@aivetdoctor.com"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            support@aivetdoctor.com
          </a>
          .
        </p>

        <p className="mb-3">
          We aim to review and process eligible account-deletion requests within
          three business days. This timeframe may depend on the nature and
          complexity of the request and applicable legal requirements.
        </p>

        <p>
          We may retain limited information where necessary to comply with law,
          maintain financial records, resolve disputes, prevent fraud, or
          enforce legal rights. Where deletion cannot be completed in full, we
          will handle retained information in accordance with applicable law.
        </p>
      </LegalSection>

      <LegalSection heading="14. Credit Purchases and Refunds">
        <p className="mb-3">
          Credit packages are prepaid one-time purchases and do not
          automatically renew. Refund eligibility, calculation, and processing
          are governed by our separate Refund Policy.
        </p>

        <p className="mb-3">
          Customers may request a refund by contacting{" "}
          <a
            href="mailto:support@aivetdoctor.com"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            support@aivetdoctor.com
          </a>
          . Where a refund is calculated based on unused credits, credits
          already consumed may be excluded from the refundable amount, subject
          to applicable law and the Refund Policy.
        </p>

        <p className="mb-3">
          Approved refunds are normally initiated within 5–7 business days after
          review and approval. The time for funds to appear in the customer's
          account may depend on the payment provider or bank.
        </p>

        <p>
          Any applicable tax adjustments or payment-related deductions will be
          handled in accordance with applicable law and the disclosed Refund
          Policy. Corresponding refunded credits may be removed from the
          account.
        </p>
      </LegalSection>

      <LegalSection heading="15. Children's Privacy">
        <p className="mb-3">
          Our website is not intended to knowingly collect personal information
          directly from children without appropriate authorization.
        </p>

        <p>
          If you believe a child has provided personal information without
          appropriate consent or authorization, contact{" "}
          <a
            href="mailto:support@aivetdoctor.com"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            support@aivetdoctor.com
          </a>{" "}
          so we can review the matter and take reasonable steps as required by
          applicable law.
        </p>
      </LegalSection>

      <LegalSection heading="16. External Websites">
        <p>
          Our website may contain links to external websites. We are not
          responsible for the privacy practices or content of those websites.
          Please review their privacy policies before submitting personal
          information to them.
        </p>
      </LegalSection>

      <LegalSection heading="17. International Data Transfers">
        <p className="mb-3">
          Vet Doctor AI may be accessed internationally. Information may be
          processed or stored in countries other than your country of residence,
          including countries where service providers operate.
        </p>

        <p>
          Where required by applicable law, we will take appropriate measures for
          international transfers and processing of personal information.
        </p>
      </LegalSection>

      <LegalSection heading="18. Changes to This Policy">
        <p className="mb-3">
          We may update this Privacy Policy to reflect changes in our services,
          technology, business practices, or legal obligations.
        </p>

        <p>
          We will update the "Last Updated" date when changes are made and
          provide additional notice where appropriate. We encourage users to
          review this policy periodically.
        </p>
      </LegalSection>

      <LegalSection heading="19. Contact Us">
        <p>
          AI Veterinary Solutions Limited
          <br />
          Trading name: Vet Doctor AI
          <br />
          Website:{" "}
          <a
            href="https://aivetdoctor.com/"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            https://aivetdoctor.com/
          </a>
          <br />
          Registered address: Unit 903, 9/F., Cameron Comm Centre, 458–468
          Hennessy Road, Causeway Bay, Hong Kong
          <br />
          Email:{" "}
          <a
            href="mailto:support@aivetdoctor.com"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            support@aivetdoctor.com
          </a>
        </p>
      </LegalSection>

      <LegalSection heading="Important Privacy Notice" highlight>
        <p className="mb-3">
          We do not sell personal information to third parties. We may use
          service providers to operate our website, process payments, and
          deliver available AI features. Credit packages are prepaid one-time
          purchases and do not automatically renew. AI-generated veterinary
          information is for informational and educational purposes and does not
          replace professional veterinary care.
        </p>

        <p>
          Please also review our Terms of Service, Refund Policy, Cookie Policy,
          and Veterinary Medical Disclaimer where available.
        </p>
      </LegalSection>
    </LegalLayout>
  );
};

export default PrivacySection;