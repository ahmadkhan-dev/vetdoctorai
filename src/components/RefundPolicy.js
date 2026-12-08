import React from "react";
import LegalLayout, { LegalSection, LegalList } from "./LegalLayout";

const RefundPolicyComponent = () => {
  return (
    <LegalLayout
      title="Refund & Cancellation Policy"
      lastUpdated="October 9, 2026"
      description="Understand our prepaid credit system, refund eligibility, and cancellation process."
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
          Vet Doctor AI is committed to clear, transparent pricing and fair
          billing practices. This Refund &amp; Cancellation Policy explains the
          refund eligibility, credit calculation rules, payment processing, and
          cancellation terms applicable to paid services purchased through{" "}
          <a
            href="https://www.aivetdoctor.com/"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            https://www.aivetdoctor.com/
          </a>
          .
        </p>

        <p className="mt-4">
          By purchasing or using our paid services, you acknowledge and agree to
          the terms outlined in this Policy.
        </p>
      </section>

      <LegalSection heading="1. Prepaid Credit System">
        <p className="mb-3">
          Vet Doctor AI operates strictly on a prepaid credit system. Customers
          purchase credit packages through one-time payments to access eligible
          premium AI features on the platform.
        </p>

        <p className="mb-3 font-semibold text-gray-800">
          Official Prepaid Credit Packages:
        </p>

        <LegalList
          items={[
            "Trial Package: USD $5.00 (One-time payment) — 2 AI Diagnostic Credits (1 Premium Feature Use)",
            "Starter Package: USD $10.00 (One-time payment) — 6 AI Diagnostic Credits (Up to 6 Premium Uses)",
            "Standard Package: USD $20.00 (One-time payment) — 16 AI Diagnostic Credits (Up to 16 Premium Uses)",
            "Professional Package: USD $29.00 (One-time payment) — 50 AI Diagnostic Credits (Up to 50 Premium Uses)",
            "Premium Package: USD $50.00 (One-time payment) — 100 AI Diagnostic Credits (Up to 100 Premium Uses)",
          ]}
        />

        <p className="mt-4">
          All credit purchases are one-time payments. There are no automatic
          renewals, recurring charges, or subscription commitments.
        </p>
      </LegalSection>

      <LegalSection heading="2. What Is a Credit?">
        <p>
          A credit is a prepaid unit used to access eligible premium AI tools
          across Vet Doctor AI (e.g., symptom assessments, photo and image
          analysis). One credit generally corresponds to one eligible premium
          feature execution, subject to specific tool requirements displayed on
          the website. Available credit balances are displayed within your user
          account dashboard.
        </p>
      </LegalSection>

      <LegalSection heading="3. Credit Purchases">
        <p className="mb-3">When you purchase a credit package:</p>

        <LegalList
          items={[
            "Your payment is securely processed through our authorized payment processor.",
            "Upon successful payment authorization, purchased credits are added instantly to your account wallet.",
            "Credits are deducted as you execute eligible premium AI features.",
            "The exact price and credit amount are explicitly presented before payment confirmation.",
          ]}
        />
      </LegalSection>

      <LegalSection heading="4. Refund Eligibility & Pro-Rata Calculation">
        <p className="mb-3">
          Customers may request a refund for a prepaid credit package at any
          time by contacting customer support.
        </p>

        <p className="mb-3 font-semibold text-gray-800">
          How Refunds Are Calculated:
        </p>

        <p className="mb-3">
          Eligible refunds are calculated pro-rata based on the percentage of
          unused credits remaining in your account at the time of the request.
        </p>

        <p className="mb-3">
          <strong>Formula:</strong>
        </p>

        <p className="mb-3">
          Refund Amount = (Unused Credits ÷ Total Purchased Credits) × Original
          Package Price
        </p>

        <p className="mb-3">
          <strong>Example:</strong> If you purchase 100 credits for $50.00 and
          have consumed 20 credits, 80 credits remain. You are eligible for an
          80% refund ($40.00), minus any non-refundable payment processing fees
          or taxes required by law.
        </p>

        <p>
          Credits already consumed for AI feature processing are non-refundable
          as they represent delivered server computing resources.
        </p>
      </LegalSection>

      <LegalSection heading="5. How to Request a Refund">
        <p className="mb-3">
          To request a refund, please send an email to{" "}
          <a
            href="mailto:support@aivetdoctor.com"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            support@aivetdoctor.com
          </a>{" "}
          including:
        </p>

        <LegalList
          items={[
            "Registered account email address",
            "Date of purchase and Transaction/Order ID",
            "Credit package purchased",
            "A brief description of your refund request",
          ]}
        />
      </LegalSection>

      <LegalSection heading="6. Refund Processing Time">
        <LegalList
          items={[
            "Review & Approval: Refund requests are reviewed and initiated within 3 to 7 business days of receiving your request.",
            "Settlement: Refunds are issued back to the original payment method used at checkout. Depending on your financial institution, card issuer, or bank, funds typically appear on your statement within an additional 3 to 5 business days.",
          ]}
        />
      </LegalSection>

      <LegalSection heading="7. AI Output & Technical Issues">
        <LegalList
          items={[
            "AI Output Disclaimers: Purchasing credits does not guarantee a specific diagnostic outcome. Refunds are not automatically granted solely because an AI result is inconclusive, differs from an opinion, or recommends physical veterinary care.",
            "Technical Errors: If credits are deducted due to a platform outage or system error, contact support@aivetdoctor.com. Confirmed technical errors will result in credit restoration or a full refund for the affected transaction.",
          ]}
        />
      </LegalSection>

      <LegalSection heading="8. Cancellations (No Subscriptions)">
        <p className="mb-3">
          Because Vet Doctor AI uses a one-time prepaid credit system:
        </p>

        <LegalList
          items={[
            "There are no recurring monthly or annual subscriptions to cancel.",
            "Customers will never be billed automatically.",
            "To stop using the service, simply stop purchasing credit packages.",
          ]}
        />
      </LegalSection>

      <LegalSection heading="9. Account Deletion & Unused Credits">
        <p>
          Deleting an account is separate from requesting a refund. Upon account
          deletion, any unused credits associated with the account are forfeited
          unless a refund has been requested and approved prior to deletion
          under this Policy.
        </p>
      </LegalSection>

      <LegalSection heading="10. Official Merchant Credentials">
        <p className="mb-3">
          For all billing, payment, or refund inquiries, please contact:
        </p>

        <LegalList
          items={[
            "Legal Entity Name: AI Veterinary Solutions Limited",
            "Trading Name: Vet Doctor AI",
            "Business Registration Number (BRN): 81127380-000-08-26-3",
            "Registered Address: Unit 903, 9/F., Cameron Comm Centre, 458–468 Hennessy Road, Causeway Bay, Hong Kong",
            "Support Email: support@aivetdoctor.com",
            "Official Website: https://www.aivetdoctor.com/",
          ]}
        />
      </LegalSection>
    </LegalLayout>
  );
};

export default RefundPolicyComponent;