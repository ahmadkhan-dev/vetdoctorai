import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ToolSeo from "./_ToolSeo";
import ToolLayout, { ResponseCard } from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { requireAuth, aiFetch, fileToBase64, requireCreditsForUpload } from "./_toolHelpers";
import { checkPaywall } from "../../utils/paywallBus";
import "./GroomingPlan.css";

const OPT = {
  species: [
    ["dog", "🐶 Dog"],
    ["cat", "🐱 Cat"],
    ["rabbit", "🐰 Rabbit"],
    ["other", "✨ Other"],
  ],
  coat: [
    ["short", "Short hair"],
    ["medium", "Medium hair"],
    ["long", "Long hair"],
    ["double", "Double coat"],
    ["curly", "Curly / Wavy"],
    ["wire", "Wire / Rough"],
    ["hairless", "Hairless"],
    ["other", "Other / not sure"],
  ],
  age: [
    ["baby", "Puppy / Kitten"],
    ["adult", "Adult"],
    ["senior", "Senior (7+)"],
  ],
  skin: [
    ["normal", "Normal"],
    ["sensitive", "Sensitive"],
    ["allergy", "Allergy-prone"],
    ["dry", "Dry / flaky"],
    ["oily", "Oily"],
  ],
  life: [
    ["indoor", "Mostly indoor"],
    ["active", "Outdoor / active"],
    ["water", "Swims or muddy"],
  ],
  exp: [
    ["beginner", "Beginner (first time)"],
    ["some", "Some experience"],
    ["expert", "Experienced"],
  ],
  concerns: [
    ["matting", "Matting"],
    ["shedding", "Shedding"],
    ["ears", "Ear problems"],
    ["smell", "Odour"],
    ["tears", "Tear stains"],
    ["anxious", "Nervous at grooming"],
  ],
};

const BREEDS = {
  dog: {
    Poodle: "curly",
    "Golden Retriever": "double",
    "Labrador Retriever": "double",
    "German Shepherd": "double",
    "Siberian Husky": "double",
    Pomeranian: "double",
    "Shih Tzu": "long",
    Maltese: "long",
    "Yorkshire Terrier": "long",
    "Bichon Frise": "curly",
    Labradoodle: "curly",
    "Cocker Spaniel": "medium",
    "Border Collie": "medium",
    Beagle: "short",
    Pug: "short",
    "French Bulldog": "short",
    Chihuahua: "short",
    Dachshund: "short",
    Schnauzer: "wire",
    Xoloitzcuintli: "hairless",
    Rottweiler: "short",
    Boxer: "short",
    Doberman: "short",
    "Great Dane": "short",
    Dalmatian: "short",
    Bulldog: "short",
    "Basset Hound": "short",
    Greyhound: "short",
    Whippet: "short",
    "Staffordshire Bull Terrier": "short",
    "Jack Russell Terrier": "wire",
    "West Highland White Terrier": "wire",
    "Airedale Terrier": "wire",
    "Miniature Schnauzer": "wire",
    "English Springer Spaniel": "medium",
    "Cavalier King Charles Spaniel": "long",
    "Australian Shepherd": "double",
    "Bernese Mountain Dog": "double",
    Samoyed: "double",
    "Alaskan Malamute": "double",
    Akita: "double",
    "Shiba Inu": "double",
    Corgi: "double",
    "Chow Chow": "double",
    Newfoundland: "double",
    "Saint Bernard": "double",
    "Afghan Hound": "long",
    "Lhasa Apso": "long",
    Havanese: "long",
    Pekingese: "long",
    Papillon: "long",
    "Irish Setter": "long",
    Goldendoodle: "curly",
    Cockapoo: "curly",
    Cavapoo: "curly",
    "Portuguese Water Dog": "curly",
    "Chinese Crested": "hairless",
  },
  cat: {
    Persian: "long",
    "Maine Coon": "long",
    Ragdoll: "long",
    "Norwegian Forest Cat": "double",
    Siamese: "short",
    "British Shorthair": "short",
    Bengal: "short",
    "Domestic Shorthair": "short",
    Sphynx: "hairless",
    "American Shorthair": "short",
    Abyssinian: "short",
    Burmese: "short",
    "Russian Blue": "short",
    "Scottish Fold": "short",
    "Devon Rex": "short",
    "Cornish Rex": "short",
    Munchkin: "short",
    "Domestic Mediumhair": "medium",
    Birman: "long",
    Himalayan: "long",
    "Turkish Angora": "long",
    Siberian: "long",
    "Domestic Longhair": "long",
  },
  rabbit: {
    Angora: "long",
    Lionhead: "long",
    "Holland Lop": "medium",
    "Netherland Dwarf": "short",
    Rex: "short",
    "Mini Rex": "short",
    Dutch: "short",
    "Flemish Giant": "short",
    "Dwarf Hotot": "short",
    "Mini Lop": "medium",
    "English Lop": "medium",
    "Jersey Wooly": "long",
  },
  other: {},
};

