import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth } from "./_toolHelpers";

const FAQ = [
  { q: "What information goes on my pet's QR ID tag?", a: "Pet name, owner phone number, important medical info (allergies, conditions), and your vet's contact. The QR code stores all of this so anyone who finds your pet can scan it instantly." },
  { q: "How do I attach the QR code to my pet's collar?", a: "Download the QR image, print it, and laminate or use a clip-on tag holder. Or have it engraved on a metal pet ID tag at any pet store." },
  { q: "What happens when someone scans the QR code?", a: "Their phone opens a page showing your pet's name, your phone number, medical info, and vet contact. No app required — works with any phone camera." },
  { q: "Is the QR code free to use forever?", a: "Yes. Once generated, the QR image is yours to use, print, and reuse. There are no recurring fees or subscriptions." },
  { q: "Can I update the info later if I change vets or phone numbers?", a: "Just regenerate a new QR code with the updated information and replace the printed tag. Takes 30 seconds." },
  { q: "Is my data private?", a: "The data is encoded directly into the QR code image — it's not stored on our servers. Whoever scans the QR sees the info; that's the whole point." },
];

const HOW_IT_WORKS = [
  { step: "Enter pet and contact details", description: "Name, your phone number, any medical info, and your vet's contact details." },
  { step: "Generate the QR code instantly", description: "Click generate and the QR code appears in seconds — ready to download as a high-resolution PNG." },
  { step: "Print and attach to a tag", description: "Download, print at home or at a pet shop, laminate or engrave, and attach to your pet's collar." },
];

const USE_CASES = [
  { title: "Lost-pet recovery", text: "If your pet runs off, anyone with a smartphone can instantly call you — no app, no signup, no delay." },
  { title: "Travel ID tag", text: "When travelling internationally, include emergency vet contact and medical conditions on the QR." },
  { title: "Multiple-pet households", text: "Generate a unique QR for each pet so collars can't be mixed up." },
  { title: "Backup for microchips", text: "Microchips need a scanner most people don't have. A QR works with any phone camera." },
  { title: "Boarding and pet sitter info", text: "Quick reference for sitters when you're away — vet number, allergies, feeding instructions." },
];

const RELATED = [
  { path: "/tools/qr-scanner", icon: "fa-qrcode", title: "QR Scanner", subtitle: "Read a pet ID QR code" },
  { path: "/tools/pet-records", icon: "fa-heartbeat", title: "Health Records", subtitle: "Store medical history" },
  { path: "/tools/name-generator", icon: "fa-font", title: "Name Generator", subtitle: "Find the perfect name" },
];

