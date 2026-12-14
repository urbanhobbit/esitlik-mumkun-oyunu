const POWERS = [
  { id: "school", type: "place", label: "Okul", icon: "✎" },
  { id: "home", type: "place", label: "Ev", icon: "⌂" },
  { id: "work", type: "place", label: "İş yaşamı", icon: "▣" },
  { id: "outdoor", type: "place", label: "Dışarısı", icon: "◎" },
  { id: "blocked", type: "type", label: "Engellenme", icon: "↗" },
  { id: "unfair", type: "type", label: "Eşitsiz paylaşım", icon: "⚖" },
  { id: "excluded", type: "type", label: "Dışlanma", icon: "◇" }
];

const SCENARIOS = [
  { place: "home", type: "unfair", text: "Evi birlikte kirletiyoruz. Temizlik neden yalnızca benden bekleniyor?", image: "assets/cards/01-home-cleaning.jpg" },
  { place: "home", type: "excluded", text: "Kızım diye neden beni oyuna almıyorsunuz?", image: "assets/cards/02-gaming-together.jpg" },
  { place: "outdoor", type: "blocked", text: "Neden futbol oynayamayacağımı düşünüyorsunuz?", image: "assets/cards/03-football.jpg" },
  { place: "work", type: "excluded", text: "Erkeğim diye hemşire olamaz mıyım?", image: "assets/cards/04-male-nurse.jpg" },
  { place: "school", type: "unfair", text: "Sınıfı neden hep aynı öğrenciler temizliyor?", image: "assets/cards/05-class-cleaning.jpg" },
  { place: "outdoor", type: "blocked", text: "Hangi oyuncakla oynayacağıma neden başkaları karar veriyor?", image: "assets/cards/06-toy-choice.jpg" },
  { place: "outdoor", type: "excluded", text: "Saçlarım uzun diye bana ters ters bakmayın!", image: "assets/cards/07-long-hair.jpg" },
  { place: "work", type: "unfair", text: "Aynı işi yapıyoruz. Neden aynı ücreti almıyoruz?", image: "assets/cards/08-equal-pay.jpg" },
  { place: "school", type: "blocked", text: "Keşke dans okuluna gidebilsem!", image: "assets/cards/09-dance.jpg" },
  { place: "home", type: "unfair", text: "Çocuk bakımı sadece bir kişinin sorumluluğu mu?", image: "assets/cards/10-childcare.jpg" },
  { place: "outdoor", type: "blocked", text: "Neden istediğim renkleri giyemiyorum?", image: "assets/cards/11-colorful-clothes.jpg" },
  { place: "work", type: "excluded", text: "Fikirlerim neden toplantıda duyulmuyor?", image: "assets/cards/12-meeting-voice.jpg" }
];

const INITIAL_COUNTS = { school: 3, home: 3, work: 2, outdoor: 2, blocked: 2, unfair: 2, excluded: 2 };
const placeNames = { school: "Okulda", home: "Evde", work: "İş yaşamında", outdoor: "Dışarıda" };

const state = {
  deck: [], index: 0, score: 0, solved: 0, supports: 2,
  counts: {}, selected: { place: null, type: null }, locked: false
};

const $ = (selector) => document.querySelector(selector);
const els = {
  card: $("#scenarioCard"), scene: $("#scene"), text: $("#scenarioText"), place: $("#scenarioPlace"),
  previousCard: $("#previousCard"), nextCard: $("#nextCard"),
  list: $("#powerList"), slots: $("#powerSlots"), check: $("#checkButton"), coach: $("#coach"),
  score: $("#score"), remaining: $("#remaining"), progress: $("#progressBar"), support: $("#supportButton"),
  supportCount: $("#supportCount"), help: $("#helpModal"), event: $("#eventModal"), toast: $("#toast")
};

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function newGame(showGuide = false) {
  state.deck = shuffle(SCENARIOS);
  state.index = state.score = state.solved = 0;
  state.supports = 2;
  state.counts = { ...INITIAL_COUNTS };
  state.selected = { place: null, type: null };
  state.locked = false;
  renderAll();
  if (showGuide) openModal(els.help);
}

