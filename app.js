/* =========================================================
   CarePulse Clinic Management System — Application Logic
   ========================================================= */

(() => {
  "use strict";

  const STORAGE_KEY = "carepulse_clinic_ms_v1";

  const TODAY = new Date().toISOString().slice(0, 10);

  function createSeedState() {
    return {
      clinic: {
        id: "CLN-2026-884",
        name: "CarePulse Medical Clinic",
        phone: "+1 (555) 234-8900",
        hours: "Mon–Sat 8:00 AM – 8:00 PM",
        address: "240 Healthway Blvd, Suite 12",
        photos: [
          {
            id: "ph-1",
            title: "Main Reception",
            caption: "Bright check-in desk and patient concierge area",
            src: "images/clinic-reception.jpg",
            builtIn: true
          },
          {
            id: "ph-2",
            title: "Consultation Suite",
            caption: "Modern doctor examination and diagnostic room",
            src: "images/clinic-consultation.jpg",
            builtIn: true
          },
          {
            id: "ph-3",
            title: "Waiting Lounge",
            caption: "Calm, comfortable patient seating lounge",
            src: "images/clinic-waiting.jpg",
            builtIn: true
          }
        ]
      },
      dashboardConfig: {
        kpi1Title: "Today's Appointments",
        kpi1Note: "",
        kpi2Title: "Active Token",
        kpi2Note: "",
        kpi3Title: "Registered Patients",
        kpi3Note: "",
        kpi4Title: "Total Revenue",
        kpi4Note: ""
      },
      patients: [
        {
          id: "CLN-P-1001",
          name: "Ayesha Khan",
          phone: "+1 555-0148",
          age: 29,
          gender: "Female",
          blood: "O+",
          address: "45 Maple Street",
          emergency: "+1 555-0192",
          allergies: "Penicillin allergy",
          avatarColor: "#0d9488",
          photo: ""
        },
        {
          id: "CLN-P-1002",
          name: "Daniel Mercer",
          phone: "+1 555-0183",
          age: 44,
          gender: "Male",
          blood: "A+",
          address: "118 Oakwood Ave",
          emergency: "+1 555-0115",
          allergies: "None",
          avatarColor: "#2563eb",
          photo: ""
        },
        {
          id: "CLN-P-1003",
          name: "Sofia Alvarez",
          phone: "+1 555-0167",
          age: 35,
          gender: "Female",
          blood: "B+",
          address: "78 Pine Crest Rd",
          emergency: "+1 555-0140",
          allergies: "Dust mites",
          avatarColor: "#7c3aed",
          photo: ""
        },
        {
          id: "CLN-P-1004",
          name: "Rohan Mehta",
          phone: "+1 555-0129",
          age: 52,
          gender: "Male",
          blood: "AB+",
          address: "910 Cedar Lane",
          emergency: "+1 555-0171",
          allergies: "Sulfa drugs",
          avatarColor: "#ea580c",
          photo: ""
        }
      ],
      appointments: [
        {
          id: "APT-1",
          token: "T-101",
          patientId: "CLN-P-1001",
          doctor: "Dr. Sarah Lin",
          department: "General Medicine",
          date: TODAY,
          time: "09:30",
          priority: "Normal",
          status: "Completed",
          reason: "Annual wellness & blood pressure check"
        },
        {
          id: "APT-2",
          token: "T-102",
          patientId: "CLN-P-1002",
          doctor: "Dr. Omar Farooq",
          department: "Cardiology",
          date: TODAY,
          time: "10:15",
          priority: "Urgent",
          status: "In Consultation",
          reason: "Chest tightness & ECG review"
        },
        {
          id: "APT-3",
          token: "T-103",
          patientId: "CLN-P-1003",
          doctor: "Dr. Sarah Lin",
          department: "General Medicine",
          date: TODAY,
          time: "11:00",
          priority: "Normal",
          status: "Waiting",
          reason: "Persistent cough & throat irritation"
        },
        {
          id: "APT-4",
          token: "T-104",
          patientId: "CLN-P-1004",
          doctor: "Dr. Daniel Brooks",
          department: "Orthopedics",
          date: TODAY,
          time: "11:45",
          priority: "Normal",
          status: "Waiting",
          reason: "Knee joint stiffness follow-up"
        }
      ],
      history: [
        {
          id: "HIS-1",
          patientId: "CLN-P-1001",
          date: TODAY,
          doctor: "Dr. Sarah Lin",
          vitals: "118/76 mmHg, 98.4°F, 72 bpm",
          diagnosis: "Healthy baseline / Mild seasonal fatigue",
          prescription: "Vitamin D3 1000 IU daily x 30 days",
          notes: "CBC normal. Encourage hydration and repeat checkup in 6 months."
        },
        {
          id: "HIS-2",
          patientId: "CLN-P-1002",
          date: "2026-11-18",
          doctor: "Dr. Omar Farooq",
          vitals: "136/86 mmHg, 98.2°F, 80 bpm",
          diagnosis: "Borderline Hypertension",
          prescription: "Amlodipine 5mg OD, low-sodium diet",
          notes: "Monitor home BP twice weekly. Ordered lipid profile."
        },
        {
          id: "HIS-3",
          patientId: "CLN-P-1003",
          date: "2026-10-29",
          doctor: "Dr. Maya Patel",
          vitals: "114/72 mmHg, 99.1°F, 76 bpm",
          diagnosis: "Allergic Rhinitis",
          prescription: "Cetirizine 10mg HS x 7 days",
          notes: "Avoid cold air exposure and dust triggers."
        }
      ],
      bills: [
        {
          id: "INV-2026-01",
          patientId: "CLN-P-1001",
          date: TODAY,
          method: "Card",
          status: "Paid",
          discount: 0,
          tax: 5,
          items: [
            { desc: "General Consultation", qty: 1, price: 60 },
            { desc: "Complete Blood Count (CBC)", qty: 1, price: 35 }
          ]
        },
        {
          id: "INV-2026-02",
          patientId: "CLN-P-1002",
          date: TODAY,
          method: "Insurance",
          status: "Pending",
          discount: 10,
          tax: 5,
          items: [
            { desc: "Cardiology Consultation", qty: 1, price: 110 },
            { desc: "12-Lead ECG Test", qty: 1, price: 50 }
          ]
        },
        {
          id: "INV-2026-03",
          patientId: "CLN-P-1003",
          date: "2026-10-29",
          method: "UPI / Online",
          status: "Paid",
          discount: 0,
          tax: 5,
          items: [
            { desc: "Consultation & Nebulization", qty: 1, price: 75 }
          ]
        }
      ],
      nextTokenSeq: 105,
      nextPatientSeq: 1005,
      nextBillSeq: 4
    };
  }

  let state = loadState();
  let currentView = "dashboard";
  let dashboardEditMode = false;
  let tokenFilterStatus = "all";
  let billFilterStatus = "all";
  let masterDataset = "patients";
  let masterSort = { key: null, dir: "asc" };
  let masterPage = 1;
  let wizardStep = 1;
  let wizardPhotoDataUrl = "";
  let wizardAvatarColor = "#0d9488";

  // ==================== STORAGE & HELPERS ====================

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.clinic && Array.isArray(parsed.patients)) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("Could not read saved clinic data:", err);
    }
    return createSeedState();
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast("Storage full — image or change kept for current session.");
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatMoney(num) {
    const val = Number(num) || 0;
    return "$" + val.toFixed(2);
  }

  function computeBillTotal(bill) {
    const subtotal = (bill.items || []).reduce(
      (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.price) || 0),
      0
    );
    const afterDiscount = Math.max(0, subtotal - (Number(bill.discount) || 0));
    const taxAmount = afterDiscount * ((Number(bill.tax) || 0) / 100);
    return Number((afterDiscount + taxAmount).toFixed(2));
  }

  function getPatient(patientId) {
    return state.patients.find((p) => p.id === patientId) || null;
  }

  function getInitials(name) {
    return String(name || "P")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "P";
  }

  function statusBadgeClass(status) {
    switch (status) {
      case "In Consultation":
      case "Paid":
        return "badge-emerald";
      case "Waiting":
      case "Pending":
        return "badge-amber";
      case "Completed":
        return "badge-blue";
      case "Partial":
        return "badge-teal";
      case "Cancelled":
      case "Urgent":
        return "badge-rose";
      default:
        return "badge-slate";
    }
  }

  function showToast(msg) {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function openModal(id) {
    document.getElementById(id).classList.remove("hidden");
  }

  function closeModal(id) {
    document.getElementById(id).classList.add("hidden");
  }

  // ==================== NAVIGATION ====================

  const VIEW_TITLES = {
    dashboard: "Dashboard",
    appointments: "Appointments & Tokens",
    patients: "Patients & Medical History",
    billing: "Billing & Invoices",
    datatable: "Master Data Table",
    createid: "Create ID & Pics of Clinic"
  };

  function switchView(viewName) {
    if (!VIEW_TITLES[viewName]) return;
    currentView = viewName;

    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    document.getElementById(`view-${viewName}`).classList.add("active");

    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });

    document.getElementById("currentViewTitle").textContent = VIEW_TITLES[viewName];

    // Close mobile sidebar drawer
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("open");

    renderAll();
  }

  // ==================== RENDERING ====================

  function renderAll() {
    renderHeaderAndClinicInfo();
    renderDashboard();
    renderAppointments();
    renderPatients();
    renderBilling();
    renderMasterTable();
    renderClinicGallery();
    populatePatientSelects();
  }

  function renderHeaderAndClinicInfo() {
    const now = new Date();
    document.getElementById("currentDateText").textContent = now.toLocaleDateString(undefined, {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric"
    });

    document.getElementById("sidebarClinicName").textContent = state.clinic.name;
    document.getElementById("sidebarClinicId").textContent = `ID: ${state.clinic.id}`;

    const waitingCount = state.appointments.filter(
      (a) => a.status === "Waiting" || a.status === "In Consultation"
    ).length;
    document.getElementById("navTokenBadge").textContent = waitingCount;

    // Sync Clinic Profile form
    document.getElementById("clinicIdInput").value = state.clinic.id;
    document.getElementById("clinicNameInput").value = state.clinic.name;
    document.getElementById("clinicPhoneInput").value = state.clinic.phone;
    document.getElementById("clinicHoursInput").value = state.clinic.hours;
    document.getElementById("clinicAddressInput").value = state.clinic.address;
  }

  function renderDashboard() {
    const viewEl = document.getElementById("view-dashboard");
    viewEl.classList.toggle("dashboard-editing", dashboardEditMode);
    document.getElementById("dashboardEditBanner").classList.toggle("hidden", !dashboardEditMode);
    document.getElementById("dashboardEditLabel").textContent = dashboardEditMode ? "Editing Active" : "Edit Dashboard";
    document.querySelectorAll(".dash-edit-chip").forEach((chip) => {
      chip.classList.toggle("hidden", !dashboardEditMode);
    });

    const todayAppts = state.appointments.filter((a) => a.date === TODAY && a.status !== "Cancelled");
    const waitingAppts = state.appointments.filter((a) => a.status === "Waiting");
    const currentServing = state.appointments.find((a) => a.status === "In Consultation");
    const totalCollected = state.bills
      .filter((b) => b.status === "Paid")
      .reduce((s, b) => s + computeBillTotal(b), 0);
    const totalPending = state.bills
      .filter((b) => b.status !== "Paid")
      .reduce((s, b) => s + computeBillTotal(b), 0);

    const cfg = state.dashboardConfig;
    document.getElementById("kpiLabel1").textContent = cfg.kpi1Title || "Today's Appointments";
    document.getElementById("kpiAppointments").textContent = todayAppts.length;
    document.getElementById("kpiAppointmentsMeta").textContent =
      cfg.kpi1Note || `${waitingAppts.length} waiting in queue`;

    document.getElementById("kpiLabel2").textContent = cfg.kpi2Title || "Active Token";
    document.getElementById("kpiCurrentToken").textContent = currentServing ? currentServing.token : "—";
    document.getElementById("kpiCurrentTokenMeta").textContent =
      cfg.kpi2Note ||
      (currentServing
        ? `${getPatient(currentServing.patientId)?.name || "Patient"} • ${currentServing.doctor}`
        : "No active consultation");

    document.getElementById("kpiLabel3").textContent = cfg.kpi3Title || "Registered Patients";
    document.getElementById("kpiPatients").textContent = state.patients.length;
    document.getElementById("kpiPatientsMeta").textContent = cfg.kpi3Note || "Clinic IDs issued";

    document.getElementById("kpiLabel4").textContent = cfg.kpi4Title || "Total Revenue";
    document.getElementById("kpiRevenue").textContent = formatMoney(totalCollected);
    document.getElementById("kpiRevenueMeta").textContent =
      cfg.kpi4Note || `${formatMoney(totalPending)} pending invoices`;

    // Live Token Queue on Dashboard
    const queueList = document.getElementById("dashboardTokenList");
    const activeTokens = state.appointments
      .filter((a) => a.status === "In Consultation" || a.status === "Waiting")
      .slice(0, 5);

    if (activeTokens.length === 0) {
      queueList.innerHTML = `<p class="muted-text">No patients waiting in the queue. Click "+ Issue Token" to add one.</p>`;
    } else {
      queueList.innerHTML = activeTokens
        .map((appt) => {
          const pat = getPatient(appt.patientId);
          const isServing = appt.status === "In Consultation";
          return `
            <div class="token-queue-item ${isServing ? "is-serving" : ""}">
              <div class="token-left">
                <span class="token-pill">${escapeHtml(appt.token)}</span>
                <div class="token-info">
                  <strong>${escapeHtml(pat?.name || "Unknown Patient")}</strong>
                  <span>${escapeHtml(appt.doctor)} &bull; ${escapeHtml(appt.time)}</span>
                </div>
              </div>
              <div class="token-right">
                <span class="badge ${statusBadgeClass(appt.status)}">${escapeHtml(appt.status)}</span>
                ${
                  dashboardEditMode
                    ? `<button class="btn btn-outline btn-sm" onclick="window.__clinicApp.editAppointment('${escapeHtml(appt.id)}')">Edit</button>`
                    : isServing
                    ? `<button class="btn btn-soft btn-sm" onclick="window.__clinicApp.setTokenStatus('${escapeHtml(appt.id)}','Completed')">Done</button>`
                    : `<button class="btn btn-outline btn-sm" onclick="window.__clinicApp.setTokenStatus('${escapeHtml(appt.id)}','In Consultation')">Serve</button>`
                }
              </div>
            </div>
          `;
        })
        .join("");
    }

    // Clinic Showcase Card
    document.getElementById("dashClinicTitle").textContent = state.clinic.name;
    document.getElementById("dashClinicSubtitle").textContent = `Clinic ID: ${state.clinic.id} • ${state.clinic.hours}`;
    document.getElementById("dashClinicAddress").textContent = state.clinic.address;
    const firstPic = state.clinic.photos[0];
    if (firstPic) {
      document.getElementById("dashClinicHeroImg").src = firstPic.src;
      document.getElementById("dashClinicHeroImg").alt = firstPic.title;
    }

    const thumbsWrap = document.getElementById("dashClinicThumbs");
    thumbsWrap.innerHTML = state.clinic.photos
      .slice(0, 3)
      .map(
        (ph) => `
        <div class="clinic-mini-thumb" title="${escapeHtml(ph.title)}" onclick="window.__clinicApp.openPhotoLightbox('${escapeHtml(ph.id)}')">
          <img src="${escapeHtml(ph.src)}" alt="${escapeHtml(ph.title)}" />
        </div>
      `
      )
      .join("");

    // Recent Patient Visits & Bills
    const recentBody = document.getElementById("dashboardRecentBody");
    recentBody.innerHTML = state.patients
      .slice(0, 5)
      .map((pat) => {
        const lastVisit = state.history.find((h) => h.patientId === pat.id);
        const latestBill = state.bills.find((b) => b.patientId === pat.id);
        const latestAppt = state.appointments.find((a) => a.patientId === pat.id);
        return `
          <tr>
            <td><strong>${escapeHtml(pat.id)}</strong></td>
            <td>${escapeHtml(pat.name)}</td>
            <td>${escapeHtml(lastVisit?.doctor || latestAppt?.doctor || "—")}</td>
            <td>${escapeHtml(lastVisit?.date || latestAppt?.token || "New Patient")}</td>
            <td>
              ${
                latestBill
                  ? `<span class="badge ${statusBadgeClass(latestBill.status)}">${escapeHtml(latestBill.status)} (${formatMoney(computeBillTotal(latestBill))})</span>`
                  : `<span class="badge badge-slate">No Bill</span>`
              }
            </td>
            <td>
              <div class="table-actions">
                <button class="btn btn-soft btn-sm" onclick="window.__clinicApp.openPatientHistory('${escapeHtml(pat.id)}')">History</button>
                ${
                  dashboardEditMode
                    ? `<button class="btn btn-outline btn-sm" onclick="window.__clinicApp.openPatientEdit('${escapeHtml(pat.id)}')">Edit</button>`
                    : `<button class="btn btn-outline btn-sm" onclick="window.__clinicApp.printPatientIdCard('${escapeHtml(pat.id)}')">ID Card</button>`
                }
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderAppointments() {
    const serving = state.appointments.find((a) => a.status === "In Consultation");
    const servingPatient = serving ? getPatient(serving.patientId) : null;

    document.getElementById("servingTokenNumber").textContent = serving ? serving.token : "—";
    document.getElementById("servingPatientName").textContent = serving
      ? servingPatient?.name || "Patient"
      : "No active consultation";
    document.getElementById("servingDoctorInfo").textContent = serving
      ? `${serving.doctor} (${serving.department}) • ${serving.reason || "General visit"}`
      : 'Click "Call Next Waiting" or book a token to begin.';

    document.getElementById("completeCurrentTokenBtn").disabled = !serving;
    document.getElementById("printCurrentTokenBtn").disabled = !serving;

    const query = (document.getElementById("appointmentSearchInput").value || "").trim().toLowerCase();
    const filtered = state.appointments.filter((appt) => {
      if (tokenFilterStatus !== "all" && appt.status !== tokenFilterStatus) return false;
      if (!query) return true;
      const patName = (getPatient(appt.patientId)?.name || "").toLowerCase();
      return (
        appt.token.toLowerCase().includes(query) ||
        patName.includes(query) ||
        appt.doctor.toLowerCase().includes(query) ||
        appt.department.toLowerCase().includes(query)
      );
    });

    const tbody = document.getElementById("appointmentsTableBody");
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="muted-text">No appointments or tokens match this filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((appt) => {
        const pat = getPatient(appt.patientId);
        return `
          <tr>
            <td><strong>${escapeHtml(appt.token)}</strong></td>
            <td>
              <div><strong>${escapeHtml(pat?.name || "Unknown")}</strong></div>
              <div class="muted-text">${escapeHtml(appt.patientId)}</div>
            </td>
            <td>
              <div>${escapeHtml(appt.doctor)}</div>
              <div class="muted-text">${escapeHtml(appt.department)}</div>
            </td>
            <td>${escapeHtml(appt.date)}<br><span class="muted-text">${escapeHtml(appt.time)}</span></td>
            <td><span class="badge ${appt.priority === "Urgent" ? "badge-rose" : "badge-slate"}">${escapeHtml(appt.priority)}</span></td>
            <td><span class="badge ${statusBadgeClass(appt.status)}">${escapeHtml(appt.status)}</span></td>
            <td>
              <div class="table-actions">
                ${
                  appt.status === "Waiting"
                    ? `<button class="btn btn-soft btn-sm" onclick="window.__clinicApp.setTokenStatus('${escapeHtml(appt.id)}','In Consultation')">Call</button>`
                    : ""
                }
                ${
                  appt.status === "In Consultation"
                    ? `<button class="btn btn-primary btn-sm" onclick="window.__clinicApp.setTokenStatus('${escapeHtml(appt.id)}','Completed')">Complete</button>`
                    : ""
                }
                <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.printTokenSlip('${escapeHtml(appt.id)}')">Slip</button>
                <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.editAppointment('${escapeHtml(appt.id)}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="window.__clinicApp.deleteAppointment('${escapeHtml(appt.id)}')">Del</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function renderPatients() {
    const query = (document.getElementById("patientFilterInput").value || "").trim().toLowerCase();
    const gender = document.getElementById("patientGenderFilter").value;

    const filtered = state.patients.filter((pat) => {
      if (gender !== "all" && pat.gender !== gender) return false;
      if (!query) return true;
      return (
        pat.id.toLowerCase().includes(query) ||
        pat.name.toLowerCase().includes(query) ||
        pat.phone.toLowerCase().includes(query) ||
        pat.blood.toLowerCase().includes(query)
      );
    });

    const grid = document.getElementById("patientsGrid");
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card"><p class="muted-text">No patients found. Click "+ Simple Create Patient ID" to register one.</p></div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((pat) => {
        const visitsCount = state.history.filter((h) => h.patientId === pat.id).length;
        const avatarContent = pat.photo
          ? `<img src="${escapeHtml(pat.photo)}" alt="${escapeHtml(pat.name)}" />`
          : escapeHtml(getInitials(pat.name));

        return `
          <article class="patient-card">
            <div class="patient-card-top">
              <div class="avatar-circle" style="background:${escapeHtml(pat.avatarColor || "#0d9488")}">${avatarContent}</div>
              <div>
                <h4>${escapeHtml(pat.name)}</h4>
                <p class="muted-text">${escapeHtml(pat.id)} &bull; ${escapeHtml(pat.phone)}</p>
              </div>
            </div>
            <div class="patient-meta-list">
              <span><strong>Age/Gender:</strong> ${escapeHtml(pat.age)} / ${escapeHtml(pat.gender)}</span>
              <span><strong>Blood:</strong> ${escapeHtml(pat.blood)}</span>
              <span><strong>Visits:</strong> ${visitsCount} record(s)</span>
              <span><strong>Alerts:</strong> ${escapeHtml(pat.allergies || "None")}</span>
            </div>
            <div class="patient-card-actions">
              <button class="btn btn-soft btn-sm" onclick="window.__clinicApp.openPatientHistory('${escapeHtml(pat.id)}')">Patient History</button>
              <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.printPatientIdCard('${escapeHtml(pat.id)}')">ID Card</button>
              <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.openPatientEdit('${escapeHtml(pat.id)}')">Edit</button>
              <button class="btn btn-danger btn-sm" onclick="window.__clinicApp.deletePatient('${escapeHtml(pat.id)}')">Del</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderBilling() {
    const totalBilled = state.bills.reduce((s, b) => s + computeBillTotal(b), 0);
    const paidSum = state.bills
      .filter((b) => b.status === "Paid")
      .reduce((s, b) => s + computeBillTotal(b), 0);
    const pendingSum = totalBilled - paidSum;

    document.getElementById("billTotalAmount").textContent = formatMoney(totalBilled);
    document.getElementById("billPaidAmount").textContent = formatMoney(paidSum);
    document.getElementById("billPendingAmount").textContent = formatMoney(pendingSum);

    const query = (document.getElementById("billSearchInput").value || "").trim().toLowerCase();
    const filtered = state.bills.filter((b) => {
      if (billFilterStatus !== "all" && b.status !== billFilterStatus) return false;
      if (!query) return true;
      const patName = (getPatient(b.patientId)?.name || "").toLowerCase();
      return b.id.toLowerCase().includes(query) || patName.includes(query);
    });

    const tbody = document.getElementById("billsTableBody");
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="8" class="muted-text">No invoices match your filter.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered
      .map((bill) => {
        const pat = getPatient(bill.patientId);
        const total = computeBillTotal(bill);
        const summary = (bill.items || []).map((i) => `${i.desc} (${i.qty})`).join(", ");
        return `
          <tr>
            <td><strong>${escapeHtml(bill.id)}</strong></td>
            <td>${escapeHtml(pat?.name || bill.patientId)}</td>
            <td>${escapeHtml(bill.date)}</td>
            <td class="muted-text">${escapeHtml(summary)}</td>
            <td><strong>${formatMoney(total)}</strong></td>
            <td>${escapeHtml(bill.method)}</td>
            <td><span class="badge ${statusBadgeClass(bill.status)}">${escapeHtml(bill.status)}</span></td>
            <td>
              <div class="table-actions">
                ${
                  bill.status !== "Paid"
                    ? `<button class="btn btn-soft btn-sm" onclick="window.__clinicApp.markBillPaid('${escapeHtml(bill.id)}')">Mark Paid</button>`
                    : ""
                }
                <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.printInvoice('${escapeHtml(bill.id)}')">Receipt</button>
                <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.editBill('${escapeHtml(bill.id)}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="window.__clinicApp.deleteBill('${escapeHtml(bill.id)}')">Del</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  function getMasterDatasetConfig() {
    if (masterDataset === "patients") {
      return {
        columns: [
          { key: "id", label: "Patient ID" },
          { key: "name", label: "Full Name" },
          { key: "phone", label: "Phone" },
          { key: "age", label: "Age" },
          { key: "gender", label: "Gender" },
          { key: "blood", label: "Blood" }
        ],
        rows: state.patients.map((p) => ({ ...p })),
        actions: (row) => `
          <button class="btn btn-soft btn-sm" onclick="window.__clinicApp.openPatientHistory('${escapeHtml(row.id)}')">History</button>
          <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.openPatientEdit('${escapeHtml(row.id)}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="window.__clinicApp.deletePatient('${escapeHtml(row.id)}')">Del</button>
        `
      };
    }
    if (masterDataset === "appointments") {
      return {
        columns: [
          { key: "token", label: "Token" },
          { key: "patientName", label: "Patient" },
          { key: "doctor", label: "Doctor" },
          { key: "department", label: "Department" },
          { key: "date", label: "Date" },
          { key: "status", label: "Status" }
        ],
        rows: state.appointments.map((a) => ({
          ...a,
          patientName: getPatient(a.patientId)?.name || a.patientId
        })),
        actions: (row) => `
          <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.editAppointment('${escapeHtml(row.id)}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="window.__clinicApp.deleteAppointment('${escapeHtml(row.id)}')">Del</button>
        `
      };
    }
    if (masterDataset === "bills") {
      return {
        columns: [
          { key: "id", label: "Invoice #" },
          { key: "patientName", label: "Patient" },
          { key: "date", label: "Date" },
          { key: "method", label: "Method" },
          { key: "total", label: "Total ($)" },
          { key: "status", label: "Status" }
        ],
        rows: state.bills.map((b) => ({
          ...b,
          patientName: getPatient(b.patientId)?.name || b.patientId,
          total: computeBillTotal(b).toFixed(2)
        })),
        actions: (row) => `
          <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.printInvoice('${escapeHtml(row.id)}')">Print</button>
          <button class="btn btn-outline btn-sm" onclick="window.__clinicApp.editBill('${escapeHtml(row.id)}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="window.__clinicApp.deleteBill('${escapeHtml(row.id)}')">Del</button>
        `
      };
    }
    return {
      columns: [
        { key: "date", label: "Date" },
        { key: "patientName", label: "Patient" },
        { key: "doctor", label: "Doctor" },
        { key: "diagnosis", label: "Diagnosis" },
        { key: "prescription", label: "Prescription" }
      ],
      rows: state.history.map((h) => ({
        ...h,
        patientName: getPatient(h.patientId)?.name || h.patientId
      })),
      actions: (row) => `
        <button class="btn btn-soft btn-sm" onclick="window.__clinicApp.openPatientHistory('${escapeHtml(row.patientId)}')">View Patient</button>
      `
    };
  }

  function renderMasterTable() {
    const cfg = getMasterDatasetConfig();
    const query = (document.getElementById("masterTableSearch").value || "").trim().toLowerCase();
    const perPage = Number(document.getElementById("masterRowsPerPage").value) || 10;

    let rows = cfg.rows.filter((row) => {
      if (!query) return true;
      return cfg.columns.some((c) => String(row[c.key] ?? "").toLowerCase().includes(query));
    });

    if (masterSort.key) {
      const { key, dir } = masterSort;
      rows.sort((a, b) => {
        const va = a[key] ?? "";
        const vb = b[key] ?? "";
        if (!isNaN(Number(va)) && !isNaN(Number(vb)) && va !== "" && vb !== "") {
          return dir === "asc" ? Number(va) - Number(vb) : Number(vb) - Number(va);
        }
        return dir === "asc"
          ? String(va).localeCompare(String(vb))
          : String(vb).localeCompare(String(va));
      });
    }

    const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
    if (masterPage > totalPages) masterPage = totalPages;
    const startIdx = (masterPage - 1) * perPage;
    const pageRows = rows.slice(startIdx, startIdx + perPage);

    const thead = document.getElementById("masterTableHead");
    thead.innerHTML = `
      <tr>
        ${cfg.columns
          .map((c) => {
            const arrow = masterSort.key === c.key ? (masterSort.dir === "asc" ? " ▲" : " ▼") : "";
            return `<th class="sortable" data-sort-key="${escapeHtml(c.key)}">${escapeHtml(c.label)}${arrow}</th>`;
          })
          .join("")}
        <th>Actions</th>
      </tr>
    `;

    thead.querySelectorAll("th.sortable").forEach((th) => {
      th.addEventListener("click", () => {
        const key = th.dataset.sortKey;
        if (masterSort.key === key) {
          masterSort.dir = masterSort.dir === "asc" ? "desc" : "asc";
        } else {
          masterSort = { key, dir: "asc" };
        }
        renderMasterTable();
      });
    });

    const tbody = document.getElementById("masterTableBody");
    if (pageRows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="${cfg.columns.length + 1}" class="muted-text">No matching records found.</td></tr>`;
    } else {
      tbody.innerHTML = pageRows
        .map(
          (row) => `
          <tr>
            ${cfg.columns.map((c) => `<td>${escapeHtml(row[c.key] ?? "—")}</td>`).join("")}
            <td><div class="table-actions">${cfg.actions(row)}</div></td>
          </tr>
        `
        )
        .join("");
    }

    document.getElementById("masterTableInfo").textContent =
      rows.length === 0
        ? "Showing 0 entries"
        : `Showing ${startIdx + 1}–${Math.min(startIdx + perPage, rows.length)} of ${rows.length} entries`;
    document.getElementById("pageIndicator").textContent = `Page ${masterPage} of ${totalPages}`;
    document.getElementById("prevPageBtn").disabled = masterPage <= 1;
    document.getElementById("nextPageBtn").disabled = masterPage >= totalPages;
  }

  function renderClinicGallery() {
    const grid = document.getElementById("clinicGalleryGrid");
    grid.innerHTML = state.clinic.photos
      .map(
        (ph) => `
        <div class="gallery-card">
          <img src="${escapeHtml(ph.src)}" alt="${escapeHtml(ph.title)}" onclick="window.__clinicApp.openPhotoLightbox('${escapeHtml(ph.id)}')" />
          <div class="gallery-card-body">
            <span title="${escapeHtml(ph.title)}">${escapeHtml(ph.title)}</span>
            ${
              state.clinic.photos.length > 1
                ? `<button class="btn btn-ghost btn-sm" onclick="window.__clinicApp.removeClinicPhoto('${escapeHtml(ph.id)}')" title="Remove">&times;</button>`
                : ""
            }
          </div>
        </div>
      `
      )
      .join("");
  }

  function populatePatientSelects() {
    const options = state.patients
      .map((p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.id)})</option>`)
      .join("");
    document.getElementById("apptPatientSelect").innerHTML = options;
    document.getElementById("billPatientSelect").innerHTML = options;
  }

  // ==================== GLOBAL SEARCH BAR ====================

  function handleGlobalSearch() {
    const input = document.getElementById("globalSearchInput");
    const clearBtn = document.getElementById("clearSearchBtn");
    const dropdown = document.getElementById("globalSearchResults");
    const q = input.value.trim().toLowerCase();

    clearBtn.classList.toggle("hidden", !q);
    if (!q) {
      dropdown.classList.add("hidden");
      dropdown.innerHTML = "";
      return;
    }

    const hits = [];
    state.patients.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.phone.toLowerCase().includes(q)) {
        hits.push({
          type: "Patient",
          title: p.name,
          sub: `${p.id} • ${p.phone}`,
          action: () => window.__clinicApp.openPatientHistory(p.id)
        });
      }
    });

    state.appointments.forEach((a) => {
      const patName = getPatient(a.patientId)?.name || "";
      if (
        a.token.toLowerCase().includes(q) ||
        a.doctor.toLowerCase().includes(q) ||
        patName.toLowerCase().includes(q)
      ) {
        hits.push({
          type: "Token",
          title: `${a.token} — ${patName}`,
          sub: `${a.doctor} • ${a.status}`,
          action: () => {
            switchView("appointments");
            document.getElementById("appointmentSearchInput").value = a.token;
            renderAppointments();
          }
        });
      }
    });

    state.bills.forEach((b) => {
      const patName = getPatient(b.patientId)?.name || "";
      if (b.id.toLowerCase().includes(q) || patName.toLowerCase().includes(q)) {
        hits.push({
          type: "Bill",
          title: `${b.id} — ${patName}`,
          sub: `${formatMoney(computeBillTotal(b))} • ${b.status}`,
          action: () => {
            switchView("billing");
            document.getElementById("billSearchInput").value = b.id;
            renderBilling();
          }
        });
      }
    });

    if (hits.length === 0) {
      dropdown.innerHTML = `<div class="search-result-item"><span class="muted-text">No clinic records found for "${escapeHtml(q)}"</span></div>`;
    } else {
      dropdown.innerHTML = hits
        .slice(0, 8)
        .map(
          (h, idx) => `
          <div class="search-result-item" data-hit-index="${idx}">
            <div>
              <strong>${escapeHtml(h.title)}</strong>
              <div class="muted-text">${escapeHtml(h.sub)}</div>
            </div>
            <span class="search-result-type">${escapeHtml(h.type)}</span>
          </div>
        `
        )
        .join("");

      dropdown.querySelectorAll("[data-hit-index]").forEach((el) => {
        el.addEventListener("click", () => {
          const idx = Number(el.dataset.hitIndex);
          dropdown.classList.add("hidden");
          hits[idx]?.action();
        });
      });
    }
    dropdown.classList.remove("hidden");
  }

  // ==================== 3-STEP PATIENT ID WIZARD ====================

  function generateNextPatientId() {
    return `CLN-P-${state.nextPatientSeq}`;
  }

  function setWizardStep(step) {
    wizardStep = step;
    document.getElementById("wizardStepBadge").textContent = `Step ${step} of 3`;

    document.querySelectorAll(".step-dot").forEach((dot) => {
      dot.classList.toggle("active", Number(dot.dataset.step) <= step);
    });
    document.querySelectorAll(".wizard-step").forEach((panel) => {
      panel.classList.toggle("active", Number(panel.dataset.wizardStep) === step);
    });

    if (step === 2 && !document.getElementById("wizPatientId").value) {
      document.getElementById("wizPatientId").value = generateNextPatientId();
    }
    if (step === 3) {
      updateLiveIdCardPreview();
    }
  }

  function updateLiveIdCardPreview() {
    const name = document.getElementById("wizName").value.trim() || "Patient Name";
    const age = document.getElementById("wizAge").value || "—";
    const gender = document.getElementById("wizGender").value;
    const blood = document.getElementById("wizBlood").value;
    const phone = document.getElementById("wizPhone").value.trim() || "—";
    const address = document.getElementById("wizAddress").value.trim() || state.clinic.address;
    const allergies = document.getElementById("wizAllergies").value.trim() || "None";
    const pid = document.getElementById("wizPatientId").value || generateNextPatientId();

    document.getElementById("cardClinicName").textContent = state.clinic.name;
    document.getElementById("cardClinicId").textContent = `Clinic ID: ${state.clinic.id}`;
    document.getElementById("cardPatientName").textContent = name;
    document.getElementById("cardPatientId").textContent = pid;
    document.getElementById("cardAgeGender").textContent = `${age} / ${gender}`;
    document.getElementById("cardBlood").textContent = blood;
    document.getElementById("cardPhone").textContent = phone;
    document.getElementById("cardAllergies").textContent = allergies;
    document.getElementById("cardAddress").textContent = address;

    const photoBox = document.getElementById("cardPhotoBox");
    photoBox.style.background = wizardAvatarColor;
    if (wizardPhotoDataUrl) {
      photoBox.innerHTML = `<img src="${escapeHtml(wizardPhotoDataUrl)}" alt="Patient" />`;
    } else {
      photoBox.innerHTML = `<span id="cardInitials">${escapeHtml(getInitials(name))}</span>`;
    }
  }

  // ==================== BILLING LINE ITEMS ====================

  function addBillItemRow(desc = "", qty = 1, price = 50) {
    const container = document.getElementById("billItemsContainer");
    const row = document.createElement("div");
    row.className = "bill-item-row";
    row.innerHTML = `
      <input type="text" class="bi-desc" placeholder="Service / Medicine" value="${escapeHtml(desc)}" required />
      <input type="number" class="bi-qty" min="1" value="${Number(qty) || 1}" required />
      <input type="number" class="bi-price" min="0" step="0.01" value="${Number(price) || 0}" required />
      <button type="button" class="btn btn-danger btn-sm bi-remove">&times;</button>
    `;
    row.querySelector(".bi-remove").addEventListener("click", () => {
      if (container.children.length > 1) {
        row.remove();
        recalcBillModalTotal();
      }
    });
    row.querySelectorAll("input").forEach((inp) => inp.addEventListener("input", recalcBillModalTotal));
    container.appendChild(row);
    recalcBillModalTotal();
  }

  function recalcBillModalTotal() {
    const items = Array.from(document.querySelectorAll("#billItemsContainer .bill-item-row")).map((row) => ({
      qty: Number(row.querySelector(".bi-qty").value) || 0,
      price: Number(row.querySelector(".bi-price").value) || 0
    }));
    const discount = Number(document.getElementById("billDiscount").value) || 0;
    const tax = Number(document.getElementById("billTax").value) || 0;
    const total = computeBillTotal({ items, discount, tax });
    document.getElementById("billComputedTotal").textContent = formatMoney(total);
  }

  // ==================== PUBLIC ACTIONS (WINDOW HOOK) ====================

  window.__clinicApp = {
    setTokenStatus(apptId, newStatus) {
      if (newStatus === "In Consultation") {
        // Complete any currently serving token first
        state.appointments.forEach((a) => {
          if (a.status === "In Consultation" && a.id !== apptId) {
            a.status = "Completed";
          }
        });
      }
      const appt = state.appointments.find((a) => a.id === apptId);
      if (!appt) return;
      appt.status = newStatus;
      saveState();
      renderAll();
      showToast(`Token ${appt.token} marked as ${newStatus}`);
    },

    editAppointment(apptId) {
      const appt = state.appointments.find((a) => a.id === apptId);
      if (!appt) return;
      document.getElementById("appointmentModalTitle").textContent = `Edit Appointment (${appt.token})`;
      document.getElementById("editAppointmentId").value = appt.id;
      document.getElementById("apptPatientSelect").value = appt.patientId;
      document.getElementById("apptDoctor").value = appt.doctor;
      document.getElementById("apptDepartment").value = appt.department;
      document.getElementById("apptDate").value = appt.date;
      document.getElementById("apptTime").value = appt.time;
      document.getElementById("apptPriority").value = appt.priority;
      document.getElementById("apptStatus").value = appt.status;
      document.getElementById("apptReason").value = appt.reason || "";
      openModal("appointmentModal");
    },

    deleteAppointment(apptId) {
      state.appointments = state.appointments.filter((a) => a.id !== apptId);
      saveState();
      renderAll();
      showToast("Appointment removed");
    },

    openPatientEdit(patientId) {
      const p = getPatient(patientId);
      if (!p) return;
      document.getElementById("editPatId").value = p.id;
      document.getElementById("editPatName").value = p.name;
      document.getElementById("editPatPhone").value = p.phone;
      document.getElementById("editPatAge").value = p.age;
      document.getElementById("editPatGender").value = p.gender;
      document.getElementById("editPatBlood").value = p.blood;
      document.getElementById("editPatAddress").value = p.address || "";
      document.getElementById("editPatAllergies").value = p.allergies || "";
      openModal("patientEditModal");
    },

    deletePatient(patientId) {
      state.patients = state.patients.filter((p) => p.id !== patientId);
      state.appointments = state.appointments.filter((a) => a.patientId !== patientId);
      state.history = state.history.filter((h) => h.patientId !== patientId);
      state.bills = state.bills.filter((b) => b.patientId !== patientId);
      saveState();
      renderAll();
      showToast("Patient record deleted");
    },

    openPatientHistory(patientId) {
      const p = getPatient(patientId);
      if (!p) return;
      document.getElementById("visitPatientId").value = p.id;
      document.getElementById("visitDate").value = TODAY;
      document.getElementById("addVisitForm").classList.add("hidden");

      document.getElementById("historyPatientTitle").textContent = `${p.name} — Medical History`;
      document.getElementById("historyPatientMeta").textContent = `${p.id} • Age ${p.age} • ${p.gender} • ${p.phone}`;
      document.getElementById("historyPatientBadges").innerHTML = `
        <span class="badge badge-teal">Blood: ${escapeHtml(p.blood)}</span>
        <span class="badge ${p.allergies && p.allergies !== "None" ? "badge-rose" : "badge-slate"}">Allergies: ${escapeHtml(p.allergies || "None")}</span>
      `;

      const records = state.history.filter((h) => h.patientId === p.id);
      const timeline = document.getElementById("historyTimeline");
      if (records.length === 0) {
        timeline.innerHTML = `<p class="muted-text">No visit history recorded yet. Click "+ Add Visit Record" above to log a visit.</p>`;
      } else {
        timeline.innerHTML = records
          .map(
            (r) => `
            <div class="history-entry">
              <div class="history-entry-head">
                <strong>${escapeHtml(r.diagnosis)}</strong>
                <span class="badge badge-blue">${escapeHtml(r.date)} &bull; ${escapeHtml(r.doctor)}</span>
              </div>
              <p class="muted-text"><strong>Vitals:</strong> ${escapeHtml(r.vitals || "Not recorded")}</p>
              <p class="muted-text"><strong>Rx:</strong> ${escapeHtml(r.prescription || "None")}</p>
              ${r.notes ? `<p style="margin-top:0.35rem;font-size:0.86rem">${escapeHtml(r.notes)}</p>` : ""}
            </div>
          `
          )
          .join("");
      }

      openModal("patientHistoryModal");
    },

    markBillPaid(billId) {
      const b = state.bills.find((x) => x.id === billId);
      if (!b) return;
      b.status = "Paid";
      saveState();
      renderAll();
      showToast(`Invoice ${b.id} marked as Paid`);
    },

    editBill(billId) {
      const b = state.bills.find((x) => x.id === billId);
      if (!b) return;
      document.getElementById("billModalTitle").textContent = `Edit Invoice (${b.id})`;
      document.getElementById("editBillId").value = b.id;
      document.getElementById("billPatientSelect").value = b.patientId;
      document.getElementById("billDate").value = b.date;
      document.getElementById("billMethod").value = b.method;
      document.getElementById("billStatus").value = b.status;
      document.getElementById("billDiscount").value = b.discount || 0;
      document.getElementById("billTax").value = b.tax ?? 5;

      const container = document.getElementById("billItemsContainer");
      container.innerHTML = "";
      (b.items || []).forEach((it) => addBillItemRow(it.desc, it.qty, it.price));
      openModal("billModal");
    },

    deleteBill(billId) {
      state.bills = state.bills.filter((b) => b.id !== billId);
      saveState();
      renderAll();
      showToast("Invoice deleted");
    },

    printTokenSlip(apptId) {
      const appt = state.appointments.find((a) => a.id === apptId);
      if (!appt) return;
      const pat = getPatient(appt.patientId);
      document.getElementById("printModalTitle").textContent = `Token Slip — ${appt.token}`;
      document.getElementById("printPreviewContent").innerHTML = `
        <div class="slip-box">
          <div class="slip-header">
            <h3>${escapeHtml(state.clinic.name)}</h3>
            <p class="muted-text">Clinic ID: ${escapeHtml(state.clinic.id)} &bull; ${escapeHtml(state.clinic.phone)}</p>
            <div class="slip-token-big">${escapeHtml(appt.token)}</div>
            <span class="badge ${statusBadgeClass(appt.status)}">${escapeHtml(appt.status)}</span>
          </div>
          <p><strong>Patient:</strong> ${escapeHtml(pat?.name || appt.patientId)} (${escapeHtml(appt.patientId)})</p>
          <p><strong>Doctor:</strong> ${escapeHtml(appt.doctor)} (${escapeHtml(appt.department)})</p>
          <p><strong>Date &amp; Time:</strong> ${escapeHtml(appt.date)} at ${escapeHtml(appt.time)}</p>
          <p><strong>Priority:</strong> ${escapeHtml(appt.priority)}</p>
          <p style="margin-top:0.75rem" class="muted-text">Please stay seated in the waiting lounge until your token is called.</p>
        </div>
      `;
      openModal("printModal");
    },

    printInvoice(billId) {
      const bill = state.bills.find((b) => b.id === billId);
      if (!bill) return;
      const pat = getPatient(bill.patientId);
      const total = computeBillTotal(bill);
      document.getElementById("printModalTitle").textContent = `Invoice Receipt — ${bill.id}`;
      document.getElementById("printPreviewContent").innerHTML = `
        <div class="slip-box">
          <div class="slip-header">
            <h3>${escapeHtml(state.clinic.name)}</h3>
            <p class="muted-text">${escapeHtml(state.clinic.address)} &bull; ${escapeHtml(state.clinic.phone)}</p>
            <p style="margin-top:0.4rem"><strong>INVOICE #${escapeHtml(bill.id)}</strong></p>
          </div>
          <p><strong>Billed To:</strong> ${escapeHtml(pat?.name || bill.patientId)} (${escapeHtml(bill.patientId)})</p>
          <p><strong>Date:</strong> ${escapeHtml(bill.date)} &bull; <strong>Method:</strong> ${escapeHtml(bill.method)} &bull; <strong>Status:</strong> ${escapeHtml(bill.status)}</p>
          <table class="data-table" style="margin-top:0.85rem">
            <thead><tr><th>Description</th><th>Qty</th><th>Unit</th><th>Amount</th></tr></thead>
            <tbody>
              ${(bill.items || [])
                .map(
                  (it) => `
                  <tr>
                    <td>${escapeHtml(it.desc)}</td>
                    <td>${Number(it.qty)}</td>
                    <td>${formatMoney(it.price)}</td>
                    <td>${formatMoney((Number(it.qty) || 0) * (Number(it.price) || 0))}</td>
                  </tr>
                `
                )
                .join("")}
            </tbody>
          </table>
          <div style="margin-top:0.85rem;text-align:right">
            <p class="muted-text">Discount: ${formatMoney(bill.discount || 0)} &bull; Tax: ${Number(bill.tax || 0)}%</p>
            <h3>Total: ${formatMoney(total)}</h3>
          </div>
        </div>
      `;
      openModal("printModal");
    },

    printPatientIdCard(patientId) {
      const p = getPatient(patientId);
      if (!p) return;
      document.getElementById("printModalTitle").textContent = `Patient ID Card — ${p.id}`;
      const photoHtml = p.photo
        ? `<img src="${escapeHtml(p.photo)}" alt="${escapeHtml(p.name)}" />`
        : `<span>${escapeHtml(getInitials(p.name))}</span>`;
      document.getElementById("printPreviewContent").innerHTML = `
        <div class="id-card-preview-wrap">
          <div class="patient-id-card">
            <div class="id-card-header">
              <div>
                <div class="id-clinic-name">${escapeHtml(state.clinic.name)}</div>
                <div class="id-clinic-sub">Clinic ID: ${escapeHtml(state.clinic.id)}</div>
              </div>
              <span class="id-badge-tag">PATIENT ID</span>
            </div>
            <div class="id-card-body">
              <div class="id-photo-box" style="background:${escapeHtml(p.avatarColor || "#0d9488")}">${photoHtml}</div>
              <div class="id-details">
                <h4>${escapeHtml(p.name)}</h4>
                <p class="id-number">${escapeHtml(p.id)}</p>
                <div class="id-meta-grid">
                  <span><strong>Age/Sex:</strong> <em>${escapeHtml(p.age)} / ${escapeHtml(p.gender)}</em></span>
                  <span><strong>Blood:</strong> <em>${escapeHtml(p.blood)}</em></span>
                  <span><strong>Phone:</strong> <em>${escapeHtml(p.phone)}</em></span>
                  <span><strong>Alerts:</strong> <em>${escapeHtml(p.allergies || "None")}</em></span>
                </div>
              </div>
            </div>
            <div class="id-card-footer">
              <span>${escapeHtml(state.clinic.address)}</span>
              <div class="qr-mock"></div>
            </div>
          </div>
        </div>
      `;
      openModal("printModal");
    },

    openPhotoLightbox(photoId) {
      const ph = state.clinic.photos.find((x) => x.id === photoId);
      if (!ph) return;
      document.getElementById("lightboxTitle").textContent = ph.title;
      document.getElementById("lightboxImg").src = ph.src;
      document.getElementById("lightboxCaption").textContent = ph.caption || "";
      openModal("photoLightboxModal");
    },

    removeClinicPhoto(photoId) {
      if (state.clinic.photos.length <= 1) return;
      state.clinic.photos = state.clinic.photos.filter((x) => x.id !== photoId);
      saveState();
      renderAll();
      showToast("Clinic photo removed");
    }
  };

  // ==================== EVENT BINDINGS ====================

  function bindEvents() {
    // Sidebar nav & goto buttons
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.goto));
    });

    // Mobile Sidebar Drawer
    document.getElementById("openSidebarBtn").addEventListener("click", () => {
      document.getElementById("sidebar").classList.add("open");
      document.getElementById("sidebarBackdrop").classList.add("open");
    });
    const closeDrawer = () => {
      document.getElementById("sidebar").classList.remove("open");
      document.getElementById("sidebarBackdrop").classList.remove("open");
    };
    document.getElementById("closeSidebarBtn").addEventListener("click", closeDrawer);
    document.getElementById("sidebarBackdrop").addEventListener("click", closeDrawer);

    // Global Search
    const searchInput = document.getElementById("globalSearchInput");
    searchInput.addEventListener("input", handleGlobalSearch);
    document.getElementById("clearSearchBtn").addEventListener("click", () => {
      searchInput.value = "";
      handleGlobalSearch();
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrapper")) {
        document.getElementById("globalSearchResults").classList.add("hidden");
      }
    });

    // Topbar Quick Buttons
    const openNewApptModal = () => {
      document.getElementById("appointmentModalTitle").textContent = "Book Appointment & Issue Token";
      document.getElementById("editAppointmentId").value = "";
      document.getElementById("appointmentForm").reset();
      document.getElementById("apptDate").value = TODAY;
      document.getElementById("apptTime").value = new Date().toTimeString().slice(0, 5);
      populatePatientSelects();
      openModal("appointmentModal");
    };
    document.getElementById("quickTokenBtn").addEventListener("click", openNewApptModal);
    document.getElementById("openAppointmentModalBtn").addEventListener("click", openNewApptModal);

    document.getElementById("quickCreateIdBtn").addEventListener("click", () => switchView("createid"));
    document.getElementById("openCreateIdFromPatientsBtn").addEventListener("click", () => switchView("createid"));

    // Dashboard Edit Mode
    const toggleDashEdit = (forceVal) => {
      dashboardEditMode = typeof forceVal === "boolean" ? forceVal : !dashboardEditMode;
      renderDashboard();
    };
    document.getElementById("toggleDashboardEditBtn").addEventListener("click", () => toggleDashEdit());
    document.getElementById("doneDashboardEditBtn").addEventListener("click", () => toggleDashEdit(false));
    document.getElementById("openClinicEditModalBtn").addEventListener("click", () => switchView("createid"));

    document.querySelectorAll(".dash-edit-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const slot = chip.dataset.editKpi;
        const cfg = state.dashboardConfig;
        document.getElementById("editKpiSlot").value = slot;
        document.getElementById("editKpiTitle").value = cfg[`kpi${slot}Title`] || "";
        document.getElementById("editKpiNote").value = cfg[`kpi${slot}Note`] || "";
        openModal("kpiEditModal");
      });
    });

    document.getElementById("kpiEditForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const slot = document.getElementById("editKpiSlot").value;
      state.dashboardConfig[`kpi${slot}Title`] = document.getElementById("editKpiTitle").value.trim();
      state.dashboardConfig[`kpi${slot}Note`] = document.getElementById("editKpiNote").value.trim();
      saveState();
      closeModal("kpiEditModal");
      renderDashboard();
      showToast("Dashboard card updated");
    });

    // Call Next Token
    const callNextWaiting = () => {
      const next =
        state.appointments.find((a) => a.status === "Waiting" && a.priority === "Urgent") ||
        state.appointments.find((a) => a.status === "Waiting");
      if (!next) {
        showToast("No waiting tokens in queue.");
        return;
      }
      window.__clinicApp.setTokenStatus(next.id, "In Consultation");
    };
    document.getElementById("callNextTokenBtn").addEventListener("click", callNextWaiting);
    document.getElementById("callNextTokenBtn2").addEventListener("click", callNextWaiting);

    document.getElementById("completeCurrentTokenBtn").addEventListener("click", () => {
      const cur = state.appointments.find((a) => a.status === "In Consultation");
      if (cur) window.__clinicApp.setTokenStatus(cur.id, "Completed");
    });

    document.getElementById("printCurrentTokenBtn").addEventListener("click", () => {
      const cur = state.appointments.find((a) => a.status === "In Consultation");
      if (cur) window.__clinicApp.printTokenSlip(cur.id);
    });

    // Appointment Form Submit
    document.getElementById("appointmentForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("editAppointmentId").value;
      const payload = {
        patientId: document.getElementById("apptPatientSelect").value,
        doctor: document.getElementById("apptDoctor").value.trim(),
        department: document.getElementById("apptDepartment").value,
        date: document.getElementById("apptDate").value,
        time: document.getElementById("apptTime").value,
        priority: document.getElementById("apptPriority").value,
        status: document.getElementById("apptStatus").value,
        reason: document.getElementById("apptReason").value.trim()
      };

      if (payload.status === "In Consultation") {
        state.appointments.forEach((a) => {
          if (a.status === "In Consultation" && a.id !== editId) a.status = "Completed";
        });
      }

      if (editId) {
        const idx = state.appointments.findIndex((a) => a.id === editId);
        if (idx !== -1) state.appointments[idx] = { ...state.appointments[idx], ...payload };
        showToast("Appointment updated");
      } else {
        const tokenNum = `T-${state.nextTokenSeq++}`;
        state.appointments.unshift({
          id: `APT-${Date.now()}`,
          token: tokenNum,
          ...payload
        });
        showToast(`Issued Token ${tokenNum}`);
      }

      saveState();
      closeModal("appointmentModal");
      renderAll();
    });

    // Token Filters
    document.getElementById("tokenStatusFilters").addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      document.querySelectorAll("#tokenStatusFilters .pill").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      tokenFilterStatus = btn.dataset.status;
      renderAppointments();
    });
    document.getElementById("appointmentSearchInput").addEventListener("input", renderAppointments);

    // Patient Filters & Edit Form
    document.getElementById("patientFilterInput").addEventListener("input", renderPatients);
    document.getElementById("patientGenderFilter").addEventListener("change", renderPatients);
    document.getElementById("patientEditForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const id = document.getElementById("editPatId").value;
      const pat = getPatient(id);
      if (!pat) return;
      pat.name = document.getElementById("editPatName").value.trim();
      pat.phone = document.getElementById("editPatPhone").value.trim();
      pat.age = Number(document.getElementById("editPatAge").value) || pat.age;
      pat.gender = document.getElementById("editPatGender").value;
      pat.blood = document.getElementById("editPatBlood").value;
      pat.address = document.getElementById("editPatAddress").value.trim();
      pat.allergies = document.getElementById("editPatAllergies").value.trim() || "None";
      saveState();
      closeModal("patientEditModal");
      renderAll();
      showToast("Patient details saved");
    });

    // Patient History Add Visit
    document.getElementById("toggleAddVisitBtn").addEventListener("click", () => {
      document.getElementById("addVisitForm").classList.toggle("hidden");
    });
    document.getElementById("cancelAddVisitBtn").addEventListener("click", () => {
      document.getElementById("addVisitForm").classList.add("hidden");
    });
    document.getElementById("addVisitForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const patientId = document.getElementById("visitPatientId").value;
      state.history.unshift({
        id: `HIS-${Date.now()}`,
        patientId,
        date: document.getElementById("visitDate").value,
        doctor: document.getElementById("visitDoctor").value.trim(),
        vitals: document.getElementById("visitVitals").value.trim(),
        diagnosis: document.getElementById("visitDiagnosis").value.trim(),
        prescription: document.getElementById("visitPrescription").value.trim(),
        notes: document.getElementById("visitNotes").value.trim()
      });
      saveState();
      e.target.reset();
      window.__clinicApp.openPatientHistory(patientId);
      renderDashboard();
      renderMasterTable();
      showToast("Visit record added to patient history");
    });

    // Billing Modal & Filters
    const openNewBillModal = () => {
      document.getElementById("billModalTitle").textContent = "Create Patient Bill";
      document.getElementById("editBillId").value = "";
      document.getElementById("billForm").reset();
      document.getElementById("billDate").value = TODAY;
      document.getElementById("billTax").value = 5;
      document.getElementById("billDiscount").value = 0;
      populatePatientSelects();
      document.getElementById("billItemsContainer").innerHTML = "";
      addBillItemRow("Doctor Consultation", 1, 60);
      openModal("billModal");
    };
    document.getElementById("openBillModalBtn").addEventListener("click", openNewBillModal);
    document.getElementById("dashNewBillBtn").addEventListener("click", openNewBillModal);
    document.getElementById("addBillItemBtn").addEventListener("click", () => addBillItemRow("", 1, 25));
    document.getElementById("billDiscount").addEventListener("input", recalcBillModalTotal);
    document.getElementById("billTax").addEventListener("input", recalcBillModalTotal);

    document.getElementById("billForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const editId = document.getElementById("editBillId").value;
      const items = Array.from(document.querySelectorAll("#billItemsContainer .bill-item-row")).map((row) => ({
        desc: row.querySelector(".bi-desc").value.trim(),
        qty: Number(row.querySelector(".bi-qty").value) || 1,
        price: Number(row.querySelector(".bi-price").value) || 0
      }));
      const payload = {
        patientId: document.getElementById("billPatientSelect").value,
        date: document.getElementById("billDate").value,
        method: document.getElementById("billMethod").value,
        status: document.getElementById("billStatus").value,
        discount: Number(document.getElementById("billDiscount").value) || 0,
        tax: Number(document.getElementById("billTax").value) || 0,
        items
      };
      if (editId) {
        const idx = state.bills.findIndex((b) => b.id === editId);
        if (idx !== -1) state.bills[idx] = { ...state.bills[idx], ...payload };
        showToast("Invoice updated");
      } else {
        const seq = String(state.nextBillSeq++).padStart(2, "0");
        const invId = `INV-2026-${seq}`;
        state.bills.unshift({ id: invId, ...payload });
        showToast(`Invoice ${invId} created`);
      }
      saveState();
      closeModal("billModal");
      renderAll();
    });

    document.getElementById("billStatusFilters").addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      document.querySelectorAll("#billStatusFilters .pill").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      billFilterStatus = btn.dataset.billStatus;
      renderBilling();
    });
    document.getElementById("billSearchInput").addEventListener("input", renderBilling);

    // Master Data Table Controls
    document.getElementById("dataTableTabs").addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      document.querySelectorAll("#dataTableTabs .pill").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      masterDataset = btn.dataset.dataset;
      masterSort = { key: null, dir: "asc" };
      masterPage = 1;
      renderMasterTable();
    });
    document.getElementById("masterTableSearch").addEventListener("input", () => {
      masterPage = 1;
      renderMasterTable();
    });
    document.getElementById("masterRowsPerPage").addEventListener("change", () => {
      masterPage = 1;
      renderMasterTable();
    });
    document.getElementById("prevPageBtn").addEventListener("click", () => {
      if (masterPage > 1) {
        masterPage--;
        renderMasterTable();
      }
    });
    document.getElementById("nextPageBtn").addEventListener("click", () => {
      masterPage++;
      renderMasterTable();
    });

    document.getElementById("exportCsvBtn").addEventListener("click", () => {
      const cfg = getMasterDatasetConfig();
      const header = cfg.columns.map((c) => `"${c.label}"`).join(",");
      const lines = cfg.rows.map((r) =>
        cfg.columns.map((c) => `"${String(r[c.key] ?? "").replace(/"/g, '""')}"`).join(",")
      );
      const csv = [header, ...lines].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `clinic-${masterDataset}-${TODAY}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      showToast(`Exported ${masterDataset} CSV`);
    });

    // 3-Step Patient ID Wizard
    document.getElementById("wizNext1").addEventListener("click", () => {
      const name = document.getElementById("wizName").value.trim();
      const phone = document.getElementById("wizPhone").value.trim();
      const age = document.getElementById("wizAge").value.trim();
      if (!name || !phone || !age) {
        showToast("Please fill in Name, Phone, and Age first.");
        return;
      }
      setWizardStep(2);
    });
    document.getElementById("wizBack2").addEventListener("click", () => setWizardStep(1));
    document.getElementById("wizNext2").addEventListener("click", () => setWizardStep(3));
    document.getElementById("wizBack3").addEventListener("click", () => setWizardStep(2));

    document.querySelectorAll(".step-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        const target = Number(dot.dataset.step);
        if (target > 1 && !document.getElementById("wizName").value.trim()) {
          showToast("Enter patient details in Step 1 first.");
          return;
        }
        setWizardStep(target);
      });
    });

    document.getElementById("regenPatientIdBtn").addEventListener("click", () => {
      state.nextPatientSeq += 1;
      document.getElementById("wizPatientId").value = generateNextPatientId();
    });

    document.getElementById("wizColorPicker").addEventListener("click", (e) => {
      const swatch = e.target.closest(".color-swatch");
      if (!swatch) return;
      document.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("active"));
      swatch.classList.add("active");
      wizardAvatarColor = swatch.dataset.color;
      wizardPhotoDataUrl = "";
      document.getElementById("wizPhotoUpload").value = "";
    });

    document.getElementById("wizPhotoUpload").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        wizardPhotoDataUrl = String(reader.result || "");
        if (wizardStep === 3) updateLiveIdCardPreview();
        showToast("Patient photo attached to ID Card");
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("printWizardIdBtn").addEventListener("click", () => {
      updateLiveIdCardPreview();
      document.getElementById("printModalTitle").textContent = "Print Patient ID Card";
      document.getElementById("printPreviewContent").innerHTML =
        `<div class="id-card-preview-wrap">${document.getElementById("liveIdCard").outerHTML}</div>`;
      openModal("printModal");
    });

    document.getElementById("patientIdWizardForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const pid = document.getElementById("wizPatientId").value || generateNextPatientId();
      const newPat = {
        id: pid,
        name: document.getElementById("wizName").value.trim(),
        phone: document.getElementById("wizPhone").value.trim(),
        age: Number(document.getElementById("wizAge").value) || 0,
        gender: document.getElementById("wizGender").value,
        blood: document.getElementById("wizBlood").value,
        address: document.getElementById("wizAddress").value.trim() || state.clinic.address,
        emergency: document.getElementById("wizEmergency").value.trim(),
        allergies: document.getElementById("wizAllergies").value.trim() || "None",
        avatarColor: wizardAvatarColor,
        photo: wizardPhotoDataUrl
      };
      state.patients.unshift(newPat);
      state.nextPatientSeq += 1;
      saveState();

      e.target.reset();
      wizardPhotoDataUrl = "";
      document.getElementById("wizPatientId").value = generateNextPatientId();
      setWizardStep(1);
      renderAll();
      showToast(`Saved Patient ID ${pid}`);
    });

    // Clinic Profile & Pics of Clinic
    document.getElementById("clinicProfileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.clinic.id = document.getElementById("clinicIdInput").value.trim();
      state.clinic.name = document.getElementById("clinicNameInput").value.trim();
      state.clinic.phone = document.getElementById("clinicPhoneInput").value.trim();
      state.clinic.hours = document.getElementById("clinicHoursInput").value.trim();
      state.clinic.address = document.getElementById("clinicAddressInput").value.trim();
      saveState();
      renderAll();
      showToast("Clinic ID & profile updated");
    });

    document.getElementById("addClinicPhotoInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const cleanTitle = file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "Clinic Photo";
        state.clinic.photos.unshift({
          id: `ph-${Date.now()}`,
          title: cleanTitle,
          caption: "Uploaded clinic photo",
          src: String(reader.result || ""),
          builtIn: false
        });
        saveState();
        renderAll();
        showToast("Clinic photo added to gallery");
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });

    // Modal Close & Print
    document.querySelectorAll(".modal-close").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.querySelectorAll(".modal").forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.add("hidden");
      });
    });
    document.getElementById("triggerBrowserPrintBtn").addEventListener("click", () => window.print());

    // Reset Demo Data
    document.getElementById("resetDemoBtn").addEventListener("click", () => {
      state = createSeedState();
      saveState();
      renderAll();
      showToast("Demo clinic data restored");
    });
  }

  // ==================== INIT ====================

  bindEvents();
  document.getElementById("wizPatientId").value = generateNextPatientId();
  renderAll();
})();
