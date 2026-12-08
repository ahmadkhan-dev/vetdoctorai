import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jsPDF } from "jspdf";
import ToolSeo from "./_ToolSeo";
import ToolLayout from "./_ToolLayout";
import ToolContent from "./_ToolContent";
import { API_BASE_URL, requireAuth } from "./_toolHelpers";

const FAQ = [
  { q: "What can I track in Pet Health Records?", a: "Pet name, species, breed, age, weight, vaccination history, last and next checkup dates, and free-text notes for medications, allergies, and behavioural observations." },
  { q: "Can I add multiple pets?", a: "Yes — add as many pets as you have. Each pet has its own record so you can track them individually." },
  { q: "Is my pet's data secure?", a: "Records are stored securely on your account, accessible only when you sign in. We don't share or sell your data." },
  { q: "Can I share records with my vet?", a: "You can copy/paste record details to share via email or text. A direct vet portal is on our roadmap." },
  { q: "Does the system remind me about upcoming appointments?", a: "It tracks the 'next checkup' date you enter. We're rolling out reminder emails so you'll get a heads-up before each one." },
  { q: "Can I delete or update a record later?", a: "Yes — every pet record has Edit and Delete buttons. You're in full control of your data at all times." },
];

const HOW_IT_WORKS = [
  { step: "Sign in to your account", description: "Records are linked to your account so they're available anywhere you sign in." },
  { step: "Add your pet's basic info", description: "Name, species, breed, age, weight — plus vaccination dates and any health notes." },
  { step: "Update over time", description: "Edit records after vet visits to keep history current. Build a permanent timeline of your pet's health." },
];

const USE_CASES = [
  { title: "Multi-pet households", text: "One central place to track every pet's medical history without juggling paperwork." },
  { title: "Switching vets", text: "Have a complete history ready to share with a new clinic instead of starting from zero." },
  { title: "International pet travel", text: "Border crossings often require vaccination proof — keep dates handy in one place." },
  { title: "Senior pet care", text: "Track changing weight and medication response over months and years." },
  { title: "Pet sitter handover", text: "Share medical info with sitters before you travel without writing it out each time." },
];

const RELATED = [
  { path: "/tools/qr-generator", icon: "fa-qrcode", title: "Pet ID QR Generator", subtitle: "Make a digital ID tag" },
  { path: "/tools/prescription-analyzer", icon: "fa-file-medical", title: "Prescription Reader", subtitle: "Decode vet prescriptions" },
  { path: "/tools/text-diagnosis", icon: "fa-stethoscope", title: "AI Symptom Checker", subtitle: "Triage health concerns" },
];

const emptyForm = { name: "", type: "", breed: "", age: "", weight: "", notes: "", lastVaccination: "", nextCheckup: "" };

