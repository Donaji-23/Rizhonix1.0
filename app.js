/**
 * Rizhonix - comportamiento de la interfaz.
 * Las lecturas dinámicas se generan en el navegador.
 * Para usar sensores reales, sustituir updateSensorReadings() por datos de una API/ESP32.
 */

const pageLabels = {
  dashboard: "Dashboard",
  monitoreo: "Monitoreo en tiempo real",
  riego: "Riego",
  fertirrigacion: "Fertirrigación",
  captacion: "Captación ambiental",
  historial: "Historial y reportes",
  configuracion: "Configuración"
};

const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll("[data-page]");
const title = document.getElementById("pageTitle");
const sidebar = document.querySelector(".sidebar");
const toast = document.getElementById("toast");

const state = {
  soil: 62,
  temperature: 28.4,
  soilTemperature: 24.1,
  water: 70,
  solar: 85,
  battery: 93,
  waterUsed: 85,
  fertilizer: 1.2,
  energy: 0.48,
  capturedToday: 12.4,
  capturedWeek: 86.7,
  capturedTank: 65,
  ambientHumidity: 48,
  irrigationActive: true,
  captureActive: true,
  fertigationReady: true,
  ticks: 0
};

const soilHistory = [57, 61, 58, 64, 65, 60, 62];

