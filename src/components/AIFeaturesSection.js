import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import "../style/AIFeatures.css";
import jsQR from "jsqr";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { checkPaywall } from "../utils/paywallBus";
import { downloadResultAsPdf, getEffectiveType } from "../pages/tools/_toolHelpers";

// OpenAI API configuration (active)
// OpenAI API Configuration (Proxied via Backend)
// const OPENAI_API_KEY = process.env.REACT_APP_OPENAI_API_KEY; // Managed by backend now
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "/api";
const OPENAI_API_URL = `${API_BASE_URL}/ai/chat`;


const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const formatResponseToHtml = (text) => {
  let html = text
    // Convert markdown headings to HTML
    .replace(/####\s*(.+?)(?:\n|$)/g, '<h4 style="color: #6c63ff; margin: 15px 0 8px;">$1</h4>')
    .replace(/###\s*(.+?)(?:\n|$)/g, '<h3 style="color: #6c63ff; margin: 15px 0 8px;">$1</h3>')
    .replace(/##\s*(.+?)(?:\n|$)/g, '<h2 style="color: #6c63ff; margin: 15px 0 8px;">$1</h2>')
    // Convert bold text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Convert newlines to breaks
    .replace(/\n/g, '<br>')
    // Format numbered lists
    .replace(/(\d+)\.\s/g, '<br><strong>$1.</strong> ');
  return html;
};

function AIFeaturesSection() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("text-diagnosis");
  
  // Text Diagnosis State
  const [petType, setPetType] = useState("dog");
  const [otherPetType, setOtherPetType] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [textLoading, setTextLoading] = useState(false);
  const [textResult, setTextResult] = useState(null);
  
  // Image Diagnosis State
  const [issueType, setIssueType] = useState("skin");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageResult, setImageResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Grooming State
  const [petBreed, setPetBreed] = useState("");
  const [coatType, setCoatType] = useState("short");
  const [groomingExperience, setGroomingExperience] = useState("beginner");
  const [groomingLoading, setGroomingLoading] = useState(false);
  const [groomingResult, setGroomingResult] = useState(null);

  // Training State
  const [trainingGoal, setTrainingGoal] = useState("obedience");
  const [petAge, setPetAge] = useState("puppy");
  const [currentBehavior, setCurrentBehavior] = useState("");
  const [trainingLoading, setTrainingLoading] = useState(false);
  const [trainingResult, setTrainingResult] = useState(null);

  // Name Generator State
  const [namePetType, setNamePetType] = useState("dog");
  const [nameGender, setNameGender] = useState("male");
  const [namePersonality, setNamePersonality] = useState("");
  const [nameStyle, setNameStyle] = useState("traditional");
  const [nameLoading, setNameLoading] = useState(false);
  const [nameResult, setNameResult] = useState(null);

  // Insurance State
  const [insurancePetName, setInsurancePetName] = useState("");
  const [insuranceAge, setInsuranceAge] = useState("1");
  const [insuranceBreed, setInsuranceBreed] = useState("");
  const [insuranceLocation, setInsuranceLocation] = useState("");
  const [insuranceLoading, setInsuranceLoading] = useState(false);
  const [insuranceResult, setInsuranceResult] = useState(null);

  // Pet Finder State
  const [lostPetName, setLostPetName] = useState("");
  const [lostPetLocation, setLostPetLocation] = useState("");
  const [lostPetDescription, setLostPetDescription] = useState("");
  const [finderLoading, setFinderLoading] = useState(false);
  const [finderResult, setFinderResult] = useState(null);
  const [foundPetImage, setFoundPetImage] = useState(null);

  // QR Generator State
  const [qrName, setQrName] = useState("");
  const [qrPhone, setQrPhone] = useState("");
  const [qrMedical, setQrMedical] = useState("");
  const [qrVet, setQrVet] = useState("");
  const [qrResult, setQrResult] = useState(null);

  // Breed Analysis State
  const [breedImage, setBreedImage] = useState(null);
  const [breedInfo, setBreedInfo] = useState(""); // Additional info input
  const [breedLoading, setBreedLoading] = useState(false);
  const [breedResult, setBreedResult] = useState(null);

  // QR Scanner State
  const [qrScanImage, setQrScanImage] = useState(null);
  const [qrScanLoading, setQrScanLoading] = useState(false);
  const [qrScanResult, setQrScanResult] = useState(null);

  // X-Ray Analyzer State
  const [xrayImage, setXrayImage] = useState(null);
  const [xrayBodyPart, setXrayBodyPart] = useState("limbs");
  const [xrayLoading, setXrayLoading] = useState(false);
  const [xrayResult, setXrayResult] = useState(null);

  // Barcode Scanner State
  const [barcodeImage, setBarcodeImage] = useState(null);
  const [barcodeLoading, setBarcodeLoading] = useState(false);
  const [barcodeResult, setBarcodeResult] = useState(null);

  // Prescription Analyzer State
  const [prescriptionImage, setPrescriptionImage] = useState(null);
  const [prescriptionLoading, setPrescriptionLoading] = useState(false);
  const [prescriptionResult, setPrescriptionResult] = useState(null);

  // Parasite & Insect Detector State
  const [parasiteImage, setParasiteImage] = useState(null);
  const [parasiteLoading, setParasiteLoading] = useState(false);
  const [parasiteResult, setParasiteResult] = useState(null);

  // Pet Health Records State
  const [pets, setPets] = useState([]);
  const [loadingPets, setLoadingPets] = useState(false);
  const [petForm, setPetForm] = useState({
    name: "",
    type: "",
    breed: "",
    age: "",
    weight: "",
    notes: "",
    lastVaccination: "",
    nextCheckup: ""
  });
  
  // Edit & Delete State
  const [editingPet, setEditingPet] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [petToDelete, setPetToDelete] = useState(null);

  const tabs = [
    { id: "text-diagnosis", label: "Text Diagnosis", icon: "fa-stethoscope", category: "diagnosis" },
    { id: "image-diagnosis", label: "Image Diagnosis", icon: "fa-camera", category: "diagnosis" },
    { id: "xray-analyzer", label: "X-Ray Analyzer", icon: "fa-x-ray", category: "diagnosis" },
    { id: "parasite-detector", label: "Parasite Detector", icon: "fa-bug", category: "diagnosis" },
    { id: "prescription-analyzer", label: "Prescription Analyzer", icon: "fa-file-medical", category: "records" },
    { id: "pet-records", label: "Health Records", icon: "fa-heartbeat", category: "records" },
    { id: "grooming", label: "Grooming", icon: "fa-shower", category: "petcare" },
    { id: "training", label: "Training", icon: "fa-graduation-cap", category: "petcare" },
    { id: "breed-analysis", label: "Breed Analysis", icon: "fa-dna", category: "petcare" },
    { id: "name-generator", label: "Name Generator", icon: "fa-font", category: "petcare" },
    { id: "qr-generator", label: "QR Generator", icon: "fa-qrcode", category: "utility" },
    { id: "qr-scanner", label: "QR Scanner", icon: "fa-qrcode", category: "utility" },
    { id: "barcode-scanner", label: "Barcode Scanner", icon: "fa-barcode", category: "utility" },
    { id: "dental-health-assessment", label: "Dental Assessment", icon: "fa-tooth", category: "records" },
    { id: "soap-note-generator", label: "SOAP Note Generator", icon: "fa-notes-medical", category: "records" },
    { id: "eye-health-checker", label: "Eye Health Checker", icon: "fa-eye", category: "diagnosis" },
    { id: "ecg-interpreter", label: "ECG Interpreter", icon: "fa-heart-pulse", category: "diagnosis" },
    { id: "ultrasound-analyzer", label: "Ultrasound Analyzer", icon: "fa-wave-square", category: "diagnosis" },
    { id: "pregnancy-planner", label: "Pregnancy Planner", icon: "fa-calendar-check", category: "petcare" },
    { id: "clinic-finder", label: "Clinic Finder", icon: "fa-hospital", category: "utility" },
  ];

  const toolCategories = [
    { id: "diagnosis", label: "Diagnosis", icon: "fa-stethoscope" },
    { id: "records", label: "Records", icon: "fa-file-medical" },
    { id: "petcare", label: "Pet Care", icon: "fa-paw" },
    { id: "utility", label: "Utility", icon: "fa-screwdriver-wrench" },
  ];

  const activeTabMeta = tabs.find((tab) => tab.id === activeTab);
  const [activeCategory, setActiveCategory] = useState(activeTabMeta?.category || "diagnosis");
  const visibleTabs = tabs.filter((tab) => tab.category === activeCategory);



  // Handle Image Upload
  const handleImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
      setSelectedFile(file);
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImageChange(e.dataTransfer.files[0]);
    }
  };

  const clearImage = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
  };

  // Handle Text Diagnosis using Groq API
  const handleTextAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!symptoms.trim()) return;

    setTextLoading(true);
    setTextResult(null);

    const effectivePetType = getEffectiveType(petType, otherPetType);
    const prompt = `You are an experienced veterinarian AI assistant. A user is reporting health concerns about their ${effectivePetType}.

User's description of symptoms:
"${symptoms}"

Please provide a comprehensive analysis in the following format:

1. **Possible Diagnostic Condition:** List 2-4 possible conditions that could cause these symptoms, with urgency level (Low/Moderate/High).

2. **Possible Lab Tests:** Recommended diagnostic tests (bloodwork, imaging, etc.) to confirm the diagnosis.

3. **Possible Drug Treatment:** Common medications used for these conditions (for informational purposes only).

4. **Possible Doc Treatment:** Potential treatments a veterinarian might consider (procedures, therapies, etc.).

5. **Possible Nutrition:** Recommended dietary adjustments or foods to support recovery.

6. **Recommended Actions:** Provide step-by-step advice on what the pet owner should do immediately.

7. **Warning Signs:** List any red flags that would require immediate veterinary attention.

8. **Home Care Tips:** If appropriate, suggest any safe home care measures while monitoring the pet.

9. **Prevention Tips:** Brief advice on preventing this issue in the future.

Note: Do not include a closing disclaimer about consulting a vet, as this is added automatically by the system.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1500,
          temperature: 0.7,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      if (!response.ok) {
        setTextResult(`<p style='color:#e53e3e;'>${data.error || "Our AI service is experiencing high demand right now. Please try again in a moment."}</p>`);
        return;
      }
      const reply = data.choices?.[0]?.message?.content;
      if (!reply) {
        setTextResult("<p style='color:#e53e3e;'>Couldn't generate a diagnosis from that description. Please add a bit more detail about your pet's symptoms and try again.</p>");
        return;
      }
      setTextResult(formatResponseToHtml(reply));
    } catch (error) {
      console.error("Text diagnosis error:", error);
      setTextResult("<p style='color: #e53e3e;'>Error: Failed to get AI response. Please try again.</p>");
    } finally {
      setTextLoading(false);
    }
  };

  // Handle Image Diagnosis using Groq Vision API
  const handleImageAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!selectedFile) return;

    setImageLoading(true);
    setImageResult(null);

    try {
      const base64DataUrl = await fileToBase64(selectedFile);

      // Using Groq API with vision model
      const visionResponse = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: `You are an expert veterinarian. Analyze this image of a pet's ${issueType} condition. 

