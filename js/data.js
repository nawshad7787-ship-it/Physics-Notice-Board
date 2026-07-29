/**
 * Data: notices/notes/events/faculty in localStorage
 * PDF files uploaded to the signed-in user's Google Drive
 */

const DEFAULT_NOTICES = [
  { id: "n1", title: "Mid-Semester Exam Schedule – Physics", category: "exam", date: "2026-07-25",
    summary: "Mid-semester exams for all Physics papers: 10–18 August 2026.",
    body: "All B.Sc./M.Sc. Physics students: Mid-Semester Examinations start 10 August 2026. Timetable by 1 August. Bring university ID and admit card." },
  { id: "n2", title: "Urgent: Optics Lab Rescheduled", category: "urgent", date: "2026-07-26",
    summary: "Optics lab on 28 July postponed to 30–31 July due to equipment maintenance.",
    body: "Michelson interferometer and spectrometer maintenance. Batch A: 30 July. Batch B: 31 July." },
  { id: "n3", title: "Guest Lecture: Gravitational Waves & LIGO", category: "academic", date: "2026-07-22",
    summary: "Prof. R. Banerjee (IUCAA) — 5 August, 3:00 PM, Seminar Hall.",
    body: "Open to all science students. Venue: Seminar Hall, Block B." },
  { id: "n4", title: "Project Title Submission – Final Year", category: "academic", date: "2026-07-20",
    summary: "Submit project titles and supervisor preferences by 8 August 2026.",
    body: "Forms at Department Office (Room 214). Late submissions not accepted." },
  { id: "n5", title: "Library Timing Extension", category: "general", date: "2026-07-18",
    summary: "Library open till 10 PM from 5–25 August for exam preparation.",
    body: "Valid ID required for late-hour entry." }
];

const DEFAULT_NOTES = [
  { id: "note1", title: "Mechanics – Lecture Notes", year: "1", desc: "Newton’s laws, work-energy, rigid body", icon: "📄", pages: "42 pages", fileUrl: "", fileName: "", driveFileId: "" },
  { id: "note2", title: "Waves & Oscillations", year: "1", desc: "SHM, damped & forced oscillations", icon: "🌊", pages: "28 pages", fileUrl: "", fileName: "", driveFileId: "" },
  { id: "note3", title: "Mathematical Physics", year: "2", desc: "Vector calculus, DEs, Fourier", icon: "∑", pages: "55 pages", fileUrl: "", fileName: "", driveFileId: "" },
  { id: "note4", title: "Electromagnetism – I", year: "2", desc: "Electrostatics, magnetostatics", icon: "⚡", pages: "48 pages", fileUrl: "", fileName: "", driveFileId: "" },
  { id: "note5", title: "Quantum Mechanics – I", year: "3", desc: "Schrödinger equation, operators", icon: "ψ", pages: "62 pages", fileUrl: "", fileName: "", driveFileId: "" },
  { id: "note6", title: "Classical Mechanics", year: "3", desc: "Lagrangian & Hamiltonian", icon: "🎯", pages: "45 pages", fileUrl: "", fileName: "", driveFileId: "" },
  { id: "note7", title: "Electrodynamics", year: "4", desc: "Maxwell equations, EM waves", icon: "📡", pages: "52 pages", fileUrl: "", fileName: "", driveFileId: "" },
  { id: "note8", title: "General Physics Lab Manual", year: "lab", desc: "Error analysis, basic experiments", icon: "🔬", pages: "65 pages", fileUrl: "", fileName: "", driveFileId: "" }
];

const DEFAULT_EVENTS = [
  { id: "e1", day: "05", month: "Aug", title: "Guest Lecture: Gravitational Waves", desc: "Prof. R. Banerjee (IUCAA) · Seminar Hall · 3:00 PM", tag: "Seminar" },
  { id: "e2", day: "12", month: "Aug", title: "Physics Society Orientation", desc: "New members · Room 210 · 4:00 PM", tag: "Society" },
  { id: "e3", day: "18", month: "Aug", title: "Workshop: Python for Physicists", desc: "Computer Lab · 10 AM–1 PM", tag: "Workshop" },
  { id: "e4", day: "25", month: "Aug", title: "Department Research Day", desc: "Poster presentations by final-year students", tag: "Research" }
];

const DEFAULT_FACULTY = [
  { id: "f1", name: "Prof. A. Sharma", role: "Head of Department", specialty: "Condensed Matter Physics", initials: "AS" },
  { id: "f2", name: "Dr. S. Patel", role: "Associate Professor", specialty: "Quantum Optics", initials: "SP" },
  { id: "f3", name: "Dr. M. Khan", role: "Assistant Professor", specialty: "Astrophysics & Cosmology", initials: "MK" },
  { id: "f4", name: "Dr. P. Reddy", role: "Assistant Professor", specialty: "Nuclear Physics", initials: "PR" },
  { id: "f5", name: "Dr. L. Gupta", role: "Assistant Professor", specialty: "Statistical Mechanics", initials: "LG" },
  { id: "f6", name: "Dr. R. Das", role: "Assistant Professor", specialty: "Computational Physics", initials: "RD" }
];

function uid() {
  return "id_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
}

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const copy = JSON.parse(JSON.stringify(fallback));
  localStorage.setItem(key, JSON.stringify(copy));
  return copy;
}

