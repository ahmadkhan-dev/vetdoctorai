import { jsPDF } from "jspdf";
import { triggerPaywall } from "../../utils/paywallBus";

// Shared utilities for AI tool pages.
export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "/api";
export const OPENAI_API_URL = `${API_BASE_URL}/ai/chat`;

export const fileToBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const formatResponseToHtml = (text) => {
  if (!text) return "";
  const body = text
    .replace(/####\s*(.+?)(?:\n|$)/g, '</p><h4 style="color:#1c1917;margin:18px 0 8px;">$1</h4><p style="margin:0 0 10px;">')
    .replace(/###\s*(.+?)(?:\n|$)/g, '</p><h3 style="color:#1c1917;margin:18px 0 8px;">$1</h3><p style="margin:0 0 10px;">')
    .replace(/##\s*(.+?)(?:\n|$)/g, '</p><h2 style="color:#1c1917;margin:18px 0 8px;">$1</h2><p style="margin:0 0 10px;">')
    // Numbered section headers the AI's own prompts ask for, e.g.
    // "1. **Possible Diagnostic Condition:** two options..." -- promoted to
    // a real section heading instead of leaving a bold run sitting
    // mid-paragraph with a second, redundant "1." bolded in front of it
    // (the old bug: the generic **bold** replace below ran first, then a
    // blanket /(\d+)\.\s/ replace re-bolded every number in the whole text,
    // including dosage figures like "2. 5mg", and wrapped it in its own
    // <strong>, so section titles rendered double-bolded with no visual
    // separation from the paragraph before them).
    .replace(
      /^[ \t]*(\d+)\.\s*\*\*(.+?)\*\*:?\s*/gm,
      '</p><h4 style="color:#1c1917;background:#fff1e6;margin:18px 0 8px;padding:8px 12px;border-radius:8px;border-left:4px solid #e87119;">$1. $2</h4><p style="margin:0 0 10px;">'
    )
    // Plain numbered lines with no bold title (other tools' prompts) --
    // just bold the number, anchored to the start of the line so a dosage
    // like "2.5mg" mid-sentence is never touched.
    .replace(/^[ \t]*(\d+)\.\s+/gm, "<strong>$1.</strong> ")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Bullet list lines (- item / * item) -> an indented bullet, not a
    // literal dash/asterisk left sitting in the middle of the text.
    .replace(/^[ \t]*[-*]\s+(.+)$/gm, '</p><div style="margin:4px 0 4px 18px;">&bull; $1</div><p style="margin:0 0 10px;">')
    .replace(/\n/g, "<br>");
  return `<p style="margin:0 0 10px;">${body}</p>`.replace(/<p[^>]*>\s*<\/p>/g, "");
};

// Resolves a "select a species, or Other + type your own" pair down to the
// value that should actually be used (in prompts, reports, etc.) instead of
// the literal, unhelpful word "other".
export const getEffectiveType = (value, otherValue) =>
  value === "other" && otherValue.trim() ? otherValue.trim() : value;

export const requireAuth = (navigate) => {
  if (!localStorage.getItem("user")) {
    navigate("/sign-up");
    return false;
  }
  return true;
};

// Gate used by every image-upload tool's dropzone -- checked BEFORE the
// native file picker opens (or a dropped file is accepted), not after the
// user has already picked a photo and pressed Analyze. Previously a user
// with no credits could upload and fill out the whole form only to hit the
// paywall on submit; this surfaces it at the very first click instead.
// Returns true if the upload may proceed, false if it opened the sign-up
// page or the paywall modal instead (caller should not continue).
export const requireCreditsForUpload = async (navigate) => {
  if (!requireAuth(navigate)) return false;
  const user = JSON.parse(localStorage.getItem("user") || "null");
  try {
    const res = await fetch(`${API_BASE_URL}/billing/my-subscription`, {
      headers: { "x-user-id": user.id },
    });
    const sub = await res.json();
    if (sub && sub.status === "active" && sub.credits_remaining > 0) return true;
  } catch (e) {
    // Fall through to the paywall below -- safer than silently letting an
    // upload through when we can't confirm the user actually has credits.
  }
  try {
    const plansRes = await fetch(`${API_BASE_URL}/billing/plans`);
    const plans = await plansRes.json();
    triggerPaywall(Array.isArray(plans) ? plans : [], window.location.pathname);
  } catch (e) {
    // If even the plans fetch fails, there's nothing useful left to show --
    // the Analyze button's own paywall check on submit remains as a backstop.
  }
  return false;
};

// Every AI tool call now costs a credit, so every one of them needs the
// logged-in user's id attached -- this is the one place that happens, so
// no tool can accidentally call the AI endpoint without it. Also sends the
// current page path as x-tool-name: several different tool pages share the
// same backend route (/api/ai/chat, /api/ai/gemini...), so the route alone
// can't tell "Text Diagnosis" apart from "Grooming Plan" on the My Usage
// page -- the page path can.
export const aiFetch = (body, url = OPENAI_API_URL) => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  return fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-tool-name": window.location.pathname,
      ...(user ? { "x-user-id": user.id } : {}),
    },
    body: JSON.stringify(body),
  });
};

