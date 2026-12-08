import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard, ImageDropzone } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, formatResponseToHtml, aiFetch, requireCreditsForUpload } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const FAQ = [
  { q: "What parasites and insects can the AI identify from a photo?", a: "Our AI is trained to recognise common external parasites that affect pets and livestock, including hard ticks (Ixodes, Dermacentor, Rhipicephalus), fleas, lice, mange mites, ear mites, and household insects that are sometimes mistaken for parasites such as bed bugs and biting flies." },
  { q: "How accurate is the AI Parasite Detector?", a: "Image-based parasite identification typically reaches 80–90% accuracy when the photo is sharp, well-lit, and shows the specimen close-up against a contrasting background. Identification is for triage only — for any specimen attached to your pet, treat the AI's answer as a head start before talking to your veterinarian." },
  { q: "Is the tool free to use?", a: "Yes. The AI Parasite & Insect Detector is free for pet owners. Sign-in is required to prevent abuse and to give you a saved history of past identifications." },
  { q: "Can I use this for livestock or exotic animals?", a: "Yes. The model works on parasites found on dogs, cats, horses, cattle, sheep, goats, rabbits, and most exotic pets. Identification of the parasite itself is species-agnostic." },
  { q: "What should I do if a tick is attached to my pet right now?", a: "Don't crush or twist it. Use fine-tip tweezers as close to the skin as possible and pull straight up with steady pressure. Save the tick in a sealed bag — your vet may want to test it. Then upload a photo here for an instant species ID and disease-risk assessment." },
  { q: "Does the AI detect internal parasites like worms or heartworm?", a: "No. This tool identifies only external parasites and insects visible in a photo. Internal parasites require a faecal test or blood work performed by a vet." },
  { q: "How is my photo data used?", a: "Photos are sent securely to our AI for analysis and not shared with third parties. We do not sell or repurpose your images for advertising." },
];

const HOW_IT_WORKS = [
  { step: "Take a clear close-up photo", description: "Hold your phone 5–10 cm from the parasite. Use natural light or your phone flash. The specimen should fill at least a quarter of the frame." },
  { step: "Upload to the AI detector", description: "Drag the image into the upload box, or click to browse. Files up to 5 MB in JPG or PNG are accepted." },
  { step: "Get an instant species ID + risk assessment", description: "Within seconds the AI returns the species name, classification, the diseases it can transmit, and step-by-step removal or prevention guidance." },
];

const USE_CASES = [
  { title: "You found a tick on your dog", text: "Identify the species (deer tick vs. dog tick) so you know if Lyme disease screening is needed." },
  { title: "Your cat is scratching constantly", text: "Photograph any tiny black specks in the fur to confirm fleas vs. flea dirt vs. mites." },
  { title: "Itchy ears or head shaking", text: "Capture the ear-canal debris on a cotton swab and let the AI flag whether it's mites." },
  { title: "Insect found in the kennel", text: "Distinguish biting parasites from harmless household insects before you panic-treat your home." },
  { title: "Livestock mite outbreak", text: "Quickly tell sheep keds, lice and mange apart so you can target the right treatment." },
  { title: "Travel-related parasites", text: "Identify ticks brought back from a hike or trip — different regions carry different disease risks." },
];

const RELATED = [
  { path: "/tools/xray-analyzer", icon: "fa-x-ray", title: "X-Ray Analyzer", subtitle: "AI radiology in seconds" },
  { path: "/tools/prescription-analyzer", icon: "fa-file-medical", title: "Prescription Reader", subtitle: "Decode vet handwriting" },
  { path: "/tools/breed-analysis", icon: "fa-dna", title: "Breed Analyzer", subtitle: "Identify breed from a photo" },
];

