document.addEventListener("DOMContentLoaded", () => {
  const uploadForm = document.getElementById("uploadForm");
  const fileInput = document.getElementById("fileInput");
  const uploadBtn = document.getElementById("uploadBtn");
  const successMessage = document.getElementById("successMessage");

  const expandAllBtn = document.getElementById("expandAllBtn");
  const collapseAllBtn = document.getElementById("collapseAllBtn");

  const protocolSection = document.getElementById("result");
  const visitSection = document.getElementById("visit-section");
  const unscheduledSection = document.getElementById("unscheduled-section");

  const footerButtons = document.getElementById("footer-buttons");
  const gotoContainer = document.getElementById("gotoContainer");
  const gotoInventoryBtn = document.getElementById("gotoInventory"); // ONLY this now

  let parsedData = null;

  /* ------------------------
     Upload JSON
     ------------------------ */
  uploadForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const file = fileInput.files[0];
    if (!file) return alert("Please select a JSON file.");

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        parsedData = JSON.parse(evt.target.result);
        localStorage.setItem('uploadedProtocolJSON', JSON.stringify(parsedData));
        renderData(parsedData);

        successMessage.style.display = "block";
        uploadBtn.disabled = true;
        uploadBtn.classList.add("disabled");

        protocolSection.style.display = "block";
        visitSection.style.display = "block";
        footerButtons.style.display = "flex";
        gotoContainer.style.display = "flex";

        // Expand all by default after load
        requestAnimationFrame(() => {
          expandAllPanels();
          updateOpenPanelsMaxHeight();
        });
      } catch (err) {
        console.error(err);
        alert("Invalid JSON");
      }
    };
    reader.readAsText(file);
  });

  /* ------------------------
     Expand / Collapse All
     ------------------------ */
  expandAllBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    expandAllPanels();
  });

  collapseAllBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    collapseAllPanels();
  });

  function expandAllPanels() {
    document.querySelectorAll(".panel-body").forEach(b => {
      b.classList.add("open");
      b.style.maxHeight = b.scrollHeight + "px";
    });
    document.querySelectorAll(".panel-toggle").forEach(t => t.textContent = "[-]");
  }

  function collapseAllPanels() {
    document.querySelectorAll(".panel-body").forEach(b => {
      b.classList.remove("open");
      b.style.maxHeight = "0px";
    });
    document.querySelectorAll(".panel-toggle").forEach(t => t.textContent = "[+]");
  }

  function updateOpenPanelsMaxHeight() {
    document.querySelectorAll(".panel-body.open").forEach(b => {
      b.style.maxHeight = b.scrollHeight + "px";
    });
  }

  /* ------------------------
     Toggle Logic
     ------------------------ */
  document.querySelectorAll(".panel-header").forEach(header => {
    header.addEventListener("click", (e) => {
      if (e.target.closest(".panel-controls")) return;
      if (e.target.classList.contains("panel-toggle")) return;
      const panel = header.closest(".panel");
      const body = panel.querySelector(".panel-body");
      const toggle = panel.querySelector(".panel-toggle");
      togglePanel(body, toggle);
    });
  });

  document.querySelectorAll(".panel-toggle").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const panel = btn.closest(".panel");
      const body = panel.querySelector(".panel-body");
      togglePanel(body, btn);
    });
  });

  function togglePanel(body, toggle) {
    if (!body) return;
    if (body.classList.contains("open")) {
      body.style.maxHeight = body.scrollHeight + "px";
      requestAnimationFrame(() => {
        body.classList.remove("open");
        body.style.maxHeight = "0px";
      });
      if (toggle) toggle.textContent = "[+]";
    } else {
      body.classList.add("open");
      body.style.maxHeight = body.scrollHeight + "px";
      if (toggle) toggle.textContent = "[-]";
    }
  }

  /* ------------------------
     Render JSON Data
     ------------------------ */
  function renderData(data) {
    const {
      VisitSchedule,
      visit_schedule,
      ["Visit Schedule"]: vs,
      UnscheduledVisitsAllowed,
      UnscheduledVisitLogic,
      UnscheduledDispensationLogic,
      ...rest
    } = data;

    // Protocol Information
    document.getElementById("protocol-content").innerHTML = renderObject(rest);

    // Visit Schedule
    let visitData = visit_schedule || VisitSchedule || vs;
    if (typeof visitData === "string") {
      try {
        visitData = visitData.replace(/```json/gi, "").replace(/```/g, "").trim();
        visitData = JSON.parse(visitData);
        localStorage.setItem('uploadedProtocolJSON', JSON.stringify(parsedData));
      } catch {
        visitData = null;
      }
    }
    if (visitData) {
      document.getElementById("visit-table").innerHTML = buildTable(visitData);
    } else {
      document.getElementById("visit-table").innerHTML = "<p>No visit schedule found.</p>";
    }

    // Unscheduled Visits
    let unscheduledData =
      UnscheduledVisitsAllowed ||
      UnscheduledVisitLogic ||
      UnscheduledDispensationLogic ||
      data["Unscheduled Visits"];

    if (unscheduledData) {
      unscheduledSection.style.display = "block";
      if (typeof unscheduledData === "string") {
        try {
          unscheduledData = JSON.parse(unscheduledData.replace(/```json/gi, "").replace(/```/g, "").trim());
          localStorage.setItem('uploadedProtocolJSON', JSON.stringify(parsedData));
        } catch {}
      }

      if (unscheduledData && Array.isArray(unscheduledData.UnscheduledVisitDetails)) {
        const headerHtml = `<div><strong>Unscheduled Visits Allowed:</strong> ${unscheduledData.UnscheduledVisitsAllowed || ''}</div>
                            <div><strong>Reason:</strong> ${unscheduledData.Reason || ''}</div>`;
        const tableHtml = buildTable(unscheduledData.UnscheduledVisitDetails);
        document.getElementById("unscheduled-content").innerHTML = headerHtml + tableHtml;
      } else {
        document.getElementById("unscheduled-content").innerHTML = renderObject(unscheduledData);
      }
    } else {
      unscheduledSection.style.display = "none";
    }
  }

  function renderObject(obj) {
    if (obj === null || obj === undefined) return `<span>-</span>`;
    if (typeof obj !== "object") return `<span>${String(obj)}</span>`;

    if (Array.isArray(obj)) {
      if (obj.length === 0) return "<div>(empty)</div>";
      if (typeof obj[0] === "object") return buildTable(obj);
      return `<ul>${obj.map(v => `<li>${String(v)}</li>`).join("")}</ul>`;
    }

    let html = `<div class="section-block">`;
    for (let [key, value] of Object.entries(obj)) {
      if (typeof value === "object") {
        html += `<div class="section-subtitle"><strong>${key}:</strong></div>`;
        html += `<div class="section-content">${renderObject(value)}</div>`;
      } else {
        html += `<div><strong>${key}:</strong> ${value}</div>`;
      }
    }
    html += `</div>`;
    return html;
  }

  function buildTable(rows) {
    if (!Array.isArray(rows) || rows.length === 0) return "<p>No data</p>";
    const cols = Object.keys(rows[0]);
    let html = "<table><thead><tr>";
    cols.forEach(c => html += `<th>${c}</th>`);
    html += "</tr></thead><tbody>";
    rows.forEach(r => {
      html += "<tr>";
      cols.forEach(c => html += `<td>${r[c] || ""}</td>`);
      html += "</tr>";
    });
    html += "</tbody></table>";
    return html;
  }

  /* ------------------------
     Navigation
     ------------------------ */
  gotoInventoryBtn.addEventListener("click", () => {
    window.location.href = "inventory.html";
  });
});