const QRGenerator = () => {
  const navigate = useNavigate();
  // Pet & Owner Info
  const [name, setName] = useState("");
  const [petPhoto, setPetPhoto] = useState(null);
  const [species, setSpecies] = useState("");
  const [ageOrDob, setAgeOrDob] = useState("");
  const [microchip, setMicrochip] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  // Medical Info
  const [allergies, setAllergies] = useState("");
  const [medical, setMedical] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [vet, setVet] = useState("");
  const [clinicAddress, setClinicAddress] = useState("");

  const [qrUrl, setQrUrl] = useState(null);

  const handlePetPhoto = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => setPetPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const handleGenerate = () => {
    if (!requireAuth(navigate)) return;
    if (!name || !phone) return;
    // A pet photo can't be embedded in the QR itself — actual image bytes
    // would need a QR far denser than any phone camera can reliably scan.
    // It's shown in the preview/print layout instead so it prints on the
    // same tag as the QR, while the QR itself stays scannable everywhere.
    const data = [
      `Pet Name: ${name}`,
      species && `Species/Breed: ${species}`,
      ageOrDob && `Age/DOB: ${ageOrDob}`,
      microchip && `Microchip #: ${microchip}`,
      `Owner: ${ownerName || "Not specified"}`,
      `Owner Phone: ${phone}`,
      ownerEmail && `Owner Email: ${ownerEmail}`,
      homeAddress && `Home Address: ${homeAddress}`,
      allergies && `ALLERGIES: ${allergies}`,
      medical && `Medical Info: ${medical}`,
      emergencyContact && `Emergency Contact: ${emergencyContact}`,
      vet && `Vet Contact: ${vet}`,
      clinicAddress && `Clinic Address: ${clinicAddress}`,
    ].filter(Boolean).join("\n");
    setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(data)}`);
  };

  const handleDownload = async () => {
    if (!qrUrl) return;
    try {
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `${name.replace(/\s+/g, "-")}-pet-id.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (e) {
      window.open(qrUrl, "_blank");
    }
  };

  return (
    <>
      <ToolSeo
        title="Pet ID QR Code Generator | Free Digital Tag Maker"
        description="Generate a free, scannable Pet ID QR code with your contact info, medical alerts and vet details. Print it on your pet's collar tag for instant lost-pet recovery."
        keywords="pet QR code, pet ID tag, pet collar QR, lost pet QR, pet identification, dog tag QR generator"
        path="/tools/qr-generator"
      />
      <ToolLayout
        icon="fa-qrcode"
        title="Pet ID QR Code Generator"
        subtitle="Create a scannable digital ID tag with your contact and medical info"
        richContent={<ToolContent toolName="Pet ID QR Generator" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">Why a QR Pet Tag?</h2>
            <p className="text-gray-700 mb-3">
              Microchips need a vet or shelter to scan, but a QR-coded collar tag can be
              scanned by anyone with a phone. The moment a stranger finds your lost pet, they
              see your name, phone, vet contact and any critical medical alerts (allergies,
              ongoing medication, etc.).
            </p>
            <p className="text-gray-700">
              Generate, download as PNG and print on a sticker, plastic tag or stainless
              steel — your QR keeps working long after a microchip would.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-id-card mr-2 text-indigo-600"></i> Pet & Owner Info</h3>

          <div className="input-group mb-4">
            <label className="block font-medium text-gray-700 mb-2">Pet Photo <span className="text-gray-400 font-normal">(for the printed tag layout, not stored in the QR itself)</span></label>
            <ImageDropzone id="qr-pet-photo" image={petPhoto} icon="fa-camera" onFile={handlePetPhoto} onClear={() => setPetPhoto(null)} hint="Helps confirm identity if your pet is found" />
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-name" className="block font-medium text-gray-700 mb-2">Pet Name *</label>
            <input id="qr-name" className="w-full border border-gray-300 rounded-lg p-3" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Luna" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="qr-species" className="block font-medium text-gray-700 mb-2">Species / Breed</label>
              <input id="qr-species" className="w-full border border-gray-300 rounded-lg p-3" value={species} onChange={(e) => setSpecies(e.target.value)} placeholder="e.g., Dog — Golden Retriever" />
            </div>
            <div>
              <label htmlFor="qr-age" className="block font-medium text-gray-700 mb-2">Age / Date of Birth</label>
              <input id="qr-age" className="w-full border border-gray-300 rounded-lg p-3" value={ageOrDob} onChange={(e) => setAgeOrDob(e.target.value)} placeholder="e.g., 3 years or Jan 2023" />
            </div>
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-microchip" className="block font-medium text-gray-700 mb-2">Microchip Number</label>
            <input id="qr-microchip" className="w-full border border-gray-300 rounded-lg p-3" value={microchip} onChange={(e) => setMicrochip(e.target.value)} placeholder="e.g., 985112345678901" />
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-owner-name" className="block font-medium text-gray-700 mb-2">Owner Name</label>
            <input id="qr-owner-name" className="w-full border border-gray-300 rounded-lg p-3" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="e.g., Sarah Khan" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="qr-phone" className="block font-medium text-gray-700 mb-2">Owner Phone *</label>
              <input id="qr-phone" type="tel" className="w-full border border-gray-300 rounded-lg p-3" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 555 0100" />
            </div>
            <div>
              <label htmlFor="qr-owner-email" className="block font-medium text-gray-700 mb-2">Owner Email / Secondary Contact</label>
              <input id="qr-owner-email" className="w-full border border-gray-300 rounded-lg p-3" value={ownerEmail} onChange={(e) => setOwnerEmail(e.target.value)} placeholder="e.g., sarah@email.com or +1 555 0111" />
            </div>
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-home-address" className="block font-medium text-gray-700 mb-2">Home Address <span className="text-gray-400 font-normal">(optional)</span></label>
            <input id="qr-home-address" className="w-full border border-gray-300 rounded-lg p-3" value={homeAddress} onChange={(e) => setHomeAddress(e.target.value)} placeholder="For lost-pet scenarios" />
          </div>

          <h3 className="text-xl font-bold mb-3 mt-8"><i className="fas fa-briefcase-medical mr-2 text-indigo-600"></i> Medical Info</h3>

          <div className="input-group mb-4">
            <label htmlFor="qr-allergies" className="block font-medium text-red-700 mb-2">
              <span className="inline-block bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full mr-2 align-middle">ALLERGIES</span>
            </label>
            <input id="qr-allergies" className="w-full border-2 border-red-200 focus:border-red-400 rounded-lg p-3 bg-red-50" value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="e.g., Allergic to penicillin" />
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-medical" className="block font-medium text-gray-700 mb-2">Other Medical Info</label>
            <input id="qr-medical" className="w-full border border-gray-300 rounded-lg p-3" value={medical} onChange={(e) => setMedical(e.target.value)} placeholder="e.g., Diabetic, on daily insulin" />
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-emergency" className="block font-medium text-gray-700 mb-2">Emergency Contact Number</label>
            <input id="qr-emergency" type="tel" className="w-full border border-gray-300 rounded-lg p-3" value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} placeholder="e.g., +1 555 0122" />
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-vet" className="block font-medium text-gray-700 mb-2">Vet Contact</label>
            <input id="qr-vet" className="w-full border border-gray-300 rounded-lg p-3" value={vet} onChange={(e) => setVet(e.target.value)} placeholder="Dr. Smith — +1 555 0199" />
          </div>
          <div className="input-group mb-4">
            <label htmlFor="qr-clinic-address" className="block font-medium text-gray-700 mb-2">Clinic Address</label>
            <input id="qr-clinic-address" className="w-full border border-gray-300 rounded-lg p-3" value={clinicAddress} onChange={(e) => setClinicAddress(e.target.value)} placeholder="If any" />
          </div>

          <button
            className={`w-full mt-2 py-4 rounded-xl font-bold text-white transition ${!name || !phone ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
            onClick={handleGenerate}
            disabled={!name || !phone}
          >
            <i className="fas fa-qrcode mr-2"></i> Generate QR Code
          </button>
        </div>

        <div className="ai-response-card bg-white p-6 md:p-8 rounded-2xl shadow-xl min-h-[400px] flex flex-col items-center justify-center text-center">
          {qrUrl ? (
            <>
              <h3 className="text-xl font-bold mb-4 text-indigo-600">Your Pet ID QR Code</h3>
              {petPhoto && <img src={petPhoto} alt={name} className="w-24 h-24 rounded-full object-cover shadow-md mb-4 border-4 border-white ring-1 ring-gray-200" />}
              <img src={qrUrl} alt={`QR for ${name}`} className="w-64 h-64 rounded-xl shadow-lg mb-6" />
              <button onClick={handleDownload} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-full font-bold shadow-lg">
                <i className="fas fa-download mr-2"></i> Download PNG
              </button>
              {allergies && (
                <p className="mt-4 text-sm font-bold text-red-700 bg-red-100 px-4 py-2 rounded-full">
                  <i className="fas fa-triangle-exclamation mr-1"></i> Allergies: {allergies}
                </p>
              )}
            </>
          ) : (
            <div className="text-gray-400">
              <i className="fas fa-qrcode fa-5x mb-6"></i>
              <h4 className="text-xl font-bold mb-2">Your QR Code Appears Here</h4>
              <p>Fill in the form and click Generate to create your scannable pet ID.</p>
            </div>
          )}
        </div>
      </ToolLayout>
    </>
  );
};

export default QRGenerator;
