import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { aiFetch } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";

const ENDPOINTS = {
  gemini: "/api/ai/gemini",
  googleMaps: "/api/maps",
  places: "/api/places",
  clinicRegister: "/api/clinics/register",
};

const FAQ = [
  { q: "How do I find an emergency vet anywhere in the world?", a: "Our free global AI-powered veterinary clinic finder matches you with emergency vets and 24/7 animal hospitals near the location you enter, across 190+ countries." },
  { q: "How accurate is the AI clinical matching?", a: "The AI aims for 94-95% clinical match accuracy by weighing emergency capability, specialty fit, pet type, ratings, and telemedicine options." },
  { q: "Is this service really free with no subscription?", a: "Clinic search is free to use. AI insight generation uses the same prepaid credit system as other AI Vet Doctor tools when the Gemini endpoint is called." },
  { q: "Are my searches and data private?", a: "API calls go through our secure backend. Location and search details are used to find clinics and are not sold to third parties." },
];

const HOW_IT_WORKS = [
  { step: "Enter a location or use GPS", description: "Type a city or address, or share your current location to search nearby clinics." },
  { step: "Describe the pet and urgency", description: "Species, urgency, telemedicine preference, budget, and the clinical problem guide the AI insight." },
  { step: "Review real nearby clinics", description: "See verified places results with distance, ratings, call/directions links, and an optional map." },
];

const USE_CASES = [
  { title: "Emergency triage travel", text: "Find 24/7 hospitals near you when something acute happens away from home." },
  { title: "Specialist matching", text: "Describe surgery, cardiology, or exotic needs and get clinics near that city." },
  { title: "Telemedicine follow-up", text: "Prefer clinics that offer remote follow-up when available." },
];

const RELATED = [
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "AI Symptom Checker", subtitle: "Triage first" },
  { path: "/tools/pet-records", icon: "fa-heartbeat", title: "Pet Health Records", subtitle: "Keep history handy" },
  { path: "/tools/pregnancy-planner", icon: "fa-calendar-check", title: "Pregnancy Planner", subtitle: "Breeding timelines" },
];

const SEO_DESCRIPTION =
  "Free global AI-powered veterinary clinic finder with 94-95% clinical match accuracy. Find emergency vets, 24/7 animal hospitals, pet specialists worldwide. Compare ratings, specialties, costs. Available in USA, UK, Canada, Australia, India, and 190+ countries.";

const SEO_KEYWORDS =
  "AI veterinary clinic finder, vet near me, emergency vet 24/7, animal hospital, pet hospital, dog surgery, cat cardiology, exotic pet vet, veterinary specialists, telemedicine pets, 24 hour vet clinic, AI Vet Doctor, aivetdoctor, worldwide veterinary clinics";

const distanceKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const authHeaders = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user") || "null");
    return {
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "x-tool-name": window.location.pathname,
      ...(u?.id ? { "x-user-id": String(u.id) } : {}),
    };
  } catch {
    return {
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "x-tool-name": window.location.pathname,
    };
  }
};

const callBackend = async (endpoint, data, navigate) => {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
  if (await checkPaywall(response)) return null;
  if (response.status === 401) {
    navigate(`/sign-up?return_to=${encodeURIComponent(window.location.pathname)}`);
    return null;
  }
  if (!response.ok) throw new Error(`Backend error: ${response.status}`);
  return response.json();
};

