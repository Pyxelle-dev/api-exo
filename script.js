// ========= Helpers (raccourcis créé pour ne pas se répéter)=========
const $ = (sel) => document.querySelector(sel);
function capitalize(s){ return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

// Traduction du weathercode Open-Meteo -> libellé + emoji
function weatherInfoFromCode(code) {
  const map = [
    [[0],               ["Ciel clair", "☀️"]],
    [[1,2],             ["Plutôt dégagé", "🌤️"]],
    [[3],               ["Ciel couvert", "☁️"]],
    [[45,48],           ["Brouillard", "🌫️"]],
    [[51,53,55],        ["Bruine", "🌦️"]],
    [[56,57],           ["Bruine verglaçante", "🌧️🧊"]],
    [[61,63,65],        ["Pluie", "🌧️"]],
    [[66,67],           ["Pluie verglaçante", "🌧️🧊"]],
    [[71,73,75],        ["Neige", "🌨️"]],
    [[77],              ["Grains de neige", "❄️"]],
    [[80,81,82],        ["Averses", "🌦️"]],
    [[85,86],           ["Averses de neige", "🌨️"]],
    [[95],              ["Orages", "⛈️"]],
    [[96,99],           ["Orages avec grêle", "⛈️🧊"]],
  ];
  for (const [codes, info] of map) if (codes.includes(Number(code))) return { label: info[0], emoji: info[1] };
  return { label: "Conditions inconnues", emoji: "❓" };
}

// ========= 1) POKÉMON =========
// IDs attendus dans le HTML : #poke-input #poke-btn #poke-status #poke-result
const pokeInput  = $("#poke-input");
const pokeBtn    = $("#poke-btn");
const pokeStatus = $("#poke-status");
const pokeResult = $("#poke-result");

async function fetchPokemon() {
  const name = (pokeInput?.value || "").trim().toLowerCase();
  if (!name) { pokeStatus.textContent = "Tape un nom (ex. pikachu)"; return; }

  pokeStatus.textContent = "Chargement…";
  pokeBtn.disabled = true;
  pokeResult.innerHTML = "";

  try {
    const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(name)}`);
    if (!r.ok) throw new Error(r.status === 404 ? "Pokémon introuvable" : "HTTP " + r.status);
    const data = await r.json();

    const img = data.sprites?.front_default;
    const types = data.types?.map(t => t.type.name).join(", ");

    pokeResult.innerHTML = `
      <div class="poke">
        <img src="${img}" alt="${data.name}">
        <div>
          <strong>${capitalize(data.name)}</strong><br>
          <span>Types : ${types}</span>
        </div>
      </div>
    `;
    pokeStatus.textContent = "";
  } catch (e) {
    console.error(e);
    pokeStatus.textContent = "Erreur : " + e.message;
  } finally {
    pokeBtn.disabled = false;
  }
}
pokeBtn?.addEventListener("click", fetchPokemon);

// ========= 2) MÉTÉO =========
// IDs attendus : #city-input #weather-btn #weather-status #weather-result
const cityInput      = $("#city-input");
const weatherBtn     = $("#weather-btn");
const weatherStatus  = $("#weather-status");
const weatherResult  = $("#weather-result");

async function fetchWeather() {
  const city = (cityInput?.value || "").trim();
  if (!city) { weatherStatus.textContent = "Entre une ville (ex. Paris)"; return; }

  weatherStatus.textContent = "Recherche des coordonnées…";
  weatherBtn.disabled = true;
  weatherResult.innerHTML = "";

  try {
    // a) Géocodage
    const g = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=fr`);
    if (!g.ok) throw new Error("Geocoding HTTP " + g.status);
    const gdata = await g.json();
    const place = gdata.results?.[0];
    if (!place) throw new Error("Ville non trouvée");

    // b) Météo actuelle
    weatherStatus.textContent = "Récupération de la météo…";
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current_weather=true`;
    const r = await fetch(url);
    if (!r.ok) throw new Error("Météo HTTP " + r.status);
    const data = await r.json();

    const cw = data.current_weather || {};
    const t    = cw.temperature;     // °C
    const wind = cw.windspeed;       // km/h
    const code = cw.weathercode;     // WMO
    const { label, emoji } = weatherInfoFromCode(code);

    weatherResult.innerHTML = `
      <div class="weather">
        <strong>${place.name}${place.country ? ", " + place.country : ""}</strong><br>
        ${emoji} ${label} — Température : <strong>${t}°C</strong><br>
        💨 Vent : ${wind} km/h
      </div>
    `;
    weatherStatus.textContent = "";
  } catch (e) {
    console.error(e);
    weatherStatus.textContent = "Erreur : " + e.message;
  } finally {
    weatherBtn.disabled = false;
  }
}
weatherBtn?.addEventListener("click", fetchWeather);

// ========= 3) GIF =========
// IDs attendus : #gif-btn #gif-img #gif-status
const gifBtn = $("#gif-btn");
const gifImg = $("#gif-img");
const gifStatus = $("#gif-status");

function loadGif() {
  gifStatus.textContent = "Chargement du GIF…";
  gifBtn.disabled = true;

  const url = `https://cataas.com/cat/gif?${Date.now()}`; // anti-cache
  gifImg.onload  = () => { gifStatus.textContent = ""; gifBtn.disabled = false; };
  gifImg.onerror = () => { gifStatus.textContent = "Impossible de charger le GIF."; gifBtn.disabled = false; };
  gifImg.src = url;
}
gifBtn?.addEventListener("click", loadGif);