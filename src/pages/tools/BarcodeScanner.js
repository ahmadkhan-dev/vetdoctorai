import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth } from "./_toolHelpers";

const FAQ = [
  { q: "What barcode formats does the scanner support?", a: "All standard 1D and 2D formats: UPC-A, UPC-E, EAN-13, EAN-8, Code 39, Code 93, Code 128, ITF, RSS-14 and RSS Expanded. Covers practically every product barcode you'll encounter." },
  { q: "Can it identify pet products specifically?", a: "The scanner reads the barcode number, which uniquely identifies the product. You can then search the number to look up the exact food, treat, medication, or supply." },
  { q: "Why scan a pet food barcode?", a: "Quickly check ingredients for allergies, look up reviews, find lower prices online, or verify a product's identity if the label is damaged." },
  { q: "Does this work with prescription medication barcodes?", a: "Yes — it'll read the barcode, but to look up the medication details we recommend our Prescription Reader tool which extracts dosing info directly from the label." },
  { q: "Can it read damaged or worn barcodes?", a: "It tries — built-in error correction handles minor damage. If it fails, take a fresh, well-lit photo and try again." },
  { q: "Is the scan private?", a: "Yes — barcode decoding happens locally in your browser using JavaScript. Nothing is uploaded." },
];

const HOW_IT_WORKS = [
  { step: "Photograph the barcode", description: "Get close, ensure the entire barcode is visible and in focus, with good lighting and minimal glare." },
  { step: "Upload to the scanner", description: "Drag-and-drop the image or click to browse." },
  { step: "Get the barcode number instantly", description: "The decoded barcode appears — copy it to look up the product online or save it to your records." },
];

const USE_CASES = [
  { title: "Allergy ingredient check", text: "Scan a food barcode and look up ingredients to confirm there's no chicken, soy, or grain your pet reacts to." },
  { title: "Price comparison", text: "Scan in-store, look up the same item on Amazon or Chewy to compare." },
  { title: "Building a brand watchlist", text: "Track which brands work well for your pet by saving barcode numbers." },
  { title: "Verifying authenticity", text: "Confirm a product is genuine before opening — useful for prescription supplies." },
  { title: "Prescription tracking", text: "Save barcode numbers from medication packaging for easy refill ordering." },
];

const RELATED = [
  { path: "/tools/qr-scanner", icon: "fa-qrcode", title: "QR Scanner", subtitle: "Read pet ID QR codes" },
  { path: "/tools/prescription-analyzer", icon: "fa-file-medical", title: "Prescription Reader", subtitle: "Decode vet prescriptions" },
  { path: "/tools/pet-records", icon: "fa-heartbeat", title: "Health Records", subtitle: "Track pet supplies" },
];

const BarcodeScanner = () => {
  const navigate = useNavigate();
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleScan = async () => {
    if (!requireAuth(navigate)) return;
    if (!image) return;
    setLoading(true);
    setResult(null);

    try {
      const tempId = "barcode-scanner-temp";
      if (!document.getElementById(tempId)) {
        const div = document.createElement("div");
        div.id = tempId;
        div.style.display = "none";
        document.body.appendChild(div);
      }
      const scanner = new Html5Qrcode(tempId);

      const response = await fetch(image);
      const blob = await response.blob();
      const file = new File([blob], "barcode.jpg", { type: "image/jpeg" });

      const formats = [
        Html5QrcodeSupportedFormats.UPC_A,
        Html5QrcodeSupportedFormats.UPC_E,
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.CODE_39,
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.CODE_93,
        Html5QrcodeSupportedFormats.ITF,
        Html5QrcodeSupportedFormats.RSS_14,
        Html5QrcodeSupportedFormats.RSS_EXPANDED,
      ];
      const scanResult = await scanner.scanFileV2(file, true);

      setResult(`<div>
        <h4 style="color:#e87119;margin-bottom:15px;">Barcode Scan Results</h4>
        <div style="background:#f0fff4;padding:15px;border-radius:8px;border-left:4px solid #38b2ac;margin:15px 0;">
          <h5 style="color:#2f855a;margin:0 0 10px;">Product Information</h5>
          <p><strong>Barcode Data:</strong> ${scanResult.decodedText}</p>
        </div>
      </div>`);
    } catch (e) {
      console.error(e);
      setResult(`<div style="padding:20px;background:#fff5f5;border-radius:8px;border-left:4px solid #fc8181;">
        <h4 style="color:#c53030;margin-bottom:10px;">Unable to Scan Barcode</h4>
        <p style="color:#c53030;">Make sure the barcode is sharp, complete and well-lit.</p>
      </div>`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="Pet Product Barcode Scanner | Decode UPC, EAN & Code 128 Free"
        description="Scan UPC, EAN-13, EAN-8 and Code-128 barcodes from any photo. Free online barcode reader for pet food labels, medication packs and supplies."
        keywords="pet barcode scanner, UPC reader online, EAN barcode decoder, pet food barcode, scan barcode from image"
        path="/tools/barcode-scanner"
      />
      <ToolLayout
        icon="fa-barcode"
        title="Pet Product Barcode Scanner"
        subtitle="Decode UPC, EAN, Code-128 and other barcodes from a single photo"
        richContent={<ToolContent toolName="Barcode Scanner" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">What You Can Scan</h2>
            <p className="text-gray-700 mb-3">
              Snap any pet-product barcode — food bag, treats, medication pack, supplement
              bottle — and the scanner returns the raw code so you can verify product details,
              cross-check ingredients or report a recall.
            </p>
            <p className="text-gray-700">
              Supports UPC-A, UPC-E, EAN-13, EAN-8, Code-39, Code-93, Code-128, ITF, RSS-14
              and RSS-Expanded formats.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-camera mr-2 text-indigo-600"></i> Upload Barcode Image</h3>
          <ImageDropzone id="barcode-upload" image={image} icon="fa-barcode" onFile={handleFile} onClear={() => { setImage(null); setResult(null); }} />

          <button
            className={`w-full mt-6 py-4 rounded-xl font-bold text-white transition ${loading || !image ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
            onClick={handleScan}
            disabled={loading || !image}
          >
            {loading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Scanning...</> : <><i className="fas fa-search mr-2"></i> Scan Barcode</>}
          </button>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-barcode"
          placeholderTitle="Decoded Data Will Appear Here"
          placeholderText="Upload a clear shot of any product barcode to decode it."
        />
      </ToolLayout>
    </>
  );
};

export default BarcodeScanner;