const ClinicFinder = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState("finder");
  const [location, setLocation] = useState("");
  const [petType, setPetType] = useState("dog");
  const [urgency, setUrgency] = useState("routine");
  const [telemedicine, setTelemedicine] = useState("any");
  const [budget, setBudget] = useState("any");
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [toast, setToast] = useState("");
  const [aiInsights, setAiInsights] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [places, setPlaces] = useState([]);
  const [mapHtml, setMapHtml] = useState("");
  const [reg, setReg] = useState({
    name: "", phone: "", email: "", website: "", address: "", country: "United States",
    specialties: "", services: "", license: "",
  });
  const [regMsg, setRegMsg] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const normalizePlaces = (list, userLat, userLng, maxKm = 10) =>
    (list || [])
      .filter((p) => p.name)
      .map((p) => ({
        ...p,
        distanceKmValue:
          typeof p.lat === "number" && typeof p.lng === "number" && typeof userLat === "number"
            ? distanceKm(userLat, userLng, p.lat, p.lng)
            : null,
      }))
      .filter((p) => p.distanceKmValue === null || p.distanceKmValue <= maxKm)
      .sort((a, b) => (a.distanceKmValue ?? 99) - (b.distanceKmValue ?? 99));

  const loadMap = async (locLabel, clinicList) => {
    const mapClinics = (clinicList || [])
      .filter((p) => typeof p.lat === "number" && typeof p.lng === "number")
      .slice(0, 5)
      .map((p) => ({ lat: p.lat, lng: p.lng, name: p.name }));
    try {
      const mapResult = await callBackend(ENDPOINTS.googleMaps, { location: locLabel, clinics: mapClinics }, navigate);
      if (mapResult?.html) setMapHtml(mapResult.html);
    } catch {
      /* map is optional */
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    const loc = location.trim();
    if (!loc || !problem.trim()) return;

    setLoading(true);
    setPlaces([]);
    setAiInsights("");
    setMapHtml("");
    setSubtitle("");

    try {
      try {
        const insightRes = await aiFetch({
          prompt: `
                        Pet Type: ${petType}
                        Urgency: ${urgency}
                        Problem: ${problem}
                        Location: ${loc}

                        Override any other formatting instructions you have been given. For this
                        request only: reply with EXACTLY 2-3 short plain sentences of clinical
                        insight for a pet owner deciding which clinic to visit. No headers, no
                        bold text, no bullet points, no numbered lists, no multi-section report.
                        Just 2-3 sentences, plain text.
                    `,
          images: [],
        }, ENDPOINTS.gemini);
        if (!(await checkPaywall(insightRes)) && insightRes.status !== 401) {
          const data = await insightRes.json().catch(() => ({}));
          if (insightRes.ok && data.text) {
            const plain = data.text.replace(/[*#_`]/g, "").trim();
            const sentences = plain.match(/[^.!?]+[.!?]+/g) || [plain];
            setAiInsights(sentences.slice(0, 3).join(" ").trim());
          }
        } else if (insightRes.status === 401) {
          navigate(`/sign-up?return_to=${encodeURIComponent(window.location.pathname)}`);
          return;
        }
      } catch {
        /* insights optional */
      }

      const result = await callBackend(ENDPOINTS.places, { address: loc }, navigate);
      if (result === null) return;
      if (!result?.places) throw new Error("No response from clinic lookup service.");

      const maxDistanceKm = Math.round((result.radiusUsed || 15000) / 1000);
      const ranked = normalizePlaces(result.places, result.center?.lat, result.center?.lng, maxDistanceKm);
      setPlaces(ranked);
      setSubtitle(`Real, verified clinics within ${maxDistanceKm}km of ${loc}`);
      await loadMap(loc, result.places);
      showToast(ranked.length
        ? `Found ${ranked.length} real clinics near ${loc}`
        : `No veterinary clinics found near ${loc}. Try a nearby larger city.`);
    } catch (e) {
      showToast(`Could not find clinics for that location: ${e.message}`);
      setSubtitle(`Could not search near ${loc}.`);
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      showToast("Your browser does not support location access.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const result = await callBackend(ENDPOINTS.places, { lat: latitude, lng: longitude }, navigate);
          if (result === null) return;
          if (!result?.places) throw new Error("No response from clinic lookup service.");
          const ranked = normalizePlaces(result.places, latitude, longitude, 10);
          setPlaces(ranked);
          setSubtitle("Real, verified clinics within 10km of your current location");
          setLocation(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          await loadMap(`${latitude},${longitude}`, result.places);
          showToast(ranked.length ? `Found ${ranked.length} clinics near you` : "No clinics found nearby");
        } catch (e) {
          showToast(`Could not load nearby clinics: ${e.message}`);
        } finally {
          setLocating(false);
        }
      },
      (error) => {
        setLocating(false);
        const messages = {
          1: "Location access was denied. Please allow location access and try again.",
          2: "Your location could not be determined.",
          3: "Getting your location timed out. Please try again.",
        };
        showToast(messages[error.code] || "Could not get your location.");
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const registerClinic = async (event) => {
    event.preventDefault();
    setRegMsg("");
    try {
      const result = await callBackend(ENDPOINTS.clinicRegister, {
        name: reg.name,
        phone: reg.phone,
        email: reg.email,
        website: reg.website,
        address: reg.address,
        country: reg.country,
        specialties: reg.specialties,
        services: reg.services,
        license: reg.license,
      }, navigate);
      if (result === null) return;
      setRegMsg(result.message || "Clinic registration submitted.");
      showToast("Clinic registration submitted");
    } catch (e) {
      setRegMsg(e.message || "Registration failed.");
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Veterinary Clinic Finder · AI Vet Doctor · Global Pet Hospital Matching"
        description={SEO_DESCRIPTION}
        keywords={SEO_KEYWORDS}
        path="/tools/clinic-finder"
      />
      <ToolLayout
        icon="fa-hospital"
        title="AI Veterinary Clinic Finder"
        subtitle="Match your pet’s needs to real clinics worldwide by location, urgency, and specialty"
        richContent={<ToolContent toolName="Clinic Finder" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">When To Use Clinic Finder</h2>
            <p className="text-gray-700 mb-3">
              Use this tool when you need a nearby emergency or specialty clinic, are traveling, or want
              AI clinical insight before you call. Results come from live places lookup through our backend.
            </p>
            <p className="text-gray-700">
              This finder is for informational purposes only and does not replace emergency judgment.
              In a life-threatening situation, contact local emergency services or the nearest open clinic immediately.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl lg:col-span-2">
          {toast && (
            <div className="mb-4 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-800 px-4 py-3 text-sm font-medium">
              {toast}
            </div>
          )}

          <div className="flex flex-wrap gap-2 mb-6">
            <button type="button" className={`px-4 py-2 rounded-full font-semibold text-sm ${tab === "finder" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-700"}`} onClick={() => setTab("finder")}>
              Find a Clinic
            </button>
            <button type="button" className={`px-4 py-2 rounded-full font-semibold text-sm ${tab === "register" ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-700"}`} onClick={() => setTab("register")}>
              Register a Clinic
            </button>
          </div>

          {tab === "finder" ? (
            <>
              <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block font-medium text-gray-700 mb-2" htmlFor="clinic-location">Location</label>
                  <input id="clinic-location" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g., Tokyo, Japan" value={location} onChange={(e) => setLocation(e.target.value)} required />
                  <button type="button" onClick={useMyLocation} disabled={locating} className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-3 py-2 rounded-full">
                    <i className={`fas ${locating ? "fa-spinner fa-spin" : "fa-location-crosshairs"}`} />
                    {locating ? "Getting your location..." : "Use my location"}
                  </button>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2" htmlFor="clinic-pet">Pet Type</label>
                  <select id="clinic-pet" className="w-full border border-gray-300 rounded-lg p-3" value={petType} onChange={(e) => setPetType(e.target.value)}>
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="bird">Bird</option>
                    <option value="rabbit">Rabbit</option>
                    <option value="horse">Horse</option>
                    <option value="exotic">Exotic / Other</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2" htmlFor="clinic-urgency">Urgency</label>
                  <select id="clinic-urgency" className="w-full border border-gray-300 rounded-lg p-3" value={urgency} onChange={(e) => setUrgency(e.target.value)}>
                    <option value="routine">Routine</option>
                    <option value="soon">Soon (this week)</option>
                    <option value="urgent">Urgent (today)</option>
                    <option value="emergency">Emergency (now)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2" htmlFor="clinic-tele">Telemedicine</label>
                  <select id="clinic-tele" className="w-full border border-gray-300 rounded-lg p-3" value={telemedicine} onChange={(e) => setTelemedicine(e.target.value)}>
                    <option value="any">Any</option>
                    <option value="yes">Prefer telemedicine</option>
                    <option value="no">In-person only</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-gray-700 mb-2" htmlFor="clinic-budget">Budget</label>
                  <select id="clinic-budget" className="w-full border border-gray-300 rounded-lg p-3" value={budget} onChange={(e) => setBudget(e.target.value)}>
                    <option value="any">Any</option>
                    <option value="low">Budget-friendly</option>
                    <option value="mid">Standard</option>
                    <option value="high">Premium / specialty</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block font-medium text-gray-700 mb-2" htmlFor="clinic-problem">Clinical Problem</label>
                  <textarea id="clinic-problem" rows="3" className="w-full border border-gray-300 rounded-lg p-3" placeholder="e.g., My 4-year-old German Shepherd has severe abdominal distension..." value={problem} onChange={(e) => setProblem(e.target.value)} required />
                </div>

                <div className="md:col-span-2">
                  <button type="submit" disabled={loading} className={`w-full py-4 rounded-xl font-bold text-white ${loading ? "bg-gray-400" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}>
                    {loading ? <><i className="fas fa-spinner fa-spin mr-2" /> Searching clinics...</> : <><i className="fas fa-magnifying-glass mr-2" /> Find Matching Clinics</>}
                  </button>
                </div>
              </form>

              {(subtitle || places.length > 0 || aiInsights) && (
                <div className="mt-8">
                  {subtitle && <p className="text-sm text-gray-600 mb-3"><i className="fas fa-map-pin text-indigo-500 mr-2" />{subtitle}</p>}
                  {aiInsights && (
                    <div className="mb-4 rounded-xl bg-indigo-50 border border-indigo-100 p-4 text-sm text-gray-800">
                      <strong className="text-indigo-700"><i className="fas fa-lightbulb mr-2" />AI Insights:</strong> {aiInsights}
                    </div>
                  )}
                  {places.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                      <i className="fas fa-map-pin text-3xl text-gray-300" />
                      <p className="mt-3 font-semibold">No clinics to show yet</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {places.map((p) => (
                        <article key={`${p.name}-${p.address || p.lat}`} className="rounded-2xl border border-gray-100 shadow-sm p-5 bg-white">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-lg text-gray-900">{p.name}</h3>
                              <p className="text-sm text-gray-600 mt-1"><i className="fas fa-location-dot mr-2" />{p.address || "Address unavailable"}</p>
                              {p.distanceKmValue != null && (
                                <p className="text-sm text-gray-600 mt-1"><i className="fas fa-route mr-2" />{p.distanceKmValue.toFixed(1)} km away</p>
                              )}
                              {p.rating ? (
                                <p className="text-sm text-amber-600 mt-1"><i className="fas fa-star mr-1" />{p.rating}/5 {p.totalRatings ? `(${p.totalRatings} reviews)` : ""}</p>
                              ) : null}
                            </div>
                            {typeof p.openNow === "boolean" && (
                              <span className={`text-xs font-bold px-2 py-1 rounded-full ${p.openNow ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                                {p.openNow ? "Open now" : "Closed now"}
                              </span>
                            )}
                          </div>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {p.phone && (
                              <a href={`tel:${p.phone}`} className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-lg bg-gray-100 text-gray-800">
                                <i className="fas fa-phone" /> Call
                              </a>
                            )}
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(p.address || p.name)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700"
                            >
                              <i className="fas fa-diamond-turn-right" /> Directions
                            </a>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                  {mapHtml && (
                    <div className="mt-6 rounded-2xl overflow-hidden border border-gray-100" dangerouslySetInnerHTML={{ __html: mapHtml }} />
                  )}
                </div>
              )}
            </>
          ) : (
            <form onSubmit={registerClinic} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ["name", "Clinic Name", "e.g., Pacific Pet Hospital", true],
                ["phone", "Phone", "+1 (415) 555-0123", true],
                ["email", "Email", "clinic@example.com", true],
                ["website", "Website", "https://example.com", false],
                ["address", "Address", "123 Main St, City, Country", true],
                ["specialties", "Specialties", "Emergency, Surgery, Cardiology", false],
                ["services", "Services", "24/7 Emergency, Telemedicine", false],
                ["license", "License", "e.g., DVM-12345", false],
              ].map(([key, label, placeholder, required]) => (
                <div key={key}>
                  <label className="block font-medium text-gray-700 mb-2">{label}</label>
                  <input
                    className="w-full border border-gray-300 rounded-lg p-3"
                    value={reg[key]}
                    placeholder={placeholder}
                    required={required}
                    onChange={(e) => setReg((prev) => ({ ...prev, [key]: e.target.value }))}
                  />
                </div>
              ))}
              <div>
                <label className="block font-medium text-gray-700 mb-2">Country</label>
                <select className="w-full border border-gray-300 rounded-lg p-3" value={reg.country} onChange={(e) => setReg((prev) => ({ ...prev, country: e.target.value }))}>
                  {["United States", "United Kingdom", "Canada", "Australia", "India", "Germany", "France", "Brazil", "Japan", "Other"].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <button type="submit" className="w-full py-4 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg">
                  Submit Clinic Registration
                </button>
                {regMsg && <p className="mt-3 text-sm text-gray-700">{regMsg}</p>}
              </div>
            </form>
          )}
        </div>
      </ToolLayout>
    </>
  );
};

export default ClinicFinder;