const MODES = {
  plan: { name: "grooming plan", btn: "Generate grooming plan", focus: "" },
  nails: {
    name: "nail trimming guide",
    btn: "Generate nail trimming guide",
    focus: "safe nail or claw trimming at home",
  },
  teeth: {
    name: "teeth cleaning guide",
    btn: "Generate teeth cleaning guide",
    focus: "home dental care and teeth cleaning",
  },
  tail: {
    name: "tail cleaning guide",
    btn: "Generate tail cleaning guide",
    focus: "tail and rear-area hygiene and cleaning",
  },
};

const FAQ = [
  { q: "Can I upload a photo of my pet to get a grooming plan?", a: "Yes. Add a clear, well-lit photo and the AI looks at the visible coat length and condition, mats, tear stains and general grooming needs. A photo cannot diagnose a skin or health problem — see a veterinarian if you are worried." },
  { q: "How often should I groom my dog?", a: "It depends on the coat. Short-haired dogs usually need brushing once or twice a week, long and curly coats need brushing most days, and a professional groom every 4 to 12 weeks. Generate a plan for your dog's exact breed." },
  { q: "How often should I trim my pet's nails?", a: "Most dogs need a trim every 2 to 4 weeks, cats every 2 to 3 weeks and rabbits every 4 to 6 weeks. If you hear nails clicking on the floor, they are due." },
  { q: "Can I brush my pet's teeth at home?", a: "Yes. Dogs and cats benefit from brushing with pet toothpaste, ideally daily and at least three to four times a week. Never use human toothpaste. Rabbits should not be brushed; unlimited grass hay and yearly vet dental checks keep their teeth healthy." },
  { q: "Should I shave a double-coated dog in summer?", a: "No. The coat insulates against both heat and cold, and shaving can damage regrowth and increase sunburn risk. Regular de-shedding and brushing are safer." },
  { q: "Does this tool work for cats, rabbits and other pets?", a: "Yes. Select Cat, Rabbit or Other and type your pet's species. For exotic pets the plan stays cautious and recommends an exotic-pet veterinarian." },
  { q: "Is the grooming plan a veterinary diagnosis?", a: "No. It is AI-generated educational guidance. If you notice skin sores, ear discharge, bleeding nails, bad breath, lumps or a change in appetite, book a visit with a licensed veterinarian." },
];

const HOW_IT_WORKS = [
  { step: "Choose care type", description: "Full plan, or focused nail, teeth or tail cleaning guides." },
  { step: "Tell us about your pet", description: "Species, breed, optional photo, coat, age, skin, lifestyle and your experience." },
  { step: "Get a printable plan", description: "Schedule, step-by-step care, first-week routine, warning signs and a PDF download." },
];

const USE_CASES = [
  { title: "Full grooming plan", text: "Brushing, bathing, drying, ears, dental care, nails and professional groom intervals." },
  { title: "Nail trimming", text: "Find the quick, choose clippers, and know what to do if a nail bleeds." },
  { title: "Teeth cleaning", text: "Pet toothpaste technique for dogs and cats; hay-based care for rabbits." },
  { title: "Tail & rear hygiene", text: "Safe cleaning and signs of anal gland or skin problems to report to your vet." },
];

const RELATED = [
  { path: "/tools/breed-analysis", icon: "fa-dna", title: "Breed Analyzer", subtitle: "Identify your pet's breed" },
  { path: "/tools/training", icon: "fa-graduation-cap", title: "AI Training Coach", subtitle: "4-week training programs" },
  { path: "/tools/image-diagnosis", icon: "fa-camera", title: "AI Skin Analyzer", subtitle: "Skin photo assessment" },
];