function $(id) {
  return document.getElementById(id);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function drift(value, min, max, change, decimals = 0) {
  const next = clamp(value + randomBetween(-change, change), min, max);
  return Number(next.toFixed(decimals));
}

function setText(id, value) {
  const element = $(id);
  if (element) element.textContent = value;
}

function setStatus(id, text, className) {
  const element = $(id);
  if (!element) return;
  element.textContent = text;
  if (element.classList.contains("pill")) {
    element.className = "pill " + className;
  }
}

function soilCondition(value) {
  if (value < 45) return ["Bajo", "warn"];
  if (value > 72) return ["Alto", "info"];
  return ["Óptimo", "success"];
}

function waterCondition(value) {
  if (value < 30) return ["Bajo", "warn"];
  if (value < 55) return ["Estable", "info"];
  return ["Bueno", "success"];
}

function solarCondition(value) {
  if (value < 35) return ["Baja generación", "warn"];
  if (value < 65) return ["Estable", "info"];
  return ["Generación activa", "success"];
}

function timeStamp() {
  return new Intl.DateTimeFormat("es-MX", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date());
}

function updateSparkline(id, value, min, max) {
  const line = $(id);
  if (!line) return;
  const current = line.dataset.values
    ? line.dataset.values.split(",").map(Number)
    : [value, value - 1, value + 1, value, value - 2, value + 1, value];
  current.shift();
  current.push(value);
  line.dataset.values = current.join(",");
  const points = current.map((v, i) => {
    const x = Math.round(i * (150 / (current.length - 1)));
    const y = Math.round(31 - ((v - min) / (max - min)) * 27);
    return `${x},${clamp(y, 3, 31)}`;
  }).join(" ");
  line.setAttribute("points", points);
}

function updateSoilChart() {
  soilHistory.shift();
  soilHistory.push(state.soil);
  const xs = [45, 145, 245, 345, 445, 545, 680];
  const points = soilHistory.map((value, index) => {
    const y = Math.round(190 - ((value - 35) / 45) * 160);
    return `${xs[index]},${clamp(y, 25, 190)}`;
  });
  const line = $("soilSeries");
  const area = $("soilArea");
  if (line) line.setAttribute("points", points.join(" "));
  if (area) area.setAttribute("d", `M${points.join(" L")} L680 190 L45 190 Z`);
}

function updateSectorReadings() {
  const sectors = [
    ["sectorASoil", "sectorATemp", 0, 0],
    ["sectorBSoil", "sectorBTemp", -4, -0.4],
    ["sectorCSoil", "sectorCTemp", 3, 0.5],
    ["sectorDSoil", "sectorDTemp", -2, -0.2]
  ];
  sectors.forEach(([soilId, tempId, soilOffset, tempOffset]) => {
    setText(soilId, `${clamp(state.soil + soilOffset + Math.round(randomBetween(-1, 1)), 35, 82)}%`);
    setText(tempId, `${(state.temperature + tempOffset + randomBetween(-0.2, 0.2)).toFixed(1)} °C`);
  });
}

function updateDisplay() {
  const [soilText, soilClass] = soilCondition(state.soil);
  const [waterText, waterClass] = waterCondition(state.water);
  const [solarText, solarClass] = solarCondition(state.solar);

  setText("soilMetric", `${state.soil}%`);
  setText("tempMetric", `${state.temperature.toFixed(1)} °C`);
  setText("waterMetric", `${state.water}%`);
  setText("solarMetric", `${state.solar}%`);
  setText("soilStatus", soilText);
  setText("tempStatus", "Normal");
  setText("waterStatus", waterText);
  setText("solarStatus", solarText);

  setText("readSoil", `${state.soil}%`);
  setText("readTemp", `${state.temperature.toFixed(1)} °C`);
  setText("readSoilTemp", `${state.soilTemperature.toFixed(1)} °C`);
  setText("readWater", `${state.water}%`);
  setText("readSolar", `${state.solar}%`);
  setStatus("readSoilStatus", soilText, soilClass);
  setStatus("readTempStatus", "Normal", "warn");

  setText("batteryStatus", `${state.battery}%`);
  setText("summaryWater", `${state.waterUsed.toFixed(0)} L`);
  setText("summaryFertilizer", `${state.fertilizer.toFixed(1)} L`);
  setText("summaryEnergy", `${state.energy.toFixed(2)} kWh`);
  setText("lastIrrigationWater", `${state.waterUsed.toFixed(0)} L`);

  setText("tankAValue", `${state.fertigationReady ? 60 : 59}%`);
  setText("tankBValue", `${state.fertigationReady ? 40 : 39}%`);
  if ($("tankABar")) $("tankABar").style.width = `${state.fertigationReady ? 60 : 59}%`;
  if ($("tankBBar")) $("tankBBar").style.width = `${state.fertigationReady ? 40 : 39}%`;

  setText("capturedToday", `${state.capturedToday.toFixed(1)} L`);
  setText("capturedWeek", `${state.capturedWeek.toFixed(1)} L`);
  setText("captureTankValue", `${state.capturedTank}%`);
  setText("captureTankLiters", `${state.capturedTank}`);
  if ($("captureTankBar")) $("captureTankBar").style.width = `${state.capturedTank}%`;

  setText("ambientHumidity", `${state.ambientHumidity}%`);
  setText("ambientTemp", `${state.temperature.toFixed(1)} °C`);
  setText("lastConnection", `Actualizado ${timeStamp()}`);

  setText("irrigationStatus", state.irrigationActive ? "Activo" : "En espera");
  setText("captureStatus", state.captureActive ? "Activa" : "En espera");
  setText("fertigationStatus", state.fertigationReady ? "Lista" : "Aplicando");

  updateSparkline("soilSparkline", state.soil, 35, 80);
  updateSparkline("tempSparkline", state.temperature, 20, 36);
  updateSparkline("waterSparkline", state.water, 10, 100);
  updateSparkline("solarSparkline", state.solar, 0, 100);
  updateSoilChart();
  updateSectorReadings();
}

function updateSensorReadings() {
  state.ticks += 1;
  state.temperature = drift(state.temperature, 25.5, 32.0, 0.45, 1);
  state.soilTemperature = drift(state.soilTemperature, 21.5, 27.5, 0.25, 1);
  state.solar = drift(state.solar, 52, 96, 4, 0);
  state.battery = drift(state.battery, 76, 100, 1, 0);
  state.ambientHumidity = drift(state.ambientHumidity, 40, 66, 2, 0);

  if (state.irrigationActive) {
    state.soil = drift(state.soil + 0.45, 48, 74, 1.2, 0);
    state.water = drift(state.water - 0.3, 25, 95, 1.0, 0);
    state.waterUsed = Number((state.waterUsed + randomBetween(0.2, 0.9)).toFixed(1));
  } else {
    state.soil = drift(state.soil - 0.2, 40, 74, 0.9, 0);
    state.water = drift(state.water, 25, 95, 0.5, 0);
  }

  if (state.captureActive) {
    const captured = randomBetween(0.02, 0.12);
    state.capturedToday = Number((state.capturedToday + captured).toFixed(1));
    state.capturedWeek = Number((state.capturedWeek + captured).toFixed(1));
    state.capturedTank = clamp(Math.round(state.capturedTank + (Math.random() > 0.78 ? 1 : 0)), 0, 100);
  }

  state.energy = Number((state.energy + randomBetween(0.002, 0.018)).toFixed(2));
  updateDisplay();
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function openPage(id) {
  pages.forEach(page => page.classList.toggle("active", page.id === id));
  navButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.page === id));
  title.textContent = pageLabels[id] || "Dashboard";
  sidebar.classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

navButtons.forEach(btn => btn.addEventListener("click", () => openPage(btn.dataset.page)));
document.querySelectorAll("[data-open]").forEach(btn => btn.addEventListener("click", event => {
  event.preventDefault();
  openPage(btn.dataset.open);
}));

if ($("menuToggle")) {
  $("menuToggle").addEventListener("click", () => sidebar.classList.toggle("open"));
}

document.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => {
  const action = button.dataset.action;
  if (action === "riego") {
    state.irrigationActive = true;
    state.waterUsed += 3;
    showToast("Riego iniciado · monitoreo activo");
  }
  if (action === "fertirrigacion") {
    state.fertigationReady = false;
    state.fertilizer = Number((state.fertilizer + 0.1).toFixed(1));
    showToast("Fertirrigación iniciada");
    setTimeout(() => {
      state.fertigationReady = true;
      updateDisplay();
    }, 4000);
  }
  if (action === "captacion") {
    state.captureActive = true;
    showToast("Captación ambiental activa");
  }
  if (action === "stop") {
    state.irrigationActive = false;
    state.captureActive = false;
    showToast("Procesos detenidos");
  }
  updateDisplay();
}));

document.querySelectorAll("[data-toast]").forEach(button => {
  button.addEventListener("click", () => showToast(button.dataset.toast));
});

if ($("updateReading")) {
  $("updateReading").addEventListener("click", () => {
    updateSensorReadings();
    showToast("Lecturas actualizadas");
  });
}

if ($("settingsForm")) {
  $("settingsForm").addEventListener("submit", event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target).entries());
    localStorage.setItem("rizhonix-settings", JSON.stringify(data));
    showToast("Configuración guardada");
  });
}

const saved = localStorage.getItem("rizhonix-settings");
if (saved && $("settingsForm")) {
  const values = JSON.parse(saved);
  Object.entries(values).forEach(([key, value]) => {
    const field = $("settingsForm").elements[key];
    if (field) field.value = value;
  });
}

if ($("exportBtn")) {
  $("exportBtn").addEventListener("click", () => {
    const rows = [...document.querySelectorAll("#historyTable tr")].map(row =>
      [...row.children].map(cell => `"${cell.textContent.trim()}"`).join(",")
    ).join("\n");
    const blob = new Blob([rows], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "rizhonix-historial.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    showToast("Historial exportado en CSV");
  });
}

updateDisplay();
setInterval(updateSensorReadings, 4000);