function saveLocal(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch (_) {
    return iso;
  }
}

// ---------- Notices ----------
async function getNotices() {
  return loadLocal("phys_notices", DEFAULT_NOTICES);
}

async function saveNotice(notice) {
  const list = loadLocal("phys_notices", DEFAULT_NOTICES);
  if (notice.id) {
    const i = list.findIndex(x => x.id === notice.id);
    if (i >= 0) list[i] = notice; else list.unshift(notice);
  } else {
    notice.id = uid();
    list.unshift(notice);
  }
  saveLocal("phys_notices", list);
  return notice;
}

async function deleteNotice(id) {
  saveLocal("phys_notices", loadLocal("phys_notices", DEFAULT_NOTICES).filter(x => x.id !== id));
}

// ---------- Notes + Google Drive PDF ----------
async function getNotes(year) {
  let list = loadLocal("phys_notes", DEFAULT_NOTES);
  if (year && year !== "all") list = list.filter(n => n.year === year);
  return list;
}

/**
 * Upload a PDF to Google Drive using the signed-in CR's token.
 * Makes the file readable by anyone with the link so students can download.
 */
async function uploadToGoogleDrive(file) {
  if (!file) return { fileUrl: "", fileName: "", driveFileId: "" };

  let token;
  try {
    token = await ensureDriveToken();
  } catch (e) {
    throw new Error("Please sign in with Google (CR) to upload PDFs. " + (e.message || ""));
  }
  if (!token) throw new Error("No Google access token. Sign in again.");

  const metadata = {
    name: file.name,
    mimeType: file.type || "application/pdf"
  };
  if (typeof DRIVE_FOLDER_ID !== "undefined" && DRIVE_FOLDER_ID) {
    metadata.parents = [DRIVE_FOLDER_ID];
  }

  const form = new FormData();
  form.append(
    "metadata",
    new Blob([JSON.stringify(metadata)], { type: "application/json" })
  );
  form.append("file", file);

  const uploadRes = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink",
    {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: form
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    console.error(errText);
    throw new Error("Drive upload failed. Check Drive API is enabled and drive.file scope is granted.");
  }

  const uploaded = await uploadRes.json();

  // Anyone with the link can read (students can download)
  await fetch(
    "https://www.googleapis.com/drive/v3/files/" + uploaded.id + "/permissions",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ role: "reader", type: "anyone" })
    }
  );

  const fileUrl =
    uploaded.webContentLink ||
    uploaded.webViewLink ||
    ("https://drive.google.com/file/d/" + uploaded.id + "/view");

  return {
    fileUrl,
    fileName: uploaded.name || file.name,
    driveFileId: uploaded.id
  };
}

async function saveNote(note, file) {
  if (file) {
    const up = await uploadToGoogleDrive(file);
    note.fileUrl = up.fileUrl || note.fileUrl || "";
    note.fileName = up.fileName || note.fileName || file.name;
    note.driveFileId = up.driveFileId || note.driveFileId || "";
  }
  const list = loadLocal("phys_notes", DEFAULT_NOTES);
  if (note.id) {
    const i = list.findIndex(x => x.id === note.id);
    if (i >= 0) list[i] = { ...list[i], ...note };
    else list.unshift(note);
  } else {
    note.id = uid();
    list.unshift(note);
  }
  saveLocal("phys_notes", list);
  return note;
}

async function deleteNote(id) {
  const list = loadLocal("phys_notes", DEFAULT_NOTES);
  const note = list.find(x => x.id === id);
  // Best-effort delete from Drive if we have token + file id
  if (note && note.driveFileId) {
    try {
      const token = await ensureDriveToken();
      await fetch("https://www.googleapis.com/drive/v3/files/" + note.driveFileId, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token }
      });
    } catch (_) {}
  }
  saveLocal("phys_notes", list.filter(x => x.id !== id));
}

// ---------- Events ----------
async function getEvents() {
  return loadLocal("phys_events", DEFAULT_EVENTS);
}

async function saveEvent(ev) {
  const list = loadLocal("phys_events", DEFAULT_EVENTS);
  if (ev.id) {
    const i = list.findIndex(x => x.id === ev.id);
    if (i >= 0) list[i] = ev; else list.push(ev);
  } else {
    ev.id = uid();
    list.push(ev);
  }
  saveLocal("phys_events", list);
  return ev;
}

async function deleteEvent(id) {
  saveLocal("phys_events", loadLocal("phys_events", DEFAULT_EVENTS).filter(x => x.id !== id));
}

// ---------- Faculty ----------
async function getFaculty() {
  return loadLocal("phys_faculty", DEFAULT_FACULTY);
}

async function saveFaculty(f) {
  const list = loadLocal("phys_faculty", DEFAULT_FACULTY);
  if (f.id) {
    const i = list.findIndex(x => x.id === f.id);
    if (i >= 0) list[i] = f; else list.push(f);
  } else {
    f.id = uid();
    list.push(f);
  }
  saveLocal("phys_faculty", list);
  return f;
}

async function deleteFaculty(id) {
  saveLocal("phys_faculty", loadLocal("phys_faculty", DEFAULT_FACULTY).filter(x => x.id !== id));
}
