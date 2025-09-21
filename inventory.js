document.addEventListener("DOMContentLoaded", () => {
// Load uploaded protocol JSON if present
const uploadedProtocol = JSON.parse(localStorage.getItem('uploadedProtocolJSON') || 'null');
if (uploadedProtocol) {
  if (Array.isArray(uploadedProtocol.inventoryQuestions)) {
    inventoryQuestions.splice(0, inventoryQuestions.length, ...uploadedProtocol.inventoryQuestions);
  } else if (Array.isArray(uploadedProtocol.InventoryParameters)) {
    inventoryQuestions.splice(0, inventoryQuestions.length, ...uploadedProtocol.InventoryParameters);
  }
}

  const saveBtn = document.getElementById("saveBtn");
  const exportPdfBtn = document.getElementById("exportPdfBtn");

  function renderInventoryParameters() {
    const tbody = document.querySelector("#inventoryTable tbody");
    tbody.innerHTML = "";
    inventoryQuestions.forEach(q => {
      const tr = document.createElement("tr");

      // Question
      const tdQ = document.createElement("td");
      tdQ.textContent = q.Question;
      tr.appendChild(tdQ);

      // Option Number
      const tdNum = document.createElement("td");
      tdNum.textContent = q.OptionNumber;
      tr.appendChild(tdNum);

      // Options (dropdown)
      const tdOpts = document.createElement("td");
      const select = document.createElement("select");
      q.Options.forEach(opt => {
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        if (opt === q.SelectedOption) option.selected = true;
        select.appendChild(option);
      });
      select.addEventListener("change", (e) => q.SelectedOption = e.target.value);
      tdOpts.appendChild(select);
      tr.appendChild(tdOpts);

      // Launch Value (editable)
      const tdLaunch = document.createElement("td");
      const input = document.createElement("input");
      input.type = "text";
      input.value = q.LaunchValue;
      input.addEventListener("input", (e) => q.LaunchValue = e.target.value);
      tdLaunch.appendChild(input);
      tr.appendChild(tdLaunch);

      tbody.appendChild(tr);
    });
  }

  function makeEditableRow(rowObj, keys) {
    const tr = document.createElement("tr");
    tr.innerHTML = keys.map(k => `<td><input type="text" value="${rowObj[k] || ""}"></td>`).join("");
    Array.from(tr.querySelectorAll("input")).forEach((inp, i) => {
      inp.addEventListener("input", () => rowObj[keys[i]] = inp.value);
    });
    return tr;
  }

  function renderTable(tbody, rows, keys) {
    tbody.innerHTML = "";
    rows.forEach(r => tbody.appendChild(makeEditableRow(r, keys)));
  }

  function addRowHandler(buttonId, rows, keys, tableId) {
    document.getElementById(buttonId).addEventListener("click", () => {
      rows.push(Object.fromEntries(keys.map(k => [k, ""])));
      renderTable(document.querySelector(`#${tableId} tbody`), rows, keys);
    });
  }

  // Inventory Parameters Data (options as array)
  const inventoryQuestions = [
    {
      Question: "Initial Shipment Trigger",
      OptionNumber: "1",
      Options: [
        "1: Site Activation",
        "2: First Subject Screened at Site",
        "3: First Subject Run-In at Site",
        "4: First Subject Enrollment at Site",
        "5: Custom by Kit Type Rules"
      ],
      SelectedOption: "1: Site Activation",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Start Automated Resupply Trigger",
      OptionNumber: "3",
      Options: [
        "1: Kit Type Below Threshold",
        "2: First Subject Screened at Site",
        "3: First Subject Run-In at Site",
        "4: First Subject Enrollment at Site",
        "5: Custom by Kit Type Rules"
      ],
      SelectedOption: "1: Kit Type Below Threshold",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Predictive Resupply Trigger",
      OptionNumber: "1",
      Options: [
        "1: First Subject Screened at Site",
        "2: First Subject Run-In at Site",
        "3: First Subject Enrolled at Site",
        "4: Custom"
      ],
      SelectedOption: "1: First Subject Screened at Site",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Predict for Temporarily Held Subjects",
      OptionNumber: "1",
      Options: [
        "1: Include in Predictive Algorithm",
        "2: Do Not Include in Predictive Algorithm"
      ],
      SelectedOption: "1: Include in Predictive Algorithm",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Predict for Temporarily Held Drug Types",
      OptionNumber: "1",
      Options: [
        "1: Include in Predictive Algorithm",
        "2: Do Not Include in Predictive Algorithm"
      ],
      SelectedOption: "1: Include in Predictive Algorithm",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Expiry Alert Value (Days Prior to Expiry) Site",
      OptionNumber: "3",
      Options: ["1–999"],
      SelectedOption: "1–999",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Do Not Ship Alert Value (Days Prior to DNS) Depot",
      OptionNumber: "3",
      Options: ["1–999"],
      SelectedOption: "1–999",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Unacknowledged Shipment Alert Trigger Site",
      OptionNumber: "2",
      Options: ["0–99"],
      SelectedOption: "0–99",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Unacknowledged Shipment Alert Trigger Depot",
      OptionNumber: "2",
      Options: ["0–99"],
      SelectedOption: "0–99",
      LaunchValue: "At System Launch: X"
    },
    {
      Question: "Additional Delivery Enabled",
      OptionNumber: "1",
      Options: ["0: No", "1: Yes"],
      SelectedOption: "0: No",
      LaunchValue: "At System Launch: X"
    }
  ];

  // Other Sections (unchanged from before)
  const countryRows = [
    { Country: "Japan", ISO: "392", Range: "3920001-3920999", Translation: "English", AgeCollection: "Years", MinAge: "18", MaxAge: "120", YOB: "YYYY", CustomAge: "n/a", Gender: "TBC", Window: "TBC" }
  ];
  const depotRows = [
    { DepotID: "Montpellier", Location: "Sanofi France Local", Type: "Local", ShipsSites: "Czech Republic,Germany,Netherlands,Poland", ShipsDepots: "All local depots", Returns: "n/a", Release: "Manual Shipment", Integration: "PMD P01", Address: "Not managed in IRT" }
  ];
  const predictionRows = [
    { KitID: "1", Unblinded: "BIVV020", Blinded: "BIVV020", Request: "Numbered", Blind: "Open Label", Group: "1", Duration: "TBC", Short: "TBC", Long: "TBC", Contents: "1Vial", Temp: "Cold Product" }
  ];
  const dniRows = [
    { KitID: "1", Unblinded: "BIVV020", DNI: "TBC", DNS: "TBC", DND: "TBC", SiteMin: "1", SiteMax: "TBC", DepotMin: "1", DepotMax: "TBC", PSU: "No", MinKits: "1" }
  ];
  const thresholdRows = [
    { Level: "Non-Enrolling", Kit: "BIVV020", InitQty: "TBC", Min: "TBC", Max: "TBC", PV: "TBC" }
  ];
  const lowDepotRows = [
    { DepotID: "Japan", KitID: "1", Unblinded: "BIVV020", Alert: "TBC" }
  ];

  // Render
  renderInventoryParameters();
  renderTable(document.querySelector("#countryTable tbody"), countryRows, ["Country","ISO","Range","Translation","AgeCollection","MinAge","MaxAge","YOB","CustomAge","Gender","Window"]);
  renderTable(document.querySelector("#depotTable tbody"), depotRows, ["DepotID","Location","Type","ShipsSites","ShipsDepots","Returns","Release","Integration","Address"]);
  renderTable(document.querySelector("#predictionTable tbody"), predictionRows, ["KitID","Unblinded","Blinded","Request","Blind","Group","Duration","Short","Long","Contents","Temp"]);
  renderTable(document.querySelector("#dniTable tbody"), dniRows, ["KitID","Unblinded","DNI","DNS","DND","SiteMin","SiteMax","DepotMin","DepotMax","PSU","MinKits"]);
  renderTable(document.querySelector("#thresholdTable tbody"), thresholdRows, ["Level","Kit","InitQty","Min","Max","PV"]);
  renderTable(document.querySelector("#lowDepotTable tbody"), lowDepotRows, ["DepotID","KitID","Unblinded","Alert"]);

  // Add Row Handlers
  addRowHandler("addCountryRow", countryRows, ["Country","ISO","Range","Translation","AgeCollection","MinAge","MaxAge","YOB","CustomAge","Gender","Window"], "countryTable");
  addRowHandler("addDepotRow", depotRows, ["DepotID","Location","Type","ShipsSites","ShipsDepots","Returns","Release","Integration","Address"], "depotTable");
  addRowHandler("addPredictionRow", predictionRows, ["KitID","Unblinded","Blinded","Request","Blind","Group","Duration","Short","Long","Contents","Temp"], "predictionTable");
  addRowHandler("addDniRow", dniRows, ["KitID","Unblinded","DNI","DNS","DND","SiteMin","SiteMax","DepotMin","DepotMax","PSU","MinKits"], "dniTable");
  addRowHandler("addThresholdRow", thresholdRows, ["Level","Kit","InitQty","Min","Max","PV"], "thresholdTable");
  addRowHandler("addLowDepotRow", lowDepotRows, ["DepotID","KitID","Unblinded","Alert"], "lowDepotTable");

  // Save
  saveBtn.addEventListener("click", () => {
    const allData = { inventoryQuestions, countryRows, depotRows, predictionRows, dniRows, thresholdRows, lowDepotRows };
    localStorage.setItem("inventoryData", JSON.stringify(allData));
    alert("Inventory Information saved!");
  });

  // Export PDF
  exportPdfBtn.addEventListener("click", () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Inventory Information", 10, 10);
    let y = 20;

    // Inventory Parameters
    doc.text("Inventory Parameters", 10, y); y += 10;
    inventoryQuestions.forEach(q => {
      doc.text(`${q.Question} (${q.OptionNumber})`, 10, y); y += 8;
      doc.text(`Selected Option: ${q.SelectedOption}`, 10, y); y += 8;
      doc.text(`At Launch: ${q.LaunchValue}`, 10, y); y += 12;
      if (y > 270) { doc.addPage(); y = 20; }
    });

    doc.save("inventory.pdf");
  });
});