Provide a detailed analysis in this format:

1. **Possible Diagnostic Condition:** What condition or issue you see (if any), with confidence level (percentage).

2. **Severity Assessment:** Low/Moderate/High urgency level.

3. **Possible Causes:** What might have caused this condition.

4. **Possible Lab Tests:** Recommended diagnostic tests (bloodwork, imaging, etc.) to confirm the diagnosis.

5. **Possible Drug Treatment:** Common medications used for these conditions (for informational purposes only).

6. **Possible Doc Treatment:** Potential veterinary treatments meant for information only.

7. **Possible Nutrition:** Dietary suggestions to help with the condition.

8. **Recommended Actions:** Step-by-step advice for the pet owner.

9. **When to See a Vet:** Clear guidance on when professional help is needed.

10. **Prevention Tips:** Brief advice on preventing this issue in the future.

Note: Do not include a closing disclaimer about consulting a vet, as this is added automatically by the system.`,
                },
                {
                  type: "image_url",
                  image_url: {
                    url: base64DataUrl,
                  },
                },
              ],
            },
          ],
          max_tokens: 1500,
        }),
      });

      if (await checkPaywall(visionResponse)) return;
      if (visionResponse.status === 401) { navigate("/sign-up"); return; }
      const data = await visionResponse.json();
      const reply = data.choices?.[0]?.message?.content || "Unable to analyze the image.";
      
      setImageResult({
        content: formatResponseToHtml(reply),
        imagePreview: base64DataUrl,
      });
    } catch (error) {
      console.error("Image diagnosis error:", error);
      setImageResult({
        content: "<p style='color: #e53e3e;'>Error: Failed to analyze image. Please try again.</p>",
        imagePreview: null,
      });
    } finally {
      setImageLoading(false);
    }
  };

  // Handle Grooming Plan Generation
  const handleGroomingAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!petBreed.trim()) return;
    
    setGroomingLoading(true);
    setGroomingResult(null);

    const coatTypeLabels = {
      short: "Short hair",
      medium: "Medium hair",
      long: "Long hair",
      double: "Double coat",
      curly: "Curly / Wavy",
      hairless: "Hairless"
    };

    const experienceLabels = {
      beginner: "Beginner (first time)",
      intermediate: "Intermediate (some experience)",
      advanced: "Advanced (regular groomer)"
    };

    const prompt = `You are an expert pet groomer and animal care specialist. Create a personalized grooming plan for a ${petBreed} with a ${coatTypeLabels[coatType]} coat. The owner's grooming experience level is: ${experienceLabels[groomingExperience]}.

Please provide a comprehensive grooming plan in the following format:

1. **Weekly Routine:**
   - Brushing frequency and recommended brush type
   - Ear check and cleaning schedule
   - Teeth brushing recommendations

2. **Bathing Schedule:**
   - How often to bathe
   - Recommended shampoo type
   - Drying tips specific to coat type
   - Nail trimming guidance

3. **Recommended Tools:**
   - List specific grooming tools needed for this breed/coat type

4. **Seasonal Considerations:**
   - Any special grooming needs during shedding seasons or weather changes

5. **Professional Grooming:**
   - When to consider professional grooming
   - What services to request

Provide practical, easy-to-follow advice appropriate for the owner's experience level.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1500,
          temperature: 0.7,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      setGroomingResult(formatResponseToHtml(reply));
    } catch (error) {
      console.error("Grooming analysis error:", error);
      setGroomingResult("<p style='color: #e53e3e;'>Error: Failed to get AI response. Please try again.</p>");
    } finally {
      setGroomingLoading(false);
    }
  };

  // Handle Training Plan Generation
  const handleTrainingAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    setTrainingLoading(true);
    setTrainingResult(null);

    const goalLabels = {
      obedience: "Basic obedience (sit, stay, come)",
      potty: "Potty training",
      leash: "Leash walking",
      barking: "Stop barking",
      socialization: "Socialization",
      tricks: "Trick training"
    };

    const ageLabels = {
      puppy: "Puppy/Kitten (2-6 months)",
      young: "Young (6 months - 2 years)",
      adult: "Adult (2-7 years)",
      senior: "Senior (7+ years)"
    };

    const prompt = `You are an expert pet trainer and animal behaviorist. Create a personalized training plan with the following details:

Training Goal: ${goalLabels[trainingGoal]}
Pet Age: ${ageLabels[petAge]}
Current Behavior/Challenges: ${currentBehavior || "Not specified"}

Please provide a comprehensive 4-week training plan in the following format:

1. **Week 1: Foundation**
   - Primary goal for this week
   - Daily session duration and frequency
   - Specific exercises to practice
   - Tips for success

2. **Week 2: Building Skills**
   - Progressive goals
   - New exercises to introduce
   - Tools/treats needed

3. **Week 3: Reinforcement**
   - Strengthening learned behaviors
   - Common mistakes to avoid
   - How to handle setbacks

4. **Week 4: Consistency & Mastery**
   - Final goals
   - Maintenance tips
   - Advanced variations

5. **Additional Tips:**
   - Best times to train
   - Reward recommendations
   - Signs of progress

Tailor the advice for the pet's age and specific behavior challenges mentioned.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1500,
          temperature: 0.7,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      setTrainingResult(formatResponseToHtml(reply));
    } catch (error) {
      console.error("Training analysis error:", error);
      setTrainingResult("<p style='color: #e53e3e;'>Error: Failed to get AI response. Please try again.</p>");
    } finally {
      setTrainingLoading(false);
    }
  };

  // Handle Name Generation
  const handleNameGenerate = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    setNameLoading(true);
    setNameResult(null);

    const petTypeLabels = {
      dog: "Dog",
      cat: "Cat",
      bird: "Bird",
      rabbit: "Rabbit",
      fish: "Fish",
      reptile: "Reptile"
    };

    const styleLabels = {
      traditional: "Traditional/Classic",
      modern: "Modern/Trendy",
      funny: "Funny/Cute",
      literary: "Literary/Geeky",
      food: "Food-inspired"
    };

    const prompt = `You are a creative pet naming expert. Generate 20 unique and creative names for a ${nameGender} ${petTypeLabels[namePetType]}${namePersonality ? ` with these characteristics: ${namePersonality}` : ''}.

Name Style: ${styleLabels[nameStyle]}

Format your response exactly like this:
1. **Name** - Brief meaning/reason
2. **Name** - Brief meaning/reason
(continue for all 20 names)

Make sure names are:
- Appropriate for the pet type
- Match the requested style
- Easy to call out
- Memorable and fun

Include a mix of unique and creative options.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          max_tokens: 1500,
          temperature: 0.9,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      setNameResult(formatResponseToHtml(reply));
    } catch (error) {
      console.error("Name generation error:", error);
      setNameResult("<p style='color: #e53e3e;'>Error: Failed to get AI response. Please try again.</p>");
    } finally {
      setNameLoading(false);
    }
  };

  // Handle Insurance Analysis
  const handleInsuranceAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!insurancePetName.trim() || !insuranceBreed.trim() || !insuranceLocation.trim()) return;

    setInsuranceLoading(true);
    setInsuranceResult(null);

    const prompt = `You are a pet insurance expert. Provide a comparison of 3 top pet insurance providers for a ${insuranceBreed} named ${insurancePetName}, age ${insuranceAge}, located in ${insuranceLocation}.

Return the response in HTML format matching this exact structure:

<div class="pet-profile">
    <div class="pet-avatar"><i class="fas fa-paw"></i></div>
    <div>
        <h3>${insurancePetName} - ${insuranceAge} year old ${insuranceBreed}</h3>
        <p>📍 Location: ${insuranceLocation}</p>
    </div>
</div>

<div class="insurance-cards">
    <!-- Repeat this block for 3 providers -->
    <div class="insurance-card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
            <h3 style="color: #6c63ff; margin: 0;">Provider Name</h3>
            <!-- Add this span only for the best recommended option -->
            <span class="recommendation-badge">AI RECOMMENDED</span>
        </div>
        <p><strong>Coverage:</strong> [Details]</p>
        <p><strong>Monthly Est:</strong> $[Amount]</p>
        <p><strong>Best for:</strong> [Target Audience]</p>
        <p><strong>Deductible:</strong> $[Amount]</p>
    </div>
</div>

<div style="margin-top: 25px; padding: 20px; background: #f0f7ff; border-radius: 12px; border-left: 5px solid #6c63ff;">
    <h4 style="margin: 0 0 10px; color: #2d3748;"><i class="fas fa-robot"></i> AI Recommendation</h4>
    <p style="margin: 0; color: #4a5568;">[Detailed explanation of why the recommended plan is best for this specific pet and location]</p>
</div>

Provide realistic estimates and popular providers (like Healthy Paws, Lemonade, Trupanion, Pets Best, etc.) based on the pet details.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          max_tokens: 2000,
          temperature: 0.7,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      // Extract HTML part if AI includes wrapper text
      const htmlContent = reply.match(/<div[\s\S]*<\/div>/)?.[0] || reply;
      setInsuranceResult(htmlContent);
    } catch (error) {
      console.error("Insurance analysis error:", error);
      setInsuranceResult("<p style='color: #e53e3e;'>Error: Failed to get AI response. Please try again.</p>");
    } finally {
      setInsuranceLoading(false);
    }
  };

  // Handle Found Pet Image Upload
  const handleFoundPetImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setFoundPetImage(reader.result);
    reader.readAsDataURL(file);
  };

  // Handle Pet Finder Analysis
  const handleFinderScan = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!foundPetImage) return;

    setFinderLoading(true);
    setFinderResult(null);

    const prompt = `You are a lost pet recovery AI. Analyze this image of a found pet and compare it against a simulated database of lost pets.

Structure your response in HTML format:

<div class="result-box">
    <h4><i class="fas fa-binoculars"></i> AI Scanning Results:</h4>
    <p>Scanning 247 lost pets in 5-mile radius...</p>
    
    <div style="background: #f0fff4; padding: 15px; border-radius: 8px; border: 1px solid #c6f6d5; margin-top: 15px;">
        <p style="margin: 0; color: #2f855a; font-weight: bold;">Potential Match Found (87%)</p>
        <p style="margin: 5px 0 0; color: #4a5568;">This [Dog/Cat/Pet] matches the description of "Luna", missing since 2 days ago.</p>
        <p style="margin: 5px 0 0; font-size: 0.9em; color: #718096;">Distinctive features match: [List visible features]</p>
    </div>
    
    <button class="btn" style="width: 100%; margin-top: 15px;">View Match Details</button>
</div>

