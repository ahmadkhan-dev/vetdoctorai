import React from "react";
import LegalLayout, { LegalSection, LegalList } from "./LegalLayout";

const MedicalDisclaimer = () => {
  return (
    <LegalLayout
      title="Veterinary Medical Disclaimer"
      lastUpdated="October 9, 2026"
      description="Important information regarding the use of Vet Doctor AI's AI-powered veterinary tools and services."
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
          This Veterinary Medical Disclaimer governs your use of the AI-powered
          tools, information resources, and features provided on Vet Doctor AI
          (
          <a
            href="https://www.aivetdoctor.com/"
            className="text-[#6c63ff] font-medium hover:underline"
          >
            https://www.aivetdoctor.com/
          </a>
          ), operated by AI Veterinary Solutions Limited.
        </p>

        <p className="mt-4">
          Please read this disclaimer carefully before utilizing our platform.
          By accessing or using Vet Doctor AI, you acknowledge and agree to the
          terms outlined below.
        </p>
      </section>

      <LegalSection heading="1. General Informational and Educational Purpose Only">
        <p className="mb-3">
          Vet Doctor AI uses artificial intelligence models to process
          user-submitted data, symptom descriptions, and pet photos to provide
          general veterinary information, triage guidance, and educational
          content.
        </p>

        <p className="mb-3">
          AI-generated output is strictly informational and decision-support
          content. It is not intended to be, and must never be treated as:
        </p>

        <LegalList
          items={[
            "A physical veterinary examination",
            "A clinical or definitive veterinary diagnosis",
            "A prescribed treatment plan or medication regimen",
            "A substitute for direct, hands-on care from a qualified, licensed veterinarian",
          ]}
        />

        <p className="mt-4">
          Artificial intelligence can make errors, hallucinate data, or fail to
          identify critical symptoms. Do not delay, avoid, or alter professional
          veterinary care because of an AI-generated result.
        </p>
      </LegalSection>

      <LegalSection heading="2. No Veterinarian-Client-Patient Relationship (VCPR)">
        <p className="mb-3">
          Your access to or use of Vet Doctor AI—including our symptom triage
          tool, image analysis features, health record logs, or AI chat
          assistants—does not establish a Veterinarian-Client-Patient
          Relationship (VCPR).
        </p>

        <p className="mb-3">
          The AI platform is an automated digital software tool, not a licensed
          veterinarian. The platform cannot independently:
        </p>

        <LegalList
          items={[
            "Perform a physical, hands-on clinical examination",
            "Auscultate, palpate, or evaluate vital signs in real time",
            "Administer diagnostic laboratory tests",
            "Prescribe controlled veterinary pharmaceuticals",
            "Deliver emergency life-saving medical care",
          ]}
        />
      </LegalSection>

      <LegalSection heading="3. AI Image and Document Analysis Limitations">
        <p className="mb-3">
          Certain features of Vet Doctor AI process visual uploads (e.g.,
          photographs of skin lesions, eyes, wounds, or radiograph scans).
          Automated image analysis is subject to significant physical and
          technical limitations, including:
        </p>

        <LegalList
          items={[
            "Camera resolution, lighting, focus, and perspective",
            "Coat, fur, or physical obstruction of the affected area",
            "Visual similarities across entirely different medical conditions",
            "Omission of critical systemic clinical findings",
          ]}
        />

        <p className="mt-4">
          An image analysis result indicating "no abnormalities detected" does
          not guarantee your animal is healthy. Conversely, a potential issue
          flagged by AI does not confirm a definitive disease. Physical
          veterinary diagnostics remain necessary.
        </p>
      </LegalSection>

      <LegalSection heading="4. Emergency Veterinary Notice" highlight>
        <p className="font-bold mb-3">
          VET DOCTOR AI IS NOT AN EMERGENCY MEDICAL SERVICE.
        </p>

        <p className="mb-3">
          If your animal is experiencing a life-threatening or urgent medical
          emergency, do not wait for an AI response. Transport your pet to a
          local emergency veterinary hospital or contact a licensed veterinarian
          immediately.
        </p>

        <p className="mb-3 font-semibold text-gray-800">
          Critical Emergency Examples Include:
        </p>

        <LegalList
          items={[
            "Severe difficulty breathing or respiratory distress",
            "Uncontrolled bleeding or major physical trauma",
            "Collapse, loss of consciousness, or extreme lethargy",
            "Prolonged or repeated seizures",
            "Suspected poisoning, toxic ingestion, or bloat (GDV)",
            "Inability to urinate or severe straining",
            "Extreme abdominal swelling or acute deterioration",
          ]}
        />
      </LegalSection>

      <LegalSection heading="5. Medication and Treatment Restrictions">
        <p className="mb-3">
          AI-generated content must never be used as the sole basis for
          administering, altering, starting, or stopping any medication,
          antibiotic, antiparasitic, steroid, or supplement.
        </p>

        <p>
          Never administer human medications to an animal unless explicitly
          instructed and dosed by a licensed veterinarian.
        </p>
      </LegalSection>

      <LegalSection heading="6. Contact Information">
        <p className="mb-3">
          For technical support, billing inquiries, or questions regarding
          platform limitations, please contact:
        </p>

        <LegalList
          items={[
            "Legal Entity Name: AI Veterinary Solutions Limited",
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

export default MedicalDisclaimer;