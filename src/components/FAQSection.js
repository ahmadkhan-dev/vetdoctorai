import React, { useState } from "react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Helmet } from "react-helmet-async";
import { FaChevronDown, FaChevronUp, FaSearch } from "react-icons/fa";
import T from "./T";

const faqData = [
  {
    category: "General Questions",
    questions: [
      {
        q: "What is Vet Doctor AI?",
        a: "Vet Doctor AI is an AI-powered veterinary information platform that provides animal health information, AI-assisted image analysis, and a variety of veterinary and pet-care tools. It is designed to help pet owners, animal caregivers, farmers, and veterinary professionals access useful information more easily."
      },
      {
        q: "How does Vet Doctor AI work?",
        a: "Vet Doctor AI uses artificial intelligence to analyze information provided by users, such as symptoms, images, X-rays, ECGs, ultrasound images, prescriptions, and other animal-related information. The AI then provides an informational analysis based on the information submitted."
      },
      {
        q: "Is Vet Doctor AI a veterinarian?",
        a: "No. Vet Doctor AI is an artificial intelligence platform, not a veterinarian or veterinary hospital. Its information is intended to assist users and should not replace professional veterinary examination, diagnosis, or treatment."
      },
      {
        q: "Can Vet Doctor AI diagnose my animal?",
        a: "Vet Doctor AI can provide AI-assisted observations and information about possible conditions, but it cannot provide a definitive veterinary diagnosis. A licensed veterinarian should evaluate your animal when diagnosis or treatment is required."
      },
      {
        q: "Which animals can I use Vet Doctor AI for?",
        a: "Vet Doctor AI supports a variety of animals, including dogs, cats, horses, livestock, rabbits, birds, reptiles, and other animals depending on the specific tool being used."
      },
      {
        q: "Is Vet Doctor AI available worldwide?",
        a: "Yes. Vet Doctor AI is an online platform designed for users worldwide. Availability of individual features may depend on the service, technical availability, and applicable laws."
      }
    ]
  },
  {
    category: "AI Veterinary Tools",
    questions: [
      {
        q: "What veterinary AI tools does Vet Doctor AI provide?",
        a: "Vet Doctor AI provides a range of AI-powered tools, including symptom analysis, image analysis, X-ray analysis, ECG analysis, ultrasound analysis, eye health analysis, parasite identification, prescription analysis, breed analysis, grooming plans, training assistance, health records, QR tools, and other animal-care features."
      },
      {
        q: "What is the AI Symptom Checker?",
        a: "The AI Symptom Checker allows you to enter information about your animal's symptoms and receive AI-assisted information about possible causes, warning signs, and situations where veterinary attention may be appropriate."
      },
      {
        q: "What is AI Image Diagnosis?",
        a: "AI Image Diagnosis analyzes uploaded animal photographs and provides AI-assisted observations about visible abnormalities such as skin problems, wounds, lumps, eye issues, and other visible concerns."
      },
      {
        q: "Can Vet Doctor AI analyze my animal's X-ray?",
        a: "Yes. The AI X-Ray Analyzer can analyze supported veterinary X-ray images and provide AI-assisted observations about possible abnormalities. X-ray results should be reviewed by a qualified veterinary professional."
      },
      {
        q: "What is the AI ECG/EKG Interpreter?",
        a: "The AI ECG/EKG Interpreter analyzes supported animal ECG recordings and provides AI-assisted information about cardiac rhythms and possible abnormalities. It is an informational tool and does not replace professional cardiac evaluation."
      },
      {
        q: "Can Vet Doctor AI analyze ultrasound images?",
        a: "Yes. The AI Ultrasound Analyzer can provide AI-assisted observations from supported veterinary ultrasound images. Professional veterinary interpretation is recommended for diagnosis and treatment decisions."
      },
      {
        q: "What is the AI Eye Health Checker?",
        a: "The AI Eye Health Checker analyzes uploaded photographs of an animal's eye and provides information about visible abnormalities that may require further veterinary evaluation."
      },
      {
        q: "What is the Parasite and Insect Detector?",
        a: "The Parasite and Insect Detector uses image analysis to help identify visible parasites and insects such as ticks, fleas, mites, and similar organisms."
      },
      {
        q: "What is the Prescription Analyzer?",
        a: "The Prescription Analyzer can help users understand information contained in a veterinary prescription or medication document, including medication names, instructions, dosage information, and other available details."
      },
      {
        q: "Can Vet Doctor AI recommend medication?",
        a: "Vet Doctor AI may provide general educational information about medications and veterinary conditions, but users should not start, stop, or change medication based solely on AI-generated information. Medication decisions should be discussed with a qualified veterinarian."
      },
      {
        q: "What is the Pet Health Records tool?",
        a: "Pet Health Records help users organize important information about an animal, such as health history, weight, vaccinations, medications, and other veterinary-care information."
      },
      {
        q: "What is the AI Breed Analyzer?",
        a: "The AI Breed Analyzer uses information and images provided by the user to provide an AI-assisted estimate of breed characteristics. Image-based breed identification is an estimate and does not replace genetic testing or official breed documentation."
      },
      {
        q: "What is the AI Grooming Plan?",
        a: "The AI Grooming Plan provides personalized grooming suggestions based on information such as the animal's species, breed, coat characteristics, age, and grooming needs."
      },
      {
        q: "What is the AI Training Coach?",
        a: "The AI Training Coach provides structured guidance for common animal-training goals, including obedience, potty training, leash training, barking, and other behavioral objectives."
      },
      {
        q: "What is the Pet Name Generator?",
        a: "The Pet Name Generator creates name suggestions based on information such as species, personality, gender, style, or other preferences provided by the user."
      },
      {
        q: "What is the Pet QR Code Generator?",
        a: "The Pet QR Code Generator allows users to create a QR code containing selected pet or owner information. The QR code can be used as a convenient way to access important information about a pet."
      },
      {
        q: "What is the Pet QR Code Scanner?",
        a: "The Pet QR Code Scanner allows users to scan supported pet QR codes and access the information associated with the code."
      },
      {
        q: "What is the Barcode Scanner?",
        a: "The Barcode Scanner can scan supported product barcodes and help users retrieve or understand available information about pet-related products."
      }
    ]
  },
  {
    category: "Image Analysis",
    questions: [
      {
        q: "What type of images should I upload?",
        a: "Upload clear, well-lit, high-quality images where the relevant area is easy to see. Avoid blurry, dark, distant, or heavily obstructed photographs."
      },
      {
        q: "Can one photograph confirm a disease?",
        a: "No. A photograph can provide useful visual information, but many veterinary conditions require physical examination, laboratory tests, diagnostic imaging, or other professional evaluation."
      },
      {
        q: "Why did my image analysis fail?",
        a: "Analysis may fail because an image is unclear, unsupported, too large, incorrectly formatted, or does not contain enough information for the selected tool. Try uploading a clearer image or contact support if the problem continues."
      }
    ]
  },
  {
    category: "Credits & Pricing",
    questions: [
      {
        q: "How does the Vet Doctor AI credit system work?",
        a: "Vet Doctor AI uses a prepaid credit system. Customers purchase credits in advance and use them when accessing eligible premium AI features."
      },
      {
        q: "What is one Vet Doctor AI credit?",
        a: "One credit provides one use of an eligible premium AI feature."
      },
      {
        q: "How much do Vet Doctor AI credits cost?",
        a: (
          <div className="overflow-x-auto rounded-lg border border-gray-100 mt-2">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2 text-left">Package</th>
                  <th className="p-2 text-left">Price</th>
                  <th className="p-2 text-left">Credits</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr><td className="p-2">Single Use</td><td className="p-2">$5</td><td className="p-2">1 credit</td></tr>
                <tr><td className="p-2">Starter</td><td className="p-2">$10</td><td className="p-2">6 credits</td></tr>
                <tr><td className="p-2">Standard</td><td className="p-2">$20</td><td className="p-2">16 credits</td></tr>
                <tr><td className="p-2">Professional</td><td className="p-2">$29</td><td className="p-2">50 credits</td></tr>
                <tr><td className="p-2">Premium</td><td className="p-2">$49</td><td className="p-2">100 credits</td></tr>
              </tbody>
            </table>
          </div>
        )
      },
      {
        q: "Can I use my credits across different AI features?",
        a: "Yes. Credits can be used across eligible premium Vet Doctor AI features."
      },
      {
        q: "Are Vet Doctor AI purchases subscriptions?",
        a: "No. Vet Doctor AI uses one-time prepaid credit purchases. There are no automatic recurring subscriptions or automatic renewals."
      },
      {
        q: "Do I need a subscription to use Vet Doctor AI?",
        a: "No. You do not need a recurring subscription. You can purchase a credit package when you need access to eligible premium features."
      },
      {
        q: "What happens when I use a premium feature?",
        a: "One credit is deducted when you use an eligible premium AI feature."
      }
    ]
  },
  {
    category: "Refunds",
    questions: [
      {
        q: "Can I request a refund?",
        a: "Yes. Customers can request a refund by contacting support@aivetdoctor.com."
      },
      {
        q: "How is my refund calculated?",
        a: "For credit purchases, the applicable refund amount is calculated based on the unused credits remaining in your account. Credits already used for premium AI features are deducted from the refundable amount."
      },
      {
        q: "How long does a refund take?",
        a: "Refund requests are reviewed and processed within approximately 3–7 business days after the request is received."
      },
      {
        q: "Are taxes or payment-related charges deducted from refunds?",
        a: "Where applicable, taxes or non-refundable payment-related charges may be deducted from the refund amount according to the applicable payment and refund terms."
      },
      {
        q: "What happens to my credits after a refund?",
        a: "When a refund is processed, the corresponding refunded credits will be removed from your Vet Doctor AI account."
      }
    ]
  },
  {
    category: "Veterinary Safety",
    questions: [
      {
        q: "Can Vet Doctor AI replace my veterinarian?",
        a: "No. Vet Doctor AI is an AI information and analysis platform. It does not replace a licensed veterinarian, physical examination, professional diagnosis, treatment, or emergency veterinary care."
      },
      {
        q: "What should I do if my animal has an emergency?",
        a: "Contact a veterinarian or emergency veterinary hospital immediately. Do not delay emergency veterinary care while waiting for an AI analysis."
      },
      {
        q: "What are signs that my animal may need emergency care?",
        a: "Potential emergency signs include severe breathing difficulty, uncontrolled bleeding, collapse, prolonged seizures, severe trauma, suspected poisoning, severe allergic reactions, heatstroke, inability to urinate, severe abdominal swelling, or sudden serious deterioration."
      },
      {
        q: "Can AI-generated veterinary information be wrong?",
        a: "Yes. AI-generated information may sometimes be incomplete, inaccurate, or inappropriate for an individual animal. Always consider the animal's complete clinical situation and consult a qualified veterinarian when appropriate."
      },
      {
        q: "Should I make treatment decisions based only on Vet Doctor AI?",
        a: "No. AI-generated information should be used as educational or supportive information and should not be the sole basis for diagnosis, medication, surgery, or other treatment decisions."
      }
    ]
  },
  {
    category: "Privacy & Security",
    questions: [
      {
        q: "Is my information secure?",
        a: "Vet Doctor AI takes reasonable measures to protect information submitted through the platform. Please review the Privacy Policy for detailed information about how information is collected, used, stored, and protected."
      },
      {
        q: "Can I upload my animal's medical information?",
        a: "Yes, where supported by the relevant feature. Users should only provide information necessary for the requested service and should avoid submitting unnecessary personal or sensitive information."
      },
      {
        q: "Does Vet Doctor AI store uploaded images?",
        a: "Data handling can vary depending on the specific feature and service. Please review the Privacy Policy for information about the collection, storage, processing, and deletion of submitted information."
      },
      {
        q: "How can I contact Vet Doctor AI?",
        a: "You can contact our support team at support@aivetdoctor.com for questions about your account, credits, payments, refunds, technical issues, or other platform-related matters."
      }
    ]
  },
  {
    category: "Technical",
    questions: [
      {
        q: "What devices can I use to access Vet Doctor AI?",
        a: "Vet Doctor AI is an online platform that can be accessed through compatible modern web browsers on supported computers, tablets, and mobile devices."
      },
      {
        q: "How long does an AI analysis take?",
        a: "Processing time varies depending on the feature, type of analysis, uploaded information, image size, and current system demand."
      },
      {
        q: "What should I do if I was charged but did not receive my analysis?",
        a: "First, check your account and refresh the page. If the issue continues, contact support@aivetdoctor.com with the relevant account and transaction information so our support team can investigate."
      },
      {
        q: "What should I do if my credits are not showing?",
        a: "Refresh your account and check your credit balance. If your purchased credits still do not appear, contact support@aivetdoctor.com with your transaction details."
      }
    ]
  },
  {
    category: "About Vet Doctor AI",
    questions: [
      {
        q: "Who created Vet Doctor AI?",
        a: "Vet Doctor AI was founded by Dr. Safdar Fareed Rabbani, DVM, M.Phil., with a focus on combining veterinary knowledge and artificial intelligence to make animal-health information more accessible."
      },
      {
        q: "Where is Vet Doctor AI based?",
        a: "Vet Doctor AI is operated by AI Veterinary Solutions Limited, with its registered address in Hong Kong."
      },
      {
        q: "Is Vet Doctor AI intended only for veterinarians?",
        a: "No. Vet Doctor AI is designed for a broad range of users, including pet owners, animal caregivers, farmers, veterinary students, veterinary professionals, and other people seeking animal-health information."
      },
      {
        q: "Is Vet Doctor AI intended only for dogs and cats?",
        a: "No. Different tools support different animal species. Users should check the individual feature for its supported species and intended use."
      },
      {
        q: "Can veterinary professionals use Vet Doctor AI?",
        a: "Yes. Veterinary professionals may use the platform as an AI-assisted informational and workflow-support tool. AI results should always be considered alongside professional clinical judgment and appropriate diagnostic procedures."
      }
    ]
  }
];