const label = (key, value) => {
  const hit = OPT[key].find((o) => o[0] === value);
  return hit ? hit[1] : value;
};
const cap = (t) => (t ? t.charAt(0).toUpperCase() + t.slice(1) : "");
const esc = (t) =>
  String(t ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

function spName(s) {
  return s.species === "other"
    ? s.custom.trim() || "pet"
    : label("species", s.species).replace(/^\S+\s/, "").toLowerCase();
}

function li(items) {
  return (items || []).map((x) => `<li>${esc(x)}</li>`).join("");
}

function planToHtml(p, s, reportId) {
  const sm = p.summary || {};
  const disc =
    '<p style="margin-top:18px;font-size:0.85rem;color:#6b7280;border-top:1px solid #e8dfd4;padding-top:10px;">AI-generated educational guidance. It is not a veterinary diagnosis. Confirm any health concern with a licensed veterinarian.</p>';
  const photoBlock = p.photo_observations?.length
    ? `<h4 style="margin:16px 0 8px;">What the AI sees in the photo</h4><ul>${li(p.photo_observations)}</ul>`
    : "";

  if (s.mode !== "plan") {
    return `
      <p style="color:#6b7280;font-size:0.85rem;margin:0 0 12px;">${esc(cap(spName(s)))}${s.breed ? ` · ${esc(s.breed)}` : ""} · ${esc(label("exp", s.exp))} · Report ID ${esc(reportId)}</p>
      <p><strong>Difficulty:</strong> ${esc(sm.difficulty || "")} &nbsp;|&nbsp; <strong>How often:</strong> ${esc(sm.frequency || "")} &nbsp;|&nbsp; <strong>Time:</strong> ${esc(sm.time || "")}</p>
      ${photoBlock}
      <h4 style="margin:16px 0 8px;">What you need</h4><ul>${li(p.tools)}</ul>
      <h4 style="margin:16px 0 8px;">Step by step</h4><ol>${li(p.steps)}</ol>
      <h4 style="margin:16px 0 8px;">For your pet</h4><ul>${li(p.pet_specific)}</ul>
      <h4 style="margin:16px 0 8px;">Mistakes to avoid</h4><ul>${li(p.mistakes)}</ul>
      <h4 style="margin:16px 0 8px;color:#b42318;">When to see a veterinarian</h4><ul>${li(p.red_flags)}</ul>
      ${disc}`;
  }

  const rows = (p.schedule || [])
    .map(
      (r) =>
        `<tr><td><b>${esc(r.task)}</b></td><td>${esc(r.frequency)}</td><td>${esc(r.time)}</td><td>${esc(r.note)}</td></tr>`
    )
    .join("");
  const sections = (p.sections || [])
    .map(
      (sec) =>
        `<h4 style="margin:14px 0 6px;">${esc(sec.title)}</h4><ul>${li(sec.points)}</ul>`
    )
    .join("");

  return `
    <p style="color:#6b7280;font-size:0.85rem;margin:0 0 12px;">${esc(cap(spName(s)))} · ${esc(label("coat", s.coat))} · ${esc(label("exp", s.exp))} · Report ID ${esc(reportId)}</p>
    <p><strong>Difficulty:</strong> ${esc(sm.difficulty || "")} &nbsp;|&nbsp; <strong>Home time / week:</strong> ${esc(sm.weekly_time || "")} &nbsp;|&nbsp; <strong>Professional groom:</strong> ${esc(sm.pro_interval || "")}</p>
    ${photoBlock}
    <h4 style="margin:16px 0 8px;">Top priorities</h4><ul>${li(sm.priorities)}</ul>
    <h4 style="margin:16px 0 8px;">Schedule at a glance</h4>
    <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
      <thead><tr style="background:#e87119;color:#fff;"><th style="text-align:left;padding:8px;">Task</th><th style="text-align:left;padding:8px;">How often</th><th style="text-align:left;padding:8px;">Time</th><th style="text-align:left;padding:8px;">Note</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <h4 style="margin:16px 0 8px;">Step-by-step care</h4>
    ${sections}
    <h4 style="margin:16px 0 8px;color:#b42318;">When to see a veterinarian</h4><ul>${li(p.red_flags)}</ul>
    <h4 style="margin:16px 0 8px;">Your first week</h4><ul>${li(p.first_week)}</ul>
    <h4 style="margin:16px 0 8px;">Mistakes to avoid</h4><ul>${li(p.mistakes)}</ul>
    ${disc}`;
}

function parseAiJson(text) {
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

function demoPlan(s) {
  const C = {
    short: ["1-2x per week", "8-12 weeks", "Easy"],
    medium: ["3x per week", "6-8 weeks", "Moderate"],
    long: ["Daily", "4-6 weeks", "High"],
    double: ["3x per week (daily when shedding)", "8-12 weeks, never shave", "Moderate"],
    curly: ["3-4x per week", "4-8 weeks", "High"],
    wire: ["2x per week", "8-12 weeks (hand-stripping)", "Moderate"],
    hairless: ["Wipe-down weekly", "Skin check only", "Moderate"],
    other: ["2-3x per week", "6-10 weeks", "Moderate"],
  }[s.coat] || ["2-3x per week", "6-10 weeks", "Moderate"];

  const rabbit = s.species === "rabbit";
  const cat = s.species === "cat";
  const pet = spName(s);
  const bath = rabbit
    ? "Do not bathe. Spot-clean only."
    : cat
      ? "Only when needed, about every 6-8 weeks"
      : s.coat === "hairless"
        ? "Weekly gentle wash"
        : s.life !== "indoor"
          ? "Every 3-4 weeks"
          : "Every 4-6 weeks";
  const beginner = s.exp === "beginner";

  return {
    summary: {
      difficulty: C[2],
      weekly_time: beginner ? "60-75 min" : "40-60 min",
      pro_interval: C[1],
      priorities: [
        `Brush ${C[0].toLowerCase()} down to the skin.`,
        s.skin !== "normal"
          ? `Use gentle products for ${label("skin", s.skin).toLowerCase()} skin.`
          : "Check ears and skin weekly.",
        beginner
          ? "Build trust first: short, calm sessions with rewards."
          : "Keep a regular schedule.",
      ],
    },
    schedule: [
      { task: "Brushing + comb check", frequency: C[0], time: "10-15 min", note: "Reach the skin, check friction areas" },
      { task: "Ear check", frequency: "Weekly", time: "3 min", note: "Look and smell, no cotton swabs inside" },
      rabbit
        ? { task: "Teeth check", frequency: "Weekly", time: "2 min", note: "Hay daily, vet dental checks, no brushing" }
        : { task: "Teeth brushing", frequency: "Daily (min. 3-4x)", time: "2 min", note: `${pet} toothpaste only` },
      { task: "Bath", frequency: bath, time: "45-60 min", note: "Brush first, dry completely" },
      { task: "Nail trim", frequency: "Every 2-4 weeks", time: "10 min", note: "Tiny cuts, keep styptic powder ready" },
      { task: "Professional groom", frequency: C[1], time: "Salon visit", note: "Ask for the clip that suits the coat" },
    ],
    sections: [
      {
        title: "Brushing",
        points: [
          "Work in small sections in the direction of hair growth.",
          "Finish with a metal comb: if it glides to the skin, you are done.",
          "Spend extra time under the collar, behind the ears, armpits and groin.",
        ],
      },
      {
        title: "Bathing and drying",
        points: [
          "Always brush out tangles before the bath.",
          `Use only pH-balanced products made for ${pet}s.`,
          "Rinse until no suds remain, then dry completely down to the skin.",
        ],
      },
      {
        title: "Nails",
        points: [
          "Trim only the tip and avoid the quick.",
          "Stop if you see a dark dot in the cut surface of a dark nail.",
          "Reward after every paw.",
        ],
      },
      {
        title: "Ears",
        points: [
          "Look for redness, discharge, odour or head shaking each week.",
          "Wipe only the visible part with a vet-approved cleaner.",
          "Never push cotton swabs into the canal.",
        ],
      },
      rabbit
        ? {
            title: "Teeth",
            points: [
              "Do not brush rabbit teeth. Give unlimited hay and book yearly vet dental checks.",
            ],
          }
        : {
            title: "Teeth",
            points: [
              "Let your pet lick the paste first, then brush the outer surfaces in small circles.",
              "Never use human toothpaste.",
            ],
          },
    ],
    red_flags: [
      "Ear redness, bad smell, discharge or constant head shaking",
      "Scratching, bald patches, scabs or greasy flaky skin",
      "Mats pulling on skin, or any lump found while brushing",
      "A nail that keeps bleeding, or limping after a trim",
      "Bad breath with red or bleeding gums, or reluctance to eat",
    ],
    first_week: [
      "Day 1-2: let your pet sniff the tools. Treats only.",
      "Day 3: a 3-minute gentle brushing, then reward.",
      "Day 4-5: handle paws and ears, introduce toothpaste on your finger.",
      "Day 6-7: first full brushing with the comb check.",
    ],
    mistakes: [
      "Bathing before brushing",
      "Using human shampoo or toothpaste",
      "Cotton swabs in the ear canal",
      "Leaving the coat damp",
      "Cutting nails too short",
    ],
  };
}

function demoFocus(s) {
  const sp = s.species;
  const n = spName(s);
  const b = s.exp === "beginner";
  const caut =
    "Care differs a lot between species. Ask an exotic-pet veterinarian to show you the safe method first.";
  const pick = (o) => o[sp] || [caut];

  if (s.mode === "nails") {
    return {
      summary: {
        difficulty: b ? "Moderate" : "Easy",
        frequency:
          ({ dog: "Every 2-4 weeks", cat: "Every 2-3 weeks", rabbit: "Every 4-6 weeks" })[sp] ||
          "Check monthly",
        time: "10 min",
      },
      tools: [`Clippers made for ${n}s`, "Styptic powder or cornstarch", "Treats", "Good light"],
      steps: [
        "Let your pet sniff the clippers and give a treat.",
        "Hold one paw gently and press the toe pad so the nail extends.",
        "Find the quick: the pink area in light nails. In dark nails, cut tiny slices until you see a dark dot.",
        "Cut only the tip at a slight angle, a little at a time.",
        "Reward after each paw. If your pet gets stressed, stop and do two nails a day.",
      ],
      pet_specific: pick({
        dog: ["Check the dewclaws. They often grow long and curl into the skin."],
        cat: ["Press the paw so the claw extends and trim only the clear tip."],
        rabbit: [
          "Wrap your rabbit in a towel and support the back. Never hold a rabbit unsupported on its back.",
        ],
      }),
      mistakes: [
        "Cutting into the quick",
        "Using human clippers on thick nails",
        "Rushing a frightened pet",
        "Forgetting extra claws such as dewclaws",
      ],
      red_flags: [
        "Bleeding that will not stop with firm pressure and styptic powder",
        "A torn, split or ingrown nail",
        "Limping, swelling or licking a paw",
        "Nails curling into the pad",
      ],
    };
  }

  if (s.mode === "teeth" && sp === "rabbit") {
    return {
      summary: { difficulty: "Easy", frequency: "Daily hay, weekly mouth check", time: "3 min" },
      tools: ["Unlimited grass hay", "Safe chew toys (untreated wood)", "Good light"],
      steps: [
        "Do not brush rabbit teeth. They grow all the time and wear down by chewing.",
        "Give unlimited grass hay every day. It is the main way to keep teeth worn.",
        "Each week, watch your rabbit eat and check the front teeth for overgrowth or uneven length.",
        "Check the chin and cheeks for wetness and feel the jaw for lumps.",
        "Book a vet dental check at least once a year.",
      ],
      pet_specific: [
        "Back teeth cannot be seen at home. Only a vet can examine them.",
        "Never trim the teeth yourself.",
      ],
      mistakes: [
        "Feeding mostly pellets or treats instead of hay",
        "Trying to brush or clip the teeth",
        "Waiting when eating slows",
      ],
      red_flags: [
        "Eating less or dropping food (see a vet the same day)",
        "Drooling or a wet chin",
        "Weight loss or smaller droppings",
        "Swelling along the jaw",
        "Long or crooked front teeth",
      ],
    };
  }

  if (s.mode === "teeth") {
    return {
      summary: {
        difficulty: b ? "Moderate" : "Easy",
        frequency: "Daily, minimum 3-4 times per week",
        time: "2 min",
      },
      tools: [
        `Toothpaste made for ${n}s (never human)`,
        "Finger brush or soft pet toothbrush",
        "Treats",
        "Dental chews approved by the Veterinary Oral Health Council (optional)",
      ],
      steps: [
        "Let your pet lick the pet toothpaste from your finger.",
        "Add the finger brush or a soft pet toothbrush when your pet is comfortable.",
        "Lift the lip and brush the outer surfaces in small circles, focusing on the gum line.",
        "Start with 20-30 seconds and build up to about 2 minutes.",
        "Reward and finish with play.",
      ],
      pet_specific: pick({
        dog: ["Small breeds often get tartar earlier, so a yearly dental check matters."],
        cat: ["Cats hide dental pain. Go slowly and try a poultry-flavoured paste."],
      }),
      mistakes: [
        "Using human toothpaste",
        "Forcing the mouth open",
        "Skipping the gum line",
        "Relying on chews alone",
      ],
      red_flags: [
        "Very bad breath",
        "Red, swollen or bleeding gums",
        "Drooling, pawing at the mouth or dropping food",
        "Loose, broken or discoloured teeth",
        "Swelling of the face",
      ],
    };
  }

  return {
    summary: {
      difficulty: b ? "Moderate" : "Easy",
      frequency: "Check weekly, clean as needed",
      time: "5-10 min",
    },
    tools: [
      "Warm damp cloth or pet-safe wipes",
      "Blunt-nosed scissors (optional)",
      "Soft brush or comb",
      "Towel and treats",
    ],
    steps: [
      "Check the tail and rear area for dirt, matting, sores or parasites.",
      "Gently lift the tail and look at the skin underneath.",
      "Trim long hair around the tail base only if you can see the skin clearly, or ask a groomer.",
      "Clean with a warm damp cloth or pet-safe wipe, wiping away from the body.",
      "Dry thoroughly and brush the tail gently from the tip upward.",
      "Reward your pet and repeat the check every week.",
    ],
    pet_specific: pick({
      dog: [
        "Scooting, licking or a smell near the rear can mean anal gland trouble. See your vet and do not squeeze the glands yourself.",
      ],
      cat: ["A greasy, waxy patch at the tail base can be a skin problem. Ask your vet."],
      rabbit: [
        "A dirty bottom in a rabbit is a medical warning sign, not just grooming. Contact a vet the same day because of the flystrike risk.",
      ],
    }),
    mistakes: [
      "Pulling or twisting the tail",
      "Using scented or alcohol wipes",
      "Cutting hair close to the skin with sharp scissors",
      "Ignoring repeated soiling, which can point to diarrhoea or skin disease",
    ],
    red_flags: [
      "Sores, bald patches or scabs on or under the tail",
      "Blood, pus or a strong smell",
      "Diarrhoea stuck to the fur or repeated soiling",
      "Pain when the tail is touched",
      "Maggots or crawling insects (emergency)",
    ],
  };
}

const ChipGroup = ({ options, value, onChange, multiple }) => (
  <div className={`gr-chips${options === OPT.species ? " gr-species" : ""}`}>
    {options.map(([v, l]) => {
      const on = multiple ? value.includes(v) : value === v;
      return (
        <label key={v} className={`gr-chip${on ? " is-on" : ""}`}>
          <input
            type={multiple ? "checkbox" : "radio"}
            checked={on}
            onChange={() => {
              if (multiple) {
                onChange(on ? value.filter((x) => x !== v) : [...value, v]);
              } else {
                onChange(v);
              }
            }}
          />
          {l}
        </label>
      );
    })}
  </div>
);

const GroomingPlan = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState("plan");
  const [species, setSpecies] = useState("dog");
  const [custom, setCustom] = useState("");
  const [breed, setBreed] = useState("");
  const [coat, setCoat] = useState("short");
  const [coatHint, setCoatHint] = useState("");
  const [age, setAge] = useState("adult");
  const [skin, setSkin] = useState("normal");
  const [life, setLife] = useState("indoor");
  const [exp, setExp] = useState("beginner");
  const [concerns, setConcerns] = useState([]);
  const [notes, setNotes] = useState("");
  const [photo, setPhoto] = useState(null);
  const [photoErr, setPhotoErr] = useState("");
  const [breedErr, setBreedErr] = useState("");
  const [customErr, setCustomErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const breedList = useMemo(() => Object.keys(BREEDS[species] || {}), [species]);
  const valid = species === "other" ? custom.trim().length >= 2 : breed.trim().length >= 2;
  const meter = Math.round(
    ([valid, notes.trim(), concerns.length, 1, 1, 1, 1, 1].filter(Boolean).length / 8) * 100
  );

  const collect = () => ({
    species,
    breed: breed.trim(),
    coat,
    age,
    skin,
    life,
    exp,
    concerns,
    notes: notes.trim(),
    custom: custom.trim(),
    mode,
  });

  const onBreedChange = (val) => {
    setBreed(val);
    setBreedErr("");
    const hit = Object.keys(BREEDS[species] || {}).find(
      (b) => b.toLowerCase() === val.trim().toLowerCase()
    );
    if (hit) {
      setCoat(BREEDS[species][hit]);
      setCoatHint("(set from breed, change if needed)");
    }
  };

  const onSpeciesChange = (v) => {
    setSpecies(v);
    setCoatHint("");
    setBreedErr("");
    setCustomErr("");
  };

  const clearPhoto = () => {
    setPhoto(null);
    setPhotoErr("");
  };

  const handlePhoto = async (file) => {
    if (!file) return;
    setPhotoErr("");
    if (!/^image\//.test(file.type)) {
      setPhotoErr("Please choose an image file (JPG or PNG).");
      return;
    }
    if (file.size > 20 * 1048576) {
      setPhotoErr("That photo is too large. Choose one under 20 MB.");
      return;
    }
    const ok = await requireCreditsForUpload(navigate);
    if (!ok) return;
    try {
      const url = await fileToBase64(file);
      setPhoto({ url, file });
    } catch {
      setPhotoErr("We could not read that image. Try a JPG or PNG.");
    }
  };

  const resetForm = () => {
    setMode("plan");
    setSpecies("dog");
    setCustom("");
    setBreed("");
    setCoat("short");
    setCoatHint("");
    setAge("adult");
    setSkin("normal");
    setLife("indoor");
    setExp("beginner");
    setConcerns([]);
    setNotes("");
    clearPhoto();
    setResult(null);
    setBreedErr("");
    setCustomErr("");
  };

  const buildPrompt = (s) => {
    const photoClause = photo
      ? `
A photo of the pet is attached. Look at it and add one extra key to the JSON: "photo_observations": an array of 3-6 short plain sentences about what is visible and relevant to grooming (coat length and condition, tangles or mats, tear stains, dirt, nails or ears only if clearly visible, general grooming needs). Use the photo to make the plan more specific. Do not diagnose disease. If the photo is blurry, return ["The photo is not clear enough to assess. Please upload a sharper, well-lit photo."].`
      : "";

    if (s.mode !== "plan") {
      const m = MODES[s.mode];
      return `You are a veterinary grooming specialist writing a client-facing ${m.name} for AI Vet Doctor.
Pet: ${spName(s)}, breed ${s.breed || "not specified"}, age ${label("age", s.age)}, coat ${label("coat", s.coat)}, skin ${label("skin", s.skin)}, owner experience ${label("exp", s.exp)}, concerns: ${s.concerns.join(", ") || "none"}, notes: ${s.notes || "none"}.
Focus: ${m.focus}.
Return ONLY valid JSON: {"summary":{"difficulty":"","frequency":"","time":""},"tools":[""],"steps":[""],"pet_specific":[""],"mistakes":[""],"red_flags":[""]}
Rules: be specific to this species and breed; if this care is not needed or not safe for the species (for example brushing rabbit teeth), say so and give the safe alternative; plain short sentences; no drug doses; match depth to owner experience; red flags must say when to see a veterinarian; for exotic species recommend an exotic-pet veterinarian.${photoClause}`;
    }

    return `You are a veterinary grooming specialist writing a client-facing plan for AI Vet Doctor.
Pet: ${spName(s)}, breed ${s.breed || "not specified"}, coat ${label("coat", s.coat)}, age ${label("age", s.age)}, skin ${label("skin", s.skin)}, lifestyle ${label("life", s.life)}, owner experience ${label("exp", s.exp)}, concerns: ${s.concerns.join(", ") || "none"}, notes: ${s.notes || "none"}.
Return ONLY valid JSON: {"summary":{"difficulty":"","weekly_time":"","pro_interval":"","priorities":["","",""]},
"schedule":[{"task":"","frequency":"","time":"","note":""}],
"sections":[{"title":"Brushing|Bathing and drying|Nails|Ears|Teeth","points":[""]}],
"red_flags":[""],"first_week":[""],"mistakes":[""]}
Rules: be specific to the breed and coat; short plain sentences; no drug doses; dog/cat-safe products only; ear plucking only if vet or groomer advises; red flags must say when to see a veterinarian; match depth to owner experience; if the species is unusual or exotic, keep advice cautious and recommend an exotic-pet veterinarian.${photoClause}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!valid) {
      if (species === "other") {
        setCustomErr("Tell us what kind of pet it is.");
        return;
      }
      setBreedErr("Enter your pet's breed to continue.");
      return;
    }
    if (!requireAuth(navigate)) return;

    const s = collect();
    setLoading(true);
    setResult(null);
    const rid = `AIVD-${Math.floor(10000000 + Math.random() * 89999999)}`;

    try {
      const content = [{ type: "text", text: buildPrompt(s) }];
      if (photo?.file) {
        const url = await fileToBase64(photo.file);
        content.push({ type: "image_url", image_url: { url } });
      }

      const response = await aiFetch({
        messages: [{ role: "user", content }],
        max_tokens: 2000,
        temperature: 0.4,
      });
      if (await checkPaywall(response)) {
        setLoading(false);
        return;
      }
      if (response.status === 401) {
        navigate("/sign-up");
        return;
      }

      let plan = null;
      if (response.ok) {
        const data = await response.json().catch(() => ({}));
        plan = parseAiJson(data.choices?.[0]?.message?.content);
      }
      if (!plan || (s.mode === "plan" ? !plan.schedule : !plan.steps)) {
        plan = s.mode === "plan" ? demoPlan(s) : demoFocus(s);
        if (photo) {
          plan.photo_observations = [
            "Photo analysis was unavailable, so this plan is based on your form answers.",
          ];
        }
      }
      if (s.species === "other" && s.mode === "plan") {
        plan.summary = plan.summary || {};
        plan.summary.priorities = [
          ...(plan.summary.priorities || []),
          "Care differs widely between species. Confirm this plan with an exotic-pet veterinarian.",
        ];
      }
      setResult(planToHtml(plan, s, rid));
    } catch (err) {
      console.error(err);
      setResult("<p style='color:#e53e3e;'>We could not create the plan. Check your connection and try again.</p>");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ToolSeo
        title="AI Pet Grooming: Free Dog, Cat & Rabbit Grooming Plan with Photo Analysis"
        description="Free AI pet grooming tool: upload a pet photo or enter the breed. Get a breed-specific grooming schedule, nail trimming, teeth cleaning and tail cleaning guide. Download your plan as a PDF."
        keywords="AI pet grooming, dog grooming schedule, cat grooming guide, rabbit grooming, nail trimming, dog teeth cleaning, tail cleaning, grooming plan PDF"
        path="/tools/grooming"
      />
      <ToolLayout
        icon="fa-scissors"
        title="AI Pet Grooming"
        subtitle="Free grooming plans for dogs, cats and rabbits — upload a photo or enter details, then download a PDF"
        richContent={
          <ToolContent
            toolName="AI Pet Grooming"
            howItWorks={HOW_IT_WORKS}
            useCases={USE_CASES}
            faq={FAQ}
            related={RELATED}
          />
        }
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">About AI Pet Grooming</h2>
            <p className="text-gray-700 mb-3">
              Enter your pet&apos;s breed, coat type, age, skin condition, lifestyle and your
              grooming experience, and the AI builds a personalised schedule: how often to brush,
              bathe, trim nails, clean teeth, check ears and clean the tail, plus a first-week
              routine and clear warning signs for when to see a veterinarian.
            </p>
            <p className="text-gray-700">
              Choose Full plan, Nail trimming, Teeth cleaning or Tail cleaning. Short coats need
              weekly brushing; long and curly coats need frequent brushing; double coats should
              never be shaved. Educational guidance only — not a veterinary diagnosis.
            </p>
          </>
        }
      >
        <div className="feature-card groom-tool bg-white p-6 md:p-8 rounded-2xl shadow-xl">
          <h3 className="text-xl font-bold mb-3">
            <i className="fas fa-cut mr-2 text-indigo-600"></i> Tell Us About Your Pet
          </h3>

          <nav className="gr-tabs" role="tablist" aria-label="Care type">
            {[
              ["plan", "Full plan"],
              ["nails", "Nail trimming"],
              ["teeth", "Teeth cleaning"],
              ["tail", "Tail cleaning"],
            ].map(([id, title]) => (
              <button
                key={id}
                type="button"
                role="tab"
                className={`gr-tab${mode === id ? " is-on" : ""}`}
                aria-selected={mode === id}
                onClick={() => {
                  setMode(id);
                  setResult(null);
                }}
              >
                {title}
              </button>
            ))}
          </nav>

          <form onSubmit={handleSubmit} noValidate>
            <fieldset>
              <legend>Pet type</legend>
              <ChipGroup options={OPT.species} value={species} onChange={onSpeciesChange} />
            </fieldset>

            {species === "other" ? (
              <div className="gr-field">
                <label className="gr-label" htmlFor="gr-custom">What kind of pet is it?</label>
                <input
                  id="gr-custom"
                  type="text"
                  className="w-full border border-gray-300 rounded-lg p-3"
                  maxLength={40}
                  value={custom}
                  onChange={(e) => {
                    setCustom(e.target.value);
                    setCustomErr("");
                  }}
                  placeholder="e.g., Guinea pig, Ferret, Horse, Parrot"
                />
                {customErr ? <div className="gr-err">{customErr}</div> : null}
              </div>
            ) : null}

            <div className="gr-field input-group">
              <label className="gr-label" htmlFor="gr-breed">
                {species === "other" ? (
                  <>Breed or variety <span className="gr-hint">(optional)</span></>
                ) : (
                  "Breed"
                )}
              </label>
              <input
                id="gr-breed"
                type="text"
                list="gr-breeds"
                className="w-full border border-gray-300 rounded-lg p-3"
                value={breed}
                onChange={(e) => onBreedChange(e.target.value)}
                placeholder="e.g., Golden Retriever, Persian Cat"
              />
              <datalist id="gr-breeds">
                {breedList.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
              {breedErr ? <div className="gr-err">{breedErr}</div> : null}
            </div>

            <fieldset>
              <legend>
                Pet photo <span className="gr-hint">(optional)</span>
              </legend>
              <div className="gr-up">
                <label className="gr-up-btn">
                  Upload or take a photo
                  <input
                    className="gr-sr"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      handlePhoto(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                {photo ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <img className="gr-thumb" src={photo.url} alt="Your pet photo preview" />
                    <button type="button" className="gr-sec" onClick={clearPhoto}>Remove</button>
                  </div>
                ) : null}
              </div>
              {photoErr ? <div className="gr-err">{photoErr}</div> : null}
            </fieldset>

            <fieldset>
              <legend>
                Coat type {coatHint ? <span className="gr-hint">{coatHint}</span> : null}
              </legend>
              <ChipGroup options={OPT.coat} value={coat} onChange={setCoat} />
            </fieldset>
            <fieldset>
              <legend>Age</legend>
              <ChipGroup options={OPT.age} value={age} onChange={setAge} />
            </fieldset>
            <fieldset>
              <legend>Skin</legend>
              <ChipGroup options={OPT.skin} value={skin} onChange={setSkin} />
            </fieldset>
            <fieldset>
              <legend>Lifestyle</legend>
              <ChipGroup options={OPT.life} value={life} onChange={setLife} />
            </fieldset>
            <fieldset>
              <legend>Your grooming experience</legend>
              <ChipGroup options={OPT.exp} value={exp} onChange={setExp} />
            </fieldset>
            <fieldset>
              <legend>
                Main concerns <span className="gr-hint">(optional)</span>
              </legend>
              <ChipGroup options={OPT.concerns} value={concerns} onChange={setConcerns} multiple />
            </fieldset>

            <div className="gr-field input-group">
              <label className="gr-label" htmlFor="gr-notes">
                Anything else? <span className="gr-hint">(optional)</span>
              </label>
              <textarea
                id="gr-notes"
                rows={3}
                maxLength={300}
                className="w-full border border-gray-300 rounded-lg p-3"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., hates the dryer, recent skin rash, groomed every month"
              />
            </div>

            <div className="gr-meter" aria-hidden="true">
              <i style={{ width: `${meter}%` }} />
            </div>

            <button
              className={`w-full mt-2 py-4 rounded-xl font-bold text-white transition ${loading || !valid ? "bg-gray-400 cursor-not-allowed" : "bg-indigo-600 hover:bg-indigo-700 shadow-lg"}`}
              type="submit"
              disabled={loading || !valid}
            >
              {loading ? (
                <><i className="fas fa-spinner fa-spin mr-2"></i> Generating...</>
              ) : (
                <><i className="fas fa-magic mr-2"></i> {MODES[mode].btn}</>
              )}
            </button>
            <button className="gr-reset" type="button" onClick={resetForm}>
              Clear form
            </button>
          </form>
        </div>

        <ResponseCard
          result={result}
          image={photo?.url || null}
          placeholderIcon="fa-shower"
          placeholderTitle="Your Custom Grooming Plan"
          placeholderText="Fill in your pet's breed and coat details, then generate a plan. Results appear here with a Download PDF button."
        />
      </ToolLayout>
    </>
  );
};

export default GroomingPlan;
