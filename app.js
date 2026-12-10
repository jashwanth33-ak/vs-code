"use strict";

const requestDialog = document.querySelector("#request-dialog");
const planDialog = document.querySelector("#plan-dialog");
const requestForm = document.querySelector("#request-form");
const toast = document.querySelector("#toast");
const tableBody = document.querySelector("#requests-table-body");
let toastTimer;
let requestCount = 38;

const supplySymbols = {
  "Drinking water": ["◌", "water-symbol", "L"],
  "Medical kits": ["✚", "med-symbol", "units"],
  "Food packs": ["⌁", "food-symbol", "packs"],
  Blankets: ["▱", "water-symbol", "units"],
  "Hygiene kits": ["＋", "med-symbol", "kits"],
};

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3200);
}

document.querySelector("#new-request-button").addEventListener("click", () => {
  requestForm.reset();
  requestDialog.showModal();
});

requestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(requestForm);
  if (event.submitter && event.submitter.value === "cancel") {
    requestDialog.close();
    return;
  }

  const location = String(formData.get("location") || "").trim();
  const quantity = Number(formData.get("quantity"));
  const supply = String(formData.get("supply"));
  const priority = String(formData.get("priority"));
  if (!location || !Number.isInteger(quantity) || quantity < 1) {
    showToast("Enter a location and a valid whole-number quantity.");
    return;
  }

  const [symbol, symbolClass, unit] = supplySymbols[supply] || ["▤", "water-symbol", "units"];
  const row = document.createElement("tr");
  const locationCell = document.createElement("td");
  const locationName = document.createElement("span");
  locationName.className = "location-name";
  locationName.textContent = location;
  const locationSub = document.createElement("span");
  locationSub.className = "location-sub";
  locationSub.textContent = document.querySelector("#region-select").selectedOptions[0].textContent;
  locationCell.append(locationName, locationSub);

  const supplyCell = document.createElement("td");
  const supplyContent = document.createElement("span");
  supplyContent.className = "supply-cell";
  const supplyIcon = document.createElement("i");
  supplyIcon.className = `supply-symbol ${symbolClass}`;
  supplyIcon.textContent = symbol;
  const supplyName = document.createTextNode(` ${supply} `);
  const supplyAmount = document.createElement("small");
  supplyAmount.textContent = `× ${quantity.toLocaleString()} ${unit}`;
  supplyContent.append(supplyIcon, supplyName, supplyAmount);
  supplyCell.append(supplyContent);

  const priorityCell = document.createElement("td");
  const priorityLabel = document.createElement("span");
  const priorityClass = priority === "Critical" ? "priority-critical" : priority === "High" ? "priority-high" : "priority-standard";
  priorityLabel.className = `priority ${priorityClass}`;
  const priorityDot = document.createElement("i");
  priorityLabel.append(priorityDot, document.createTextNode(priority));
  priorityCell.append(priorityLabel);

  const requestedCell = document.createElement("td");
  requestedCell.textContent = "Just now";
  const actionCell = document.createElement("td");
  const actionButton = document.createElement("button");
  actionButton.className = "row-action";
  actionButton.type = "button";
  actionButton.setAttribute("aria-label", `View ${location} request`);
  actionButton.textContent = "→";
  actionButton.addEventListener("click", () => showToast(`${location}: ${supply}, ${quantity.toLocaleString()} ${unit} requested.`));
  actionCell.append(actionButton);
  row.append(locationCell, supplyCell, priorityCell, requestedCell, actionCell);
  tableBody.prepend(row);

  requestCount += 1;
  document.querySelector("#open-requests").textContent = String(requestCount);
  requestDialog.close();
  showToast(`Request added for ${location}. Coordinator review is required.`);
});

document.querySelector("#review-plan-button").addEventListener("click", () => planDialog.showModal());

planDialog.addEventListener("close", () => {
  if (planDialog.returnValue === "confirm") {
    showToast("Simulated plan approved. No real vehicles or deliveries were dispatched.");
  }
});

document.querySelector("#refresh-button").addEventListener("click", (event) => {
  const button = event.currentTarget;
  button.classList.remove("spinning");
  void button.offsetWidth;
  button.classList.add("spinning");
  document.querySelector("#sidebar-sync").textContent = "just now";
  showToast("Demo dashboard refreshed. No external data feeds are connected.");
});

document.querySelector("#region-select").addEventListener("change", (event) => {
  const regions = {
    river: "Lower River District",
    coastal: "Coastal North",
    highland: "Highland County",
  };
  showToast(`Showing ${regions[event.target.value]} demo data.`);
});

document.querySelectorAll(".map-zoom button").forEach((button) => {
  button.addEventListener("click", () => showToast("Map zoom controls are illustrative in this demo."));
});

document.querySelectorAll("#route-details-button, #fleet-details-button, #all-requests-button").forEach((button) => {
  button.addEventListener("click", () => showToast("This view is represented by demo data and is not connected to a live service."));
});

document.querySelector("#help-button").addEventListener("click", () => {
  showToast("ReliefOps prototype: all routes, weather, inventory, and agent updates are simulated.");
});

document.querySelectorAll(".row-action").forEach((button) => {
  button.addEventListener("click", () => {
    const row = button.closest("tr");
    const location = row.querySelector(".location-name").textContent;
    const supply = row.querySelector(".supply-cell").textContent.trim().replace(/\s+/g, " ");
    showToast(`${location}: ${supply}. Request details are simulated.`);
  });
});

document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => {
      item.classList.remove("active");
      item.removeAttribute("aria-current");
    });
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  });
});