function currentScenario() { return state.deck[state.index]; }
function getPower(id) { return POWERS.find(power => power.id === id); }

function renderAll() {
  renderScenario(); renderPowers(); renderSlots(); renderStats();
}

function renderScenario() {
  const card = currentScenario();
  els.card.classList.remove("success", "wrong");
  void els.card.offsetWidth;
  els.card.style.animation = "none";
  void els.card.offsetWidth;
  els.card.style.animation = "";
  els.place.textContent = placeNames[card.place].toUpperCase();
  els.text.textContent = card.text;
  els.scene.innerHTML = `<img src="${card.image}" alt="" draggable="false">`;
  renderPreviewCards();
  els.coach.innerHTML = "<span>İpucu</span> Bir mavi mekân ve bir mercan durum gücü seç.";
}

function renderPreviewCards() {
  const previousIndex = (state.index - 1 + state.deck.length) % state.deck.length;
  const nextIndex = (state.index + 1) % state.deck.length;
  renderPreview(els.previousCard, state.deck[previousIndex]);
  renderPreview(els.nextCard, state.deck[nextIndex]);
}

function renderPreview(element, card) {
  element.innerHTML = `<img src="${card.image}" alt="" loading="lazy" draggable="false"><div><span>${placeNames[card.place].toUpperCase()}</span><h3>${card.text}</h3></div>`;
}

function renderPowers() {
  els.list.innerHTML = POWERS.map(power => {
    const count = state.counts[power.id] || 0;
    const selected = state.selected[power.type] === power.id;
    return `<button class="power-token ${power.type} ${selected ? "selected" : ""} ${count < 1 ? "depleted" : ""}"
      data-power="${power.id}" draggable="${count > 0}" aria-pressed="${selected}" aria-label="${power.label}, ${count} adet">
      <span class="token-face">${power.icon}</span><small>${power.label}</small><b class="token-count">${count}</b></button>`;
  }).join("");
}

function renderSlots() {
  ["place", "type"].forEach(type => {
    const slot = document.querySelector(`[data-slot="${type}"]`);
    const power = getPower(state.selected[type]);
    slot.className = `power-slot${power ? ` filled ${type}` : ""}`;
    slot.innerHTML = power ? `<span>${power.icon}</span><small>${power.label}</small>` : `<span>+</span><small>${type === "place" ? "Mekân" : "Durum"}</small>`;
  });
  els.check.disabled = !(state.selected.place && state.selected.type) || state.locked;
}

function renderStats() {
  els.score.textContent = state.score;
  els.remaining.textContent = SCENARIOS.length - state.solved;
  els.progress.style.width = `${(state.solved / SCENARIOS.length) * 100}%`;
  els.supportCount.textContent = state.supports;
  els.support.disabled = state.supports < 1 || state.locked;
}

function selectPower(id) {
  if (state.locked || state.counts[id] < 1) return;
  const power = getPower(id);
  state.selected[power.type] = state.selected[power.type] === id ? null : id;
  renderPowers(); renderSlots();
}

function clearSelection(type) {
  if (state.locked) return;
  state.selected[type] = null;
  renderPowers(); renderSlots();
}

function checkAnswer() {
  if (els.check.disabled) return;
  const card = currentScenario();
  const correct = state.selected.place === card.place && state.selected.type === card.type;
  if (!correct) {
    els.card.classList.remove("wrong"); void els.card.offsetWidth; els.card.classList.add("wrong");
    const placePower = getPower(card.place), typePower = getPower(card.type);
    els.coach.innerHTML = `<span>Bir daha düşün</span> Bu durum “${placePower.label}” ve “${typePower.label}” başlıklarını birlikte taşıyor.`;
    showToast("Bu ikili karttaki eşitsizliği tam karşılamıyor.");
    return;
  }
  state.counts[card.place]--; state.counts[card.type]--;
  rewardTwoPowers();
  solveCard(false);
}

function rewardTwoPowers() {
  const places = POWERS.filter(power => power.type === "place");
  const types = POWERS.filter(power => power.type === "type");
  const placeReward = places[Math.floor(Math.random() * places.length)];
  const typeReward = types[Math.floor(Math.random() * types.length)];
  state.counts[placeReward.id]++;
  state.counts[typeReward.id]++;
}