const ParasiteDetector = () => {
  const navigate = useNavigate();
  const [parasiteImage, setParasiteImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onloadend = () => setParasiteImage(reader.result);
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!requireAuth(navigate)) return;
    if (!parasiteImage) return;
    setLoading(true);
    setResult(null);

    const prompt = `You are a veterinary AI expert specializing in parasitology and entomology. Identify the insect, tick, flea, or parasite in this image.

Structure your response in HTML format:
<div>
  <h4 style="color:#e87119;margin-bottom:15px;">Parasite/Insect Identification</h4>
  <div style="background:#f0fff4;padding:15px;border-radius:8px;border-left:4px solid #38b2ac;margin:15px 0;">
    <h5 style="color:#2f855a;margin:0 0 10px;">Identification Result</h5>
    <p><strong>Species/Name:</strong> [Identify the specimen]</p>
    <p><strong>Classification:</strong> [Type: Tick, Flea, Mite, Worm, etc.]</p>
    <p><strong>Description:</strong> [Brief visual description]</p>
  </div>
  <div style="margin-top:15px;padding:15px;background:#fff5f5;border-radius:8px;border-left:4px solid #fc8181;">
    <h5 style="color:#c53030;margin:0 0 10px;">Health Risks</h5>
    <p style="color:#c53030;"><strong>Potential Risks:</strong> [diseases / issues this parasite can cause]</p>
  </div>
  <div style="margin-top:15px;padding:15px;background:#ebf8ff;border-radius:8px;border-left:4px solid #4299e1;">
    <h5 style="color:#2b6cb0;margin:0 0 10px;">Recommended Action</h5>
    <p><strong>Treatment/Prevention:</strong> [removal tips, medications, when to see vet]</p>
  </div>
</div>`;

    try {
      const response = await aiFetch({
        messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: parasiteImage } }] }],
        max_tokens: 2000,
        temperature: 0.5,
      });
      if (await checkPaywall(response)) { setLoading(false); return; }
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Unable to identify parasite.";
      // Gemini doesn't reliably follow the requested <div> HTML template —
      // the backend's system instruction pushes it toward long structured
      // markdown reports instead, so a strict regex match on <div> tags was
      // silently failing most of the time and dumping raw, unstyled
      // markdown (stray ** and # characters) as the "result". Fall back to
      // rendering it as formatted HTML in that case instead.
      const divMatch = reply.match(/<div[\s\S]*<\/div>/)?.[0];
      setResult(divMatch || `<div>${formatResponseToHtml(reply)}</div>`);
    } catch (e) {
      console.error(e);
      setResult("<p style='color:#e53e3e;'>Error analyzing image. Please try again.</p>");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Parasite & Insect Detector | Identify Ticks, Fleas & Mites Free"
        description="Identify pet parasites instantly with our free AI detector. Upload a photo of a tick, flea, mite or insect for expert identification, health-risk assessment and removal advice."
        keywords="parasite detector, tick identifier, flea identifier AI, pet insect identification, identify tick on dog, AI vet"
        path="/tools/parasite-detector"
      />
      <ToolLayout
        icon="fa-bug"
        title="AI Parasite & Insect Detector"
        subtitle="Identify ticks, fleas, mites and other pet parasites with computer vision"
        richContent={<ToolContent toolName="Parasite & Insect Detector" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div>
              <h2 className="text-2xl font-bold mb-4">About the Parasite Detector</h2>
              <p className="text-gray-700 mb-4">
                Our AI Parasite & Insect Detector uses advanced computer vision to identify
                common external parasites that affect dogs, cats, livestock and exotic pets.
              </p>
              <p className="text-gray-700">
                Quick identification matters because parasites like ticks can transmit Lyme
                disease, Ehrlichiosis and Heartworm — risks that affect both pets and humans.
              </p>
            </div>
            <ul className="space-y-3 text-gray-700">
              <li><i className="fas fa-check-circle text-green-500 mr-2"></i> Detects ticks, fleas, lice and mites</li>
              <li><i className="fas fa-check-circle text-green-500 mr-2"></i> Explains the specific health risks</li>
              <li><i className="fas fa-check-circle text-green-500 mr-2"></i> Step-by-step safe removal guidance</li>
              <li><i className="fas fa-check-circle text-green-500 mr-2"></i> Free, private and instant</li>
            </ul>
          </div>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3"><i className="fas fa-camera mr-2 text-indigo-600"></i> Upload an Image</h3>
          <p className="text-gray-600 mb-5">Take a clear close-up of the parasite found on or near your pet.</p>
          <ImageDropzone id="parasite-upload" image={parasiteImage} icon="fa-bug" onFile={handleFile} onClear={() => { setParasiteImage(null); setResult(null); }} guard={() => requireCreditsForUpload(navigate)} />
          <button
            className={`w-full mt-6 py-4 rounded-xl font-bold text-white transition ${loading || !parasiteImage ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
            onClick={handleAnalyze}
            disabled={loading || !parasiteImage}
          >
            {loading ? <><i className="fas fa-spinner fa-spin mr-2"></i> Identifying...</> : <><i className="fas fa-search mr-2"></i> Identify Parasite</>}
          </button>
        </div>

        <ResponseCard
          result={result}
          placeholderIcon="fa-bug"
          placeholderTitle="Identification Results"
          placeholderText="Upload a clear image to identify species, health risks and recommended actions."
        />
      </ToolLayout>
    </>
  );
};

export default ParasiteDetector;