Describe the pet you see in the image to confirm what you are matching.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: foundPetImage } },
              ],
            },
          ],
          max_tokens: 1000,
          temperature: 0.5,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      const htmlContent = reply.match(/<div[\s\S]*<\/div>/)?.[0] || reply;
      setFinderResult(htmlContent);
    } catch (error) {
      console.error("Finder analysis error:", error);
      setFinderResult("<p style='color: #e53e3e;'>Error: Failed to scan image. Please try again.</p>");
    } finally {
      setFinderLoading(false);
    }
  };

  // Handle Lost Pet Report (Mock)
  const handleLostPetReport = () => {
    if (!lostPetName.trim() || !lostPetLocation.trim()) return;
    alert(`Alert sent! Nearby users in ${lostPetLocation} have been notified about ${lostPetName}.`);
  };

  // Handle QR Code Generation
  const handleQRGenerate = () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!qrName || !qrPhone) return;
    
    // Create vCard-like text or simple text for the QR code
    const data = `Pet Name: ${qrName}\nOwner Phone: ${qrPhone}\nMedical Info: ${qrMedical || "None"}\nVet Contact: ${qrVet || "Not specified"}`;
    const encodedData = encodeURIComponent(data);
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodedData}`;
    
    setQrResult(qrUrl);
  };

  // Handle QR Code Download
  const handleDownloadQR = async (url, filename) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      // Fallback: open in new tab if download fails
      window.open(url, '_blank');
    }
  };

  // Handle Breed Analysis Image Upload
  const handleBreedImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => setBreedImage(reader.result);
    reader.readAsDataURL(file);
  };

  // Handle Breed Analysis
  const handleBreedAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!breedImage) return;

    setBreedLoading(true);
    setBreedResult(null);

    const prompt = `You are a professional cynologist and veterinarian. Analyze this image of a pet to identify its breed(s).
    
If it is a mixed breed, estimate the percentage of each breed. Provide a detailed analysis including predicted personality traits and care needs.

Structure your response in HTML format:

<div>
  <h4 style="color: #6c63ff; margin-bottom: 15px;">🔍 Breed Analysis Results</h4>
  
  <div style="margin: 15px 0;">
     <h5 style="color: #6c63ff; margin-bottom: 10px;">Detected Breed ID:</h5>
     <p><strong>[Primary Breed]</strong> - [Percentage]%</p>
     <p><strong>[Secondary Breed]</strong> - [Percentage]%</p>
     <p style="font-size: 0.9em; color: #718096; margin-top: 5px;">A clearer breakdown of the breed mix based on visual markers.</p>
  </div>
  
  <h5 style="color: #2d3748; margin-top: 20px;">🎯 Predicted Traits:</h5>
  <p><strong>Energy Level:</strong> [Level] ([Details])</p>
  <p><strong>Temperament:</strong> [Personality traits]</p>
  <p><strong>Common Health Issues:</strong> [List of potential issues]</p>
  <p><strong>Grooming Needs:</strong> [Low/Moderate/High] - [Advice]</p>
</div>

If the image is unclear or not a pet, politely ask for a better photo.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: breedImage } },
              ],
            },
          ],
          max_tokens: 1500,
          temperature: 0.5,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "No response from AI.";
      const htmlContent = reply.match(/<div[\s\S]*<\/div>/)?.[0] || reply;
      setBreedResult(htmlContent);
    } catch (error) {
      console.error("Breed analysis error:", error);
      setBreedResult("<p style='color: #e53e3e;'>Error: Failed to analyze image. Please try again.</p>");
    } finally {
      setBreedLoading(false);
    }
  };

  // Handle QR Scanner Image Upload
  const handleQRScanImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => setQrScanImage(reader.result);
    reader.readAsDataURL(file);
  };

  // Handle QR Code Scan
  const handleQRScan = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!qrScanImage) return;

    setQrScanLoading(true);
    setQrScanResult(null);

    try {
      // Create an image element from the base64 data
      const img = new Image();
      img.src = qrScanImage;
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // Create a canvas to draw the image
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);

      // Get image data from canvas
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Use jsQR to scan the QR code
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      
      if (!code) {
        throw new Error('No QR code found in image');
      }
      
      const decodedText = code.data;
      
      // Parse the QR code data
      let parsedData;
      try {
        // Try to parse as JSON first
        parsedData = JSON.parse(decodedText);
      } catch (e) {
        // If not JSON, treat as plain text
        parsedData = { rawData: decodedText };
      }

      // Format the result as HTML
      let htmlResult = `
        <div>
          <h4 style="color: #6c63ff; margin-bottom: 15px;">📱 QR Code Scan Results</h4>
          
          <div style="background: #f0fff4; padding: 15px; border-radius: 8px; border-left: 4px solid #38b2ac; margin: 15px 0;">
            <h5 style="color: #2f855a; margin: 0 0 10px;">Scanned Information</h5>
      `;

      if (parsedData.petName || parsedData.name) {
        htmlResult += `<p><strong>Pet Name:</strong> ${parsedData.petName || parsedData.name}</p>`;
      }
      if (parsedData.ownerContact || parsedData.phone || parsedData.email) {
        htmlResult += `<p><strong>Owner Contact:</strong> ${parsedData.ownerContact || parsedData.phone || parsedData.email}</p>`;
      }
      if (parsedData.medicalInfo || parsedData.medical) {
        htmlResult += `<p><strong>Medical Info:</strong> ${parsedData.medicalInfo || parsedData.medical}</p>`;
      }
      if (parsedData.vetContact || parsedData.vet) {
        htmlResult += `<p><strong>Vet Contact:</strong> ${parsedData.vetContact || parsedData.vet}</p>`;
      }
      if (parsedData.rawData) {
        htmlResult += `<p><strong>QR Code Data:</strong> ${parsedData.rawData}</p>`;
      }

      htmlResult += `
          </div>
          
          
        </div>
      `;

      setQrScanResult(htmlResult);
    } catch (error) {
      console.error("QR scan error:", error);
      setQrScanResult(`
        <div style="padding: 20px; background: #fff5f5; border-radius: 8px; border-left: 4px solid #fc8181;">
          <h4 style="color: #c53030; margin-bottom: 10px;">❌ Unable to Scan QR Code</h4>
          <p style="color: #c53030;">The QR code could not be read. Please ensure:</p>
          <ul style="color: #c53030; margin-left: 20px;">
            <li>The image is clear and well-lit</li>
            <li>The QR code is not damaged or distorted</li>
            <li>The entire QR code is visible in the image</li>
          </ul>
          <p style="color: #c53030; margin-top: 10px;">Error: ${error.message || 'Unknown error'}</p>
        </div>
      `);
    } finally {
      setQrScanLoading(false);
    }
  };


  // Handle Barcode Scanner Image Upload
  const handleBarcodeImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => setBarcodeImage(reader.result);
    reader.readAsDataURL(file);
  };

  // Handle Barcode Scan
  const handleBarcodeScan = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!barcodeImage) return;

    setBarcodeLoading(true);
    setBarcodeResult(null);

    try {
      // Create a unique ID for the temp element if it doesn't exist
      const tempElementId = "barcode-scanner-temp";
      if (!document.getElementById(tempElementId)) {
          const div = document.createElement("div");
          div.id = tempElementId;
          div.style.display = "none";
          document.body.appendChild(div);
      }

      const html5QrCode = new Html5Qrcode(tempElementId);
      
      const config = { 
        formatsToSupport: [ 
            Html5QrcodeSupportedFormats.UPC_A,
            Html5QrcodeSupportedFormats.UPC_E,
            Html5QrcodeSupportedFormats.EAN_13,
            Html5QrcodeSupportedFormats.EAN_8,
            Html5QrcodeSupportedFormats.CODE_39,
            Html5QrcodeSupportedFormats.CODE_128,
            Html5QrcodeSupportedFormats.CODE_93,
            Html5QrcodeSupportedFormats.ITF,
            Html5QrcodeSupportedFormats.RSS_14,
            Html5QrcodeSupportedFormats.RSS_EXPANDED
        ]
      };

      // Fetch the image to get a blob/file object which scanFileV2 prefers
      const response = await fetch(barcodeImage);
      const blob = await response.blob();
      const file = new File([blob], "barcode.jpg", { type: "image/jpeg" });

      const result = await html5QrCode.scanFileV2(file, true);
      const decodedText = result.decodedText;
      
      // Format the result as HTML
      let htmlResult = `
        <div>
          <h4 style="color: #6c63ff; margin-bottom: 15px;">📦 Barcode Scan Results</h4>
          
          <div style="background: #f0fff4; padding: 15px; border-radius: 8px; border-left: 4px solid #38b2ac; margin: 15px 0;">
            <h5 style="color: #2f855a; margin: 0 0 10px;">Product Information</h5>
            <p><strong>Barcode Data:</strong> ${decodedText}</p>
          </div>
        </div>
      `;

      setBarcodeResult(htmlResult);
    } catch (error) {
      console.error("Barcode scan error:", error);
      setBarcodeResult(`
        <div style="padding: 20px; background: #fff5f5; border-radius: 8px; border-left: 4px solid #fc8181;">
          <h4 style="color: #c53030; margin-bottom: 10px;"> Unable to Scan Barcode</h4>
          <p style="color: #c53030;">The barcode could not be read. Please ensure:</p>
          <ul style="color: #c53030; margin-left: 20px;">
            <li>The image is clear and well-lit</li>
            <li>The barcode is not damaged or distorted</li>
            <li>The entire barcode is visible in the image</li>
          </ul>
          <p style="color: #c53030; margin-top: 10px;">Error: </p>
        </div>
      `);
    } finally {
      setBarcodeLoading(false);
    }
  };

  // Handle Prescription Image Upload
  const handlePrescriptionImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => setPrescriptionImage(reader.result);
    reader.readAsDataURL(file);
  };

  // Handle Prescription Analysis
  const handlePrescriptionAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!prescriptionImage) return;

    setPrescriptionLoading(true);
    setPrescriptionResult(null);

    const prompt = `You are a veterinary AI assistant analyzing a prescription image. Extract and present all medication details in a structured format.

Structure your response in HTML format:

<div>
  <h4 style="color: #6c63ff; margin-bottom: 15px;"> Prescription Analysis</h4>
  
  <div style="background: #f0fff4; padding: 15px; border-radius: 8px; border-left: 4px solid #38b2ac; margin: 15px 0;">
    <h5 style="color: #2f855a; margin: 0 0 10px;">Medication Details</h5>
    <p><strong>Medication Name:</strong> [Extract medication name]</p>
    <p><strong>Dosage:</strong> [Extract dosage amount and unit]</p>
    <p><strong>Frequency:</strong> [How often to administer]</p>
    <p><strong>Duration:</strong> [Treatment duration]</p>
    <p><strong>Special Instructions:</strong> [Any special instructions]</p>
  </div>
  
  <div style="margin-top: 15px; padding: 15px; background: #fffbeb; border-radius: 8px; border-left: 4px solid #f59e0b;">
    <h5 style="color: #92400e;"> Important Warnings</h5>
    <p style="color: #92400e;">[Extract any warnings, precautions, or contraindications]</p>
  </div>
  
  <div style="margin-top: 20px; padding: 15px; background: #fff5f5; border-radius: 8px; border-left: 4px solid #fc8181;">
    <p style="margin: 0; color: #c53030;"><strong> Disclaimer:</strong> This is an AI analysis. Always consult with your veterinarian before administering any medication. Follow the exact instructions provided by your vet.</p>
  </div>
</div>

If the prescription is not readable, explain what you can see and suggest taking a clearer photo.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: prescriptionImage } },
              ],
            },
          ],
          max_tokens: 2000,
          temperature: 0.5,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Unable to analyze prescription.";
      const htmlContent = reply.match(/<div[\s\S]*<\/div>/)?.[0] || reply;
      setPrescriptionResult(htmlContent);
    } catch (error) {
      console.error("Prescription analysis error:", error);
      setPrescriptionResult("<p style='color: #e53e3e;'>Error: Failed to analyze prescription. Please try again.</p>");
    } finally {
      setPrescriptionLoading(false);
    }
  };

  // Handle Parasite Image Upload
  const handleParasiteImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => setParasiteImage(reader.result);
    reader.readAsDataURL(file);
  };

  // Handle Parasite Analysis
  const handleParasiteAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!parasiteImage) return;

    setParasiteLoading(true);
    setParasiteResult(null);

    const prompt = `You are a veterinary AI expert specializing in parasitology and entomology. Identify the insect, tick, flea, or parasite in this image. 