function solveCard(withSupport) {
  state.locked = true;
  state.score += 5;
  state.solved++;
  if (withSupport) state.supports--;
  els.card.classList.add("success");
  els.coach.innerHTML = `<span>Eşitlik kuruldu</span> Harika! Bu kart artık renkli.`;
  renderStats();
  setTimeout(() => {
    if (state.solved === SCENARIOS.length) return showEnding();
    if (state.solved % 3 === 0) return showNews();
    nextCard();
  }, 1100);
}

function nextCard() {
  state.index = (state.index + 1) % state.deck.length;
  state.selected = { place: null, type: null };
  state.locked = false;
  renderAll();
}

function browseCard(direction) {
  if (state.locked) return;
  if (direction > 0) {
    const next = state.deck.splice(state.index, 1)[0];
    state.deck.push(next);
  } else {
    const previous = state.deck.pop();
    state.deck.splice(state.index, 0, previous);
  }
  if (state.index >= state.deck.length) state.index = 0;
  state.selected = { place: null, type: null };
  renderAll();
}

function showNews() {
  const plus = Math.random() > .42;
  const available = POWERS.filter(p => plus || state.counts[p.id] > 0);
  const power = available[Math.floor(Math.random() * available.length)];
  if (plus) state.counts[power.id]++;
  else state.counts[power.id]--;
  $("#eventIcon").textContent = plus ? "+" : "−";
  $("#eventLabel").textContent = "HABER KARTI";
  $("#eventTitle").textContent = plus ? "Dayanışma büyüyor!" : "Küçük bir aksilik…";
  $("#eventText").textContent = plus ? `${power.label} gücünden bir tane kazandın.` : `${power.label} gücünden bir tane kaybettin.`;
  $("#eventContinue").textContent = "Devam et";
  $("#eventContinue").onclick = () => { closeModal(els.event); nextCard(); };
  openModal(els.event);
}

function showEnding() {
  $("#eventIcon").textContent = "=";
  $("#eventLabel").textContent = "OYUN TAMAMLANDI";
  $("#eventTitle").textContent = "Eşitlik mümkün!";
  $("#eventText").textContent = `${state.score} puanla bütün kartları renklendirdin. Eşitsizliği görmek, dönüşümün ilk adımıdır.`;
  $("#eventContinue").textContent = "Yeniden oyna";
  $("#eventContinue").onclick = () => { closeModal(els.event); newGame(false); };
  openModal(els.event);
}

function openModal(modal) { modal.hidden = false; document.body.style.overflow = "hidden"; }
function closeModal(modal) { modal.hidden = true; document.body.style.overflow = ""; }
let toastTimer;
function showToast(message) { clearTimeout(toastTimer); els.toast.textContent = message; els.toast.classList.add("show"); toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2600); }

els.list.addEventListener("click", event => {
  const token = event.target.closest("[data-power]");
  if (token) selectPower(token.dataset.power);
});
els.list.addEventListener("dragstart", event => {
  const token = event.target.closest("[data-power]");
  if (token) event.dataTransfer.setData("text/plain", token.dataset.power);
});
els.slots.addEventListener("click", event => {
  const slot = event.target.closest("[data-slot]");
  if (slot && state.selected[slot.dataset.slot]) clearSelection(slot.dataset.slot);
});
els.slots.addEventListener("dragover", event => event.preventDefault());
els.slots.addEventListener("drop", event => { event.preventDefault(); selectPower(event.dataTransfer.getData("text/plain")); });
els.check.addEventListener("click", checkAnswer);
$("#previousButton").addEventListener("click", () => browseCard(-1));
$("#nextButton").addEventListener("click", () => browseCard(1));
$("#helpButton").addEventListener("click", () => openModal(els.help));
$("#menuButton").addEventListener("click", () => { if (confirm("Oyunu baştan başlatmak ister misin?")) newGame(false); });
els.support.addEventListener("click", () => { if (!state.locked && state.supports > 0) solveCard(true); });
document.querySelectorAll("[data-close-modal]").forEach(button => button.addEventListener("click", () => closeModal(els.help)));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !els.help.hidden) closeModal(els.help);
});

newGame(true);
