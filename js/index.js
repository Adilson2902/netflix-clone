"use strict";

const catalog = [
  ["The Umbrella Academy", "series"],
  ["Star Wars – A Ascensão Skywalker", "movie"],
  ["Pokémon", "series"],
  ["Capitão América – Guerra Civil", "movie"],
  ["O Hobbit – A Batalha dos Cinco Exércitos", "movie"],
  ["Breaking Bad", "series"],
  ["Dr. House", "series"],
  ["Sobrenatural", "series"],
  ["Smallville", "series"],
  ["Vingadores – Guerra Infinita", "movie"]
].map(([title, kind], index) => ({title, kind, id: index + 1}));

const find = id => document.getElementById(id);
const key = "catalogo.favoritos.v1";
const sessionOnly = () => { find("storage").textContent = "Favoritos disponíveis somente nesta sessão."; };
const saved = new Set();
let filter = "all";
try {
  const data = JSON.parse(localStorage.getItem(key) || "[]");
  if (Array.isArray(data)) catalog.forEach(item => { if (data.includes(item.id)) saved.add(item.id); });
} catch { sessionOnly(); }

function toggle(item) {
  if (saved.has(item.id)) saved.delete(item.id);
  else saved.add(item.id);
  try { localStorage.setItem(key, JSON.stringify(Array.from(saved))); }
  catch { sessionOnly(); }
  renderList();
}

function renderList() {
  const list = find("saved");
  list.replaceChildren();
  find("saved-link").textContent = "Minha lista (" + saved.size + ")";
  if (!saved.size) list.textContent = "Escolha um título no catálogo para adicioná-lo.";
  for (const item of catalog) {
    const active = saved.has(item.id);
    const button = find("save-" + item.id);
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "✓ Na lista" : "+ Minha lista";
    if (!active) continue;
    const row = document.createElement("div");
    const remove = document.createElement("button");
    remove.textContent = "Remover";
    remove.setAttribute("aria-label", "Remover " + item.title);
    remove.onclick = () => {
      toggle(item);
      (list.querySelector("button") || find("saved-link")).focus();
    };
    row.append(item.title, remove);
    list.appendChild(row);
  }
}

function normalize(s) {
  return s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function results() {
  const query = normalize(find("search").value);
  let count = 0;
  for (const item of catalog) {
    const match = (filter === "all" || filter === item.kind) && normalize(item.title).includes(query);
    find("item-" + item.id).hidden = !match;
    if (match) count++;
  }
  find("result").textContent = count ? count + (count === 1 ? " título" : " títulos") : "Nenhum título encontrado. Tente outro nome ou categoria.";
}

for (const item of catalog) {
  const card = document.createElement("article");
  const image = document.createElement("img");
  const name = document.createElement("h3");
  const button = document.createElement("button");
  card.id = "item-" + item.id;
  image.src = "img/mini" + item.id + ".jpg";
  image.alt = "";
  image.loading = "lazy";
  name.textContent = item.title;
  button.id = "save-" + item.id;
  button.setAttribute("aria-label", "Minha lista · " + item.title);
  button.onclick = () => toggle(item);
  card.append(image, name, button);
  find("posters").appendChild(card);
}

const filters = document.querySelectorAll("[data-kind]");
for (const button of filters) button.onclick = () => {
  filter = button.dataset.kind;
  for (const b of filters) b.setAttribute("aria-pressed", String(b === button));
  results();
};
find("search").oninput = results;
renderList();
results();