const FAQItem = ({ question, answer, isOpen, onClick }) => {
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden mb-3 bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
      <button
        className="w-full px-6 py-4 text-left flex justify-between items-center bg-white hover:bg-gray-50 transition-colors focus:outline-none"
        onClick={onClick}
      >
        <span className="font-semibold text-gray-800 text-lg pr-4">{question}</span>
        {isOpen ? <FaChevronUp className="text-indigo-600" /> : <FaChevronDown className="text-gray-400" />}
      </button>
      <div
        className={`px-6 text-gray-600 leading-relaxed bg-gray-50/50 transition-all duration-300 ease-in-out ${
          isOpen ? "max-h-96 py-4 opacity-100" : "max-h-0 py-0 opacity-0 bg-white"
        } overflow-hidden`}
      >
        {answer}
      </div>
    </div>
  );
};

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState({}); // Track open state per category
  const [searchTerm, setSearchTerm] = useState("");

  const toggleFAQ = (categoryIndex, questionIndex) => {
    const key = `${categoryIndex}-${questionIndex}`;
    setOpenIndex(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredFAQ = faqData.map(cat => ({
      ...cat,
      questions: cat.questions.filter(q => 
          q.q.toLowerCase().includes(searchTerm.toLowerCase()) || 
          (typeof q.a === 'string' && q.a.toLowerCase().includes(searchTerm.toLowerCase()))
      )
  })).filter(cat => cat.questions.length > 0);


  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
      <Navbar />

      <main className="flex-grow pt-10 px-4">
        <Helmet>
          <title>FAQ | AI Vet Doctor</title>
           <meta name="description" content="Frequently Asked Questions about AI Vet Doctor." />
           <link rel="canonical" href="https://aivetdoctor.com/faq" />
        </Helmet>
          {/* Header & Search */}
        <div className="max-w-3xl mx-auto text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-8"><T>How can we help?</T></h1>
            <div className="relative">
                <FaSearch className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                <input 
                    type="text" 
                    placeholder="Search for answers..." 
                    className="w-full pl-14 pr-6 py-4 rounded-full text-gray-800 bg-white border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#6c63ff]/20 focus:border-[#6c63ff] text-lg transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>

        <div className="max-w-3xl mx-auto pb-16">

          {filteredFAQ.length === 0 ? (
              <div className="text-center text-gray-500 py-12">
                  <p className="text-xl">No results found for "{searchTerm}"</p>
              </div>
          ) : (
            filteredFAQ.map((category, catIndex) => (
                <div key={catIndex} className="mb-12">
                <h2 className="text-2xl font-bold mb-6 text-gray-800 border-l-4 border-[#6c63ff] pl-4">
                    <T>{category.category}</T>
                </h2>
                <div className="space-y-1">
                    {category.questions.map((item, qIndex) => (
                    <FAQItem
                        key={qIndex}
                        question={<T>{item.q}</T>}
                        answer={typeof item.a === "string" ? <T>{item.a}</T> : item.a}
                        isOpen={!!openIndex[`${catIndex}-${qIndex}`]}
                        onClick={() => toggleFAQ(catIndex, qIndex)}
                    />
                    ))}
                </div>
                </div>
            ))
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FAQSection;