Structure your response in HTML format:

<div>
  <h4 style="color: #6c63ff; margin-bottom: 15px;">🦠 Parasite/Insect Identification</h4>
  
  <div style="background: #f0fff4; padding: 15px; border-radius: 8px; border-left: 4px solid #38b2ac; margin: 15px 0;">
    <h5 style="color: #2f855a; margin: 0 0 10px;">Identification Result</h5>
    <p><strong>Species/Name:</strong> [Identify the specimen]</p>
    <p><strong>Classification:</strong> [Type: Tick, Flea, Mite, Worm, etc.]</p>
    <p><strong>Description:</strong> [Brief visual description confirming what you see]</p>
  </div>
  
  <div style="margin-top: 15px; padding: 15px; background: #fff5f5; border-radius: 8px; border-left: 4px solid #fc8181;">
    <h5 style="color: #c53030; margin: 0 0 10px;">⚠️ Health Risks</h5>
    <p style="color: #c53030;"><strong>Potential Risks:</strong> [List diseases or issues this parasite can cause, e.g., Lyme disease, skin irritation, anemia]</p>
  </div>

  <div style="margin-top: 15px; padding: 15px; background: #ebf8ff; border-radius: 8px; border-left: 4px solid #4299e1;">
    <h5 style="color: #2b6cb0; margin: 0 0 10px;">🛡️ Recommended Action</h5>
    <p><strong>Treatment/Prevention:</strong> [Suggest general treatment options or next steps, e.g., removal techniques, medication types, or visiting a vet]</p>
  </div>
  
  <div style="margin-top: 20px; font-size: 0.9em; color: #718096; border-top: 1px solid #e2e8f0; padding-top: 10px;">
    <p style="margin: 0;"><strong>⚠️ Disclaimer:</strong> Identification from photos can be difficult. If your pet is showing symptoms or if you suspect a dangerous parasite, please consult a veterinarian immediately.</p>
  </div>
</div>