const HealthRecords = () => {
  const navigate = useNavigate();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingPet, setEditingPet] = useState(null);
  const [petToDelete, setPetToDelete] = useState(null);

  const getUser = () => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  };

  const fetchPets = async () => {
    const user = getUser();
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/pets`, { headers: { "x-user-id": user.id } });
      if (response.ok) setPets(await response.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!requireAuth(navigate)) return;
    fetchPets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const user = getUser();
    if (!user) return navigate("/sign-up");
    if (!form.name || !form.type) return;

    const url = editingPet ? `${API_BASE_URL}/pets/${editingPet._id || editingPet.id}` : `${API_BASE_URL}/pets`;
    const method = editingPet ? "PUT" : "POST";
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "x-user-id": user.id },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setForm(emptyForm);
        setEditingPet(null);
        fetchPets();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const startEdit = (pet) => {
    setEditingPet(pet);
    setForm({
      name: pet.name,
      type: pet.type,
      breed: pet.breed || "",
      age: pet.age || "",
      weight: pet.weight || "",
      notes: pet.notes || "",
      lastVaccination: pet.last_vaccination ? pet.last_vaccination.split("T")[0] : "",
      nextCheckup: pet.next_checkup ? pet.next_checkup.split("T")[0] : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => { setEditingPet(null); setForm(emptyForm); };

  const exportPetsPdf = () => {
    if (!pets.length) return;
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
    doc.text("Pet Health Records", mg, 72);
    doc.setFontSize(9);
    doc.text("Generated: " + new Date().toLocaleString(), pw - mg, 38, { align: "right" });
    doc.text(pets.length + " pet record(s)", pw - mg, 56, { align: "right" });
    y = 112;

    pets.forEach((pet, i) => {
      need(70);
      doc.setTextColor(91, 33, 182);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text(`${i + 1}. ${pet.name} (${pet.type}${pet.breed ? ", " + pet.breed : ""})`, mg, y);
      y += 18;
      doc.setTextColor(60, 60, 60);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      const lines = [
        pet.age ? `Age: ${pet.age}` : null,
        pet.weight ? `Weight: ${pet.weight} kg` : null,
        pet.last_vaccination ? `Last Vaccination: ${pet.last_vaccination.split("T")[0]}` : null,
        pet.next_checkup ? `Next Check-up: ${pet.next_checkup.split("T")[0]}` : null,
      ].filter(Boolean);
      lines.forEach((l) => {
        need(14);
        doc.text(l, mg + 8, y);
        y += 13;
      });
      if (pet.notes) {
        need(14);
        doc.setFont("helvetica", "bold");
        doc.text("Notes:", mg + 8, y);
        y += 13;
        doc.setFont("helvetica", "normal");
        doc.splitTextToSize(pet.notes, cw - 16).forEach((l) => {
          need(13);
          doc.text(l, mg + 16, y);
          y += 12;
        });
      }
      y += 10;
    });

    const total = doc.internal.getNumberOfPages();
    for (let p = 1; p <= total; p++) {
      doc.setPage(p);
      doc.setDrawColor(229, 221, 245);
      doc.line(mg, ph - 30, pw - mg, ph - 30);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(120, 130, 135);
      doc.text("AI Vet Doctor — aivetdoctor.com", mg, ph - 16);
      doc.text("Page " + p + " of " + total, pw - mg, ph - 16, { align: "right" });
    }
    doc.save("AI_Vet_Doctor_Pet_Records_" + new Date().toISOString().slice(0, 10) + ".pdf");
  };

  const confirmDelete = async () => {
    if (!petToDelete) return;
    const user = getUser();
    if (!user) return;
    try {
      await fetch(`${API_BASE_URL}/pets/${petToDelete}`, { method: "DELETE", headers: { "x-user-id": user.id } });
      fetchPets();
    } finally {
      setPetToDelete(null);
    }
  };

  return (
    <>
      <ToolSeo
        title="Free Pet Health Records Manager | Vaccinations & Vet Reminders"
        description="Track every pet's medical history, vaccinations, weight and upcoming check-ups in one secure place. Free pet health records app from AI Vet Doctor."
        keywords="pet health records, pet medical history app, vaccination tracker, dog records, cat records, vet reminder app"
        path="/tools/pet-records"
      />
      <ToolLayout
        icon="fa-heartbeat"
        title="Pet Health Records"
        subtitle="A secure place to store medical history, vaccinations and check-up reminders"
        richContent={<ToolContent toolName="Pet Health Records" howItWorks={HOW_IT_WORKS} useCases={USE_CASES} faq={FAQ} related={RELATED} />}
        about={
          <>
            <h2 className="text-2xl font-bold mb-4">Why Centralised Records Matter</h2>
            <p className="text-gray-700 mb-3">
              Vet visits, vaccinations and weight changes pile up over a pet's lifetime — and
              when something goes wrong, having a single, searchable history saves your vet
              hours and your pet stress. Our records manager keeps the essentials in one
              place: breed, age, weight, last vaccination, next check-up and free-text notes.
            </p>
            <p className="text-gray-700">
              Records are linked to your AI Vet Doctor account so they sync across devices.
            </p>
          </>
        }
      >
        <div className="feature-card bg-white p-6 md:p-8 rounded-2xl shadow-xl lg:col-span-2">
          <h3 className="text-xl font-bold mb-4"><i className="fas fa-paw mr-2 text-indigo-600"></i> {editingPet ? "Edit Pet" : "Add a Pet"}</h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input className="border border-gray-300 rounded-lg p-3" placeholder="Pet Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="border border-gray-300 rounded-lg p-3" placeholder="Type (Dog, Cat, etc.) *" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} required />
            <input className="border border-gray-300 rounded-lg p-3" placeholder="Breed" value={form.breed} onChange={(e) => setForm({ ...form, breed: e.target.value })} />
            <input className="border border-gray-300 rounded-lg p-3" placeholder="Age" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            <input className="border border-gray-300 rounded-lg p-3" placeholder="Weight (kg)" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} />
            <div></div>
            <label className="flex flex-col text-sm text-gray-600">
              Last Vaccination
              <input type="date" className="border border-gray-300 rounded-lg p-3 mt-1" value={form.lastVaccination} onChange={(e) => setForm({ ...form, lastVaccination: e.target.value })} />
            </label>
            <label className="flex flex-col text-sm text-gray-600">
              Next Check-up
              <input type="date" className="border border-gray-300 rounded-lg p-3 mt-1" value={form.nextCheckup} onChange={(e) => setForm({ ...form, nextCheckup: e.target.value })} />
            </label>
            <textarea rows="3" className="border border-gray-300 rounded-lg p-3 md:col-span-2" placeholder="Notes (allergies, conditions, medications, etc.)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <div className="md:col-span-2 flex gap-3">
              <button type="submit" className="flex-1 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg">
                <i className={`fas ${editingPet ? "fa-save" : "fa-plus"} mr-2`}></i> {editingPet ? "Update Pet" : "Add Pet"}
              </button>
              {editingPet && (
                <button type="button" onClick={cancelEdit} className="px-6 py-3 rounded-xl font-bold text-gray-700 bg-gray-100 hover:bg-gray-200">Cancel</button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4 mt-2 flex-wrap gap-3">
            <h3 className="text-xl font-bold"><i className="fas fa-list mr-2 text-indigo-600"></i> Your Pets</h3>
            {pets.length > 0 && (
              <button
                type="button"
                onClick={exportPetsPdf}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg shadow transition"
              >
                <i className="fas fa-download"></i> Download PDF
              </button>
            )}
          </div>
          {loading ? (
            <p className="text-gray-500"><i className="fas fa-spinner fa-spin mr-2"></i> Loading records...</p>
          ) : pets.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl shadow text-center text-gray-500">
              No pets yet. Use the form above to add your first record.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {pets.map((pet) => (
                <div key={pet._id || pet.id} className="bg-white p-6 rounded-2xl shadow border border-gray-100">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="text-lg font-bold text-gray-900">{pet.name}</h4>
                      <p className="text-sm text-gray-500">{pet.type}{pet.breed ? ` · ${pet.breed}` : ""}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(pet)} className="text-indigo-600 hover:text-indigo-700" aria-label="Edit"><i className="fas fa-edit"></i></button>
                      <button onClick={() => setPetToDelete(pet._id || pet.id)} className="text-red-500 hover:text-red-600" aria-label="Delete"><i className="fas fa-trash"></i></button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                    {pet.age && <div><strong>Age:</strong> {pet.age}</div>}
                    {pet.weight && <div><strong>Weight:</strong> {pet.weight} kg</div>}
                    {pet.last_vaccination && <div><strong>Last Vacc.:</strong> {pet.last_vaccination.split("T")[0]}</div>}
                    {pet.next_checkup && <div><strong>Next Check:</strong> {pet.next_checkup.split("T")[0]}</div>}
                  </div>
                  {pet.notes && <p className="text-sm text-gray-600 mt-3 border-t pt-3">{pet.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </div>

        {petToDelete && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h4 className="text-xl font-bold mb-3">Delete this pet?</h4>
              <p className="text-gray-600 mb-6">This will permanently remove the record from your account.</p>
              <div className="flex gap-3">
                <button onClick={confirmDelete} className="flex-1 bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-bold">Delete</button>
                <button onClick={() => setPetToDelete(null)} className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-bold">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </ToolLayout>
    </>
  );
};

export default HealthRecords;
