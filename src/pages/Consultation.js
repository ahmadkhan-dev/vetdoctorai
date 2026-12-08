import React, { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { getConsultationAvailability, createConsultationBooking } from "../utils/api";

// Set once a business WhatsApp number is available -- e.g. "15551234567"
// (digits only, country code, no + or spaces). Until then the booking
// result panel falls back to an email contact link instead of a broken
// wa.me/ link with no number.
const SUPPORT_WHATSAPP_NUMBER = "";

const VET_NAME = "Dr. Sarah Mitchell";
const VET_CREDENTIAL = "Licensed Veterinarian · Small Animal & Livestock";

const VET_TZ = "America/New_York"; // vet's working timezone, 9am-5pm, 7 days a week
const TZ_OPTIONS = [
  { value: "auto", label: "Auto-detect" },
  { value: "America/New_York", label: "Eastern Time (US)" },
  { value: "America/Los_Angeles", label: "Pacific Time (US)" },
  { value: "Europe/London", label: "London" },
  { value: "Asia/Karachi", label: "Karachi" },
  { value: "Asia/Shanghai", label: "Shanghai" },
];

const PLATFORM_OPTIONS = [
  { value: "google-meet", label: "Google Meet (video call)" },
  { value: "whatsapp", label: "WhatsApp Video (low data)" },
  { value: "phone-call", label: "Phone Call (audio only, for low/no internet)" },
  { value: "other", label: "Other app (Telegram, Zoom, Skype, WeChat...)" },
];
const PLATFORM_NAMES = { "google-meet": "Google Meet", whatsapp: "WhatsApp Video", "phone-call": "Phone Call" };

const PLATFORM_HINTS = {
  "google-meet": "We’ll email you the Meet link once your request is confirmed — usually within 30 minutes.",
  whatsapp: "A vet needs to personally confirm availability for calls — expect confirmation within 30 minutes.",
  "phone-call": "Best for low or no internet. The vet will call your number directly at the confirmed time.",
  other: "We’ll review whether we can support this app for your call — expect confirmation within 30 minutes. If we can’t, we’ll suggest an alternative.",
};

const FAQS = [
  { q: "What happens after I submit a booking request?", a: "You'll see your request details on screen right away, and can message us directly on WhatsApp or email to confirm your slot and arrange payment. We aim to confirm every request within 30 minutes during business hours." },
  { q: "How do I pay?", a: "Online payment isn't live yet — for now, payment is arranged directly with our team via WhatsApp or bank transfer after you submit a request. Card payments are coming soon." },
  { q: "What platforms do you use for the call?", a: "Google Meet (best for web/video), WhatsApp Video (low data, mobile-friendly), or Phone Call (audio-only, for low or no internet areas)." },
  { q: "I live in a rural area with poor internet. Can I still book?", a: "Yes — choose WhatsApp Video or Phone Call at booking. Phone Call needs no internet at all; the vet calls your number directly at the confirmed time." },
  { q: "What if my preferred time is unavailable?", a: "Unavailable times are shown greyed out and can't be selected. If a conflict comes up after you submit a request, we'll offer the closest alternative time by email/WhatsApp for you to accept." },
  { q: "Is this available globally?", a: "Yes. Times are automatically converted to your local time zone, or you can pick one manually from the dropdown." },
  { q: "What are the consultation hours?", a: "9:00 AM – 5:00 PM US Eastern Time, 7 days a week." },
  { q: "Is this an emergency service?", a: "No. This is a paid consultation for advice and second opinions. For emergencies, contact a local emergency vet clinic immediately." },
  { q: "How much does it cost and how long is it?", a: "$30 USD for a 30-minute consultation." },
  { q: "Do you see livestock and farm animals?", a: "Yes — dairy farms, cattle, and other livestock are supported alongside individual pets." },
  { q: "Can I use an app that isn't listed, like Telegram, Zoom, or WeChat?", a: "Yes — choose “Other app” and tell us which one plus your handle or ID. We'll confirm within 30 minutes whether we can support it for your call, or suggest an alternative." },
  { q: "What is your cancellation and refund policy?", a: "Free rescheduling up to 24 hours before your slot. Cancellations inside 24 hours and no-shows are non-refundable. If we can't confirm your requested time at all, no payment will have been taken." },
];

function dateForOffset(base, offset) {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return d;
}

function getETInstant(dateObj, hourET) {
  const etDateStr = dateObj.toLocaleDateString("en-CA", { timeZone: VET_TZ });
  const guess = new Date(`${etDateStr}T${String(hourET).padStart(2, "0")}:00:00`);
  let candidate = guess;
  for (let tries = 0; tries < 4; tries++) {
    const wall = candidate.toLocaleString("en-US", { timeZone: VET_TZ, hour12: false, hour: "2-digit" });
    const wallHour = parseInt(wall, 10) % 24;
    const diff = hourET - wallHour;
    if (diff === 0) break;
    candidate = new Date(candidate.getTime() + diff * 3600000);
  }
  return candidate;
}

function validateEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
function validatePhone(v) { return /^\+?[0-9\s\-()]{7,}$/.test(v); }

const Consultation = () => {
  const today = useMemo(() => new Date(), []);
  const [selectedDayOffset, setSelectedDayOffset] = useState(0);
  const [selectedSlotHourET, setSelectedSlotHourET] = useState(null);
  const [bookedHoursET, setBookedHoursET] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [tzOverride, setTzOverride] = useState("auto");

  const [form, setForm] = useState({ name: "", email: "", pet: "", phone: "", platform: "google-meet", otherPlatform: "", notes: "" });
  const [ackBox, setAckBox] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);

  const [toast, setToast] = useState({ show: false, msg: "", error: false });
  const toastTimer = useRef(null);
  const [openFaq, setOpenFaq] = useState(null);

  // "Today" and the viewer's timezone are only knowable once this actually
  // runs in the visitor's own browser -- prerender.js renders this page
  // ahead of time in a headless Chrome with its own clock/timezone/locale,
  // so computing them unconditionally on first render produced different
  // day-pill dates and slot times between the prerendered HTML and the real
  // client's first paint. hydrateRoot() treats that as a mismatch, discards
  // the prerendered DOM, and rebuilds it client-side (React error #418) --
  // the booking flow still worked, but the prerendered content was wasted.
  // Gating the date/timezone-dependent parts behind a mounted flag keeps
  // first render identical on both sides; real values appear after hydration.
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const showToast = (msg, isError) => {
    setToast({ show: true, msg, error: !!isError });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast((t) => ({ ...t, show: false })), 3600);
  };

  const viewerTZ = tzOverride === "auto" ? Intl.DateTimeFormat().resolvedOptions().timeZone : tzOverride;
  const baseDate = dateForOffset(today, selectedDayOffset);
  const dateStrET = baseDate.toLocaleDateString("en-CA", { timeZone: VET_TZ });

  useEffect(() => {
    if (!mounted) return;
    let cancelled = false;
    setLoadingSlots(true);
    getConsultationAvailability(dateStrET)
      .then((res) => { if (!cancelled) setBookedHoursET(res.data.bookedHoursET || []); })
      .catch(() => { if (!cancelled) setBookedHoursET([]); })
      .finally(() => { if (!cancelled) setLoadingSlots(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateStrET, mounted]);

  const hours = useMemo(() => Array.from({ length: 8 }, (_, i) => 9 + i), []); // 9am-5pm ET

  const selectDay = (offset) => { setSelectedDayOffset(offset); setSelectedSlotHourET(null); };
  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter your name.";
    if (!validateEmail(form.email.trim())) next.email = "Please enter a valid email address.";
    if (!form.pet.trim()) next.pet = "Please tell us what animal(s) this is about.";
    if (!validatePhone(form.phone.trim())) next.phone = "Please enter a valid phone number, including country code.";
    if (form.notes.trim().length < 5) next.notes = "Please add a short description.";
    if (form.platform === "other" && form.otherPlatform.trim().length < 3) next.otherPlatform = "Please tell us which app and your handle/ID on it.";
    setErrors(next);
    if (selectedSlotHourET === null) { showToast("Please select a time slot first.", true); return false; }
    if (!ackBox) { showToast("Please confirm the consultation-scope checkbox.", true); return false; }
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const slotInstant = getETInstant(baseDate, selectedSlotHourET);
      const res = await createConsultationBooking({
        name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(),
        petType: form.pet.trim(), platform: form.platform,
        otherPlatformDetail: form.platform === "other" ? form.otherPlatform.trim() : null,
        notes: form.notes.trim(), slotUTC: slotInstant.toISOString(), timezone: viewerTZ,
      });

      const dayLabel = baseDate.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric", year: "numeric" });
      const timeLabel = slotInstant.toLocaleTimeString("en-US", { timeZone: viewerTZ, hour: "numeric", minute: "2-digit" });
      const platformLabel = form.platform === "other" ? form.otherPlatform.trim() : (PLATFORM_NAMES[form.platform] || form.platform);

      const waText = encodeURIComponent(
        `Hi! I just requested a vet consultation on AI Vet Doctor.\nName: ${form.name.trim()}\nRequested time: ${dayLabel}, ${timeLabel} (${viewerTZ})\nPlatform: ${platformLabel}\nBooking ID: ${res.data.id}`
      );
      const whatsappUrl = SUPPORT_WHATSAPP_NUMBER ? `https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${waText}` : null;

      setBookingResult({ id: res.data.id, email: form.email.trim(), dayLabel, timeLabel, viewerTZ, platformLabel, whatsappUrl, slotInstant });
    } catch (err) {
      const msg = err?.response?.data?.message || "Something went wrong. Please try again.";
      showToast(msg, true);
    } finally {
      setSubmitting(false);
    }
  };

  const downloadIcs = () => {
    const d = bookingResult;
    if (!d) return;
    const dtStart = d.slotInstant.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const endDate = new Date(d.slotInstant.getTime() + 30 * 60000);
    const dtEnd = endDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT",
      `DTSTART:${dtStart}`, `DTEND:${dtEnd}`,
      "SUMMARY:Vet Consultation (tentative) – AI Vet Doctor",
      `DESCRIPTION:Requested via aivetdoctor.com. Platform: ${d.platformLabel}. This time is not yet confirmed — we'll follow up shortly.`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "vet-consultation.ics";
    a.click();
  };

  const resetBooking = () => {
    setBookingResult(null);
    setSelectedSlotHourET(null);
    setForm({ name: "", email: "", pet: "", phone: "", platform: "google-meet", otherPlatform: "", notes: "" });
    setAckBox(false);
    setErrors({});
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
      <Navbar />
      <Helmet>
        <title>Online Vet Consultation | Book a Video Call | AI Vet Doctor</title>
        <meta name="description" content="Book a 30-minute online vet consultation at AI Vet Doctor. Pet health, livestock & dairy support via Google Meet, WhatsApp, or phone. Rural-friendly, worldwide." />
        <link rel="canonical" href="https://aivetdoctor.com/consultation" />
        <meta property="og:title" content="Online Vet Consultation — 30-min Video Call with a Licensed Vet" />
        <meta property="og:description" content="Global virtual veterinary care for pets & livestock. Supports Google Meet, WhatsApp, and phone calls for rural areas." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://aivetdoctor.com/consultation" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "VeterinaryCare", name: "AI Vet Doctor", url: "https://aivetdoctor.com",
          description: "Global online veterinary consultation for pets and livestock. 30-minute video, WhatsApp, or phone calls with a licensed veterinarian.",
          priceRange: "$30", areaServed: { "@type": "Place", name: "Worldwide" }, medicalSpecialty: "Veterinary",
          availableService: [{ "@type": "MedicalProcedure", name: "Video Consultation", description: "30-minute video call with a licensed veterinarian." }],
        })}</script>
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        })}</script>
      </Helmet>

      <main className="flex-grow pt-28 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Talk to a licensed vet about your case</h1>
            <p className="mt-3 text-gray-600 text-base">A 30-minute consultation to walk through symptoms, behavior, nutrition, or general questions about your pet or herd — by video, WhatsApp, or phone.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {/* LEFT: vet / service panel */}
            <div className="lg:sticky lg:top-24 bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              <div className="w-full aspect-[4/3] rounded-xl bg-gradient-to-br from-[#6c63ff] to-[#ff6584] flex items-center justify-center mb-4">
                <i className="fas fa-user-doctor text-white text-5xl opacity-90"></i>
              </div>
              <div className="text-lg font-bold text-gray-900">{VET_NAME}</div>
              <div className="text-sm text-gray-500 mb-4">{VET_CREDENTIAL}</div>

              <div className="flex items-baseline gap-2 py-4 border-t border-b border-gray-100 mb-4">
                <span className="text-3xl font-bold text-[#6c63ff]">$30</span>
                <span className="text-sm text-gray-500">/ 30-minute consultation</span>
              </div>

              <ul className="space-y-2 mb-5 text-sm text-gray-700">
                {["Symptom & behavior discussion", "General nutrition & care guidance", "Dairy farm & livestock consultations", "Rural-friendly: WhatsApp & phone supported"].map((li) => (
                  <li key={li} className="flex gap-2">
                    <i className="fas fa-circle text-[6px] text-[#ff6584] mt-2 flex-shrink-0"></i>
                    <span>{li}</span>
                  </li>
                ))}
              </ul>

              <div className="bg-red-50 border-l-4 border-red-400 text-red-800 text-xs rounded-r-lg p-3 mb-3">
                <strong className="block mb-1">Not for emergencies</strong>
                This consultation does not include diagnosis, prescription, or treatment, and is not a substitute for in-person or emergency veterinary care.
              </div>
              <div className="bg-amber-50 border-l-4 border-amber-400 text-amber-800 text-xs rounded-r-lg p-3 mb-3">
                <strong className="block mb-1">Payment</strong>
                Online payment is coming soon. For now, we arrange payment directly with you (WhatsApp / bank transfer) after your request is confirmed.
              </div>
              <div className="text-xs text-gray-400">Free rescheduling up to 24 hours before your slot. See cancellation policy in FAQs.</div>
            </div>

            {/* RIGHT: booking flow */}
            <div className="lg:col-span-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-6 md:p-8">
              {!bookingResult ? (
                <div>
                  <div className="text-xs font-semibold tracking-wide text-[#ff6584] mb-1">STEP 1 OF 2</div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">Choose a time</h2>
                  <p className="text-sm text-gray-500 mb-5">Times shown are converted to your local time zone.</p>

                  <div className="flex items-center justify-between flex-wrap gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 mb-6 text-sm">
                    <span>Showing times in <b className="text-gray-900">{mounted ? viewerTZ.replace("_", " ") : "your device's time zone"}</b></span>
                    <select className="text-sm border border-gray-300 rounded-md bg-white px-2 py-1.5" value={tzOverride} onChange={(e) => setTzOverride(e.target.value)}>
                      {TZ_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>

                  <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
                    {Array.from({ length: 7 }, (_, i) => {
                      const d = dateForOffset(today, i);
                      const active = i === selectedDayOffset;
                      return (
                        <button
                          key={i}
                          type="button"
                          onClick={() => selectDay(i)}
                          className={`flex-shrink-0 text-center px-3.5 py-2 rounded-lg border min-w-[54px] text-sm transition-colors ${active ? "bg-[#6c63ff] border-[#6c63ff] text-white" : "border-gray-200 hover:border-[#6c63ff] text-gray-700"}`}
                        >
                          <span className={`block text-[10px] mb-0.5 ${active ? "text-white/80" : "text-gray-400"}`}>{mounted ? d.toLocaleDateString(undefined, { weekday: "short" }) : " "}</span>
                          <span className="block font-bold">{mounted ? d.getDate() : " "}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2">
                    {!mounted || loadingSlots ? (
                      <div className="col-span-full text-sm text-gray-500">Checking availability&hellip;</div>
                    ) : hours.map((hourET) => {
                      const instant = getETInstant(baseDate, hourET);
                      const label = instant.toLocaleTimeString("en-US", { timeZone: viewerTZ, hour: "numeric", minute: "2-digit" });
                      const isBooked = bookedHoursET.includes(hourET);
                      const selected = selectedSlotHourET === hourET;
                      return (
                        <button
                          key={hourET}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setSelectedSlotHourET(hourET)}
                          className={`relative text-sm px-2 py-2.5 rounded-lg border transition-colors ${
                            selected ? "bg-[#6c63ff] border-[#6c63ff] text-white font-semibold" :
                            isBooked ? "bg-gray-50 border-gray-200 text-gray-300 line-through cursor-not-allowed" :
                            "border-gray-200 hover:border-[#6c63ff] text-gray-700"
                          }`}
                        >
                          {label}
                          {hourET === 10 && !isBooked && !selected && (
                            <span className="absolute -top-2 -right-1.5 bg-[#ff6584] text-white text-[8px] font-semibold px-1.5 py-0.5 rounded-full">Popular</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="text-xs text-[#6c63ff] min-h-[16px] mb-1">{mounted && bookedHoursET.length ? "Some times on this day are already booked and shown greyed out." : ""}</div>
                  <div className="text-xs text-gray-500 mb-6">Vet's hours: 9:00 AM &ndash; 5:00 PM, Eastern Time (US), 7 days a week.</div>

                  <div className="pt-6 border-t border-gray-100">
                    <div className="text-xs font-semibold tracking-wide text-[#ff6584] mb-1">STEP 2 OF 2</div>
                    <h2 className="text-xl font-bold text-gray-900 mb-5">Your details</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1.5">Your name <span className="text-[#ff6584]">*</span></label>
                        <input type="text" placeholder="e.g., Sarah Ahmed" value={form.name} onChange={(e) => setField("name", e.target.value)}
                          className={`w-full border rounded-lg p-3 text-sm ${errors.name ? "border-red-400" : "border-gray-300"}`} />
                        {errors.name && <div className="text-xs text-red-500 mt-1">{errors.name}</div>}
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1.5">Email <span className="text-[#ff6584]">*</span></label>
                        <input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setField("email", e.target.value)}
                          className={`w-full border rounded-lg p-3 text-sm ${errors.email ? "border-red-400" : "border-gray-300"}`} />
                        {errors.email && <div className="text-xs text-red-500 mt-1">{errors.email}</div>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1.5">Pet or herd type <span className="text-[#ff6584]">*</span></label>
                        <input type="text" placeholder="e.g., Dog — Golden Retriever, or Dairy herd (40 cows)" value={form.pet} onChange={(e) => setField("pet", e.target.value)}
                          className={`w-full border rounded-lg p-3 text-sm ${errors.pet ? "border-red-400" : "border-gray-300"}`} />
                        {errors.pet && <div className="text-xs text-red-500 mt-1">{errors.pet}</div>}
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 mb-1.5">Phone (with country code) <span className="text-[#ff6584]">*</span></label>
                        <input type="tel" placeholder="+1 555 0100" value={form.phone} onChange={(e) => setField("phone", e.target.value)}
                          className={`w-full border rounded-lg p-3 text-sm ${errors.phone ? "border-red-400" : "border-gray-300"}`} />
                        {errors.phone && <div className="text-xs text-red-500 mt-1">{errors.phone}</div>}
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-xs text-gray-500 mb-1.5">How would you like to connect? <span className="text-[#ff6584]">*</span></label>
                      <select value={form.platform} onChange={(e) => setField("platform", e.target.value)} className="w-full border border-gray-300 rounded-lg p-3 text-sm bg-white">
                        {PLATFORM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <div className="text-xs text-gray-500 mt-2 bg-gray-50 border-l-4 border-[#6c63ff] rounded-r-lg px-3 py-2">{PLATFORM_HINTS[form.platform]}</div>
                    </div>

                    {form.platform === "other" && (
                      <div className="mb-4">
                        <label className="block text-xs text-gray-500 mb-1.5">Which app, and your ID/handle on it? <span className="text-[#ff6584]">*</span></label>
                        <input type="text" placeholder="e.g., Telegram @username, or Zoom personal link" value={form.otherPlatform} onChange={(e) => setField("otherPlatform", e.target.value)}
                          className={`w-full border rounded-lg p-3 text-sm ${errors.otherPlatform ? "border-red-400" : "border-gray-300"}`} />
                        {errors.otherPlatform && <div className="text-xs text-red-500 mt-1">{errors.otherPlatform}</div>}
                      </div>
                    )}

                    <div className="mb-2">
                      <label className="block text-xs text-gray-500 mb-1.5">What would you like to discuss? <span className="text-[#ff6584]">*</span></label>
                      <textarea rows="3" placeholder="Briefly describe symptoms, behavior, or the question you'd like to cover. You can attach photos after booking." value={form.notes} onChange={(e) => setField("notes", e.target.value)}
                        className={`w-full border rounded-lg p-3 text-sm resize-y ${errors.notes ? "border-red-400" : "border-gray-300"}`} />
                      {errors.notes && <div className="text-xs text-red-500 mt-1">{errors.notes}</div>}
                    </div>

                    <label className="flex gap-2.5 items-start text-xs text-gray-500 my-5">
                      <input type="checkbox" checked={ackBox} onChange={(e) => setAckBox(e.target.checked)} className="mt-0.5" />
                      I understand this is a paid consultation only — not a diagnosis, treatment, or emergency service — and that emergencies require an in-person or emergency vet.
                    </label>

                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-[#6c63ff] to-[#ff6584] hover:opacity-90 transition disabled:opacity-60 flex items-center justify-center gap-2"
                    >
                      {submitting && <i className="fas fa-spinner fa-spin"></i>}
                      {submitting ? "Sending request…" : "Request Booking"}
                    </button>
                    <div className="text-center text-sm text-gray-500 mt-3">
                      {selectedSlotHourET === null ? "Select a time above to continue" : (
                        <>Requesting <b className="text-gray-900">
                          {mounted ? baseDate.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }) : ""}
                          {mounted ? `, ${getETInstant(baseDate, selectedSlotHourET).toLocaleTimeString("en-US", { timeZone: viewerTZ, hour: "numeric", minute: "2-digit" })}` : ""}
                        </b> &mdash; shown in <b className="text-gray-900">{mounted ? viewerTZ.replace("_", " ") : ""}</b></>
                      )}
                    </div>
                    <div className="text-center text-xs text-gray-400 mt-2">Free rescheduling up to 24h before your slot &middot; No-shows are non-refundable</div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-hourglass-half text-amber-500 text-2xl"></i>
                  </div>
                  <span className="inline-block text-xs font-semibold tracking-wide bg-amber-100 text-amber-700 px-3.5 py-1 rounded-full mb-4">Request received</span>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">We'll confirm your slot shortly</h3>
                  <p className="text-gray-600 text-sm max-w-md mx-auto">
                    Your request has been sent. We'll reach out within 30 minutes by email to <b className="text-gray-900">{bookingResult.email}</b> to confirm your time and arrange payment.
                  </p>
                  <div className="text-left bg-gray-50 border border-gray-200 rounded-xl p-5 my-5 text-sm max-w-md mx-auto space-y-1.5">
                    <div><b className="text-gray-900">Requested time:</b> {bookingResult.dayLabel}, {bookingResult.timeLabel}</div>
                    <div><b className="text-gray-900">Your time zone:</b> {bookingResult.viewerTZ.replace("_", " ")}</div>
                    <div><b className="text-gray-900">Platform:</b> {bookingResult.platformLabel}</div>
                    <div><b className="text-gray-900">Payment:</b> $30, collected via WhatsApp/bank transfer once confirmed</div>
                  </div>
                  <p className="text-xs text-gray-400 mb-5">Haven't heard back in 30 minutes? Contact support@aivetdoctor.com</p>
                  <div className="flex flex-wrap justify-center gap-3">
                    {bookingResult.whatsappUrl ? (
                      <a href={bookingResult.whatsappUrl} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 rounded-lg font-semibold text-sm text-white bg-[#25D366] hover:opacity-90">Message us on WhatsApp</a>
                    ) : (
                      <a href={`mailto:support@aivetdoctor.com?subject=${encodeURIComponent("Consultation request #" + bookingResult.id)}`} className="px-5 py-2.5 rounded-lg font-semibold text-sm text-[#6c63ff] border border-[#6c63ff] hover:bg-indigo-50">Email us</a>
                    )}
                    <button onClick={downloadIcs} className="px-5 py-2.5 rounded-lg font-semibold text-sm text-gray-700 border border-gray-300 hover:bg-gray-50">Add tentative time to calendar</button>
                    <button onClick={resetBooking} className="px-5 py-2.5 rounded-lg font-semibold text-sm text-gray-700 border border-gray-300 hover:bg-gray-50">Book another</button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* FAQ */}
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-3 border-b border-gray-200">Frequently asked questions</h2>
            <div className="space-y-2">
              {FAQS.map((item, i) => {
                const open = openFaq === i;
                return (
                  <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setOpenFaq(open ? null : i)}
                      className="w-full text-left px-5 py-4 font-semibold text-gray-900 flex justify-between items-center gap-4 hover:bg-gray-50"
                    >
                      {item.q}
                      <i className={`fas fa-plus text-[#ff6584] text-sm transition-transform flex-shrink-0 ${open ? "rotate-45" : ""}`}></i>
                    </button>
                    {open && <div className="px-5 pb-4 text-sm text-gray-600 leading-relaxed">{item.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {toast.show && (
        <div className={`fixed bottom-7 left-1/2 -translate-x-1/2 px-5 py-3 rounded-lg text-sm text-white shadow-xl z-50 max-w-[90%] text-center ${toast.error ? "bg-red-500" : "bg-gray-900"}`}>
          {toast.msg}
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Consultation;