If the image is not clear or no parasite is visible, state that clearly and ask for a better photo.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: parasiteImage } },
              ],
            },
          ],
          max_tokens: 2000,
          temperature: 0.5,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Unable to identify parasite.";
      const htmlContent = reply.match(/<div[\s\S]*<\/div>/)?.[0] || reply;
      setParasiteResult(htmlContent);
    } catch (error) {
      console.error("Parasite analysis error:", error);
      setParasiteResult("<p style='color: #e53e3e;'>Error: Failed to analyze image. Please try again.</p>");
    } finally {
      setParasiteLoading(false);
    }
  };

  // Handle X-Ray Image Upload
  const handleXrayImageChange = (file) => {
    if (!file?.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onloadend = () => setXrayImage(reader.result);
    reader.readAsDataURL(file);
  };

  // Handle X-Ray Analysis
  const handleXrayAnalyze = async () => {
    if (!localStorage.getItem("user")) {
      navigate("/sign-up");
      return;
    }
    if (!xrayImage) return;

    setXrayLoading(true);
    setXrayResult(null);

    const bodyPartLabels = {
      limbs: "limbs (legs, arms, paws)",
      chest: "chest/thorax",
      abdomen: "abdomen",
      spine: "spine/back",
      skull: "skull/head",
      pelvis: "pelvis/hips",
      other: "other body part"
    };

    const prompt = `You are an expert veterinary radiologist. Analyze this X-ray image of an animal's ${bodyPartLabels[xrayBodyPart]}.

Provide a detailed analysis looking for fractures, abnormalities, and any concerning findings.

Structure your response in HTML format:

<div>
  <h4 style="color: #6c63ff; margin-bottom: 15px;">🔬 X-Ray Analysis Results</h4>
  
  <div style="background: #f7fafc; padding: 15px; border-radius: 8px; margin: 15px 0;">
    <h5 style="color: #2d3748; margin: 0 0 10px;">📍 Examined Area: ${bodyPartLabels[xrayBodyPart]}</h5>
  </div>
  
  <div style="margin: 15px 0;">
    <h5 style="color: #6c63ff; margin-bottom: 10px;">🔍 Findings:</h5>
    <p><strong>Image Quality:</strong> [Good/Fair/Poor - explain]</p>
    <p><strong>Detected Issues:</strong> [List any fractures, abnormalities, or concerns]</p>
    <p><strong>Severity Level:</strong> [Low/Moderate/High/Critical]</p>
    <p><strong>Confidence Level:</strong> [Percentage]%</p>
  </div>
  
  <div style="margin: 15px 0;">
    <h5 style="color: #2d3748;">💡 Detailed Analysis:</h5>
    <p>[Detailed description of what you observe in the X-ray]</p>
  </div>
  
  <div style="margin: 15px 0;">
    <h5 style="color: #2d3748;">🏥 Recommendations:</h5>
    <p><strong>Immediate Actions:</strong> [What should be done immediately]</p>
    <p><strong>Further Tests:</strong> [Any additional imaging or tests needed]</p>
    <p><strong>Treatment Considerations:</strong> [Potential treatment approaches]</p>
  </div>
  
  <div style="margin-top: 20px; padding: 15px; background: #fff5f5; border-radius: 8px; border-left: 4px solid #fc8181;">
    <p style="margin: 0; color: #c53030;"><strong>⚠️ Critical:</strong> This AI analysis is for informational purposes only. All X-ray findings must be confirmed by a licensed veterinarian. If you see signs of fractures or serious abnormalities, seek immediate veterinary care.</p>
  </div>
</div>

If the image quality is poor or doesn't appear to be an X-ray, explain what you see and request a clearer image.`;

    try {
      const response = await fetch(OPENAI_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": JSON.parse(localStorage.getItem("user")).id,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: prompt },
                { type: "image_url", image_url: { url: xrayImage } },
              ],
            },
          ],
          max_tokens: 2000,
          temperature: 0.5,
        }),
      });

      if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Unable to analyze X-ray.";
      const htmlContent = reply.match(/<div[\s\S]*<\/div>/)?.[0] || reply;
      setXrayResult(htmlContent);
    } catch (error) {
      console.error("X-ray analysis error:", error);
      setXrayResult("<p style='color: #e53e3e;'>Error: Failed to analyze X-ray. Please try again.</p>");
    } finally {
      setXrayLoading(false);
    }
  };


  // Handle Fetch Pet Records
  const handlePetRecordsFetch = async () => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/sign-up");
      return;
    }
    const user = JSON.parse(userStr);
    
    setLoadingPets(true);
    try {
      // Try to fetch from API
      const response = await fetch(`${API_BASE_URL}/pets`, {
        headers: {
          "x-user-id": user.id
        }
      });
      
      if (response.ok) {
        if (await checkPaywall(response)) return;
      if (response.status === 401) { navigate("/sign-up"); return; }
      const data = await response.json();
        setPets(data);
      } else {
        // Fallback or mock if API not ready yet (for UI demo)
        // console.warn("API not reachable, using local mock");
        // setPets([]); 
      }
    } catch (error) {
      console.error("Failed to fetch pets", error);
    } finally {
      setLoadingPets(false);
    }
  };

  // Handle Add Pet
  const handleAddPet = async (e) => {
    e.preventDefault();
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/sign-up");
      return;
    }
    const user = JSON.parse(userStr);

    if (!petForm.name || !petForm.type) return;

    try {
      const url = editingPet ? `${API_BASE_URL}/pets/${editingPet._id || editingPet.id}` : `${API_BASE_URL}/pets`;
      const method = editingPet ? "PUT" : "POST";

      const response = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user.id
        },
        body: JSON.stringify(petForm)
      });
      
      if (response.ok) {
        setPetForm({
          name: "", type: "", breed: "", age: "", weight: "", notes: "", lastVaccination: "", nextCheckup: ""
        });
        setEditingPet(null);
        handlePetRecordsFetch();
      }
    } catch (error) {
      console.error("Error saving pet:", error);
    } finally {
      setLoadingPets(false);
    }
  };

  const handleEditClick = (pet) => {
    setEditingPet(pet);
    setPetForm({
      name: pet.name,
      type: pet.type,
      breed: pet.breed || "",
      age: pet.age || "",
      weight: pet.weight || "",
      notes: pet.notes || "",
      lastVaccination: pet.last_vaccination ? pet.last_vaccination.split('T')[0] : "",
      nextCheckup: pet.next_checkup ? pet.next_checkup.split('T')[0] : ""
    });
    setShowEditModal(true);
  };

  const handleUpdatePet = async (e) => {
    e.preventDefault();
    const userStr = localStorage.getItem("user");
    if (!userStr) return;
    const user = JSON.parse(userStr);

    try {
      const response = await fetch(`${API_BASE_URL}/pets/${editingPet._id || editingPet.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "x-user-id": user.id
        },
        body: JSON.stringify(petForm)
      });
      
      if (response.ok) {
        setPetForm({
          name: "", type: "", breed: "", age: "", weight: "", notes: "", lastVaccination: "", nextCheckup: ""
        });
        setEditingPet(null);
        setShowEditModal(false);
        handlePetRecordsFetch();
      }
    } catch (error) {
      console.error("Error updating pet:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingPet(null);
    setShowEditModal(false);
    setPetForm({
      name: "", type: "", breed: "", age: "", weight: "", notes: "", lastVaccination: "", nextCheckup: ""
    });
  };

  const handleDeleteClick = (id) => {
    setPetToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDeletePet = async () => {
    if (!petToDelete) return;

    const userStr = localStorage.getItem("user");
    if (!userStr) return;
    const user = JSON.parse(userStr);

    try {
      await fetch(`${API_BASE_URL}/pets/${petToDelete}`, {
        method: "DELETE",
        headers: {
          "x-user-id": user.id
        }
      });
      handlePetRecordsFetch();
    } catch (error) {
      console.error("Error deleting pet:", error);
      alert("Failed to delete pet. Please check your connection.");
    } finally {
      setShowDeleteModal(false);
      setPetToDelete(null);
    }
  };


  return (
    <div className="ai-features-container" id="ai-features">
      {/* Tab Navigation */}
      <div className="ai-nav-tabs-wrapper">
        <div className="ai-category-pills">
          {toolCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`category-pill ${activeCategory === cat.id ? "active" : ""}`}
              onClick={() => setActiveCategory(cat.id)}
              title={cat.label}
            >
              <i className={`fas ${cat.icon}`}></i>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
        <div className="ai-nav-tabs">
          {visibleTabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? "active" : ""} ${tab.disabled ? "btn-disabled" : ""}`}
              onClick={() => {
                if (tab.disabled) return;
                if (tab.href) {
                  window.location.href = tab.href;
                } else {
                  navigate(`/tools/${tab.id}`);
                }
              }}
              disabled={tab.disabled}
              title={tab.disabled ? "Coming Soon" : tab.label}
            >
              <i className={`fas ${tab.icon}`}></i>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hero Header with Floating Images */}
      {/* <motion.div 
        className="hero-banner"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="floating-images">
          <img src="/images/img1.jpg" alt="Pet" className="float-img float-1" />
          <img src="/images/img2.jpg" alt="Pet" className="float-img float-2" />
          <img src="/images/img3.jpg" alt="Pet" className="float-img float-3" />
          <img src="/images/img4.jpg" alt="Pet" className="float-img float-4" />
          <img src="/images/img5.jpg" alt="Pet" className="float-img float-5" />
          <img src="/images/img6.jpg" alt="Pet" className="float-img float-6" />
          <img src="/images/img7.jpg" alt="Pet" className="float-img float-7" />
          <img src="/images/img8.jpg" alt="Pet" className="float-img float-8" />
        </div>

        <div className="hero-content">
          <h1>
            Need a Vet <em>Near Me</em>? Get an <strong>AI Animal Doctor</strong> Consultation in Seconds.
          </h1>
          <p>
            Skip the wait and get immediate, expert advice from the leading <strong>AI Veterinary Doctor</strong> platform, available 24/7.
          </p>
        </div>
      </motion.div> */}

      {/* Text Diagnosis Section */}
      {activeTab === "text-diagnosis" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-stethoscope"></i>
            </div>
            <div>
              <h2 className="section-title">AI Symptom Checker</h2>
              <p className="section-subtitle">Describe your pet's symptoms for AI-powered analysis</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-diagnoses"></i> Symptom Analysis</h3>
              <p>Tell us about your pet's condition. Our AI analyzes symptoms and provides possible conditions.</p>

              <div className="input-group">
                <label htmlFor="pet-type">Pet Type</label>
                <select id="pet-type" value={petType} onChange={(e) => setPetType(e.target.value)}>
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                  <option value="rabbit">Rabbit</option>
                  <option value="bird">Bird</option>
                  <option value="horse">Horse</option>
                  <option value="cow">Cow</option>
                  <option value="goat">Goat</option>
                  <option value="sheep">Sheep</option>
                  <option value="other">Other</option>
                </select>
                {petType === "other" && (
                  <input
                    type="text"
                    style={{ marginTop: "10px" }}
                    placeholder="Please specify the animal (e.g. Parrot, Pig)"
                    value={otherPetType}
                    onChange={(e) => setOtherPetType(e.target.value)}
                  />
                )}
              </div>

              <div className="input-group">
                <label htmlFor="symptoms">Describe Symptoms</label>
                <textarea
                  id="symptoms"
                  rows="5"
                  placeholder="Example: My dog has been vomiting for 2 days, seems lethargic, and isn't eating..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                />
              </div>

              <button
                className={`btn btn-primary ${textLoading || !symptoms.trim() ? 'btn-disabled' : ''}`}
                onClick={handleTextAnalyze}
                disabled={textLoading || !symptoms.trim()}
              >
                {textLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Analyzing...</>
                ) : (
                  <><i className="fas fa-robot"></i> Analyze Symptoms</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!textResult ? "empty-state" : ""}`}>
              {textResult ? (
                <div className="ai-response">
                  <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                    <h3 className="text-lg font-bold text-indigo-600 m-0">Analysis Results</h3>
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg shadow transition"
                      onClick={() => downloadResultAsPdf({ title: "AI Symptom Checker", html: textResult })}
                    >
                      <i className="fas fa-download"></i> Download PDF
                    </button>
                  </div>
                  <div className="ai-response-content">
                    <div dangerouslySetInnerHTML={{ __html: textResult }} />
                    <div className="ai-warning-badge">
                      <i className="fas fa-exclamation-triangle"></i>
                      <span>
                        <strong>Reminder:</strong> This analysis is based on the information provided and is not a substitute for professional veterinary advice. It is crucial to consult a licensed veterinarian for a proper diagnosis and treatment plan tailored to your {getEffectiveType(petType, otherPetType)}'s specific needs.
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-robot"></i>
                  <h4>AI Diagnosis Will Appear Here</h4>
                  <p>Fill out the form and click "Analyze Symptoms" to get AI-powered veterinary insights.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Image Diagnosis Section */}
      {activeTab === "image-diagnosis" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-camera"></i>
            </div>
            <div>
              <h2 className="section-title">Visual Symptom Analysis</h2>
              <p className="section-subtitle">Upload images for AI-powered visual diagnosis</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-images"></i> Image Diagnosis</h3>
              <p>Upload clear photos of skin issues, eye problems, wounds, or any visible symptoms.</p>

              <div
                className={`file-upload ${dragActive ? 'drag-active' : ''} ${previewUrl ? 'has-preview' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('image-input').click()}
              >
                <input
                  type="file"
                  id="image-input"
                  accept="image/*"
                  onChange={(e) => handleImageChange(e.target.files[0])}
                  style={{ display: 'none' }}
                />
                
                {previewUrl ? (
                  <div className="preview-container">
                    <img src={previewUrl} alt="Preview" className="image-preview" />
                    <button 
                      className="clear-image-btn" 
                      onClick={(e) => { e.stopPropagation(); clearImage(); }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ) : (
                  <>
                    <i className="fas fa-cloud-upload-alt upload-icon"></i>
                    <p className="upload-text">Drag & drop or click to upload images</p>
                    <p className="upload-hint">Max file size: 5MB. JPG, PNG formats.</p>
                  </>
                )}
              </div>

              <div className="input-group">
                <label htmlFor="issue-type">What are we looking at?</label>
                <select id="issue-type" value={issueType} onChange={(e) => setIssueType(e.target.value)}>
                  <option value="skin">Skin condition / Rash</option>
                  <option value="eye-ear">Eye / Ear issue</option>
                  <option value="wound">Wound / Injury</option>
                  <option value="mouth">Mouth / Teeth</option>
                  <option value="lump">Lump / Bump</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <button
                className={`btn btn-primary ${imageLoading || !selectedFile ? 'btn-disabled' : ''}`}
                onClick={handleImageAnalyze}
                disabled={imageLoading || !selectedFile}
              >
                {imageLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Analyzing...</>
                ) : (
                  <><i className="fas fa-search"></i> Analyze Images with AI</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!imageResult ? "empty-state" : ""}`}>
              {imageResult ? (
                <div className="ai-response">
                  <div className="ai-response-content">
                    {imageResult.imagePreview && (
                      <div className="result-image-container">
                        <img src={imageResult.imagePreview} alt="Analyzed" className="result-image" />
                      </div>
                    )}
                    <div dangerouslySetInnerHTML={{ __html: imageResult.content }} />
                    <div className="ai-warning-badge">
                      <i className="fas fa-exclamation-triangle"></i>
                      <span>
                        <strong>Reminder:</strong> This analysis is based on the information provided and is not a substitute for professional veterinary advice. It is crucial to consult a licensed veterinarian for a proper diagnosis and treatment plan tailored to your pet's specific needs.
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-camera"></i>
                  <h4>Image Analysis Will Appear Here</h4>
                  <p>Upload a clear photo of the affected area and click "Analyze Images with AI" for diagnosis.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Grooming Section */}
      {activeTab === "grooming" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-shower"></i>
            </div>
            <div>
              <h2 className="section-title">AI Grooming Assistant</h2>
              <p className="section-subtitle">Personalized grooming routines for your pet</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-cut"></i> Grooming Plan Generator</h3>
              <p>Get a customized grooming routine based on your pet's breed and coat type.</p>

              <div className="input-group">
                <label htmlFor="pet-breed">Pet Breed</label>
                <input
                  type="text"
                  id="pet-breed"
                  placeholder="e.g., Golden Retriever, Persian Cat, Labrador"
                  value={petBreed}
                  onChange={(e) => setPetBreed(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="coat-type">Coat Type</label>
                <select id="coat-type" value={coatType} onChange={(e) => setCoatType(e.target.value)}>
                  <option value="short">Short hair</option>
                  <option value="medium">Medium hair</option>
                  <option value="long">Long hair</option>
                  <option value="double">Double coat</option>
                  <option value="curly">Curly / Wavy</option>
                  <option value="hairless">Hairless</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="grooming-exp">Grooming Experience</label>
                <select id="grooming-exp" value={groomingExperience} onChange={(e) => setGroomingExperience(e.target.value)}>
                  <option value="beginner">Beginner (first time)</option>
                  <option value="intermediate">Intermediate (some experience)</option>
                  <option value="advanced">Advanced (regular groomer)</option>
                </select>
              </div>

              <button
                className={`btn btn-primary ${groomingLoading || !petBreed.trim() ? 'btn-disabled' : ''}`}
                onClick={handleGroomingAnalyze}
                disabled={groomingLoading || !petBreed.trim()}
              >
                {groomingLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Generating Plan...</>
                ) : (
                  <><i className="fas fa-magic"></i> Generate Grooming Plan</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!groomingResult ? "empty-state" : ""}`}>
              {groomingResult ? (
                <div className="ai-response">
                  <div className="ai-response-content" dangerouslySetInnerHTML={{ __html: groomingResult }} />
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-shower"></i>
                  <h4>Grooming Plan Will Appear Here</h4>
                  <p>Enter your pet's breed and click "Generate Grooming Plan" to get personalized grooming advice.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Training Section */}
      {activeTab === "training" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <div>
              <h2 className="section-title">AI Training Coach</h2>
              <p className="section-subtitle">Personalized training plans for any behavior</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-dog"></i> Training Plan Creator</h3>
              <p>Get a customized training plan based on your goals and pet's needs.</p>

              <div className="input-group">
                <label htmlFor="training-goal">Training Goal</label>
                <select id="training-goal" value={trainingGoal} onChange={(e) => setTrainingGoal(e.target.value)}>
                  <option value="obedience">Basic obedience (sit, stay, come)</option>
                  <option value="potty">Potty training</option>
                  <option value="leash">Leash walking</option>
                  <option value="barking">Stop barking</option>
                  <option value="socialization">Socialization</option>
                  <option value="tricks">Trick training</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="pet-age">Pet Age</label>
                <select id="pet-age" value={petAge} onChange={(e) => setPetAge(e.target.value)}>
                  <option value="puppy">Puppy/Kitten (2-6 months)</option>
                  <option value="young">Young (6 months - 2 years)</option>
                  <option value="adult">Adult (2-7 years)</option>
                  <option value="senior">Senior (7+ years)</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="current-behavior">Current Behavior (Optional)</label>
                <textarea
                  id="current-behavior"
                  placeholder="Describe current behavior or challenges..."
                  value={currentBehavior}
                  onChange={(e) => setCurrentBehavior(e.target.value)}
                  rows={3}
                />
              </div>

              <button
                className={`btn btn-primary ${trainingLoading ? 'btn-disabled' : ''}`}
                onClick={handleTrainingAnalyze}
                disabled={trainingLoading}
              >
                {trainingLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Creating Plan...</>
                ) : (
                  <><i className="fas fa-brain"></i> Create Training Plan</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!trainingResult ? "empty-state" : ""}`}>
              {trainingResult ? (
                <div className="ai-response">
                  <div className="ai-response-content" dangerouslySetInnerHTML={{ __html: trainingResult }} />
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-graduation-cap"></i>
                  <h4>Training Plan Will Appear Here</h4>
                  <p>Select your training goals and click "Create Training Plan" to get a personalized 4-week plan.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Name Generator Section */}
      {activeTab === "name-generator" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-font"></i>
            </div>
            <div>
              <h2 className="section-title">AI Pet Name Generator</h2>
              <p className="section-subtitle">Creative, personalized name suggestions</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-magic"></i> Generate Names</h3>
              <p>Get 20 unique name suggestions based on your pet's characteristics.</p>

              <div className="input-group">
                <label htmlFor="name-pet-type">Pet Type</label>
                <select id="name-pet-type" value={namePetType} onChange={(e) => setNamePetType(e.target.value)}>
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                  <option value="bird">Bird</option>
                  <option value="rabbit">Rabbit</option>
                  <option value="fish">Fish</option>
                  <option value="reptile">Reptile</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="name-gender">Gender</label>
                <select id="name-gender" value={nameGender} onChange={(e) => setNameGender(e.target.value)}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="name-personality">Personality/Appearance (Optional)</label>
                <input
                  type="text"
                  id="name-personality"
                  placeholder="e.g., fluffy, energetic, calm, spotted, golden"
                  value={namePersonality}
                  onChange={(e) => setNamePersonality(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="name-style">Name Style</label>
                <select id="name-style" value={nameStyle} onChange={(e) => setNameStyle(e.target.value)}>
                  <option value="traditional">Traditional/Classic</option>
                  <option value="modern">Modern/Trendy</option>
                  <option value="funny">Funny/Cute</option>
                  <option value="literary">Literary/Geeky</option>
                  <option value="food">Food-inspired</option>
                </select>
              </div>

              <button
                className={`btn btn-primary ${nameLoading ? 'btn-disabled' : ''}`}
                onClick={handleNameGenerate}
                disabled={nameLoading}
              >
                {nameLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Generating Names...</>
                ) : (
                  <><i className="fas fa-wand-sparkles"></i> Generate 20 Names</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!nameResult ? "empty-state" : ""}`}>
              {nameResult ? (
                <div className="ai-response">
                  <div className="ai-response-content" dangerouslySetInnerHTML={{ __html: nameResult }} />
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-font"></i>
                  <h4>Name Suggestions Will Appear Here</h4>
                  <p>Select your preferences and click "Generate 20 Names" to get creative name ideas.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Insurance Section */}
      {activeTab === "insurance" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-shield-alt"></i>
            </div>
            <div>
              <h2 className="section-title">Insurance Comparison</h2>
              <p className="section-subtitle">AI-powered insurance recommendations</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-file-invoice-dollar"></i> Compare Plans</h3>
              <p>Find the best insurance plan based on your pet's profile.</p>

              <div className="input-group">
                <label htmlFor="insurance-name">Pet Name</label>
                <input
                  type="text"
                  id="insurance-name"
                  placeholder="e.g., Max"
                  value={insurancePetName}
                  onChange={(e) => setInsurancePetName(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="insurance-age">Pet Age (Years)</label>
                <input
                  type="number"
                  id="insurance-age"
                  min="0"
                  max="25"
                  value={insuranceAge}
                  onChange={(e) => setInsuranceAge(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="insurance-breed">Breed</label>
                <input
                  type="text"
                  id="insurance-breed"
                  placeholder="e.g., Golden Retriever"
                  value={insuranceBreed}
                  onChange={(e) => setInsuranceBreed(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="insurance-location">Location (City/State)</label>
                <input
                  type="text"
                  id="insurance-location"
                  placeholder="e.g., New York, NY"
                  value={insuranceLocation}
                  onChange={(e) => setInsuranceLocation(e.target.value)}
                />
              </div>

              <button
                className={`btn btn-primary ${insuranceLoading || !insurancePetName || !insuranceBreed || !insuranceLocation ? 'btn-disabled' : ''}`}
                onClick={handleInsuranceAnalyze}
                disabled={insuranceLoading || !insurancePetName || !insuranceBreed || !insuranceLocation}
              >
                {insuranceLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Comparing Plans...</>
                ) : (
                  <><i className="fas fa-search-dollar"></i> Compare Insurance Plans</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!insuranceResult ? "empty-state" : ""}`}>
              {insuranceResult ? (
                <div className="ai-response">
                  <div className="ai-response-content" dangerouslySetInnerHTML={{ __html: insuranceResult }} />
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-shield-alt"></i>
                  <h4>Insurance Options Will Appear Here</h4>
                  <p>Enter your pet's details and click "Compare Insurance Plans" to see AI-recommended options.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Pet Finder Section */}
      {activeTab === "pet-finder" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-search"></i>
            </div>
            <div>
              <h2 className="section-title">Lost & Found Pet Network</h2>
              <p className="section-subtitle">AI-powered pet finding with image recognition</p>
            </div>
          </div>

          <div className="feature-content">
            {/* Report Lost Pet Card */}
            <div className="feature-card">
              <h3><i className="fas fa-map-marker-alt"></i> Report Lost Pet</h3>
              <p>Alert nearby community members about your missing pet.</p>

              <div className="input-group">
                <label htmlFor="lost-name">Pet Name</label>
                <input
                  type="text"
                  id="lost-name"
                  placeholder="e.g., Bella"
                  value={lostPetName}
                  onChange={(e) => setLostPetName(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="lost-location">Last Seen Location</label>
                <input
                  type="text"
                  id="lost-location"
                  placeholder="Address or area"
                  value={lostPetLocation}
                  onChange={(e) => setLostPetLocation(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="lost-desc">Description</label>
                <textarea
                  id="lost-desc"
                  placeholder="Breed, color, collar, distinctive marks..."
                  value={lostPetDescription}
                  onChange={(e) => setLostPetDescription(e.target.value)}
                  rows={2}
                />
              </div>

              <button
                className={`btn btn-primary ${!lostPetName || !lostPetLocation ? 'btn-disabled' : ''}`}
                onClick={handleLostPetReport}
                disabled={!lostPetName || !lostPetLocation}
              >
                <i className="fas fa-bell"></i> Alert Nearby Users
              </button>
            </div>

            {/* Found Pet Scanner Card */}
            <div className="feature-card">
              <h3><i className="fas fa-binoculars"></i> Found a Pet?</h3>
              <p>Upload a photo to check against our lost pet database using AI.</p>

              <div
                className="file-upload"
                onClick={() => document.getElementById("found-pet-upload").click()}
                style={{ padding: '20px' }}
              >
                <input
                  type="file"
                  id="found-pet-upload"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleFoundPetImageChange(e.target.files[0])}
                />
                {!foundPetImage ? (
                  <>
                    <i className="fas fa-camera fa-2x" style={{ color: '#a0aec0', marginBottom: '10px' }}></i>
                    <p className="upload-text">Upload photo of found pet</p>
                  </>
                ) : (
                  <div className="preview-container">
                    <img src={foundPetImage} alt="Found Pet Preview" className="image-preview" style={{ maxHeight: '150px' }} />
                    <button
                      className="clear-image-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFoundPetImage(null);
                        setFinderResult(null);
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>

              {finderResult ? (
                 <div className="ai-response-content" style={{ marginTop: '0', maxHeight: '300px' }} dangerouslySetInnerHTML={{ __html: finderResult }} />
              ) : (
                <button
                  className={`btn btn-primary ${finderLoading || !foundPetImage ? 'btn-disabled' : ''}`}
                  onClick={handleFinderScan}
                  disabled={finderLoading || !foundPetImage}
                  style={{ marginTop: '10px' }}
                >
                  {finderLoading ? (
                    <><i className="fas fa-spinner fa-spin"></i> Scanning Database...</>
                  ) : (
                    <><i className="fas fa-search"></i> Scan for Matches</>
                  )}
                </button>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* QR Generator Section */}
      {activeTab === "qr-generator" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-qrcode"></i>
            </div>
            <div>
              <h2 className="section-title">Pet ID QR Generator</h2>
              <p className="section-subtitle">Create a scannable Digital ID for your pet</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-id-card"></i> Create Pet Tag</h3>
              <p>Enter details to generate a custom QR code for your pet's tag.</p>

              <div className="input-group">
                <label htmlFor="qr-name">Pet Name</label>
                <input
                  type="text"
                  id="qr-name"
                  placeholder="Enter pet name"
                  value={qrName}
                  onChange={(e) => setQrName(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="qr-phone">Owner Phone</label>
                <input
                  type="tel"
                  id="qr-phone"
                  placeholder="Emergency contact number"
                  value={qrPhone}
                  onChange={(e) => setQrPhone(e.target.value)}
                />
              </div>

              <div className="input-group">
                <label htmlFor="qr-medical">Medical Alerts (Optional)</label>
                <textarea
                  id="qr-medical"
                  placeholder="Allergies, medications, chronic conditions..."
                  value={qrMedical}
                  onChange={(e) => setQrMedical(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="input-group">
                <label htmlFor="qr-vet">Vet Contact (Optional)</label>
                <input
                  type="text"
                  id="qr-vet"
                  placeholder="Vet name & phone number"
                  value={qrVet}
                  onChange={(e) => setQrVet(e.target.value)}
                />
              </div>

              <button
                className={`btn btn-primary ${!qrName || !qrPhone ? 'btn-disabled' : ''}`}
                onClick={handleQRGenerate}
                disabled={!qrName || !qrPhone}
              >
                <i className="fas fa-qrcode"></i> Generate QR Code
              </button>
            </div>

            <div className={`ai-response-card ${!qrResult ? "empty-state" : ""}`}>
              {qrResult ? (
                <div className="qr-preview">
                  <h3>Scan Preview</h3>
                  <div className="qr-image">
                    <img src={qrResult} alt="Pet QR Code" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                  </div>
                  <p><strong>Scan this code to see:</strong></p>
                  <ul style={{ textAlign: 'left', display: 'inline-block', marginTop: '10px', fontSize: '0.9rem', color: '#4a5568' }}>
                    <li><strong>Name:</strong> {qrName}</li>
                    <li><strong>Owner:</strong> {qrPhone}</li>
                    {qrMedical && <li><strong>Medical:</strong> {qrMedical}</li>}
                    {qrVet && <li><strong>Vet:</strong> {qrVet}</li>}
                  </ul>
                  <button 
                    onClick={() => handleDownloadQR(qrResult, `pet-id-${qrName}.png`)}
                    className="btn" 
                    style={{ marginTop: '20px', background: '#38b2ac', color: 'white', width: '100%' }}
                  >
                    <i className="fas fa-download"></i> Download QR Code
                  </button>
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-qrcode"></i>
                  <h4>QR Code Will Appear Here</h4>
                  <p>Enter your pet's info and click "Generate" to create a custom ID tag.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}


      {/* QR Scanner Section */}
      {activeTab === "qr-scanner" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-qrcode"></i>
            </div>
            <div>
              <h2 className="section-title">QR Code Scanner</h2>
              <p className="section-subtitle">Scan animal QR codes to access health records</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-qrcode"></i> Upload QR Code</h3>
              <p>Upload a photo of an animal's QR code tag to instantly access their health records, vaccination history, and owner information.</p>
              
              <div
                className="file-upload"
                onClick={() => document.getElementById("qr-scan-upload").click()}
                style={{ height: '200px' }}
              >
                <input
                  type="file"
                  id="qr-scan-upload"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleQRScanImageChange(e.target.files[0])}
                />
                {!qrScanImage ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <i className="fas fa-qrcode fa-3x" style={{ marginBottom: '15px', color: '#a0aec0' }}></i>
                    <p className="upload-text">Drag & drop or click to upload QR code</p>
                    <p className="upload-hint">Take a clear photo of the QR code tag</p>
                  </div>
                ) : (
                  <div className="preview-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <img src={qrScanImage} alt="QR Code Preview" className="image-preview" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
                    <button
                      className="clear-image-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setQrScanImage(null);
                        setQrScanResult(null);
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>
              
              <button
                className={`btn btn-primary ${qrScanLoading || !qrScanImage ? 'btn-disabled' : ''}`}
                onClick={handleQRScan}
                disabled={qrScanLoading || !qrScanImage}
              >
                {qrScanLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Scanning QR Code...</>
                ) : (
                  <><i className="fas fa-search"></i> Scan QR Code with AI</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!qrScanResult ? "empty-state" : ""}`}>
              {qrScanResult ? (
                <div className="ai-response-content" style={{ marginTop: '0' }} dangerouslySetInnerHTML={{ __html: qrScanResult }} />
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-qrcode"></i>
                  <h4>Scan Results Will Appear Here</h4>
                  <p>Upload a QR code image to access animal health information.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* X-Ray Analyzer Section */}
      {activeTab === "xray-analyzer" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-x-ray"></i>
            </div>
            <div>
              <h2 className="section-title">X-Ray Analyzer</h2>
              <p className="section-subtitle">AI-powered X-ray analysis for fractures and abnormalities</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-x-ray"></i> Upload X-Ray Image</h3>
              <p>Upload clear X-ray images of animals. Our AI will detect fractures, abnormalities, and provide veterinary insights.</p>
              
              <div className="input-group">
                <label htmlFor="xray-body-part">Body Part / Area</label>
                <select id="xray-body-part" value={xrayBodyPart} onChange={(e) => setXrayBodyPart(e.target.value)}>
                  <option value="limbs">Limbs (Legs, Arms, Paws)</option>
                  <option value="chest">Chest / Thorax</option>
                  <option value="abdomen">Abdomen</option>
                  <option value="spine">Spine / Back</option>
                  <option value="skull">Skull / Head</option>
                  <option value="pelvis">Pelvis / Hips</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div
                className="file-upload"
                onClick={() => document.getElementById("xray-upload").click()}
                style={{ height: '200px', marginTop: '15px' }}
              >
                <input
                  type="file"
                  id="xray-upload"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleXrayImageChange(e.target.files[0])}
                />
                {!xrayImage ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <i className="fas fa-x-ray fa-3x" style={{ marginBottom: '15px', color: '#a0aec0' }}></i>
                    <p className="upload-text">Drag & drop or click to upload X-ray</p>
                    <p className="upload-hint">JPG, PNG formats. Max 20MB</p>
                  </div>
                ) : (
                  <div className="preview-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <img src={xrayImage} alt="X-Ray Preview" className="image-preview" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
                    <button
                      className="clear-image-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setXrayImage(null);
                        setXrayResult(null);
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>
              
              <button
                className={`btn btn-primary ${xrayLoading || !xrayImage ? 'btn-disabled' : ''}`}
                onClick={handleXrayAnalyze}
                disabled={xrayLoading || !xrayImage}
              >
                {xrayLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Analyzing X-Ray...</>
                ) : (
                  <><i className="fas fa-search"></i> Analyze X-Ray with AI</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!xrayResult ? "empty-state" : ""}`}>
              {xrayResult ? (
                <div className="ai-response">
                  <div className="ai-response-content">
                    <div dangerouslySetInnerHTML={{ __html: xrayResult }} />
                  </div>
                </div>
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-x-ray"></i>
                  <h4>Analysis Results Will Appear Here</h4>
                  <p>Upload an X-ray image to get AI-powered analysis.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}
      {/* Barcode Scanner Section */}
      {activeTab === "barcode-scanner" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-barcode"></i>
            </div>
            <div>
              <h2 className="section-title">Barcode Scanner</h2>
              <p className="section-subtitle">Scan product barcodes for instant information</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-camera"></i> Upload Barcode</h3>
              <p>Upload a clear image of the product barcode.</p>
              
              <div
                className="file-upload"
                onClick={() => document.getElementById("barcode-upload").click()}
                style={{ height: '200px' }}
              >
                <input
                  type="file"
                  id="barcode-upload"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleBarcodeImageChange(e.target.files[0])}
                />
                {!barcodeImage ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <i className="fas fa-barcode fa-3x" style={{ marginBottom: '15px', color: '#a0aec0' }}></i>
                    <p className="upload-text">Drag & drop or click to upload barcode</p>
                    <p className="upload-hint">Ensure the barcode is flat and well-lit</p>
                  </div>
                ) : (
                  <div className="preview-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <img src={barcodeImage} alt="Barcode Preview" className="image-preview" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
                    <button
                      className="clear-image-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBarcodeImage(null);
                        setBarcodeResult(null);
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>
              
              <button
                className={`btn btn-primary ${barcodeLoading || !barcodeImage ? 'btn-disabled' : ''}`}
                onClick={handleBarcodeScan}
                disabled={barcodeLoading || !barcodeImage}
              >
                {barcodeLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Scanning Barcode...</>
                ) : (
                  <><i className="fas fa-search"></i> Scan Barcode with AI</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!barcodeResult ? "empty-state" : ""}`}>
              {barcodeResult ? (
                <div className="ai-response-content" style={{ marginTop: '0' }} dangerouslySetInnerHTML={{ __html: barcodeResult }} />
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-barcode"></i>
                  <h4>Scan Results Will Appear Here</h4>
                  <p>Upload a barcode image to get product details.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Prescription Analyzer Section */}
      {activeTab === "prescription-analyzer" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-file-medical"></i>
            </div>
            <div>
              <h2 className="section-title">Prescription Analyzer</h2>
              <p className="section-subtitle">AI-powered analysis of veterinary prescriptions</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-file-upload"></i> Upload Prescription</h3>
              <p>Upload a clear photo or scan of the prescription.</p>
              
              <div
                className="file-upload"
                onClick={() => document.getElementById("prescription-upload").click()}
                style={{ height: '200px' }}
              >
                <input
                  type="file"
                  id="prescription-upload"
                  hidden
                  accept="image/*"
                  onChange={(e) => handlePrescriptionImageChange(e.target.files[0])}
                />
                {!prescriptionImage ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <i className="fas fa-file-medical fa-3x" style={{ marginBottom: '15px', color: '#a0aec0' }}></i>
                    <p className="upload-text">Drag & drop or click to upload prescription</p>
                    <p className="upload-hint">Ensure all text is legible and clear</p>
                  </div>
                ) : (
                  <div className="preview-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <img src={prescriptionImage} alt="Prescription Preview" className="image-preview" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
                    <button
                      className="clear-image-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPrescriptionImage(null);
                        setPrescriptionResult(null);
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>
              
              <button
                className={`btn btn-primary ${prescriptionLoading || !prescriptionImage ? 'btn-disabled' : ''}`}
                onClick={handlePrescriptionAnalyze}
                disabled={prescriptionLoading || !prescriptionImage}
              >
                {prescriptionLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Analyzing Prescription...</>
                ) : (
                  <><i className="fas fa-microscope"></i> Analyze Prescription with AI</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!prescriptionResult ? "empty-state" : ""}`}>
              {prescriptionResult ? (
                <div className="ai-response-content" style={{ marginTop: '0' }} dangerouslySetInnerHTML={{ __html: prescriptionResult }} />
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-file-medical"></i>
                  <h4>Analysis Results Will Appear Here</h4>
                  <p>Upload a prescription to extract medication details and warnings.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Parasite Detector Section */}
      {activeTab === "parasite-detector" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-bug"></i>
            </div>
            <div>
              <h2 className="section-title">Parasite & Insect Detector</h2>
              <p className="section-subtitle">Identify ticks, fleas, and other parasites</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-camera"></i> Upload Image</h3>
              <p>Upload a clear close-up of the insect or parasite.</p>
              
              <div
                className="file-upload"
                onClick={() => document.getElementById("parasite-upload").click()}
                style={{ height: '200px' }}
              >
                <input
                  type="file"
                  id="parasite-upload"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleParasiteImageChange(e.target.files[0])}
                />
                {!parasiteImage ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <i className="fas fa-bug fa-3x" style={{ marginBottom: '15px', color: '#a0aec0' }}></i>
                    <p className="upload-text">Drag & drop or click to upload</p>
                    <p className="upload-hint">Ensure the image is sharp and well-lit</p>
                  </div>
                ) : (
                  <div className="preview-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <img src={parasiteImage} alt="Parasite Preview" className="image-preview" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
                    <button
                      className="clear-image-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setParasiteImage(null);
                        setParasiteResult(null);
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>
              
              <button
                className={`btn btn-primary ${parasiteLoading || !parasiteImage ? 'btn-disabled' : ''}`}
                onClick={handleParasiteAnalyze}
                disabled={parasiteLoading || !parasiteImage}
              >
                {parasiteLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Identifying...</>
                ) : (
                  <><i className="fas fa-search"></i> Identify Parasite</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!parasiteResult ? "empty-state" : ""}`}>
              {parasiteResult ? (
                <div className="ai-response-content" style={{ marginTop: '0' }} dangerouslySetInnerHTML={{ __html: parasiteResult }} />
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-bug"></i>
                  <h4>Identification Results Will Appear Here</h4>
                  <p>Upload an image to identify species and health risks.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Breed Analysis Section */}
      {activeTab === "breed-analysis" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-dna"></i>
            </div>
            <div>
              <h2 className="section-title">AI Breed Analyzer</h2>
              <p className="section-subtitle">Identify breed mix and characteristics</p>
            </div>
          </div>

          <div className="feature-content">
            <div className="feature-card">
              <h3><i className="fas fa-dog"></i> Upload Pet Photo</h3>
              <p>Upload clear photos from multiple angles for best results.</p>
              
              <div
                className="file-upload"
                onClick={() => document.getElementById("breed-upload").click()}
                style={{ height: '200px' }}
              >
                <input
                  type="file"
                  id="breed-upload"
                  hidden
                  accept="image/*"
                  onChange={(e) => handleBreedImageChange(e.target.files[0])}
                />
                {!breedImage ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <i className="fas fa-images fa-3x" style={{ marginBottom: '15px', color: '#a0aec0' }}></i>
                    <p className="upload-text">Drag & drop or click to upload</p>
                    <p className="upload-hint">Front, side, and face photos work best</p>
                  </div>
                ) : (
                  <div className="preview-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                    <img src={breedImage} alt="Breed Analysis Preview" className="image-preview" style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }} />
                    <button
                      className="clear-image-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setBreedImage(null);
                        setBreedResult(null);
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                )}
              </div>
              
              <div className="input-group" style={{ marginTop: '20px' }}>
                <label htmlFor="breed-info">Known Information (Optional)</label>
                <input
                  type="text"
                  id="breed-info"
                  placeholder="e.g., Rescued from Texas, 45lbs..."
                  value={breedInfo}
                  onChange={(e) => setBreedInfo(e.target.value)}
                />
              </div>
              
              <button
                className={`btn btn-primary ${breedLoading || !breedImage ? 'btn-disabled' : ''}`}
                onClick={handleBreedAnalyze}
                disabled={breedLoading || !breedImage}
              >
                {breedLoading ? (
                  <><i className="fas fa-spinner fa-spin"></i> Analyzing Breed...</>
                ) : (
                  <><i className="fas fa-search"></i> Analyze Breed with AI</>
                )}
              </button>
            </div>

            <div className={`ai-response-card ${!breedResult ? "empty-state" : ""}`}>
              {breedResult ? (
                <div className="ai-response-content" style={{ marginTop: '0' }} dangerouslySetInnerHTML={{ __html: breedResult }} />
              ) : (
                <div className="ai-response-placeholder">
                  <i className="fas fa-dna"></i>
                  <h4>Analysis Results Will Appear Here</h4>
                  <p>Upload a photo to identify your pet's breed mix and traits.</p>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      )}

      {/* Pet Health Records Section */}
      {activeTab === "pet-records" && (
        <motion.section
          className="ai-feature-section"
          initial={false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          onViewportEnter={() => handlePetRecordsFetch()}
        >
          <div className="section-header">
            <div className="section-icon">
              <i className="fas fa-heartbeat"></i>
            </div>
            <div>
              <h2 className="section-title">Pet Health Records</h2>
              <p className="section-subtitle">Digital records with automatic reminders</p>
            </div>
          </div>

          <div className="mt-8 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 w-full">
              
              {/* Left Column: Add New Pet */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-lg p-6 h-full border-t-4 border-indigo-600 w-full relative">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold">
                      <i className="fas fa-plus-circle text-indigo-600"></i> Add New Pet
                    </h3>
                  </div>
                  <form onSubmit={handleAddPet} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Pet Name</label>
                      <input 
                        type="text" 
                        required 
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        value={petForm.name}
                        onChange={e => setPetForm({...petForm, name: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Animal Type</label>
                      <select 
                        required
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        value={petForm.type}
                        onChange={e => setPetForm({...petForm, type: e.target.value})}
                      >
                        <option value="">Select Type</option>
                        <option value="dog">Dog</option>
                        <option value="cat">Cat</option>
                        <option value="bird">Bird</option>
                        <option value="rabbit">Rabbit</option>
                        <option value="horse">Horse</option>
                        <option value="livestock">Livestock</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Breed</label>
                        <input 
                          type="text" 
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                          value={petForm.breed}
                          onChange={e => setPetForm({...petForm, breed: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Age</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 3 yrs"
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                          value={petForm.age}
                          onChange={e => setPetForm({...petForm, age: e.target.value})}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Weight</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 15 kg"
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        value={petForm.weight}
                        onChange={e => setPetForm({...petForm, weight: e.target.value})}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Health Issues / Notes</label>
                      <textarea 
                        rows="2"
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        value={petForm.notes}
                        onChange={e => setPetForm({...petForm, notes: e.target.value})}
                      ></textarea>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                       <div>
                        <label className="block text-sm font-medium text-gray-700">Last Vaccine</label>
                        <input 
                          type="date" 
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                          value={petForm.lastVaccination}
                          onChange={e => setPetForm({...petForm, lastVaccination: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Next Checkup</label>
                        <input 
                          type="date" 
                          className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                          value={petForm.nextCheckup}
                          onChange={e => setPetForm({...petForm, nextCheckup: e.target.value})}
                        />
                      </div>
                    </div>

                    <button 
                      type="submit" 
                      className="w-full btn btn-primary mt-4 py-2"
                      disabled={loadingPets}
                    >
                      <i className="fas fa-plus mr-2"></i> Add Pet Record
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Your Pets List */}
              <div className="lg:col-span-3">
                <div className="bg-white rounded-2xl shadow-lg p-6 h-full border-t-4 border-indigo-600 w-full relative">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold"><i className="fas fa-paw text-indigo-600"></i> Your Pets</h3>
                  </div>

                  <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                    {loadingPets && pets.length === 0 ? (
                       <div className="text-center py-10">
                          <i className="fas fa-spinner fa-spin fa-2x text-indigo-500"></i>
                          <p className="text-gray-500 mt-2">Loading records...</p>
                       </div>
                    ) : pets.length > 0 ? (
                      pets.map((pet, index) => (
                        <div key={pet._id || index} className="bg-gray-50 rounded-xl p-4 border-l-4 border-indigo-500 shadow-sm hover:shadow-md transition">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-lg font-bold text-gray-800">{pet.name}</h4>
                              <p className="text-sm text-gray-600 mb-2">
                                <i className={`fas fa-${pet.type === 'dog' ? 'dog' : pet.type === 'cat' ? 'cat' : 'paw'} mr-1`}></i>
                                {pet.type} | {pet.breed || 'Unknown'} | {pet.age} | {pet.weight}
                              </p>
                              
                              <div className="text-sm space-y-1 mt-3">
                                <p><span className="font-semibold text-gray-700">Health Issues:</span> {pet.notes || 'None'}</p>
                                <p><span className="font-semibold text-gray-700">Last Vaccine:</span> {(pet.lastVaccination || pet.last_vaccination || 'Not recorded').split('T')[0]}</p>
                                <p><span className="font-semibold text-indigo-700">Next Checkup:</span> {(pet.nextCheckup || pet.next_checkup || 'Not scheduled').split('T')[0]}</p>
                              </div>
                            </div>
                            
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleEditClick(pet)}
                                className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-full" 
                                title="Edit"
                              >
                                <i className="fas fa-edit"></i>
                              </button>
                              <button 
                                onClick={() => handleDeleteClick(pet._id || pet.id)}
                                className="p-2 text-red-500 hover:bg-red-100 rounded-full" 
                                title="Delete"
                              >
                                <i className="fas fa-trash"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                        <i className="fas fa-clipboard-list text-gray-400 text-4xl mb-3"></i>
                        <p className="text-gray-500 font-medium">No pet records found.</p>
                        <p className="text-sm text-gray-400">Add your first pet using the form on the left.</p>
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          </div>
        </motion.section>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-11/12 max-w-lg transform transition-all scale-100 overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-gray-900">
                <i className="fas fa-edit text-indigo-600 mr-2"></i> Edit Pet Details
              </h3>
              <button 
                onClick={handleCancelEdit}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="fas fa-times"></i>
              </button>
            </div>
            
            <form onSubmit={handleUpdatePet} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Pet Name</label>
                <input 
                  type="text" 
                  required 
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  value={petForm.name}
                  onChange={e => setPetForm({...petForm, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Animal Type</label>
                <select 
                  required
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  value={petForm.type}
                  onChange={e => setPetForm({...petForm, type: e.target.value})}
                >
                  <option value="">Select Type</option>
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                  <option value="bird">Bird</option>
                  <option value="rabbit">Rabbit</option>
                  <option value="horse">Horse</option>
                  <option value="livestock">Livestock</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Breed</label>
                  <input 
                    type="text" 
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    value={petForm.breed}
                    onChange={e => setPetForm({...petForm, breed: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Age</label>
                  <input 
                    type="text" 
                    placeholder="e.g. 3 yrs"
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    value={petForm.age}
                    onChange={e => setPetForm({...petForm, age: e.target.value})}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Weight</label>
                <input 
                  type="text" 
                  placeholder="e.g. 15 kg"
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  value={petForm.weight}
                  onChange={e => setPetForm({...petForm, weight: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Health Issues / Notes</label>
                <textarea 
                  rows="2"
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                  value={petForm.notes}
                  onChange={e => setPetForm({...petForm, notes: e.target.value})}
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-2">
                 <div>
                  <label className="block text-sm font-medium text-gray-700">Last Vaccine</label>
                  <input 
                    type="date" 
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    value={petForm.lastVaccination}
                    onChange={e => setPetForm({...petForm, lastVaccination: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Next Checkup</label>
                  <input 
                    type="date" 
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    value={petForm.nextCheckup}
                    onChange={e => setPetForm({...petForm, nextCheckup: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t mt-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2 btn btn-primary rounded-lg shadow-md"
                  disabled={loadingPets}
                >
                  <i className="fas fa-save mr-2"></i> Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-11/12 max-w-sm transform transition-all scale-100">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <i className="fas fa-exclamation-triangle text-red-600 text-xl"></i>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Delete Pet Record?</h3>
              <p className="text-sm text-gray-500 mb-6">
                Are you sure you want to delete this pet? This action cannot be undone.
              </p>
              <div className="flex justify-center space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeletePet}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition focus:outline-none shadow-md"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Placeholder for future features */}
      {/* {!["text-diagnosis", "image-diagnosis", "grooming", "training", "name-generator", "insurance", "pet-finder", "qr-generator", "breed-analysis"].includes(activeTab) && (
        <div className="ai-feature-section">
          <div className="ai-response-placeholder">
            <i className="fas fa-tools"></i>
            <h4>Coming Soon!</h4>
            <p>This feature is under development and will be available soon.</p>
          </div>
        </div>
      )} */}
    </div>
  );
}

export default AIFeaturesSection;
