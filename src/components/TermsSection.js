// components/TermsSection.jsx
import React from "react";
import LegalLayout, { LegalSection, LegalList } from "./LegalLayout";

const TermsSection = () => {
  return (
    <LegalLayout
      title="Terms of Service"
      lastUpdated="October 9, 2026"
      description="Read about your rights and responsibilities when using our AI veterinary services."
    >
      <section>
        <p>
          Trading Name: Vet Doctor AI
          <br />
          Website:{" "}
          <a
            href="https://www.aivetdoctor.com/"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            https://www.aivetdoctor.com/
          </a>
          <br />
          Operated by: AI Veterinary Solutions Limited
        </p>

        <p className="mt-4">
          These Terms of Service ("Terms") govern your access to and use of the
          Vet Doctor AI website, AI-powered veterinary information tools,
          image-analysis features, applications, and related digital services
          available through{" "}
          <a
            href="https://www.aivetdoctor.com/"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            https://www.aivetdoctor.com/
          </a>{" "}
          (collectively, the "Services").
        </p>

        <p className="mt-4">
          By accessing or using the Services, you agree to be bound by these
          Terms. If you do not agree with these Terms, please do not use the
          Services.
        </p>
      </section>

      <LegalSection heading="1. About Vet Doctor AI">
        <p className="mb-3">
          Vet Doctor AI is an AI-powered veterinary information and
          animal-health technology platform operated by AI Veterinary Solutions
          Limited.
        </p>

        <p className="mb-3">
          The Services are designed to provide users with general veterinary
          information, educational resources, and automated AI-assisted
          analysis based on data submitted by the user.
        </p>

        <p className="mb-3">
          Depending on the features available, the Services may include:
        </p>

        <LegalList
          items={[
            "AI veterinary information and chat assistance",
            "Symptom triage and preliminary health information",
            "Animal image and wound analysis",
            "Radiograph / X-ray image analysis screening",
            "ECG/EKG visual screening assistance",
            "Ultrasound image analysis screening",
            "Eye health and skin condition image analysis",
            "Parasite and insect visual identification",
            "Prescription and document layout analysis",
            "Digital pet health records and tracking tools",
          ]}
        />

        <p className="mt-4">
          Note: Features may be added, modified, suspended, or discontinued from
          time to time. Live-veterinarian consultations and emergency veterinary
          services are not currently available.
        </p>
      </LegalSection>

      <LegalSection heading="2. AI Information Is Not Veterinary Diagnosis or Treatment">
        <p className="mb-3">
          Vet Doctor AI utilizes artificial intelligence algorithms to process
          information provided by users.
        </p>

        <p className="mb-3">
          AI-generated information is provided for general informational and
          educational purposes only. It is not a substitute for:
        </p>

        <LegalList
          items={[
            "A physical examination by a licensed veterinarian",
            "Professional clinical diagnosis",
            "Veterinary medical treatment or prescriptions",
            "Emergency veterinary medical care",
          ]}
        />

        <p className="mt-4">
          AI systems can occasionally produce inaccurate, incomplete, or
          outdated output. You should never rely solely on an AI-generated
          result when making decisions regarding an animal's health. Always
          consult a qualified, licensed veterinarian for clinical decisions.
        </p>
      </LegalSection>

      <LegalSection heading="3. No Guarantee of Accuracy">
        <p className="mb-3">
          Vet Doctor AI does not guarantee that any AI-generated information,
          image analysis, identification, calculation, or recommendation will
          be:
        </p>

        <LegalList
          items={[
            "100% accurate or complete",
            "Current or error-free",
            "Suitable or tailored for a specific animal's unique condition",
          ]}
        />

        <p className="mt-4">
          The accuracy of AI analysis depends directly on the quality, lighting,
          angle, and completeness of the photos, documents, or symptom
          descriptions uploaded by the user.
        </p>
      </LegalSection>

      <LegalSection heading="4. Emergency Situations" highlight>
        <p className="font-bold mb-3">
          VET DOCTOR AI IS NOT AN EMERGENCY VETERINARY SERVICE.
        </p>

        <p className="mb-3">
          If your pet or animal is experiencing a life-threatening condition or
          requires urgent clinical care, contact a licensed veterinarian or
          emergency animal hospital immediately.
        </p>

        <p className="font-bold">
          Do not delay veterinary care while waiting for an AI response or using
          the platform.
        </p>
      </LegalSection>

      <LegalSection heading="5. Eligibility">
        <p>
          You must be at least 18 years old to purchase paid Services or credit
          packages on this platform. By using the Services, you represent that
          you possess the legal capacity to enter into these Terms.
        </p>
      </LegalSection>

      <LegalSection heading="6. User Accounts">
        <p className="mb-3">
          Certain features require you to create an account. You are responsible
          for:
        </p>

        <LegalList
          items={[
            "Maintaining accurate, up-to-date account details",
            "Safeguarding your account credentials",
            "All activities conducted through your account",
          ]}
        />
      </LegalSection>

      <LegalSection heading="7. User-Submitted Information">
        <p>
          You may voluntarily submit animal health information (e.g., species,
          breed, age, weight, symptoms, photographs, and records). You represent
          that you have all necessary rights and authorizations to submit these
          materials and that information provided is not fraudulent or
          materially misleading.
        </p>
      </LegalSection>

      <LegalSection heading="8. Free and Premium Services">
        <p>
          Vet Doctor AI offers both free information tools and premium AI
          analysis tools. Premium features require the redemption of prepaid
          diagnostic credits. We reserve the right to adjust, modify, or update
          available features as necessary.
        </p>
      </LegalSection>

      <LegalSection heading="9. Prepaid Credit Packages & Billing Terms">
        <p className="mb-3">
          Vet Doctor AI operates strictly on a prepaid credit model. Users
          purchase credits via one-time payments to access premium AI diagnostic
          features.
        </p>

        <p className="mb-3 font-semibold text-gray-800">
          Current Prepaid Credit Tiers:
        </p>

        <div className="overflow-x-auto mb-4">
          <table className="w-full border-collapse border border-gray-300 text-left">
            <thead>
              <tr>
                <th className="border border-gray-300 px-4 py-2 font-bold">
                  Package
                </th>
                <th className="border border-gray-300 px-4 py-2 font-bold">
                  Price
                </th>
                <th className="border border-gray-300 px-4 py-2 font-bold">
                  Credits
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Trial</td>
                <td className="border border-gray-300 px-4 py-2">
                  USD $5.00 (One-time payment)
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  2 AI Diagnostic Credits (1 Full Analysis)
                </td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Starter</td>
                <td className="border border-gray-300 px-4 py-2">
                  USD $10.00 (One-time payment)
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  6 AI Diagnostic Credits (3 Full Analyses)
                </td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Standard</td>
                <td className="border border-gray-300 px-4 py-2">
                  USD $20.00 (One-time payment)
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  16 AI Diagnostic Credits (8 Full Analyses)
                </td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">
                  Professional
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  USD $29.00 (One-time payment)
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  50 AI Diagnostic Credits (25 Full Analyses)
                </td>
              </tr>
              <tr>
                <td className="border border-gray-300 px-4 py-2">Premium</td>
                <td className="border border-gray-300 px-4 py-2">
                  USD $50.00 (One-time payment)
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  100 AI Diagnostic Credits (50 Full Analyses)
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="mb-3 font-semibold text-gray-800">Billing Disclosure:</p>

        <LegalList
          items={[
            "All credit packages are one-off, non-recurring purchases.",
            "There are no recurring monthly subscriptions, hidden fees, or automatic renewals.",
            "Purchased credits remain in your wallet balance until redeemed for eligible AI tools.",
          ]}
        />
      </LegalSection>

      <LegalSection heading="10. Payment Processing">
        <p>
          Payments are securely processed through authorized payment gateway
          partners (including Airwallex). We do not store complete credit card
          numbers or payment security codes on our servers. Purchases are
          complete upon successful payment authorization and credit allocation
          to your account.
        </p>
      </LegalSection>

      <LegalSection heading="11. Refunds & Cancellations">
        <p className="mb-3">
          Refunds are governed by our separate Refund Policy.
        </p>

        <LegalList
          items={[
            "Refund requests can be emailed to: support@aivetdoctor.com",
            "Refunds for credit packages are calculated proportionally based on remaining, unused credits.",
            "Approved refunds are initiated within 5–7 business days to the original payment method.",
          ]}
        />
      </LegalSection>

      <LegalSection heading="12. Prohibited Uses">
        <p>
          You agree not to use the Services for unlawful purposes, fraudulent
          activities, unauthorized automated scraping, API abuse, attempting to
          gain unauthorized access to our infrastructure, or circumventing
          credit payment mechanisms.
        </p>
      </LegalSection>

      <LegalSection heading="13. Intellectual Property">
        <p>
          All original website content, branding, designs, algorithms, logos,
          and software belong to AI Veterinary Solutions Limited. Users receive
          a limited, non-transferable license to access and use the platform for
          personal or internal business informational purposes.
        </p>
      </LegalSection>

      <LegalSection heading="14. Limitation of Liability">
        <p>
          To the maximum extent permitted by applicable law, AI Veterinary
          Solutions Limited, its directors, employees, and technology partners
          shall not be liable for any indirect, incidental, consequential, or
          reliance damages resulting from your use of or reliance on
          AI-generated health information or service interruptions.
        </p>
      </LegalSection>

      <LegalSection heading="15. Governing Law and Legal Jurisdiction">
        <p className="mb-3">
          These Terms shall be governed by, construed, and enforced in
          accordance with the laws of the Hong Kong Special Administrative
          Region, without regard to its conflict of law principles.
        </p>

        <p>
          Any dispute, legal action, or proceeding arising out of or relating to
          these Terms or your use of the platform shall be subject to the
          exclusive jurisdiction of the courts located in the Hong Kong Special
          Administrative Region.
        </p>
      </LegalSection>

      <LegalSection heading="16. Severability & Entire Agreement">
        <p>
          If any provision of these Terms is deemed invalid or unenforceable,
          that provision shall be severed to the minimum extent required,
          leaving the remaining provisions in full force. These Terms, alongside
          our Privacy Policy, Refund Policy, and Medical Disclaimer, represent
          the complete agreement between you and Vet Doctor AI.
        </p>
      </LegalSection>

      <LegalSection heading="17. Official Merchant & Contact Information">
        <p className="mb-3">
          For questions regarding these Terms, purchases, credit balances, or
          refunds, please contact us:
        </p>

        <LegalList
          items={[
            "Legal Entity: AI Veterinary Solutions Limited",
            "Trading Name: Vet Doctor AI",
            "Business Registration Number (BRN): 81127380-000-08-26-3",
            "Registered Address: Unit 903, 9/F., Cameron Comm Centre, 458–468 Hennessy Road, Causeway Bay, Hong Kong",
            "Customer Support Email: support@aivetdoctor.com",
            "Official Website: https://www.aivetdoctor.com/",
          ]}
        />
      </LegalSection>
    </LegalLayout>
  );
};

export default TermsSection;