// Turns the predictable markup formatResponseToHtml() produces back into
// flat {type, text}[] blocks a PDF writer can lay out -- heading / bullet /
// subheading (short bold lines like "Possible Diagnostic Condition:") /
// plain paragraph. Avoids html2canvas entirely so the PDF text stays
// selectable/searchable instead of being a blurry screenshot.
const parseResponseHtmlToBlocks = (html) => {
  if (!html) return [];
  let s = html;
  s = s.replace(/<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi, "\n\u0001H\u0001$1\n");
  s = s.replace(/<div[^>]*>\s*&bull;\s*([\s\S]*?)<\/div>/gi, "\n\u0001B\u0001$1\n");
  s = s.replace(/<strong>([\s\S]*?)<\/strong>/gi, "\u0002$1\u0002");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<[^>]+>/g, "");
  s = s
    .replace(/&bull;/g, "•")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  return s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith("\u0001H\u0001")) return { type: "heading", text: line.slice(2) };
      if (line.startsWith("\u0001B\u0001")) return { type: "bullet", text: line.slice(2).replace(new RegExp("\\u0002", "g"), "") };
      const hadBold = line.includes("\u0002");
      const plain = line.replace(new RegExp("\\u0002", "g"), "");
      // A short, bold-marked line (e.g. "1. Possible Diagnostic Condition:")
      // reads as a section subheading in these AI responses; long ones are
      // body text that merely contains a bold word or two.
      const type = hadBold && plain.length <= 90 ? "subheading" : "paragraph";
      return { type, text: plain };
    });
};

// Shared "Download PDF" for every AI tool result card -- same branded
// template (purple header, disclaimer footer, page numbers) used across the
// site's other PDF exports, built from structured text rather than a
// screenshot so the output stays small and the text stays selectable.
export const downloadResultAsPdf = ({ title, html, image }) => {
  const blocks = parseResponseHtmlToBlocks(html);
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pw = doc.internal.pageSize.getWidth();
  const ph = doc.internal.pageSize.getHeight();
  const mg = 42;
  const cw = pw - mg * 2;
  let y = mg;
  const need = (n) => {
    if (y + n > ph - mg) {
      doc.addPage();
      y = mg;
    }
  };

  doc.setFillColor(91, 33, 182);
  doc.rect(0, 0, pw, 86, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("AI Vet Doctor", mg, 38);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("aivetdoctor.com", mg, 56);
  doc.text(title || "AI Report", mg, 72);
  doc.setFontSize(9);
  doc.text("Generated: " + new Date().toLocaleString(), pw - mg, 38, { align: "right" });
  doc.text("Report ID: AIVD-" + Date.now().toString().slice(-8), pw - mg, 56, { align: "right" });
  y = 112;

  if (image) {
    try {
      const imgProps = doc.getImageProperties(image);
      const maxW = 220;
      const w = Math.min(maxW, imgProps.width);
      const h = (imgProps.height / imgProps.width) * w;
      need(h + 16);
      doc.addImage(image, imgProps.fileType || "JPEG", mg, y, w, h);
      y += h + 18;
    } catch (e) {
      // Not every "image" value (e.g. an SVG data URI) is embeddable --
      // skip it rather than fail the whole PDF export.
    }
  }

  blocks.forEach((b) => {
    if (b.type === "heading") {
      need(26);
      doc.setTextColor(91, 33, 182);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.splitTextToSize(b.text, cw).forEach((l) => {
        need(18);
        doc.text(l, mg, y);
        y += 17;
      });
      y += 4;
      return;
    }
    if (b.type === "subheading") {
      need(18);
      doc.setTextColor(74, 26, 107);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.splitTextToSize(b.text, cw).forEach((l) => {
        need(14);
        doc.text(l, mg, y);
        y += 14;
      });
      y += 2;
      return;
    }
    if (b.type === "bullet") {
      need(14);
      doc.setTextColor(40, 40, 40);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.splitTextToSize("• " + b.text, cw - 10).forEach((l, i) => {
        need(14);
        doc.text(l, mg + (i === 0 ? 0 : 10), y);
        y += 13;
      });
      return;
    }
    doc.setTextColor(40, 40, 40);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.splitTextToSize(b.text, cw).forEach((l) => {
      need(14);
      doc.text(l, mg, y);
      y += 13;
    });
    y += 4;
  });

  y += 10;
  need(80);
  const disclaimerLines = doc.splitTextToSize(
    "AI VETERINARY DISCLAIMER: This report is generated by an automated AI tool for educational and " +
      "informational purposes only. It is NOT a veterinary diagnosis and must not be used as the sole basis " +
      "for any treatment decision. Always confirm findings with a licensed veterinarian.",
    cw - 24
  );
  const boxH = disclaimerLines.length * 11 + 34;
  need(boxH);
  doc.setFillColor(255, 248, 236);
  doc.roundedRect(mg, y, cw, boxH, 6, 6, "F");
  doc.setTextColor(120, 80, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.text("VETERINARY DISCLAIMER", mg + 12, y + 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(90, 70, 0);
  let dy = y + 30;
  disclaimerLines.forEach((l) => {
    doc.text(l, mg + 12, dy);
    dy += 11;
  });

  const totalPages = doc.internal.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(229, 221, 245);
    doc.line(mg, ph - 30, pw - mg, ph - 30);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(120, 130, 135);
    doc.text("AI Vet Doctor — aivetdoctor.com", mg, ph - 16);
    doc.text("Page " + p + " of " + totalPages, pw - mg, ph - 16, { align: "right" });
  }

  const safeName = (title || "AI_Report").replace(/[^a-z0-9]+/gi, "_").replace(/^_+|_+$/g, "");
  doc.save(`${safeName}_${new Date().toISOString().slice(0, 10)}.pdf`);
};

export const buildJsonLd = ({ name, description, url, applicationCategory = "HealthApplication" }) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name,
  description,
  url,
  applicationCategory,
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: "AI Vet Doctor", url: "https://aivetdoctor.com" },
});
