document.addEventListener("DOMContentLoaded", () => {
  const saveBtn = document.getElementById("savePatientBtn");
  const exportPdfBtn = document.getElementById("exportPatientPdfBtn");

  // Disable Save initially
  saveBtn.disabled = true;

  function enableSave() {
    saveBtn.disabled = false;
  }

  function makeEditableRow(rowObj, keys, isNewRow = false) {
    const tr = document.createElement("tr");

    keys.forEach((k, idx) => {
      const td = document.createElement("td");

      if (!isNewRow && idx === 0) {
        // Preloaded rows → first column read-only
        td.textContent = rowObj[k] || "";
      } else {
        // Editable (all fields for new rows, columns 2–4 for preloaded rows)
        const input = document.createElement("input");
        input.type = "text";
        input.value = rowObj[k] || "";
        input.addEventListener("input", () => {
          rowObj[k] = input.value;
          enableSave();
        });
        td.appendChild(input);
      }

      tr.appendChild(td);
    });

    return tr;
  }

  function renderTable(tbody, rows, keys) {
    tbody.innerHTML = "";
    rows.forEach((r, idx) => {
      const isNewRow = r.isNewRow === true; // flag for new rows
      tbody.appendChild(makeEditableRow(r, keys, isNewRow));
    });
  }

  function addRowHandler(buttonId, rows, keys, tableId) {
    document.getElementById(buttonId).addEventListener("click", () => {
      const emptyRow = {};
      keys.forEach(k => { emptyRow[k] = ""; });
      emptyRow.isNewRow = true; // mark as new row
      rows.push(emptyRow);
      renderTable(document.querySelector(`#${tableId} tbody`), rows, keys);
      enableSave(); // enable save after adding row
    });
  }

  // Patient Info Questions (preloaded rows → first column read-only)
  const patientRows = [
    {
      Data: "Add and Edit Site Additional Field Enabled",
      MaxChars: "1",
      Range: "0: No, 1: Yes",
      Details: "At System Launch: X"
    },
    {
      Data: "Additional Field Label",
      MaxChars: "Variable",
      Range: "Label String",
      Details: "Enter exact label"
    },
    {
      Data: "Additional Field Drop-Down Options",
      MaxChars: "1",
      Range: "1: X, 2: Y, 3: Z",
      Details: "Displayed in order documented"
    },
    {
      Data: "Protocol Approval Drop-Down Options",
      MaxChars: "1",
      Range: "1: Initial, 2:, 3:",
      Details: "At System Launch: 1"
    },
    {
      Data: "First Subject Transaction",
      MaxChars: "1",
      Range: "1: Screening, 2: Randomization/Enrollment, 3: Pre-Screening",
      Details: "At System Launch: X"
    },
    {
      Data: "Subject Numbering Methodology",
      MaxChars: "1",
      Range: "1: Assigned by IRT, 2: Includes Cohort ID, 3: Entered by Site",
      Details: "At System Launch: X"
    },
    {
      Data: "Subject Number",
      MaxChars: "12",
      Range: "Multiple patterns for Cohort/Non-Cohort assignment",
      Details: "At System Launch: 2"
    },
    {
      Data: "Subject Re Pre-screening Number Configuration",
      MaxChars: "1",
      Range: "1: Remains same, 2: Next in Range, 3: Entered by Site, 4: +XX Increment",
      Details: "At System Launch: X"
    },
    {
      Data: "Maximum Number of Re Pre-screening Transactions",
      MaxChars: "Variable",
      Range: "[Fill]",
      Details: "At System Launch: X"
    },
    {
      Data: "Demographics Check for Duplicate Subject",
      MaxChars: "1",
      Range: "0: Not Enforced, 1: Enabled",
      Details: "At System Launch: 1"
    }
  ];

  const keys = ["Data", "MaxChars", "Range", "Details"];

  // Render initial rows
  renderTable(document.querySelector("#patientTable tbody"), patientRows, keys);

  // Add row handler
  addRowHandler("addPatientRow", patientRows, keys, "patientTable");

  // Save to localStorage
  saveBtn.addEventListener("click", () => {
    localStorage.setItem("patientData", JSON.stringify(patientRows));
    alert("Patient Information saved!");
    saveBtn.disabled = true; // disable save until next change
  });

  // Export PDF
  exportPdfBtn.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Patient Information", 10, 10);
    let y = 20;
    patientRows.forEach(r => {
      doc.text(`${r.Data} | ${r.MaxChars} | ${r.Range} | ${r.Details}`, 10, y);
      y += 8;
      if (y > 270) { doc.addPage(); y = 20; }
    });
    doc.save("patient_information.pdf");
  });
});
