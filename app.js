// ================= Alloma — ilova mantig'i =================
"use strict";

// ---------- Yordamchilar ----------
const $ = id => document.getElementById(id);
const kirill = {"а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"yo","ж":"j","з":"z","и":"i","й":"y","к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"x","ц":"s","ч":"ch","ш":"sh","ъ":"'","ь":"","э":"e","ю":"yu","я":"ya","ў":"o'","қ":"q","ғ":"g'","ҳ":"h","ы":"i"};
const norm = s => String(s ?? "").toLowerCase().split("").map(c => kirill[c] ?? c).join("").replace(/[‘’ʻʼ`´]/g, "'").replace(/\s+/g, " ").trim();
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const matn = html => (new DOMParser().parseFromString(html || "", "text/html").body.textContent || "").trim();
// Qidirilgan so'zni sariq bilan belgilaydi (faqat lotin yozuvida mos kelsa)
function belgila(t, s) {
  const e = esc(t); if (!s) return e;
  const i = norm(t).indexOf(s);
  return i < 0 || norm(t).length !== t.length ? e : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + s.length)) + "</mark>" + esc(t.slice(i + s.length));
}
const idx = x => ALLOMALAR.indexOf(x);
const bosHarf = x => x.ism.replace(/^(Imom|Abu|Abul|Ibn|Mirzo|Shayx|Hakim|Mahmud|Muhammad|Ahmad|Umar)\s+(al-|an-|at-|ad-|az-)?/i, "").charAt(0).toUpperCase();

// Belgilar — Lucide to'plamidan (icons.js). Qisqa nomlar Lucide nomlariga bog'langan.
const IKON = { bosh: "house", alloma: "landmark", ism: "type", maqol: "message-circle", haqida: "info", izla: "search", oy: "moon", quyosh: "sun", karnay: "volume-2" };
const ikon = n => `<svg class="ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LUCIDE[IKON[n] || n] || ""}</svg>`;
// <i data-ik=nom></i> belgilarini avtomatik SVG ga aylantiradi (har qanday matn ichida ishlaydi)
function belgilarniChiz(root = document) { for (const el of root.querySelectorAll("i[data-ik]:empty")) el.innerHTML = ikon(el.dataset.ik); }
new MutationObserver(() => belgilarniChiz()).observe(document.body, { childList: true, subtree: true });
const YULDUZ = `<svg class="yulduz" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="#f3d27a" stroke-width="1.5">${[0, 22.5, 45, 67.5].map(a => `<rect x="45" y="45" width="110" height="110" transform="rotate(${a} 100 100)"/>`).join("")}<circle cx="100" cy="100" r="30"/><circle cx="100" cy="100" r="78"/></g></svg>`;

// ---------- Menyu ----------
const MENYU = [["bosh", "Bosh sahifa", "bosh"], ["allomalar", "Allomalar", "alloma"], ["ismlar", "Ismlar", "ism"], ["maqollar", "Maqollar", "maqol"], ["reyting", "Reyting", "trophy"], ["haqida", "Haqida", "haqida"]];
$("nav").innerHTML = MENYU.map(([h, n, i]) => `<a href="#${h}" data-s="${h}">${ikon(i)}<span>${n === "Bosh sahifa" ? `Bosh<em class="uzun"> sahifa</em>` : n}</span></a>`).join("");

// ---------- Fon rasmlari (Wikimedia Commons obidalari) ----------
const FON = window.FONLAR || {};
const fonImzo = k => FON[k] ? `<a class="fon-imzo" href="${esc(FON[k].manba)}" target="_blank" rel="noopener" title="Surat: ${esc(FON[k].muallif)} · ${esc(FON[k].litsenziya)} · Wikimedia Commons"><i data-ik=images></i> ${esc(FON[k].nom)}</a>` : "";

// ---------- Katta menyu (mega-menyu) ----------
const BOLIM = [
  ["allomalar", "Allomalar", "landmark", () => `${ALLOMALAR.length} ta alloma`, "Al-Xorazmiydan bugungacha: tarjimai hol, asarlar, laqablar, rasmlar.", "lojuvard"],
  ["ismlar", "Ismlar", "type", () => `${ISMLAR.length} ta ism`, "Ism ma'nosi, kelib chiqishi va shu ismli mashhur odamlar.", "feruza"],
  ["maqollar", "Maqollar", "message-circle", () => `${MAQOLLAR.length} ta maqol va ibora`, "Kelib chiqishi, inglizcha va ruscha muqobili, talaffuzi.", "oltin"],
  ["haqida", "Haqida", "info", () => "Mualliflik va aloqa", "Loyiha, manbalar, litsenziyalar va muallif bilan bog'lanish.", "binafsha"]
];
const MASHHUR = ["Alisher Navoiy", "Ibn Sino", "Mirzo Ulug'bek", "Zahiriddin Muhammad Bobur", "Abdulla Qodiriy", "Abu Rayhon Beruniy", "Abdulhamid Cho'lpon", "Abdulla Oripov"];
function bolimKartalar() {
  const yuzlar = [...MASHHUR.map(n => ALLOMALAR.find(x => x.ism === n)).filter(Boolean), ...ALLOMALAR].filter(x => PORTRET[x.ism]).filter((x, i, a) => a.indexOf(x) === i).slice(0, 5);
  const kun = Math.floor(Date.now() / 864e5);
  const namuna = {
    allomalar: `<span class="bk-yuz">${yuzlar.map(x => `<img src="${esc(PORTRET[x.ism])}" alt="" title="${esc(x.ism)}">`).join("")}</span>`,
    ismlar: `<span class="bk-chip">${[0, 1, 2, 3].map(j => `<em>${esc(ISMLAR[(kun + j * 5) % ISMLAR.length].ism)}</em>`).join("")}</span>`,
    maqollar: `<span class="bk-iqtibos">«${esc(MAQOLLAR[(kun + 3) % MAQOLLAR.length].matn)}»</span>`,
    haqida: `<span class="bk-chip"><em>© 2026</em><em>CC BY-SA</em><em>Telegram</em></span>`
  };
  return `<div class="bolim-kartalar">${BOLIM.map(([h, n, i, son, t, r]) => `<a class="bolim-k ${r}" href="#${h}">
    <span class="bk-ikon"><i data-ik=${i}></i></span><b>${n}</b><span class="bk-son">${son()}</span><p>${t}</p>
    ${namuna[h] || ""}
    <span class="bk-otish">Ochish <i data-ik=chevron-right></i></span></a>`).join("")}</div>`;
}
function megaNatija(q) {
  const s = norm(q.trim()), el = $("mega-natija"); if (!el) return;
  if (s.length < 2) { el.innerHTML = ""; el.hidden = true; return; }
  const a = qidirAlloma(s).slice(0, 6), i = qidirIsm(s).slice(0, 4), m = qidirMaqol(s).slice(0, 4);
  el.hidden = false;
  el.innerHTML = (a.length ? `<div><h5><i data-ik=landmark></i> Allomalar · ${qidirAlloma(s).length}</h5>${a.map(x => `<a class="mn-q" href="#alloma/${idx(x)}">${portret(x)}<span><b>${belgila(x.ism, s)}</b><small>${esc(x.yil)} · ${esc(x.soha)}</small></span></a>`).join("")}</div>` : "")
    + (i.length ? `<div><h5><i data-ik=type></i> Ismlar</h5>${i.map(x => `<button class="mn-q" data-ismk="${ISMLAR.indexOf(x)}"><span class="mk-belgi feruza"><i data-ik=type></i></span><span><b>${belgila(x.ism, s)}</b><small>${esc(x.manosi)}</small></span></button>`).join("")}</div>` : "")
    + (m.length ? `<div><h5><i data-ik=message-circle></i> Maqollar</h5>${m.map(x => `<button class="mn-q" data-maqol="${MAQOLLAR.indexOf(x)}"><span class="mk-belgi"><i data-ik=quote></i></span><span><b>${belgila(x.matn, s)}</b><small>${esc(x.en)}</small></span></button>`).join("")}</div>` : "")
    || `<div class="bo">«${esc(q)}» bo'yicha hech narsa topilmadi.</div>`;
}
function megaChiz() {
  const kun = Math.floor(Date.now() / 864e5), k = kunAllomasi(), mq = MAQOLLAR[kun % MAQOLLAR.length], im = ISMLAR[kun % ISMLAR.length];
  const tun = document.documentElement.dataset.theme === "dark";
  $("mega").innerHTML = `<div class="mega-ichi">
    <div class="mega-bosh"><div><small>Alloma.uz</small><h2>Barcha bo'limlar</h2></div>
      <div class="mega-izla">${ikon("izla")}<input id="mega-q" type="search" placeholder="Alloma, ism yoki maqol…" autocomplete="off" aria-label="Menyuda qidirish"><kbd>Esc</kbd></div>
      <button class="ikonbtn" data-mega-yop aria-label="Menyuni yopish"><i data-ik=x></i></button></div>
    <div class="mega-natija" id="mega-natija" hidden></div>
    ${bolimKartalar()}
    <div class="mega-ustun">
      <div><h4><i data-ik=history></i> Davrlar bo'yicha</h4>${Object.keys(DAVRLAR).map(d => { const ul = ALLOMALAR.filter(x => x.davr === d); return `<button class="mega-davr ${d}" data-mega-davr="${d}">
        <img class="md-fon" src="fon/${d}.jpg" alt="" loading="lazy"><span class="md-matn"><span>${esc(DAVRLAR[d].split(" · ").pop())}</span><small>${esc(ul.slice(0, 3).map(x => x.ism.split(" ").slice(-1)[0]).join(", "))}…</small></span>
        <span class="md-yuz">${ul.filter(x => PORTRET[x.ism]).slice(0, 3).map(x => `<img src="${esc(PORTRET[x.ism])}" alt="">`).join("")}</span><b>${ul.length}</b></button>`; }).join("")}</div>
      <div><h4><i data-ik=sparkles></i> Bugun</h4>
        <a class="mega-kun" href="#alloma/${idx(k)}">${portret(k)}<span><small>Kun allomasi</small><b>${esc(k.ism)}</b><em>${esc(k.yil)} · ${esc(k.soha)}</em></span></a>
        <button class="mega-kun" data-maqol="${MAQOLLAR.indexOf(mq)}"><span class="mk-belgi"><i data-ik=quote></i></span><span><small>Kun maqoli</small><b>${esc(mq.matn)}</b><em>${esc(mq.manosi)}</em></span></button>
        <button class="mega-kun" data-ismk="${ISMLAR.indexOf(im)}"><span class="mk-belgi feruza"><i data-ik=type></i></span><span><small>Kun ismi</small><b>${esc(im.ism)}</b><em>${esc(im.manosi)}</em></span></button>
      </div>
      <div><h4><i data-ik=compass></i> Tezkor</h4>
        <button class="mega-tez" data-mega-tasodif><i data-ik=dices></i> Tasodifiy alloma</button>
        <button class="mega-tez" data-mega-maqol><i data-ik=repeat></i> Tasodifiy maqol</button>
        <button class="mega-tez" data-mega-ism><i data-ik=type></i> Tasodifiy ism</button>
        <button class="mega-tez" data-mega-mavzu><i data-ik=${tun ? "sun" : "moon"}></i> ${tun ? "Kunduzgi" : "Tungi"} rejim</button>
        <a class="mega-tez" href="#haqida"><i data-ik=copyright></i> Mualliflik huquqi</a>
        <a class="mega-tez tg" href="https://t.me/x3_stone" target="_blank" rel="noopener"><img src="icons/telegram.svg" alt=""> Muallifga yozish</a>
        <div class="mega-maslahat"><kbd>M</kbd> menyu · <kbd>/</kbd> qidiruv · <kbd>Esc</kbd> yopish</div>
      </div>
    </div></div>`;
  $("mega-q").oninput = e => megaNatija(e.target.value);
  setTimeout(() => matchMedia("(pointer: fine)").matches && $("mega-q")?.focus(), 50);
}
function megaOch(och) {
  const m = $("mega"); och = och ?? m.hidden;
  if (och) megaChiz();
  m.hidden = !och; $("menyu-tugma").setAttribute("aria-expanded", och); $("menyu-tugma").classList.toggle("on", och);
  document.body.classList.toggle("mega-ochiq", och);
}
$("menyu-tugma").onclick = () => megaOch();
$("mega").addEventListener("click", e => {
  const t = e.target;
  if (t === $("mega") || t.closest("[data-mega-yop]")) return megaOch(false);
  const d = t.closest("[data-mega-davr]");
  if (d) { holat = { davr: d.dataset.megaDavr, q: "" }; megaOch(false); if (location.hash === "#allomalar") marshrut(); else location.hash = "allomalar"; return; }
  if (t.closest("[data-mega-tasodif]")) { megaOch(false); location.hash = "alloma/" + Math.floor(Math.random() * ALLOMALAR.length); return; }
  if (t.closest("[data-mega-ism]")) { megaOch(false); ismOyna(Math.floor(Math.random() * ISMLAR.length)); return; }
  if (t.closest("[data-mega-mavzu]")) { $("mavzu").click(); megaChiz(); return; }
  if (t.closest("[data-mega-maqol]")) { megaOch(false); maqolOyna(Math.floor(Math.random() * MAQOLLAR.length)); return; }
  if (t.closest("[data-ismk]")) { megaOch(false); ismOyna(+t.closest("[data-ismk]").dataset.ismk); return; }
  if (t.closest("[data-maqol]")) { megaOch(false); return; }
  if (t.closest("[data-mega-izla]")) { megaOch(false); setTimeout(() => $("q")?.focus(), 400); return; }
  if (t.closest("a")) megaOch(false);
});
addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("mega").hidden) megaOch(false);
  if ((e.key === "m" || e.key === "M" || e.key === "м") && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea|select/i.test(document.activeElement?.tagName || "") && $("lb").hidden) { e.preventDefault(); megaOch(); }
});
addEventListener("hashchange", () => { if (!$("mega").hidden) megaOch(false); });

// ---------- Kunduzgi / tungi rejim ----------
function mavzuBelgisi() { $("mavzu").innerHTML = ikon(document.documentElement.dataset.theme === "dark" ? "quyosh" : "oy"); }
$("mavzu").onclick = () => {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t; localStorage.setItem("aloma-mavzu", t); mavzuBelgisi();
};
mavzuBelgisi();

// ---------- Internet holati ----------
function netHolat() { $("net").classList.toggle("off", !navigator.onLine); $("net").querySelector("span").textContent = navigator.onLine ? "online" : "offline"; }
addEventListener("online", netHolat); addEventListener("offline", netHolat); netHolat();

// ---------- Portretlar (Vikipediyadan, bir marta yuklanib saqlanadi) ----------
const PKEY = "aloma-portret-v1";
let PORTRET = {};
try { PORTRET = JSON.parse(localStorage.getItem(PKEY) || "{}"); } catch { PORTRET = {}; }
const WAPI = host => `https://${host}/w/api.php?format=json&formatversion=2&origin=*&`;

function portret(x, extra = "") {
  const url = PORTRET[x.ism];
  return `<div class="portret ${x.davr} ${extra}" data-ism="${esc(x.ism)}"><div class="naqsh"></div><em>${esc(bosHarf(x))}</em>${url ? `<img src="${esc(url)}" alt="" loading="lazy" onload="this.classList.add('tayyor')" onerror="this.remove()">` : ""}</div>`;
}
function portretlarniYangila() {
  for (const el of document.querySelectorAll(".portret[data-ism]")) {
    const url = PORTRET[el.dataset.ism];
    if (url && !el.querySelector("img")) el.insertAdjacentHTML("beforeend", `<img src="${esc(url)}" alt="" onload="this.classList.add('tayyor')" onerror="this.remove()">`);
  }
}
async function portretlarniYukla() {
  if (!navigator.onLine || localStorage.getItem(PKEY + "-vaqt") > Date.now() - 7 * 864e5) return;
  const qidir = async (host, juftlar) => {
    for (let i = 0; i < juftlar.length; i += 50) {
      const bolak = juftlar.slice(i, i + 50);
      const j = await fetch(WAPI(host) + new URLSearchParams({ action: "query", titles: bolak.map(b => b[1]).join("|"), redirects: "1", prop: "pageimages", pithumbsize: "320" })).then(r => r.json());
      const yol = {}; for (const r of [...(j.query?.normalized || []), ...(j.query?.redirects || [])]) yol[r.from] = r.to;
      const rasm = Object.fromEntries((j.query?.pages || []).filter(p => p.thumbnail).map(p => [p.title, p.thumbnail.source]));
      for (const [ism, t] of bolak) { let s = t; while (yol[s]) s = yol[s]; if (rasm[s]) PORTRET[ism] = rasm[s]; }
    }
  };
  try {
    await qidir("uz.wikipedia.org", Object.entries(WIKI).filter(([, w]) => w[0]).map(([k, w]) => [k, w[0]]));
    await qidir("en.wikipedia.org", Object.entries(WIKI).filter(([k, w]) => w[1] && !PORTRET[k]).map(([k, w]) => [k, w[1]]));
    localStorage.setItem(PKEY, JSON.stringify(PORTRET)); localStorage.setItem(PKEY + "-vaqt", Date.now());
    portretlarniYangila();
  } catch (e) { /* internet bo'lmasa — harfli belgilar qoladi */ }
}

// ---------- Kartalar ----------
function allomaKarta(x, s, i = 0) {
  return `<button class="karta ${x.davr}" data-p="${idx(x)}" style="--i:${Math.min(i, 20)}">${portret(x)}
    <div><h3>${belgila(x.ism, s)}</h3><div class="yil">${esc(x.yil)}</div>
      <span class="tag">${esc(DAVRLAR[x.davr].split(" · ").pop())}</span>
      <p>${belgila(x.asar || x.soha, s)}</p></div></button>`;
}
// ---------- Ismlar: shu ismdagi mashhur odamlar (Vikipediyadan) ----------
// Inglizcha Vikipediyada ism boshqacha yozilishi mumkin — shuning uchun variantlar
const ISM_VARIANT = {
  Jahongir: ["Jahongir", "Jahangir"], Kamola: ["Kamola", "Kamala"], Alisher: ["Alisher"], Bobur: ["Bobur", "Babur"], Temur: ["Temur", "Timur"],
  Otabek: ["Otabek"], Kumush: ["Kumush"], Oybek: ["Oybek", "Aybek"], Farhod: ["Farhod", "Farhad"], Shirin: ["Shirin"], Laylo: ["Laylo", "Layla", "Leyla"],
  Dilnoza: ["Dilnoza", "Dilnaz"], Gulnora: ["Gulnora", "Gulnara"], Nilufar: ["Nilufar", "Nilufer", "Niloufar"], Nodira: ["Nodira", "Nadira"],
  Zulfiya: ["Zulfiya", "Zulfia"], Aziz: ["Aziz"], Abdulla: ["Abdulla", "Abdullah"], Sardor: ["Sardor", "Sardar"], Shahzoda: ["Shahzoda", "Shahzada"],
  Madina: ["Madina"], Muhammad: ["Muhammad"], Yulduz: ["Yulduz", "Yulduz"], Mahmud: ["Mahmud"]
};
Object.assign(ISM_VARIANT, {
  "G'afur": ["G'afur", "Gafur", "Ghafur"], "O'tkir": ["O'tkir", "Utkir"], Odil: ["Odil", "Adil"], Tohir: ["Tohir", "Tahir"], Zuhra: ["Zuhra", "Zohra"],
  Xurshid: ["Xurshid", "Khurshid"], Iqbol: ["Iqbol", "Iqbal"], Shavkat: ["Shavkat", "Shaukat"], Murod: ["Murod", "Murad"], Anvar: ["Anvar", "Anwar"],
  Jamol: ["Jamol", "Jamal"], "Ulug'bek": ["Ulug'bek", "Ulugbek", "Ulugh Beg"], Zebuniso: ["Zebuniso", "Zebunnisa", "Zeb-un-Nissa"], Maqsud: ["Maqsud", "Maqsood"],
  Komil: ["Komil", "Kamil"], Husayn: ["Husayn", "Husain"], Yusuf: ["Yusuf"], Ahmad: ["Ahmad"], Hamid: ["Hamid"], Said: ["Said"], Asqad: ["Asqad", "Askad"],
  Xudoyberdi: ["Xudoyberdi", "Khudoyberdi"], Halima: ["Halima"], Saida: ["Saida"], Rauf: ["Rauf"], Erkin: ["Erkin"], Hamza: ["Hamza"]
});
const SHAXS = /\b(born|poet|writer|novelist|singer|actor|actress|footballer|player|politician|emperor|sultan|king|queen|prince|princess|khan|ruler|scientist|scholar|artist|wrestler|boxer|judoka|athlete|composer|journalist|diplomat|general|model|director|businessman|businesswoman|chess|gymnast|swimmer|weightlifter|tennis|commander|mathematician|astronomer|philosopher|historian|musician|dancer|presenter|economist|painter|statesman|emir|vizier|theologian|imam|cleric|physician|engineer|fighter|skater|archer|fencer|cosmonaut|pilot|officer|minister|president|governor|mufti|sheikh|noble|empress|consort|\d{3,4}\s*[–-]\s*\d{3,4}|\(\d{4})/i;
const SHAXS_EMAS = /\b(film|album|song|city|town|village|district|river|mosque|band|company|ship|video game|surname|given name|disambiguation|television|station|club|airport|province|building|palace|tomb|mausoleum|dynasty|street|stadium|university|school|opera|ballet|magazine|newspaper|horse|species|genus|asteroid|crater|park|square|garden|fort|monument)\b/i;
const YAQIN = /uzbek|o'zbek|timurid|mughal|tajik|kazakh|turkmen|kyrgyz|karakhanid|khwarazm|bukhar|samarkand|central asia|chagatai|turkic|azerbaijan|afghan/i;
const ODAM_KEY = "aloma-odam-v5-";
const odamXotira = {};
let odamNavbat = Promise.resolve();
// Wikidata'dan tekshirish: faqat haqiqiy inson (P31 = Q5) va ismi (P735) aynan shu ism bo'lsa
async function wikidata(ids, props) {
  const r = {};
  for (let i = 0; i < ids.length; i += 50) {
    const j = await fetch("https://www.wikidata.org/w/api.php?" + new URLSearchParams({ action: "wbgetentities", format: "json", origin: "*", ids: ids.slice(i, i + 50).join("|"), props, languages: "en|uz|ru|tr" })).then(r => r.json()).catch(() => ({}));
    Object.assign(r, j.entities || {});
  }
  return r;
}
const UNVON_ISM = new Set(["shahzoda", "sardor", "sulton", "mirzo", "malika", "amir", "xon", "bek", "hakim", "said"]);
const qiymatlar = (ent, p) => (ent?.claims?.[p] || []).map(c => c.mainsnak?.datavalue?.value?.id).filter(Boolean);
function odamlar(x) {
  if (odamXotira[x.ism]) return odamXotira[x.ism];
  try { const s = JSON.parse(localStorage.getItem(ODAM_KEY + x.ism)); if (s && s.vaqt > Date.now() - 14 * 864e5) return (odamXotira[x.ism] = Promise.resolve(s.r)); } catch {}
  // So'rovlar ketma-ket yuboriladi — Vikipediya bizni bloklamasligi uchun
  const p = odamNavbat = odamNavbat.then(async () => {
    if (!navigator.onLine) return [];
    const variant = ISM_VARIANT[x.ism] || [x.ism];
    const nomzod = [], bor = new Set();
    const so = (host, v) => fetch(WAPI(host) + new URLSearchParams({ action: "query", generator: "search", gsrsearch: `intitle:${v}`, gsrlimit: "50", prop: "pageimages|description|pageprops", ppprop: "wikibase_item", piprop: "thumbnail", pithumbsize: "360" })).then(r => r.json()).catch(() => ({}));
    const sozBor = (t, v) => new RegExp(`(^|[\\s-])${v}([\\s,]|$)`, "i").test(t);
    for (const [host, til, vs] of [["uz.wikipedia.org", "uz", [x.ism]], ["en.wikipedia.org", "en", variant]]) {
      for (const v of vs) {
        const j = await so(host, v);
        for (const pg of (j.query?.pages || []).sort((a, b) => a.index - b.index)) {
          const q = pg.pageprops?.wikibase_item, k = pg.title.replace(/\s*\(.*\)/, "");
          if (!q || !sozBor(pg.title, v) || bor.has(q)) continue;
          bor.add(q);
          nomzod.push({ q, ism: k, tavsif: pg.description || "", rasm: pg.thumbnail?.source || "", url: `https://${til}.wikipedia.org/wiki/${encodeURIComponent(pg.title.replace(/ /g, "_"))}`, til, tartib: pg.index });
        }
      }
    }
    // 1) Inson ekanini va ismini tekshiramiz
    const E = await wikidata(nomzod.map(n => n.q), "claims");
    const ismIdlar = [...new Set(nomzod.flatMap(n => qiymatlar(E[n.q], "P735")))];
    const ISM = await wikidata(ismIdlar, "labels");
    const ismNomi = id => Object.values(ISM[id]?.labels || {}).map(l => norm(l.value));
    const toglar = variant.map(norm);
    const r = [];
    for (const n of nomzod) {
      const ent = E[n.q];
      if (!qiymatlar(ent, "P31").includes("Q5")) continue;
      // Odam nomi: har bir so'z bosh harf bilan («Yulduz vaqti» kabi oddiy iboralar emas)
      if (n.ism.split(/\s+/).slice(1).some(w => /^[a-zа-яёʻ'ʼ]/.test(w) && !/^(ibn|bin|binti|al|as|ad|at|ar|an|ul|va|de|da|van|von|bint|ash|az)([-\s]|$)/i.test(w))) continue; // inson emas — muzey, shahar, orden, yulduz va h.k.
      const ismlar = qiymatlar(ent, "P735");
      // Ismi (given name) aynan shu ism bo'lishi shart: «Shahzoda William» kabi unvonlar o'tmaydi
      const birinchi = norm(n.ism.split(/[\s,]+/)[0]);
      // Unvon bo'la oladigan ismlarda («Shahzoda Korkut» — Korkut shahzoda) Wikidata ismi aniq ko'rsatilgan bo'lishi shart
      const unvon = UNVON_ISM.has(norm(x.ism));
      if (ismlar.length ? !ismlar.some(id => ismNomi(id).some(l => toglar.includes(l))) : (unvon || !toglar.includes(birinchi))) continue;
      const millat = qiymatlar(ent, "P27");
      n.yaqin = millat.some(m => ["Q265", "Q863", "Q232", "Q874", "Q813", "Q889", "Q227", "Q15180"].includes(m)) || n.til === "uz"; // O'zbekiston, Tojikiston, Qozog'iston, Turkmaniston, Qirg'iziston, Afg'oniston, Ozarbayjon, SSSR
      r.push(n);
    }
    const nat = r.sort((a, b) => (b.yaqin - a.yaqin) || (!!b.rasm - !!a.rasm) || (a.tartib - b.tartib)).slice(0, 15).map(({ q, ...o }) => o);
    localStorage.setItem(ODAM_KEY + x.ism, JSON.stringify({ vaqt: Date.now(), r: nat }));
    await new Promise(s => setTimeout(s, 250));
    return nat;
  });
  return (odamXotira[x.ism] = p);
}
function karusel(k, katta = false) {
  const x = ISMLAR[k];
  return `<div class="karusel ${katta ? "katta" : ""}" data-kar="${k}"><div class="kar-bosh naqsh"><span>${esc(x.ism)}</span>${katta ? `<em>${esc(x.manosi)}</em><small>${esc(x.til)} · ${x.jins === "qiz" ? "qiz ismi" : "o'g'il ismi"}</small>` : ""}</div><div class="kar-nuqta"></div><div class="kar-imzo"></div></div>`;
}
function karuselToldir(el, hammasi) {
  const r = hammasi.filter(o => o.rasm);
  const son = el.closest(".ism-karta")?.querySelector(".ism-odam-son");
  if (son) son.innerHTML = hammasi.length ? `<i data-ik=users></i> ${hammasi.length} ta mashhur ${esc(ISMLAR[+el.dataset.kar].ism)}` : `<i data-ik=users></i> Mashhur odamlar topilmadi`;
  if (el.dataset.tayyor || !r.length) { if (!r.length) el.classList.add("bosh"); return; }
  el.dataset.tayyor = 1; el._r = r; el._j = 0;
  // Rasmlar avval yuklanadi; faqat muvaffaqiyatli yuklanganlari karuselga qo'shiladi
  r.forEach((o, j) => {
    const im = new Image(); im.alt = o.ism; im.dataset.j = j; im.decoding = "async";
    im.onload = () => {
      const bor = [...el.querySelectorAll("img")];
      const keyin = bor.find(b => +b.dataset.j > j);
      el.insertBefore(im, keyin || el.querySelector(".kar-bosh"));
      if (!el.querySelector("img.on")) { im.classList.add("on"); el._j = 0; karuselImzo(el); }
      karuselNuqta(el);
    };
    im.src = o.rasm;
  });
}
function karuselNuqta(el) {
  const imgs = [...el.querySelectorAll("img")], on = imgs.findIndex(i => i.classList.contains("on"));
  el.querySelector(".kar-nuqta").innerHTML = imgs.map((_, j) => `<i class="${j === on ? "on" : ""}"></i>`).join("");
}
function karuselImzo(el) {
  const im = el.querySelector("img.on"); const o = im && el._r[+im.dataset.j];
  if (o) el.querySelector(".kar-imzo").innerHTML = `<b>${esc(o.ism)}</b><span>${esc(o.tavsif)}</span>`;
}
function karuselQadam(el, d = 1) {
  const imgs = [...el.querySelectorAll("img")]; if (imgs.length < 2) return;
  const on = Math.max(0, imgs.findIndex(i => i.classList.contains("on")));
  const j = (on + d + imgs.length) % imgs.length;
  imgs.forEach((im, k) => im.classList.toggle("on", k === j));
  el.querySelectorAll(".kar-nuqta i").forEach((n, k) => n.classList.toggle("on", k === j));
  karuselImzo(el);
}
// Ko'rinib turgan kartalar uchun rasmlarni yuklaydi
const karKuzat = new IntersectionObserver(es => {
  for (const e of es) {
    e.target.classList.toggle("korinadi", e.isIntersecting);
    if (e.isIntersecting && !e.target.dataset.yuk) { e.target.dataset.yuk = 1; odamlar(ISMLAR[+e.target.dataset.kar]).then(r => karuselToldir(e.target, r)); }
  }
}, { rootMargin: "200px" });
new MutationObserver(() => document.querySelectorAll(".karusel:not([data-kuz])").forEach(el => { el.dataset.kuz = 1; karKuzat.observe(el); })).observe(document.body, { childList: true, subtree: true });
// Rasmlar har 2.8 soniyada almashadi (kartalar bir vaqtda emas, navbat bilan)
let karTik = 0;
setInterval(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  karTik++;
  document.querySelectorAll(".karusel.korinadi[data-tayyor]").forEach((el, n) => { if ((karTik + n) % 2 === 0 && !el.matches(":hover")) karuselQadam(el); });
}, 1400);

function ismKarta(x, s, i = 0) {
  const k = ISMLAR.indexOf(x);
  return `<button class="ism-karta" data-ismk="${k}" style="--i:${Math.min(i, 20)}">${karusel(k)}
    <div class="ism-tana">
      <div class="ism-teg"><span class="tag">${esc(x.til)}</span><span class="tag ${x.jins === "qiz" ? "qiz" : "ogil"}">${x.jins === "qiz" ? "♀ qiz" : "♂ o'g'il"}</span></div>
      <h3>${belgila(x.ism, s)}</h3>
      <p>${belgila(x.manosi, s)}</p>
      ${x.tarkibi ? `<div class="tarkib">${x.tarkibi.split(" + ").map(t => `<span>${esc(t)}</span>`).join("<em>+</em>")}</div>` : ""}
      <div class="ism-odam-son muted"><i data-ik=users></i> Mashhur odamlar yuklanmoqda…</div>
    </div></button>`;
}
// ---------- Ism oynasi: kitoblar, maqolalar, yozilishi ----------
const LOT_KIR = [["o'", "ў"], ["g'", "ғ"], ["sh", "ш"], ["ch", "ч"], ["yo", "ё"], ["yu", "ю"], ["ya", "я"], ["ye", "е"], ["ng", "нг"], ["a", "а"], ["b", "б"], ["d", "д"], ["e", "е"], ["f", "ф"], ["g", "г"], ["h", "ҳ"], ["i", "и"], ["j", "ж"], ["k", "к"], ["l", "л"], ["m", "м"], ["n", "н"], ["o", "о"], ["p", "п"], ["q", "қ"], ["r", "р"], ["s", "с"], ["t", "т"], ["u", "у"], ["v", "в"], ["x", "х"], ["y", "й"], ["z", "з"], ["'", "ъ"]];
function kirillga(s) {
  let t = s.toLowerCase().replace(/[‘’ʻʼ`]/g, "'"), o = "";
  for (let i = 0; i < t.length;) {
    const m = LOT_KIR.find(([l]) => t.startsWith(l, i));
    if (m) { o += (m[0] === "e" && (i === 0 || /[aeiou ]/.test(t[i - 1])) ? "э" : m[1]); i += m[0].length; } else { o += t[i]; i++; }
  }
  return o.charAt(0).toUpperCase() + o.slice(1);
}
const bogin = s => (s.toLowerCase().replace(/o['‘’ʻ]/g, "ö").match(/[aeiouö]/g) || []).length;
// Ism ishlatilgan kitoblar: adabiyot izohidagi «nomlar» + allomalar asarlari nomida shu ism borlari
function ismKitoblari(x) {
  const qism = norm(x.ism), natija = new Map();
  const muallifTop = nom => ALLOMALAR.find(a => norm(a.asar || "").includes(norm(nom)));
  for (const gap of (x.adabiyot || "").split(/;\s*/)) {
    for (const [, nom] of gap.matchAll(/«([^»]+)»/g)) {
      const a = muallifTop(nom), rol = /qahramon|sevgilisi|obraz|romanidagi|dostonidagi/i.test(gap) ? "qahramon" : /muallif/i.test(gap) ? "muallif" : "tilga olingan";
      const xalq = /xalq dostoni/i.test(gap);
      natija.set(norm(nom), { nom, a, rol, xalq, izoh: gap.replace(/\.$/, "") });
    }
  }
  for (const a of ALLOMALAR) for (const [, nom] of (a.asar || "").matchAll(/«([^»]+)»/g))
    if (norm(nom).split(/[\s,-]+/).includes(qism) && !natija.has(norm(nom))) natija.set(norm(nom), { nom, a, rol: "nomida", izoh: "" });
  return [...natija.values()];
}
const ROL_NOM = { qahramon: "qahramon ismi", muallif: "muallifi shu ismda", nomida: "asar nomida", "tilga olingan": "tilga olingan" };
function ismKitoblarHTML(x) {
  const K = ismKitoblari(x); if (!K.length) return "";
  return `<section><h4><i data-ik=book-open></i> Kitoblarda · ${K.length}</h4><div class="ism-kitoblar">${K.map((b, j) => {
    const ich = `<span class="muqova"></span><span class="knom">${esc(b.nom)}</span><span class="kyil">${esc(ROL_NOM[b.rol])}</span>`;
    const kim = b.a ? esc(b.a.ism) : b.xalq ? "Xalq og'zaki ijodi" : "";
    return `<figure class="ik-el">${b.a ? `<a class="kitob" href="#alloma/${idx(b.a)}" style="${kitobUslub("Nasriy asarlar", j)}" title="${esc(b.nom)} — ${kim}">${ich}</a>` : `<div class="kitob" style="${kitobUslub(b.xalq ? "Dostonlar" : "Asosiy asarlar", j)}">${ich}</div>`}
      <figcaption><b>${esc(b.nom)}</b>${kim ? `<span>${kim}</span>` : ""}</figcaption></figure>`;
  }).join("")}</div>${K.some(b => b.a) ? `<div class="manba">Muqovaga bosing — muallif profili ochiladi.</div>` : ""}</section>`;
}
// Vikipediya maqolalarida tilga olinishi (o'zbekcha, to'liq matn bo'yicha)
const maqolaXotira = {};
async function ismMaqolalari(x) {
  if (maqolaXotira[x.ism]) return maqolaXotira[x.ism];
  const url = WAPI("uz.wikipedia.org") + "action=query&list=search&srlimit=10&srprop=snippet|wordcount&srsearch=" + encodeURIComponent(`"${x.ism}"`);
  const j = await (await fetch(url)).json();
  return maqolaXotira[x.ism] = (j.query?.search || []).map(s => ({ nom: s.title, parcha: matn(s.snippet), soz: s.wordcount }));
}
function yozilishHTML(x) {
  const v = (ISM_VARIANT[x.ism] || [x.ism]).filter(n => n !== x.ism);
  return `<section><h4><i data-ik=type></i> Yozilishi va talaffuzi</h4><dl class="ism-yoz">
    <div><dt>Lotin</dt><dd>${esc(x.ism)}</dd></div><div><dt>Kirill</dt><dd>${esc(kirillga(x.ism))}</dd></div>
    <div><dt>Harflar</dt><dd>${x.ism.replace(/['‘’ʻ]/g, "").length}</dd></div><div><dt>Bo'g'inlar</dt><dd>${bogin(x.ism)}</dd></div>
    ${v.length ? `<div class="keng"><dt>Xorijda yozilishi</dt><dd>${v.map(esc).join(", ")}</dd></div>` : ""}</dl>
    <div class="ism-tingla">${tilBor("uz") ? `<button class="say" data-ism-say="${esc(x.ism)}" aria-label="Ismni tinglash"><i data-ik=play></i><i data-ik=square></i></button> Ismni tinglash` : ""}</div></section>`;
}
function qardoshIsmlarHTML(x) {
  const b = ISMLAR.filter(y => y !== x && y.til === x.til).slice(0, 12);
  return b.length ? `<section><h4><i data-ik=languages></i> ${esc(x.til)} tilidan kelgan boshqa ismlar</h4><div class="ism-chiplar">${b.map(y => `<button data-ismk="${ISMLAR.indexOf(y)}" class="${y.jins === "qiz" ? "qiz" : "ogil"}">${esc(y.ism)}</button>`).join("")}</div></section>` : "";
}
async function ismOyna(k) {
  const x = ISMLAR[k]; if (!x) return;
  const allomalar = ALLOMALAR.filter(a => norm(a.ism + " " + a.asl).split(/[\s,;()—«»-]+/).includes(norm(x.ism)));
  $("lb").innerHTML = `<div class="oyna ismoyna" role="dialog" aria-label="${esc(x.ism)} ismi haqida"><button class="yop" data-yop aria-label="Yopish"><i data-ik=x></i></button>
    <aside class="ism-chap">${karusel(k, true)}
      <div class="kar-boshqaruv"><button class="qadam" data-kq="-1" aria-label="Oldingi rasm"><i data-ik=chevron-left></i></button><button class="qadam" data-kq="1" aria-label="Keyingi rasm"><i data-ik=chevron-right></i></button></div></aside>
    <div class="info ism-ong">
      <div class="muted"><i data-ik=a-large-small></i> Ism · ${k + 1} / ${ISMLAR.length}</div>
      <h2>${esc(x.ism)}</h2>
      <div><span class="tag">${esc(x.til)} tilidan</span><span class="tag ${x.jins === "qiz" ? "qiz" : "ogil"}">${x.jins === "qiz" ? "♀ qiz ismi" : "♂ o'g'il ismi"}</span></div>
      <p class="lid">${esc(x.manosi)}</p>
      ${x.tarkibi ? `<section><h4><i data-ik=scroll-text></i> Tarkibi va kelib chiqishi</h4><div class="tarkib katta">${x.tarkibi.split(" + ").map(t => `<span>${esc(t)}</span>`).join("<em>+</em>")}</div></section>` : ""}
      ${x.adabiyot ? `<section><h4><i data-ik=library></i> Adabiyot va tarixda</h4><p>${esc(x.adabiyot)}</p></section>` : ""}
      ${ismKitoblarHTML(x)}
      ${yozilishHTML(x)}
      ${allomalar.length ? `<section><h4><i data-ik=landmark></i> Shu ismli allomalar · ${allomalar.length}</h4>${allomalar.map(mini).join("")}</section>` : ""}
      <section><h4><i data-ik=users></i> Shu ismli mashhur odamlar</h4><div id="ism-odamlar" class="odamlar"><div class="skelet"></div><div class="skelet" style="width:70%"></div></div></section>
      <section><h4><i data-ik=scroll-text></i> Maqolalarda tilga olinishi <small class="muted">· Vikipediya</small></h4><div id="ism-maqola" class="ism-maqolalar"><div class="skelet"></div><div class="skelet" style="width:80%"></div></div></section>
      ${qardoshIsmlarHTML(x)}
      <div class="oyna-past">
        <button class="qadam" data-ismk="${(k - 1 + ISMLAR.length) % ISMLAR.length}">‹ ${esc(ISMLAR[(k - 1 + ISMLAR.length) % ISMLAR.length].ism)}</button>
        <button class="qadam" data-ismk="${(k + 1) % ISMLAR.length}">${esc(ISMLAR[(k + 1) % ISMLAR.length].ism)} ›</button>
      </div>
    </div></div>`;
  $("lb").hidden = false;
  ismMaqolalari(x).then(m => {
    if (!$("ism-maqola")) return;
    const re = new RegExp("(" + x.ism.replace(/'/g, "['‘’ʻ]") + ")", "gi");
    $("ism-maqola").innerHTML = m.length ? m.map(a => `<a class="ism-maqola" href="https://uz.wikipedia.org/wiki/${encodeURIComponent(a.nom.replace(/ /g, "_"))}" target="_blank" rel="noopener"><b>${esc(a.nom)}</b><span>…${esc(a.parcha).replace(re, "<mark>$1</mark>")}…</span><small>${a.soz} so'z · o'qish ~${Math.max(1, Math.round(a.soz / 200))} daq</small></a>`).join("")
      : '<div class="bo">Vikipediya maqolalarida bu ism topilmadi.</div>';
  }).catch(() => { if ($("ism-maqola")) $("ism-maqola").innerHTML = `<div class="bo">${navigator.onLine ? "Maqolalarni yuklab bo'lmadi." : "Internet yo'q — maqolalar faqat online yuklanadi."}</div>`; });
  const r = await odamlar(x);
  if (!$("ism-odamlar")) return;
  $("ism-odamlar").innerHTML = r.length
    ? r.map(o => `<a class="odam" href="${esc(o.url)}" target="_blank" rel="noopener">${o.rasm ? `<img src="${esc(o.rasm)}" alt="" loading="lazy">` : `<em class="odam-harf">${esc(o.ism[0])}</em>`}<span><b>${esc(o.ism)}</b><small>${esc(o.tavsif)}</small></span><i data-ik=external-link></i></a>`).join("")
      + `<div class="manba">Ro'yxat va rasmlar Vikipediyadan avtomatik olinadi (rasmlar — Wikimedia Commons litsenziyalari bilan). Odam ustiga bosing — Vikipediya sahifasi ochiladi.</div>`
    : `<div class="bo">${navigator.onLine ? "Vikipediyada bu ismli mashhur odamlar topilmadi." : "Internet yo'q — ro'yxat faqat online yuklanadi."}</div>`;
}
// ---------- Ovoz (tinglash) ----------
const OVOZ = Object.assign({ tezlik: 0.9, en: "" }, JSON.parse(localStorage.getItem("aloma-ovoz") || "{}"));
const ovozSaqla = () => localStorage.setItem("aloma-ovoz", JSON.stringify(OVOZ));
const TIL_KOD = { en: "en-GB", ru: "ru-RU", uz: "uz-UZ", soz: "en-GB" };
let OVOZLAR = [];
function ovozlarniOl() { OVOZLAR = "speechSynthesis" in window ? speechSynthesis.getVoices() : []; }
if ("speechSynthesis" in window) { ovozlarniOl(); speechSynthesis.onvoiceschanged = () => { ovozlarniOl(); const s = $("ovoz-tanla"); if (s) s.outerHTML = ovozTanlash(); }; }
// Tabiiy (neyron) ovozlarni birinchi o'ringa qo'yamiz — ular ancha sifatli eshitiladi
const ovozBahosi = v => (/natural|neural|online/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0) + (/sonia|libby|ryan|maisie|thomas|svetlana|dmitry|madina|sardor/i.test(v.name) ? 2 : 0) + (v.localService ? 0 : 1);
function ovozTop(til) {
  const kod = TIL_KOD[til], qisqa = kod.slice(0, 2);
  if (qisqa === "en" && OVOZ.en) { const v = OVOZLAR.find(v => v.name === OVOZ.en); if (v) return v; }
  const mos = OVOZLAR.filter(v => v.lang.replace("_", "-").toLowerCase().startsWith(qisqa));
  const aniq = mos.filter(v => v.lang.replace("_", "-") === kod);
  return (aniq.length ? aniq : mos).sort((a, b) => ovozBahosi(b) - ovozBahosi(a))[0] || null;
}
const tilBor = til => !!ovozTop(til);
function ovozTanlash() {
  const en = OVOZLAR.filter(v => v.lang.startsWith("en")).sort((a, b) => ovozBahosi(b) - ovozBahosi(a));
  const joriyV = ovozTop("en");
  return `<select id="ovoz-tanla" aria-label="Inglizcha ovoz">${en.map(v => `<option value="${esc(v.name)}" ${joriyV && v.name === joriyV.name ? "selected" : ""}>${esc(v.name.replace(/^(Microsoft|Google)\s*/, "").replace(/\s*-\s*English.*$/, ""))} · ${esc(v.lang)}${ovozBahosi(v) >= 4 ? " ★" : ""}</option>`).join("") || "<option>Ovoz topilmadi</option>"}</select>`;
}
// Matnni so'zlarga bo'lib, har biriga belgi qo'yamiz — o'qilayotgan so'z yonib turadi
const sozlar = t => t.split(/(\s+)/).map((w, i, arr) => /\s/.test(w) || !w ? w : `<span class="w" data-c="${arr.slice(0, i).join("").length}">${esc(w)}</span>`).join("");
let joriyOqish = null;
function gapir(matn, til, tugma, joy) {
  if (!("speechSynthesis" in window)) { alert("Brauzeringiz ovozli o'qishni qo'llamaydi."); return; }
  const oldin = joriyOqish; speechSynthesis.cancel(); tozalaOqish();
  if (oldin && oldin.tugma === tugma) return; // ikkinchi bosish — to'xtatish
  const u = new SpeechSynthesisUtterance(matn), v = ovozTop(til);
  u.lang = v ? v.lang : TIL_KOD[til]; if (v) u.voice = v; u.rate = OVOZ.tezlik; u.pitch = 1;
  const sp = joy ? [...joy.querySelectorAll(".w")] : [];
  const yoq = c => sp.forEach(w => w.classList.toggle("on", +w.dataset.c <= c && c < +w.dataset.c + w.textContent.length));
  let chegara = false, tm = [];
  u.onboundary = e => { if (e.name === "word" || e.charIndex != null) { chegara = true; tm.forEach(clearTimeout); yoq(e.charIndex); } };
  u.onstart = () => {
    // Ba'zi ovozlar so'z chegarasini bildirmaydi — unda taxminiy vaqt bilan belgilaymiz
    let t = 0; sp.forEach(w => { const c = +w.dataset.c; tm.push(setTimeout(() => !chegara && yoq(c), t)); t += (w.textContent.length * 62 + 120) / OVOZ.tezlik; });
  };
  u.onend = u.onerror = () => { tm.forEach(clearTimeout); if (joriyOqish && joriyOqish.u === u) tozalaOqish(); };
  joriyOqish = { u, tugma, joy };
  tugma?.classList.add("oqiyapti"); joy?.classList.add("oqilmoqda");
  speechSynthesis.speak(u);
}
function tozalaOqish() {
  if (!joriyOqish) return;
  joriyOqish.tugma?.classList.remove("oqiyapti"); joriyOqish.joy?.classList.remove("oqilmoqda");
  joriyOqish.joy?.querySelectorAll(".w.on").forEach(w => w.classList.remove("on"));
  joriyOqish = null;
}
const TIL_NOM = { en: "Inglizcha", ru: "Ruscha", uz: "O'zbekcha", soz: "So'zma-so'z" };
const tinglaTugma = (k, til, katta = false) => tilBor(til) || til === "en" || til === "soz"
  ? `<button class="say ${katta ? "katta" : ""}" data-say="${k}:${til}" aria-label="${TIL_NOM[til]} tinglash" title="${TIL_NOM[til]} tinglash"><i data-ik=play></i><i data-ik=square></i>${katta ? "<span>Tinglash</span>" : ""}</button>`
  : `<span class="say yoq" role="img" aria-label="${TIL_NOM[til]} ovoz yo'q" data-tip="${TIL_NOM[til]} ovoz bu brauzerda yo'q — Edge'da bor"><i data-ik=volume-2></i></span>`;

function maqolKarta(x, s, i = 0) {
  const k = MAQOLLAR.indexOf(x);
  return `<article class="maqol-karta ${x.turi}" data-maqol="${k}" style="--i:${Math.min(i, 20)}" tabindex="0">
    <div class="mk-teg"><span class="tag">${esc(x.turi)}</span>${x.mavzu ? `<span class="tag mavzu">${esc(x.mavzu)}</span>` : ""}</div>
    <h3>${belgila(x.matn, s)}</h3><p>${belgila(x.manosi, s)}</p>
    <div class="en">${tinglaTugma(k, "en")}<div><small>Inglizcha muqobil</small><b class="en-matn" id="en-${k}">${sozlar(x.en)}</b></div></div>
    ${x.ru ? `<div class="ru-q"><small>RU</small> ${esc(x.ru)}</div>` : ""}
    <span class="mk-batafsil"><i data-ik=scroll-text></i> Kelib chiqishi va misol <i data-ik=chevron-right></i></span></article>`;
}
function maqolOyna(k) {
  const x = MAQOLLAR[k]; if (!x) return;
  const oxshash = MAQOLLAR.filter(m => m !== x && m.mavzu === x.mavzu);
  const qator = (til, matn, izoh = "") => matn ? `<div class="til-qator"><div class="tq-bosh"><span class="til-belgi ${til}">${til === "soz" ? "≈" : til.toUpperCase()}</span><small>${TIL_NOM[til]}${izoh ? " · " + izoh : ""}</small></div>
    <div class="tq-ichi">${tinglaTugma(k, til)}<p class="oqiladi" id="oq-${k}-${til}">${sozlar(matn)}</p></div></div>` : "";
  $("lb").innerHTML = `<div class="oyna maqoloyna" role="dialog" aria-label="Maqol haqida"><button class="yop" data-yop aria-label="Yopish"><i data-ik=x></i></button>
    <aside class="maqol-chap naqsh">
      <div class="mc-teg"><span>${esc(x.turi)}</span>${x.mavzu ? `<span>${esc(x.mavzu)}</span>` : ""}</div>
      <blockquote class="oqiladi" id="oq-${k}-uz">${sozlar(x.matn)}</blockquote>
      <div class="mc-tingla">${tinglaTugma(k, "uz", true)}</div>
      <p>${esc(x.manosi)}</p>
      <div class="mc-amal"><button class="amal" data-nusxa="${esc(x.matn + " — " + x.manosi)}" data-tip="Nusxa olish"><i data-ik=copy></i></button>${amallar("m", x.matn, "«" + x.matn + "» — o'zbek maqoli")}</div>
      <div class="mc-raqam">${k + 1} / ${MAQOLLAR.length}</div>
    </aside>
    <div class="info maqol-ong">
      <section><h4><i data-ik=sprout></i> Kelib chiqishi va obrazi</h4><p class="lid">${esc(x.kelib || "Ma'lumot hali kiritilmagan.")}</p></section>
      ${x.misol ? `<section><h4><i data-ik=lightbulb></i> Gapda qo'llanishi</h4><blockquote class="misol">${esc(x.misol)}</blockquote></section>` : ""}
      <section class="tingla-blok"><h4><i data-ik=languages></i> Tarjima va talaffuz</h4>
        <div class="ovoz-panel"><span><i data-ik=gauge></i> Tezlik</span>${[0.6, 0.8, 0.9, 1.1].map(t => `<button data-tezlik="${t}" class="${OVOZ.tezlik === t ? "on" : ""}">${t === 0.6 ? "Sekin" : t + "×"}</button>`).join("")}
          <label><i data-ik=mic-vocal></i> ${ovozTanlash()}</label></div>
        ${qator("en", x.en, "muqobil maqol")}
        ${x.enIzoh ? `<div class="izoh-q">${esc(x.enIzoh)}</div>` : ""}
        ${qator("soz", x.soz, "so'zma-so'z tarjima")}
        ${qator("ru", x.ru, "ruscha muqobil")}
      </section>
      ${x.enKelib ? `<section><h4><i data-ik=globe></i> Inglizcha muqobilning kelib chiqishi</h4><p>${esc(x.enKelib)}</p></section>` : ""}
      ${x.turkiy ? `<section><h4><i data-ik=map-pin></i> Qardosh turkiy tillarda</h4><p>${esc(x.turkiy)}</p></section>` : ""}
      ${oxshash.length ? `<section><h4><i data-ik=message-circle></i> «${esc(x.mavzu)}» mavzusidagi boshqa maqollar</h4><div class="boshqa-asar">${oxshash.map(m => `<button data-maqol="${MAQOLLAR.indexOf(m)}"><i data-ik=quote></i>${esc(m.matn)}</button>`).join("")}</div></section>` : ""}
      <div class="manba">Ovoz — brauzeringiz yoki qurilmangizdagi nutq sintezatori. Eng tabiiy ovozlar (★) Microsoft Edge va Google Chrome'da bor.</div>
      <div class="oyna-past">
        <button class="qadam" data-maqol="${(k - 1 + MAQOLLAR.length) % MAQOLLAR.length}">‹ Oldingi</button>
        <button class="qadam" data-maqol="${(k + 1) % MAQOLLAR.length}">Keyingi ›</button>
      </div>
    </div></div>`;
  $("lb").hidden = false;
}
// Tinglash, tezlik va maqol oynasi — sahifada ham, oynada ham ishlaydi
document.addEventListener("click", e => {
  const is = e.target.closest("[data-ism-say]"); if (is) { e.stopPropagation(); gapir(is.dataset.ismSay, "uz", is, null); return; }
  const kl = e.target.closest(".ism-kitoblar a.kitob"); if (kl) { $("lb").hidden = true; return; }
  const say = e.target.closest("[data-say]");
  if (say) {
    e.stopPropagation(); const [k, til] = say.dataset.say.split(":"), x = MAQOLLAR[k];
    const matn = { en: x.en, ru: x.ru, uz: x.matn, soz: x.soz }[til || "en"];
    gapir(matn, til || "en", say, document.getElementById(`oq-${k}-${til}`) || document.getElementById(`en-${k}`));
    return;
  }
  const tz = e.target.closest("[data-tezlik]");
  if (tz) { OVOZ.tezlik = +tz.dataset.tezlik; ovozSaqla(); tz.parentElement.querySelectorAll("[data-tezlik]").forEach(b => b.classList.toggle("on", b === tz)); return; }
  const mq = e.target.closest("[data-maqol]");
  if (mq) { e.stopPropagation(); speechSynthesis?.cancel(); tozalaOqish(); maqolOyna(+mq.dataset.maqol); }
}, true);
document.addEventListener("change", e => { if (e.target.id === "ovoz-tanla") { OVOZ.en = e.target.value; ovozSaqla(); } });
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".maqol-karta")) { e.preventDefault(); maqolOyna(+e.target.dataset.maqol); } });
const bosh = (b, t) => `<div class="empty"><b>${b}</b>${t}</div>`;

// ---------- Qidiruv ----------
const qidirAlloma = (s, d = "") => ALLOMALAR.filter(x => (!d || x.davr === d) && (!s || norm(Object.values(x).join(" ") + " " + JSON.stringify(PROFIL[x.ism] || "")).includes(s)));
const qidirIsm = s => ISMLAR.filter(x => !s || norm(x.ism + " " + x.manosi + " " + x.til + " " + x.tarkibi).includes(s));
const qidirMaqol = s => MAQOLLAR.filter(x => !s || norm([x.matn, x.manosi, x.en, x.ru, x.mavzu, x.kelib, x.misol].join(" ")).includes(s));
const qidiruvMaydoni = (ph, val = "") => `<div class="qidiruv">${ikon("izla")}<input type="search" id="q" placeholder="${esc(ph)}" value="${esc(val)}" autocomplete="off" aria-label="Qidiruv"><kbd>/</kbd></div>`;

// ---------- Sahifalar ----------
const ilova = $("ilova");
let holat = { davr: "", q: "" };

function kunAllomasi() {
  const kun = Math.floor(Date.now() / 864e5);
  const bor = ALLOMALAR.filter(x => x.izoh);
  return bor[kun % bor.length];
}

// Allomalar karvoni — portretlar sekin suzib o'tadigan cheksiz lenta
function karvonHTML() {
  const r = ALLOMALAR.filter(x => PORTRET[x.ism]).slice(0, 28);
  if (r.length < 6) return "";
  const qator = r.map(x => `<a class="kv-el ${x.davr}" href="#alloma/${idx(x)}"><img src="${esc(PORTRET[x.ism])}" alt="" loading="lazy"><span><b>${esc(x.ism)}</b><small>${esc(x.yil)}</small></span></a>`).join("");
  return `<div class="karvon" aria-label="Allomalar karvoni"><div class="kv-iz">${qator}${qator}</div></div>`;
}
function boshSahifa() {
  const k = kunAllomasi(), m = MAQOLLAR[Math.floor(Date.now() / 864e5) % MAQOLLAR.length];
  const davrSon = Object.keys(DAVRLAR).map(d => [d, ALLOMALAR.filter(x => x.davr === d).length]);
  ilova.innerHTML = `<div class="sahifa">
    <section class="hero naqsh fonli">${YULDUZ}${fonImzo("bosh")}
      <small class="salom">${salomlash()}</small>
      <h1>Ming yillik <em>tafakkur</em>,<br>bir qidiruvda.</h1>
      <p>Al-Xorazmiydan Abdulla Oripovgacha — ${ALLOMALAR.length} ta alloma, ularning laqablari, asarlari, ismlar ma'nosi va xalq maqollari.</p>
      ${qidiruvMaydoni("Alloma, ism yoki maqolni yozing…")}
      <div class="tezkor">${["Navoiy", "Ibn Sino", "jadid", "astronomiya", "tarvuz", "Jahongir"].map(t => `<button data-tez="${t}">${t}</button>`).join("")}<button data-tasodif><i data-ik=dices></i> Tasodifiy alloma</button></div>
    </section>
    ${karvonHTML()}
    <div id="natija"></div>
    <div id="shaxsiy">${shaxsiyHTML()}</div>
    <div id="boshqism">
      <div class="blok"><h2><i data-ik=layout-grid></i> Bo'limlar</h2></div>
      ${bolimKartalar()}
      ${statistikaHTML()}
      <div class="blok"><h2><i data-ik=sparkles></i> Kun allomasi</h2><a href="#alloma/${idx(k)}">Profilni ochish →</a></div>
      <div class="kun ${k.davr}" data-p="${idx(k)}">${portret(k)}<div>
        <span class="tag">${esc(DAVRLAR[k.davr])}</span>
        <h3>${esc(k.ism)}</h3><div class="muted">${esc(k.yil)} · ${esc(k.soha)}</div>
        <p>${esc(k.izoh)}</p>${k.asar ? `<p class="muted"><i data-ik=book-open></i> ${esc(k.asar)}</p>` : ""}
      </div></div>
      <div class="blok"><h2>Davrlar bo'ylab sayohat</h2><a href="#allomalar">Barcha allomalar →</a></div>
      <div class="chiziq">${davrSon.map(([d, n]) => `<button class="${d}" data-davr="${d}"><b>${esc(DAVRLAR[d].split(" · ").pop())}</b><span>${DAVRLAR[d].includes(" · ") ? esc(DAVRLAR[d].split(" · ")[0]) + " · " : ""}${n} ta alloma</span></button>`).join("")}</div>
      <div class="qatorlar">
        <div><div class="blok"><h2>Kun maqoli</h2><a href="#maqollar">Barchasi →</a></div>${maqolKarta(m)}</div>
        <div><div class="blok"><h2>Ism sirlari</h2><a href="#ismlar">Barchasi →</a></div>${ismKarta(ISMLAR[Math.floor(Date.now() / 864e5) % ISMLAR.length])}</div>
      </div>
    </div></div>`;
  for (const b of ilova.querySelectorAll("[data-son]")) sana(b);
  const q = $("q");
  q.oninput = () => umumiyQidiruv(norm(q.value));
}
// ---------- Statistika ----------
function sanab(f) { const c = {}; ALLOMALAR.forEach(x => (x[f] || "").split(/,\s*/).filter(Boolean).forEach(t => c[t] = (c[t] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); }
// Yillarni ajratish: "taxm. 783–850" → [783, 850]; "XIV asr" → asr 14
const RIM = { I: 1, V: 5, X: 10 };
const rimdan = r => [...r].reduce((n, c, i, a) => RIM[c] < (RIM[a[i + 1]] || 0) ? n - RIM[c] : n + RIM[c], 0);
function yillar(x) {
  const y = (x.yil.match(/\d{3,4}/g) || []).map(Number);
  const asr = y[0] ? Math.ceil(y[0] / 100) : rimdan((x.yil.match(/\b([IVX]+)\b/) || [, ""])[1]);
  return { tug: y[0], vaf: y[1] && y[1] > y[0] ? y[1] : null, asr };
}
const ASR_NOM = n => ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"][n] + " asr";
const sanoq = arr => { const c = {}; arr.forEach(t => t && (c[t] = (c[t] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const asarSoni = x => ((x.asar || "").match(/«/g) || []).length;

// Diagrammalar ro'yxati: har biri — sarlavha, belgi, rang, qatorlar [nom, son, harakat]
// harakat: {davr} — allomalarni davr bo'yicha ochadi; {izla:[bo'lim, so'z]} — shu bo'limda qidiradi; {p} — profil
function diagrammalar() {
  const A = ALLOMALAR, D = Object.keys(DAVRLAR), dn = d => DAVRLAR[d].split(" · ").pop();
  const Y = A.map(x => ({ x, ...yillar(x) })), umr = Y.filter(o => o.vaf).map(o => ({ ...o, yosh: o.vaf - o.tug }));
  const iz = (b, q) => ({ izla: [b, q] });
  const NISBA = { "Buxoro": /buxor/i, "Samarqand": /samarqand/i, "Termiz": /termiz/i, "Xorazm": /xorazm|xiva/i, "Farg'ona": /farg'on|marg'inon|qo'qon|andijon|namangan/i, "Nasaf (Qarshi)": /nasaf|qarshi/i, "Toshkent": /toshkent|shosh/i, "Koshg'ar": /koshg'ar/i };
  const ismTil = sanoq(ISMLAR.flatMap(x => x.til.split(" + ")));
  const harf = sanoq(ISMLAR.map(x => x.ism[0].toUpperCase()));
  const qism = sanoq(ISMLAR.map(x => { const n = x.tarkibi.split(" + ").length; return n === 1 ? "bir qismli" : n === 2 ? "ikki qismli" : "uch va ko'p"; }));
  const mavzu = sanoq(MAQOLLAR.map(x => x.mavzu));
  const uzun = sanoq(MAQOLLAR.map(x => { const n = x.matn.split(/\s+/).length; return n <= 3 ? "1–3 so'z" : n <= 5 ? "4–5 so'z" : n <= 7 ? "6–7 so'z" : "8+ so'z"; }));
  const ismQism = sanoq(A.flatMap(x => x.ism.replace(/\b(al|an|at|ad|az|as|ash|ibn)-?/gi, " ").split(/[\s-]+/).filter(w => w.length > 2 && /^[A-ZO'G'SHCH]/.test(w)))).filter(([, n]) => n > 1);
  const davrBo = f => D.map(d => [dn(d), f(A.filter(x => x.davr === d), d), { davr: d }]);
  const P = [
    { g: "Allomalar", id: "davr", sar: "Davrlar bo'yicha", ik: "history", r: "var(--c)", q: davrBo(l => l.length), cls: true },
    { g: "Allomalar", id: "asr", sar: "Tug'ilgan asri", ik: "calendar", r: "#6f8bff", q: sanoq(Y.map(o => o.asr)).sort((a, b) => a[0] - b[0]).map(([a, n]) => [ASR_NOM(+a), n, iz("allomalar", ASR_NOM(+a).split(" ")[0] + " asr")]) },
    { g: "Allomalar", id: "til", sar: "Qaysi tilda ijod qilgan", ik: "languages", r: "var(--feruza)", q: sanoq(A.flatMap(x => x.til.split(/,\s*/))).map(([t, n]) => [t, n, iz("allomalar", t)]), izoh: "Ko'p allomalar bir necha tilda ijod qilgan (zullisonayn)." },
    { g: "Allomalar", id: "soha", sar: "Eng ko'p sohalar", ik: "compass", r: "var(--oltin)", q: sanoq(A.flatMap(x => x.soha.split(/,\s*/))).slice(0, 10).map(([t, n]) => [t, n, iz("allomalar", t)]) },
    { g: "Allomalar", id: "shahar", sar: "Qaysi shahar bilan bog'liq", ik: "map-pin", r: "#e5735a", q: Object.entries(NISBA).map(([s, re]) => [s, A.filter(x => re.test(x.ism + " " + x.izoh + " " + (x.asl || ""))).length, iz("allomalar", s.split(" ")[0])]).filter(q => q[1]).sort((a, b) => b[1] - a[1]), izoh: "Ism-nisba va tarjimai holdagi shahar nomlari bo'yicha." },
    { g: "Allomalar", id: "umr", sar: "Umr davomiyligi", ik: "clock", r: "#3cc8c0", q: [["40 yoshgacha", u => u < 40], ["40–59 yosh", u => u >= 40 && u < 60], ["60–79 yosh", u => u >= 60 && u < 80], ["80 va undan ko'p", u => u >= 80]].map(([n, f]) => [n, umr.filter(o => f(o.yosh)).length]), izoh: `Yillari aniq ma'lum ${umr.length} alloma bo'yicha.` },
    { g: "Allomalar", id: "uzoq", sar: "Eng uzoq umr ko'rganlar", ik: "sprout", r: "#2fa36b", q: [...umr].sort((a, b) => b.yosh - a.yosh).slice(0, 8).map(o => [o.x.ism, o.yosh, { p: idx(o.x) }]), birlik: "yosh" },
    { g: "Allomalar", id: "yosh", sar: "Eng qisqa umr ko'rganlar", ik: "feather", r: "#d6493f", q: [...umr].sort((a, b) => a.yosh - b.yosh).slice(0, 8).map(o => [o.x.ism, o.yosh, { p: idx(o.x) }]), birlik: "yosh" },
    { g: "Allomalar", id: "ortacha", sar: "Davrlar bo'yicha o'rtacha umr", ik: "gauge", r: "var(--c)", q: davrBo((l) => { const u = umr.filter(o => l.includes(o.x)); return u.length ? Math.round(u.reduce((n, o) => n + o.yosh, 0) / u.length) : 0; }), cls: true, birlik: "yosh" },
    { g: "Allomalar", id: "ismqism", sar: "Ismlarida ko'p uchraydigan qism", ik: "a-large-small", r: "#8b6fd6", q: ismQism.slice(0, 8).map(([t, n]) => [t, n, iz("allomalar", t)]) },
    { g: "Allomalar", id: "kotil", sar: "Ko'p tilli ijodkorlar (davrlar)", ik: "globe", r: "var(--c)", q: davrBo(l => l.filter(x => x.til.includes(",")).length), cls: true },
    { g: "Asarlar", id: "asar", sar: "Eng ko'p asar nomi keltirilgan", ik: "book-open", r: "#c98b2c", q: [...A].sort((a, b) => asarSoni(b) - asarSoni(a)).slice(0, 8).filter(x => asarSoni(x)).map(x => [x.ism, asarSoni(x), { p: idx(x) }]) },
    { g: "Asarlar", id: "asardavr", sar: "Davrlar bo'yicha asar nomlari", ik: "library", r: "var(--c)", q: davrBo(l => l.reduce((n, x) => n + asarSoni(x), 0)), cls: true },
    { g: "Asarlar", id: "laqabasar", sar: "Asarlardagi qahramon laqablari", ik: "users", r: "#a58bf0", q: Object.entries(window.ASAR_LAQAB || {}).map(([k, v]) => [k, v.length, iz("allomalar", k)]).sort((a, b) => b[1] - a[1]) },
    { g: "Asarlar", id: "taxallus", sar: "Taxallus va laqablari ko'p", ik: "tag", r: "var(--oltin)", q: A.map(x => [x, ((PROFIL[x.ism] || {}).taxallus || []).length + ((PROFIL[x.ism] || {}).laqab || []).length]).filter(a => a[1]).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([x, n]) => [x.ism, n, { p: idx(x) }]) },
    { g: "Asarlar", id: "portret", sar: "Portreti topilganlar (davrlar)", ik: "images", r: "var(--c)", q: davrBo(l => l.filter(x => PORTRET[x.ism]).length), cls: true },
    { g: "Ismlar", id: "ismtil", sar: "Ismlar qaysi tildan kelgan", ik: "languages", r: "var(--feruza)", q: ismTil.map(([t, n]) => [t, n, iz("ismlar", t)]) },
    { g: "Ismlar", id: "jins", sar: "O'g'il va qiz ismlari", ik: "users", r: "#6f8bff", q: [["o'g'il bola", ISMLAR.filter(x => x.jins !== "qiz").length, iz("ismlar", "")], ["qiz bola", ISMLAR.filter(x => x.jins === "qiz").length, iz("ismlar", "")]] },
    { g: "Ismlar", id: "harf", sar: "Bosh harflari", ik: "type", r: "#e5735a", q: harf.slice(0, 10).map(([t, n]) => [t + " harfi", n]) },
    { g: "Ismlar", id: "tarkib", sar: "Ism tarkibi", ik: "sprout", r: "#2fa36b", q: qism, izoh: "Masalan: Jahongir = jahon + gir (ikki qismli)." },
    { g: "Ismlar", id: "adib", sar: "Adabiyot bilan bog'liqligi", ik: "book-marked", r: "var(--oltin)", q: [["adib yoki asar bilan bog'liq", ISMLAR.filter(x => x.adabiyot).length], ["umumiy ism", ISMLAR.filter(x => !x.adabiyot).length]] },
    { g: "Maqollar", id: "mavzu", sar: "Maqol mavzulari", ik: "message-circle", r: "var(--feruza)", q: mavzu.slice(0, 10).map(([t, n]) => [t, n, iz("maqollar", t)]) },
    { g: "Maqollar", id: "turi", sar: "Maqol va ibora", ik: "quote", r: "#a58bf0", q: sanoq(MAQOLLAR.map(x => x.turi)).map(([t, n]) => [t, n, iz("maqollar", t)]) },
    { g: "Maqollar", id: "tarjima", sar: "Tarjima va izoh qamrovi", ik: "globe", r: "#6f8bff", q: [["inglizcha muqobil", "en"], ["so'zma-so'z", "soz"], ["ruscha muqobil", "ru"], ["kelib chiqishi", "kelib"], ["gapda misol", "misol"], ["turkiy tillarda", "turkiy"]].map(([n, k]) => [n, MAQOLLAR.filter(x => x[k]).length]), max: MAQOLLAR.length, izoh: `Har biri ${MAQOLLAR.length} ta maqoldan nechtasida borligi.` },
    { g: "Maqollar", id: "uzun", sar: "Maqol uzunligi", ik: "gauge", r: "var(--oltin)", q: uzun.sort((a, b) => parseInt(a[0]) - parseInt(b[0])) }
  ];
  return P.filter(p => p.q.length);
}
const harakatAttr = h => !h ? "" : h.davr ? `data-davr="${h.davr}"` : h.p !== undefined ? `data-st-p="${h.p}"` : h.izla ? `data-st-izla="${esc(h.izla[0])}|${esc(h.izla[1])}"` : "";
function diagrammaHTML(p, i = 0) {
  const max = p.max || Math.max(1, ...p.q.map(q => q[1]));
  const qator = ([nom, n, h]) => { const d = h?.davr; const teg = h ? "button" : "div";
    return `<${teg} class="st-qator${d ? " " + d : ""}${h ? "" : " st-jim"}" ${harakatAttr(h)} title="${esc(nom)}: ${n}${p.birlik ? " " + p.birlik : ""}"><span>${esc(nom)}</span><i style="--w:${Math.round(n / max * 100)}%;--rc:${p.r}"></i><b>${n}</b></${teg}>`; };
  const KO = 5, kor = p.q.slice(0, KO), qol = p.q.slice(KO);
  return `<div class="diagramma" id="st-${p.id}" style="--i:${i}"><h4><i data-ik=${p.ik}></i> ${esc(p.sar)}</h4>${kor.map(qator).join("")}${qol.length ? `<div class="st-qolgan" hidden>${qol.map(qator).join("")}</div><button class="st-yana" data-st-yana>yana ${qol.length} ta <i data-ik=chevron-right></i></button>` : ""}${p.izoh ? `<p class="muted">${esc(p.izoh)}</p>` : ""}</div>`;
}
// Bosh sahifadagi qisqa ko'rinish: 6 ta ma'noli raqam + 6 ta diagramma + «Barcha statistika» tugmasi
function statistikaHTML() {
  const P = diagrammalar(), yil = new Date().getFullYear() - Math.min(...ALLOMALAR.map(x => yillar(x).tug || 9999));
  const asar = ALLOMALAR.reduce((n, x) => n + asarSoni(x), 0);
  // Har bir raqam boshqa joyga olib boradi
  const R = [
    [ALLOMALAR.length, "alloma", "landmark", `href="#allomalar"`, "Allomalar ro'yxati"],
    [ISMLAR.length, "ism ma'nosi", "type", `href="#ismlar"`, "Ismlar sahifasi"],
    [MAQOLLAR.length, "maqol va ibora", "message-circle", `href="#maqollar"`, "Maqollar sahifasi"],
    [yil, "yillik tarix", "calendar", `href="#statistika" data-st-och="asr"`, "Asrlar diagrammasi"],
    [asar, "asar nomi", "book-open", `href="#statistika" data-st-och="asar"`, "Asarlar diagrammasi"],
    [P.length, "diagramma", "gauge", `href="#statistika"`, "Barcha statistika"]
  ];
  return `<div class="raqamlar r6">${R.map(([n, t, i, h, tip], j) => `<a class="raqam" ${h} style="--i:${j}" title="${tip} →"><span class="r-ikon"><i data-ik=${i}></i></span><div><b data-son="${n}">0</b><span>${t}</span></div></a>`).join("")}</div>
    <div class="stat-panel">${["davr", "til", "mavzu"].map((id, i) => diagrammaHTML(P.find(p => p.id === id), i)).join("")}</div>
    <a class="st-hammasi" href="#statistika"><i data-ik=gauge></i><span><b>Barcha statistika</b><small>${P.length} ta diagramma: allomalar, asarlar, ismlar va maqollar</small></span><i data-ik=chevron-right></i></a>`;
}
// Alohida «Statistika» sahifasi
function statistikaSahifa() {
  const P = diagrammalar(), G = [...new Set(P.map(p => p.g))];
  ilova.innerHTML = `<div class="sahifa"><header class="sahifa-bosh" style="--fon:url('fon/temur.jpg')">${fonImzo("temur")}<h1 class="sar">Statistika</h1><p class="ostsar">${P.length} ta diagramma — har bir qatorni bossangiz, tegishli allomalar, ismlar yoki maqollar ochiladi.</p></header>
    <nav class="st-guruhlar">${G.map(g => `<button data-st-g="${g}">${esc(g)} <small>${P.filter(p => p.g === g).length}</small></button>`).join("")}</nav>
    ${G.map(g => `<section class="st-guruh" id="stg-${g}"><h2>${esc(g)}</h2><div class="stat-panel">${P.filter(p => p.g === g).map(diagrammaHTML).join("")}</div></section>`).join("")}
  </div>`;
  const och = sessionStorage.getItem("st-och"); sessionStorage.removeItem("st-och");
  if (och) setTimeout(() => { const el = $("st-" + och); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("yonib"); } }, 350);
}
document.addEventListener("click", e => {
  const t = e.target;
  const o = t.closest("[data-st-och]"); if (o) sessionStorage.setItem("st-och", o.dataset.stOch);
  const y = t.closest("[data-st-yana]"); if (y) { const q = y.previousElementSibling, och = q.hidden; q.hidden = !och; y.classList.toggle("och", och); y.firstChild.textContent = och ? "yig'ish " : `yana ${q.children.length} ta `; return; }
  const g = t.closest("[data-st-g]"); if (g) { $("stg-" + g.dataset.stG).scrollIntoView({ behavior: "smooth" }); return; }
  const p = t.closest("[data-st-p]"); if (p) { location.hash = "alloma/" + p.dataset.stP; return; }
  const iz = t.closest("[data-st-izla]");
  if (iz) { const [b, q] = iz.dataset.stIzla.split("|"); holat = { davr: "", q, saqla: true }; if (location.hash === "#" + b) marshrut(); else location.hash = b; }
});
function sana(el) {
  const n = +el.dataset.son, t0 = performance.now();
  const qadam = t => { const p = Math.min(1, (t - t0) / 900); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(qadam); };
  requestAnimationFrame(qadam);
}
function umumiyQidiruv(s) {
  $("boshqism").hidden = !!s;
  if (!s) { $("natija").innerHTML = ""; return; }
  const a = qidirAlloma(s), i = qidirIsm(s), m = qidirMaqol(s);
  $("natija").innerHTML = `<div class="natija">
    ${a.length ? `<h4>Allomalar · ${a.length}</h4><div class="panjara">${a.slice(0, 9).map((x, k) => allomaKarta(x, s, k)).join("")}</div>${a.length > 9 ? `<p><a href="#allomalar" data-qolgan="${esc(s)}">Yana ${a.length - 9} ta alloma →</a></p>` : ""}` : ""}
    ${i.length ? `<h4>Ismlar · ${i.length}</h4><div class="panjara">${i.slice(0, 6).map((x, k) => ismKarta(x, s, k)).join("")}</div>` : ""}
    ${m.length ? `<h4>Maqollar · ${m.length}</h4><div class="panjara">${m.slice(0, 6).map((x, k) => maqolKarta(x, s, k)).join("")}</div>` : ""}
    ${!a.length && !i.length && !m.length ? bosh("<i data-ik=search-x></i>", "Hech narsa topilmadi. Boshqa so'z bilan urinib ko'ring.") : ""}</div>`;
}

const ROYXAT = {
  allomalar: { sar: "O'zbek allomalari", ost: "Ming yillik ilm va adabiyot — davr bo'yicha tanlang yoki qidiring.", ph: "Ism, asar, soha yoki laqab: Navoiy, «Shayx ur-rais», astronomiya…", qidir: s => qidirAlloma(s, holat.davr), karta: allomaKarta },
  ismlar: { sar: "Ismlar ma'nosi", ost: "Ismingizning kelib chiqishi, tarkibi va adabiyotdagi izi.", ph: "Ism yozing, masalan: Jahongir", qidir: qidirIsm, karta: ismKarta },
  maqollar: { sar: "Maqollar va iboralar", ost: "Ma'nosi, inglizcha muqobili va to'g'ri talaffuzi bilan.", ph: "Maqol yoki so'z, masalan: tarvuz", qidir: qidirMaqol, karta: maqolKarta }
};
function royxatSahifa(nom) {
  const R = ROYXAT[nom];
  ilova.innerHTML = `<div class="sahifa"><header class="sahifa-bosh" style="--fon:url('fon/${nom}.jpg')">${fonImzo(nom)}<h1 class="sar">${R.sar}</h1><p class="ostsar">${R.ost}</p></header>
    ${qidiruvMaydoni(R.ph, holat.q)}
    ${nom === "allomalar" ? `<div class="chiziq" id="davrlar" style="margin-top:14px"></div>` : ""}
    <div class="hint"><span>Kirill yozuvida ham topadi (masalan: Навоий)</span><span id="son"></span></div>
    <div class="panjara" id="royxat"></div></div>`;
  const q = $("q");
  const chiz = () => {
    const s = norm(q.value); holat.q = q.value;
    if (nom === "allomalar") {
      $("davrlar").innerHTML = [["", "Barchasi", "IX–XXI asr"], ...Object.entries(DAVRLAR).map(([d, v]) => [d, v.split(" · ").pop(), v.includes(" · ") ? v.split(" · ")[0] : ""])]
        .map(([d, n, a]) => `<button class="${d} ${d === holat.davr ? "on" : ""}" data-davr="${d}"><b>${esc(n)}</b><span>${a ? esc(a) + " · " : ""}${qidirAlloma(s, d).length} ta</span></button>`).join("");
    }
    const r = R.qidir(s);
    $("son").textContent = `Topildi: ${r.length}`;
    $("royxat").innerHTML = r.map((x, k) => R.karta(x, s, k)).join("") || bosh("<i data-ik=search-x></i>", "Hech narsa topilmadi. Bu so'z hali bazada yo'q.");
  };
  q.oninput = chiz;
  ilova.onclick_davr = chiz;
  chiz();
}

// ---------- Alloma profili ----------
function ismManosi(x) {
  const sozlar = norm(x.ism + " " + x.asl + " " + ((PROFIL[x.ism]?.taxallus || []).map(t => t[0]).join(" "))).split(/[\s,;()—«»-]+/);
  return ISMLAR.filter(i => sozlar.includes(norm(i.ism)));
}
function boshqalar(x) {
  const toxta = ["o'g'li", "taxm", "asl", "ismi", "taxallusi", "she'rlarida", "fors", "hajviy", "imom", "shayx"];
  const sozlar = new Set(norm(x.ism + " " + x.asl).split(/[\s,;()—«»-]+/).filter(s => s.length > 3 && !toxta.includes(s)));
  return ALLOMALAR.filter(y => y !== x && norm(y.ism + " " + y.asl).split(/[\s,;()—«»-]+/).some(s => sozlar.has(s)));
}
const mini = y => `<div class="mini ${y.davr}" data-p="${idx(y)}">${portret(y)}<div><b>${esc(y.ism)}</b><span>${esc(y.yil)} · ${esc(y.soha)}</span></div></div>`;

let rasmlar = [], rasmI = 0;
function profilSahifa(i) {
  const x = ALLOMALAR[i]; if (!x) { location.hash = "allomalar"; return; }
  const p = PROFIL[x.ism] || {};
  const taxallus = p.taxallus || (x.asl ? [[x.asl, ""]] : []);
  const laqab = p.laqab || [];
  const ismlar = ismManosi(x), oxshash = boshqalar(x);
  const davrdosh = ALLOMALAR.filter(y => y !== x && y.davr === x.davr);
  const oldingi = ALLOMALAR[i - 1], keyingi = ALLOMALAR[i + 1];
  const w = WIKI[x.ism];
  ilova.innerHTML = `<div class="sahifa">
    <div class="p-tepa"><button class="orqaga" data-orqaga>← Allomalar</button>
      <div style="display:flex;gap:6px">${amallar("a", x.ism, x.ism + " — Alloma")}${oldingi ? `<button class="qadam" data-p="${i - 1}" title="${esc(oldingi.ism)}">‹ Oldingi</button>` : ""}${keyingi ? `<button class="qadam" data-p="${i + 1}" title="${esc(keyingi.ism)}">Keyingi ›</button>` : ""}</div></div>
    <section class="p-hero ${x.davr}"><div class="p-obida" style="background-image:url('fon/${x.davr}.jpg')"></div><div class="p-fon naqsh" id="p-fon"></div>${fonImzo(x.davr)}
      <div class="p-ichi">${portret(x, "")}
        <div><span class="tag">${esc(DAVRLAR[x.davr])}</span>${x.til.split(", ").map(t => `<span class="tag"><i data-ik=feather></i> ${esc(t)}</span>`).join("")}
          <h1>${esc(x.ism)}</h1><div style="opacity:.85">${esc(x.yil)} · ${esc(x.soha)}</div></div></div></section>
    <nav class="p-menyu">${[["malumot", "Ma'lumot"], ["asarlar", "Asarlari"], ["unvon", "Unvonlari"], ["rasmlar", "Rasmlar"], ["tarjimai", "Tarjimai hol"], ["taxallus", "Taxalluslar"], ["laqab", "Laqablar"], ["bogliq", "Bog'liq allomalar"]].map(([a, n]) => `<a href="#alloma/${i}" data-bolim="${a}">${n}</a>`).join("")}</nav>
    <div class="p-panjara"><div>
      <div class="bolim" id="b-malumot"><h3><i data-ik=book-open></i> Qisqacha ma'lumot</h3>
        <dl class="maydon"><dt>Yillari</dt><dd>${esc(x.yil)}</dd><dt>Davri</dt><dd>${esc(DAVRLAR[x.davr])}</dd><dt>Sohasi</dt><dd>${esc(x.soha)}</dd><dt>Ijod tillari</dt><dd>${esc(x.til)}</dd>
          ${x.asar ? `<dt>Asarlari</dt><dd>${esc(x.asar)}</dd>` : ""}</dl>
        ${x.izoh ? `<p>${esc(x.izoh)}</p>` : ""}</div>
      <div class="bolim" id="b-asarlar"><h3><i data-ik=book></i> Asarlari <span class="muted" id="asar-son"></span></h3><div id="p-asarlar">${asarlarHTML(asarlarniYigish(x, ""))}</div>
        ${w ? '<div class="muted" id="asar-yuk" style="margin-top:8px">Vikipediyadan qo\'shimcha asarlar qidirilmoqda…</div>' : ""}</div>
      <div class="bolim" id="b-unvon"><h3><i data-ik=medal></i> Unvon va mukofotlari</h3><div id="p-unvon">${w ? '<div class="skelet"></div><div class="skelet" style="width:70%"></div>' : '<div class="bo">Ma\'lumot hali qo\'shilmagan.</div>'}</div></div>
      <div class="bolim" id="b-rasmlar"><h3><i data-ik=images></i> Rasmlar</h3><div id="p-galereya">${w ? '<div class="skelet"></div><div class="skelet" style="width:70%"></div>' : '<div class="bo">Bu alloma uchun rasm hali topilmagan.</div>'}</div></div>
      <div class="bolim" id="b-tarjimai"><h3><i data-ik=library></i> Batafsil tarjimai hol</h3><div id="p-wiki">${w ? '<div class="skelet"></div><div class="skelet"></div><div class="skelet" style="width:60%"></div>' : '<div class="bo">Batafsil ma\'lumot hali qo\'shilmagan.</div>'}</div></div>
    </div><div>
      <div class="bolim" id="b-taxallus"><h3><i data-ik=feather></i> O'zi ishlatgan ism va taxalluslar</h3>
        ${taxallus.length ? taxallus.map(([n, m]) => `<div class="qator"><b>${esc(n)}</b>${m ? `<div class="muted">${esc(m)}</div>` : ""}</div>`).join("") : `<div class="bo">Manbalarda «${esc(x.ism)}» dan boshqa taxallus qayd etilmagan.</div>`}</div>
      <div class="bolim" id="b-laqab"><h3><i data-ik=tag></i> Unga berilgan laqablar</h3>
        ${laqab.length ? laqab.map(([n, m, kim]) => `<div class="qator"><b>«${esc(n)}»</b><div>${esc(m)}</div><div class="kim"><i data-ik=user></i> ${esc(kim)}</div></div>`).join("") : '<div class="bo">Manbalarda unga berilgan alohida laqab yoki unvon qayd etilmagan. Bilsangiz, <a href="https://t.me/x3_stone" target="_blank" rel="noopener">Telegram orqali yuboring</a>.</div>'}</div>
      ${ismlar.length ? `<div class="bolim"><h3><i data-ik=a-large-small></i> Ismining ma'nosi</h3>${ismlar.map(n => `<div class="qator"><b>${esc(n.ism)}</b> <span class="tag">${esc(n.til)}</span><div>${esc(n.manosi)}</div></div>`).join("")}</div>` : ""}
      <div class="bolim" id="b-bogliq"><h3><i data-ik=users></i> Shu ism yoki taxallusdagilar</h3>${oxshash.length ? oxshash.map(mini).join("") : '<div class="bo">Topilmadi.</div>'}</div>
      <div class="bolim"><h3><i data-ik=history></i> Davrdoshlari · ${davrdosh.length}</h3>${davrdosh.slice(0, 8).map(mini).join("")}
        ${davrdosh.length > 8 ? `<button class="koproq" data-davr="${x.davr}">Barchasini ko'rish →</button>` : ""}</div>
    </div></div></div>`;
  const fon = PORTRET[x.ism]; if (fon) $("p-fon").style.backgroundImage = `url("${fon}")`;
  if (w) wikiYukla(x, w, i);
  yaqindaQosh(x.ism);
}

async function wikiYukla(x, w, i) {
  if (!navigator.onLine) { $("p-wiki").innerHTML = $("p-galereya").innerHTML = '<div class="bo"><i data-ik=wifi-off></i> Internet yo\'q. Bu qism faqat online yuklanadi.</div>'; return; }
  const [uz, en] = w;
  const so = (host, prm) => fetch(WAPI(host) + new URLSearchParams(prm)).then(r => r.json()).catch(() => ({}));
  const rasmSo = (host, t) => so(host, { action: "query", generator: "images", titles: t, redirects: "1", gimlimit: "60", prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "520" });
  const matnHost = uz ? "uz.wikipedia.org" : "en.wikipedia.org", matnT = uz || en;
  const [m, r1, r2] = await Promise.all([
    so(matnHost, { action: "query", prop: "extracts", explaintext: "1", exsectionformat: "wiki", titles: matnT, redirects: "1" }),
    uz ? rasmSo("uz.wikipedia.org", uz) : {}, en ? rasmSo("en.wikipedia.org", en) : {}
  ]);
  if (location.hash !== "#alloma/" + i) return;
  // --- Matn ---
  const ext = m.query?.pages?.[0]?.extract || "";
  const url = `https://${matnHost}/wiki/${encodeURIComponent(matnT.replace(/ /g, "_"))}`;
  joriy = { x, ext, url, host: matnHost };
  // --- Asarlar va unvonlar ---
  const asarlar = asarlarniYigish(x, ext);
  $("p-asarlar").innerHTML = asarlarHTML(asarlar);
  $("asar-son").textContent = asarlar.length ? `· ${asarlar.length}` : "";
  $("asar-yuk")?.remove();
  const unvonlar = unvonlarniYigish(ext);
  $("p-unvon").innerHTML = unvonlar.length
    ? `<div class="unvonlar">${unvonlar.map((u, k) => `<button class="unvon" data-unvon="${k}"><span class="medal"><i data-ik=medal></i></span><span><b>${esc(u.nom)}</b>${u.yil ? `<em>${esc(u.yil)}</em>` : ""}${u.matn !== u.nom ? `<small>${esc(u.matn)}</small>` : ""}</span><i>›</i></button>`).join("")}</div>
       <div class="manba">Unvon ustiga bosing — u haqida ma'lumot ochiladi.</div>`
    : '<div class="bo">Vikipediya maqolasida unvon va mukofotlar haqida alohida bo\'lim topilmadi.</div>';
  joriy.unvonlar = unvonlar; joriy.asarlar = asarlar;
  $("p-wiki").innerHTML = ext ? (!uz ? '<p class="muted"><i data-ik=globe></i> O\'zbekcha maqola topilmadi — inglizcha Vikipediyadan:</p>' : "") + matnHTML(ext) +
    `<div class="manba">Manba: <a href="${url}" target="_blank" rel="noopener">Vikipediya — «${esc(matnT)}»</a>. Matn <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.uz" target="_blank" rel="noopener">CC BY-SA 4.0</a> litsenziyasi ostida, o'zgartirishsiz keltirilgan. Mualliflar ro'yxati — maqolaning «Tarix» sahifasida.</div>`
    : '<div class="bo">Vikipediyada matn topilmadi.</div>';
  // --- Rasmlar: ikkala tildagi sahifadan, takrorlarsiz ---
  const korilgan = new Set();
  rasmlar = [...(r1.query?.pages || []), ...(r2.query?.pages || [])].map(p => ({ title: p.title, ...(p.imageinfo?.[0] || {}) }))
    .filter(r => /jpeg|png|webp|tiff/.test(r.mime || "") && r.width >= 180 && r.thumburl && !/flag|bayroq|logo|icon|coat.of|gerb|\bmap\b|xarita|signature|imzo|commons-logo|wiki|symbol|stub|question/i.test(r.title))
    .filter(r => { const k = r.descriptionurl || r.title; if (korilgan.has(k)) return false; korilgan.add(k); return true; });
  $("p-galereya").innerHTML = rasmlar.length
    ? `<div class="galereya">${rasmlar.map((r, k) => `<figure data-r="${k}"><img loading="lazy" src="${esc(r.thumburl)}" alt="${esc(rasmNomi(r))}"><span class="lits">${esc(lits(r))}</span><figcaption>${esc(rasmNomi(r))}</figcaption></figure>`).join("")}</div>
       <div class="manba">${rasmlar.length} ta rasm · Rasmni bosing — muallif, sana, litsenziya va manba ko'rsatiladi.<br>Eslatma: qadimgi allomalarning aksariyat portretlari keyingi asrlarda chizilgan tasavvuriy rasmlardir.</div>`
    : '<div class="bo">Vikipediyada bu alloma uchun rasm topilmadi.</div>';
  // Portret hali yo'q bo'lsa — birinchi rasmni qo'yamiz
  if (rasmlar[0] && !PORTRET[x.ism]) { PORTRET[x.ism] = rasmlar[0].thumburl; localStorage.setItem(PKEY, JSON.stringify(PORTRET)); portretlarniYangila(); $("p-fon").style.backgroundImage = `url("${rasmlar[0].thumburl}")`; }
}
const lits = r => matn(r.extmetadata?.LicenseShortName?.value) || "Litsenziya?";
const rasmNomi = r => matn(r.extmetadata?.ObjectName?.value) || r.title.replace(/^(File|Fayl|Файл|Tasvir):/i, "").replace(/\.\w+$/, "").replace(/_/g, " ");
// ---------- Asarlar va unvonlar ----------
let joriy = { x: null, ext: "", asarlar: [], unvonlar: [] };
// Vikipediya matnini bo'limlarga ajratadi: [{sar, matn}]
function bolimlar(ext) {
  const r = []; let s = { sar: "", matn: "" };
  for (const l of (ext || "").split("\n")) {
    const h = l.match(/^(=+)\s*(.*?)\s*=+$/);
    if (h) { r.push(s); s = { sar: h[2], matn: "" }; } else s.matn += l + "\n";
  }
  r.push(s); return r;
}
const ASAR_B = /asar|ijod|kitob|to'plam|bibliograf|works|bibliography|publications|doston|roman|she'r|darslik|qo'llanma|risola|tarjima|dramalar|pyesa|hikoya|qissa|ilmiy ish|monografiya|lug'at/i;
const UNVON_B = /unvon|mukofot|orden|medal|award|honou?r|e'tirof|taqdirlan/i;
const QOSHTIRNOQ = /[„«"“]([^„«»"“”]{2,90})[“”»"]/g;
// Bo'lim nomidan asar turini chiqaradi: «Darsliklari» → «Darsliklar»
function asarTuri(sar) {
  const s = norm(sar);
  const T = [[/darslik|qo'llanma/, "Darsliklar"], [/she'r|to'plam|devon/, "She'riy to'plamlar"], [/roman|qissa|hikoya|nasr/, "Nasriy asarlar"], [/drama|pyesa|sahna/, "Dramatik asarlar"],
    [/doston|poema/, "Dostonlar"], [/tarjima/, "Tarjimalar"], [/risola|ilmiy|monografiya|lug'at/, "Ilmiy asarlar"], [/bolalar/, "Bolalar uchun"]];
  for (const [r, n] of T) if (r.test(s)) return n;
  return "Asarlari";
}
const bosHarfli = s => s.charAt(0).toLocaleUpperCase("uz") + s.slice(1);
// Har bir asar turi — o'z klassik muqova rangi (charm/mato ranglari), javon ichida biroz och-to'q
const TUR_RANG = { "Asosiy asarlar": [215, 48], "Darsliklar": [158, 38], "She'riy to'plamlar": [348, 42], "Nasriy asarlar": [24, 42], "Dramatik asarlar": [268, 28],
  "Dostonlar": [186, 44], "Tarjimalar": [200, 32], "Ilmiy asarlar": [222, 22], "Bolalar uchun": [38, 52], "Asarlari": [215, 40] };
const kitobUslub = (tur, j = 0) => { const [h, s] = TUR_RANG[tur] || [215, 40]; return `--h:${h};--s:${s}%;--l:${19 + (j % 3) * 3}%`; };
const yilTozala = y => (y || "").replace(/[—–]/g, "–").replace(/[^\d–-]/g, "").replace(/^[–-]+|[–-]+$/g, "");

function asarlarniYigish(x, ext) {
  const r = [], bor = new Set();
  const qosh = (nom, yil = "", manba = "", tur = "Asarlari", izoh = "") => {
    nom = nom.replace(/\s+/g, " ").replace(/[,.;:]+$/, "").trim();
    const k = norm(nom).replace(/[^a-z0-9']/g, "");
    if (nom.length < 2 || nom.length > 90 || /^(va|bilan|kabi)$/i.test(nom)) return;
    // Vikipediya matnidagi qo'shtirnoqli kichik harfli so'zlar («sof lirika» kabi) — asar nomi emas
    if (manba === "Vikipediya" && /^[a-zа-яёўқғҳ]/.test(nom)) return;
    nom = bosHarfli(nom);
    if (bor.has(k)) { const e = r.find(a => norm(a.nom).replace(/[^a-z0-9']/g, "") === k); if (e && !e.yil && yil) e.yil = yil; if (e && e.tur === "Asosiy asarlar" && tur !== "Asarlari") e.tur = tur; if (e && !e.izoh && izoh) e.izoh = izoh; return; }
    bor.add(k); r.push({ nom, yil, manba, tur, izoh });
  };
  // 1) Bizning bazadagi asarlar
  for (const m of (x.asar || "").matchAll(/«([^»]+)»/g)) qosh(m[1], "", "Alloma", "Asosiy asarlar");
  // 2) Vikipediyaning «Asarlari», «Darsliklari», «She'riy to'plamlari» va h.k. bo'limlari
  for (const b of bolimlar(ext).filter(b => ASAR_B.test(norm(b.sar)) && !UNVON_B.test(norm(b.sar)))) {
    const tur = asarTuri(b.sar);
    for (const l of b.matn.split("\n")) {
      const t = l.trim(); if (!t) continue;
      const q = [...t.matchAll(new RegExp(QOSHTIRNOQ.source + "\\s*(?:\\(([^)]*)\\))?", "g"))];
      if (q.length) {
        for (const m of q) {
          const ichi = m[2] || "", y = ichi.match(/\d{4}(\s*[—–-]\s*\d{4})?/);
          // Qavs ichidagi qo'shimcha ma'lumot (hammualliflar, nashr tarixi) — izoh sifatida
          const izoh = ichi.replace(/\d{4}(\s*[—–-]\s*\d{4})?/, "").replace(/^[\s,;]+|[\s,;]+$/g, "");
          // Qavsdan tashqaridagi tavsif: «4 qismdan iborat „...“ darsliklari» kabi
          const tashqi = q.length === 1 ? t.replace(m[0], "…").replace(/^[\s,…]+$/, "") : "";
          qosh(m[1], yilTozala(y ? y[0] : ""), "Vikipediya", tur, [izoh, tashqi.length > 3 && tashqi.length < 200 && tashqi !== "…" ? tashqi : ""].filter(Boolean).join(" · "));
        }
      } else if (t.length < 90 && !/[.!?]\s+\S/.test(t)) {
        const y = t.match(/\((\d{4}[^)]*)\)/);
        qosh(t.replace(/\(.*?\)/g, ""), yilTozala(y ? y[1].match(/\d{4}(\s*[—–-]\s*\d{4})?/)?.[0] : ""), "Vikipediya", tur);
      }
    }
  }
  // 3) Matn ichida „...“ (yil) ko'rinishidagi nomlar — faqat asar haqida gapirilgan gaplardan
  //    (jamiyat, gazeta, tashkilot nomlarini asar deb olmaslik uchun)
  const ASAR_SOZ = /asar|roman|qissa|she'r|to'plam|doston|drama|hikoya|kitob|risola|pyesa|p'esa|tragediya|komediya|poema|novella|esse|yozgan|yozdi|bosil|nashr|chop etil/i;
  const TASHKILOT = /jamiyat|tashkilot|shirkat|uyushma|gazeta|jurnal|maktab|teatr|institut|universitet|partiya|qo'mita/i;
  for (const gap of (ext || "").split(/(?<=[.!?])\s+|\n+/)) {
    const g = norm(gap);
    if (!ASAR_SOZ.test(g) || TASHKILOT.test(g)) continue;
    for (const m of gap.matchAll(new RegExp(QOSHTIRNOQ.source + "\\s*\\((\\d{4})\\)", "g"))) qosh(m[1], m[2], "Vikipediya", ASAR_TUR_MATN(g));
  }
  return r;
}
// Gap mazmunidan asar turini taxmin qiladi
function ASAR_TUR_MATN(g) { return /darslik/.test(g) ? "Darsliklar" : /she'r|to'plam/.test(g) ? "She'riy to'plamlar" : /roman|qissa|hikoya/.test(g) ? "Nasriy asarlar" : /drama|pyesa|tragediya|komediya/.test(g) ? "Dramatik asarlar" : /doston|poema/.test(g) ? "Dostonlar" : "Asarlari"; }
const TUR_IKON = { "Asosiy asarlar": "sparkles", "Darsliklar": "book-marked", "She'riy to'plamlar": "feather", "Nasriy asarlar": "book-open", "Dramatik asarlar": "scroll-text", "Dostonlar": "scroll", "Tarjimalar": "languages", "Ilmiy asarlar": "library", "Bolalar uchun": "sparkles", "Asarlari": "book" };
function asarlarHTML(a) {
  if (!a.length) return '<div class="bo">Asarlar ro\'yxati hali qo\'shilmagan.</div>';
  const turlar = [...new Set(a.map(s => s.tur))];
  const kitob = (s, j) => { const k = a.indexOf(s); return `<button class="kitob" data-asar="${k}" style="${kitobUslub(s.tur, j)}" title="${esc(s.nom)}${s.yil ? " (" + esc(s.yil) + ")" : ""}"><span class="muqova"></span><span class="knom">${esc(s.nom)}</span>${s.yil ? `<span class="kyil">${esc(s.yil)}</span>` : ""}</button>`; };
  return (turlar.length > 1 ? `<div class="tur-chips">${turlar.map(t => `<a href="#" data-tur="${esc(t)}"><i data-ik=${TUR_IKON[t] || "book"}></i> ${esc(t)} <b>${a.filter(s => s.tur === t).length}</b></a>`).join("")}</div>` : "")
    + turlar.map(t => `<div class="javon" data-javon="${esc(t)}">${turlar.length > 1 ? `<h5><i data-ik=${TUR_IKON[t] || "book"}></i> ${esc(t)} <span>${a.filter(s => s.tur === t).length}</span></h5>` : ""}<div class="asarlar">${a.filter(s => s.tur === t).map(kitob).join("")}</div></div>`).join("")
    + `<div class="manba">Asar ustiga bosing — u haqida ma'lumot, nashr tafsilotlari, alloma maqolasidagi tilga olinishlar va kitobni topish havolalari ochiladi.</div>`;
}
function unvonlarniYigish(ext) {
  const r = [], bor = new Set();
  for (const b of bolimlar(ext).filter(b => UNVON_B.test(b.sar))) {
    for (const l of b.matn.split(/\n+/)) {
      for (const g of l.split(/(?<=[.;])\s+(?=[A-ZА-ЯЎҚҒҲ0-9„«])/)) {
        const t = g.trim().replace(/^[-–•*]\s*/, ""); if (t.length < 4) continue;
        const q = [...t.matchAll(QOSHTIRNOQ)].map(m => m[1]);
        const nom = q[0] || t.replace(/^\d{4}[-\s]*(yil(da|i)?)?\s*/i, "").replace(/\(.*?\)/g, "").replace(/[.;,]+$/, "").slice(0, 90);
        const yil = (t.match(/\b(1[89]\d\d|20\d\d)\b/g) || []).join(", ");
        const k = norm(nom); if (bor.has(k)) continue; bor.add(k);
        r.push({ nom, yil, matn: t });
      }
    }
  }
  return r.slice(0, 30);
}
// Alloma maqolasidan berilgan nom tilga olingan gaplarni topadi
function tilgaOlingan(nom) {
  const n = norm(nom);
  return (joriy.ext || "").replace(/\n=+[^\n]*=+\n/g, "\n").split(/(?<=[.!?])\s+|\n+/).map(s => s.trim())
    .filter(s => s.length > 20 && norm(s).includes(n)).slice(0, 6);
}
async function malumotOyna(tur, k) {
  const el = tur === "asar" ? joriy.asarlar[k] : joriy.unvonlar[k]; if (!el) return;
  const x = joriy.x, nom = el.nom;
  const gaplar = tilgaOlingan(nom);
  const izla = encodeURIComponent(`"${nom}" ${tur === "asar" ? x.ism : "unvon"}`);
  const royxat = tur === "asar" ? joriy.asarlar : joriy.unvonlar;
  const uslub = tur === "asar" ? kitobUslub(el.tur, k) : "--h:42;--s:60%;--l:30%";
  const boshqa = royxat.map((a, j) => [a, j]).filter(([, j]) => j !== k);
  $("lb").innerHTML = `<div class="oyna asaroyna ${x.davr}" role="dialog" aria-label="${tur === "asar" ? "Asar" : "Unvon"} haqida" style="${uslub}">
    <button class="yop" data-yop aria-label="Yopish"><i data-ik=x></i></button>
    <aside class="asar-chap">
      ${tur === "asar"
        ? `<div class="muqova-katta naqsh"><span class="mk-turi">${esc(x.til.split(", ")[0])} adabiyoti</span><b>${esc(nom)}</b><span class="mk-chiziq"></span><span class="mk-muallif">${esc(x.ism)}</span>${el.yil ? `<span class="mk-yil">${esc(el.yil)}</span>` : ""}</div>`
        : `<div class="medal-katta"><div class="mk-doira naqsh"><i data-ik=medal></i></div><b>${esc(nom)}</b>${el.yil ? `<span>${esc(el.yil)}-yil</span>` : ""}</div>`}
      <div class="muallif" data-p="${idx(x)}">${portret(x)}<div><span class="muted">${tur === "asar" ? "Muallif" : "Sohibi"}</span><b>${esc(x.ism)}</b><span class="muted">${esc(x.yil)}</span></div></div>
      <div class="oyna-fakt">
        <div><span>Turi</span><b>${tur === "asar" ? esc(el.tur === "Asarlari" || el.tur === "Asosiy asarlar" ? "Asar" : el.tur.replace(/lar$/, "")) : "Unvon / mukofot"}</b></div>
        ${el.yil ? `<div><span>Yili</span><b>${esc(el.yil)}</b></div>` : ""}
        <div><span>Davr</span><b>${esc(DAVRLAR[x.davr].split(" · ").pop())}</b></div>
        <div><span>Til</span><b>${esc(x.til)}</b></div>
        ${el.manba ? `<div><span>Ro'yxat manbasi</span><b>${esc(el.manba)}</b></div>` : ""}
      </div>
    </aside>
    <div class="info asar-ong">
      <div class="muted">${tur === "asar" ? "<i data-ik=book></i> Asar" : "<i data-ik=medal></i> Unvon / mukofot"} · ${k + 1} / ${royxat.length}</div>
      <h2>${esc(nom)}</h2>
      ${tur === "unvon" && el.matn !== nom ? `<p class="lid">${esc(el.matn)}</p>` : ""}
      ${tur === "asar" && (el.izoh || el.yil) ? `<section class="nashr"><h4><i data-ik=book-marked></i> Nashr tafsilotlari</h4>
        <dl class="maydon">${el.tur ? `<dt>Bo'lim</dt><dd>${esc(el.tur)}</dd>` : ""}${el.yil ? `<dt>Nashr yili</dt><dd>${esc(el.yil)}</dd>` : ""}${el.izoh ? `<dt>Qo'shimcha</dt><dd>${esc(el.izoh)}</dd>` : ""}<dt>Muallif</dt><dd>${esc(x.ism)}</dd></dl></section>` : ""}
      ${tur === "asar" ? asarLaqablariHTML(nom, x) : ""}
      <section><h4><i data-ik=book-open></i> Vikipediyada «${esc(nom)}» haqida</h4><div id="oyna-wiki"><div class="skelet"></div><div class="skelet"></div><div class="skelet" style="width:70%"></div></div></section>
      ${gaplar.length ? `<section><h4><i data-ik=message-square-quote></i> ${esc(x.ism)} haqidagi maqolada tilga olinishi · ${gaplar.length}</h4>${gaplar.map(g => `<blockquote>${belgilaGap(g, nom)}</blockquote>`).join("")}</section>` : ""}
      <section><h4><i data-ik=search></i> Batafsil topish</h4>
      <div class="tugmalar katta">
        <a href="https://uz.wikipedia.org/w/index.php?search=${encodeURIComponent(nom)}" target="_blank" rel="noopener"><b><i data-ik=book-open></i></b><span>Vikipediya</span><small>O'zbekcha qidiruv</small></a>
        <a href="https://www.google.com/search?q=${izla}" target="_blank" rel="noopener"><b><i data-ik=search></i></b><span>Google</span><small>Internetdan qidirish</small></a>
        ${tur === "asar" ? `<a href="https://www.google.com/search?tbm=bks&q=${izla}" target="_blank" rel="noopener"><b><i data-ik=library></i></b><span>Google Kitoblar</span><small>Kitobning o'zini topish</small></a>
        <a href="https://www.google.com/search?q=${encodeURIComponent(`"${nom}" site:ziyouz.com`)}" target="_blank" rel="noopener"><b><i data-ik=landmark></i></b><span>Ziyouz</span><small>O'zbek kutubxonasi</small></a>` : ""}
      </div></section>
      ${boshqa.length ? `<section><h4>${tur === "asar" ? "<i data-ik=library></i> Muallifning boshqa asarlari" : "<i data-ik=medal></i> Boshqa unvonlari"} · ${boshqa.length}</h4>
        <div class="boshqa-asar">${boshqa.map(([a, j]) => `<button data-oyna="${tur}:${j}" style="${tur === "asar" ? kitobUslub(a.tur, j) : "--h:42;--s:60%;--l:30%"}"><i></i>${esc(a.nom)}${a.yil ? ` <small>${esc(a.yil)}</small>` : ""}</button>`).join("")}</div></section>` : ""}
      <div class="oyna-past">
        <button class="qadam" data-oyna="${tur}:${(k - 1 + royxat.length) % royxat.length}" ${royxat.length < 2 ? "hidden" : ""}>‹ Oldingi</button>
        <button class="qadam" data-oyna="${tur}:${(k + 1) % royxat.length}" ${royxat.length < 2 ? "hidden" : ""}>Keyingi ›</button>
      </div>
    </div></div>`;
  $("lb").hidden = false;
  // Asar yoki unvon nomi bilan alohida Vikipediya maqolasi bormi?
  try {
    const j = await fetch(WAPI("uz.wikipedia.org") + new URLSearchParams({ action: "query", list: "search", srsearch: nom, srlimit: "5" })).then(r => r.json());
    const kalit = norm(nom).split(" ").filter(s => s.length > 2);
    const mos = (j.query?.search || []).find(s => kalit.every(w => norm(s.title).includes(w)) && norm(s.title) !== norm(x.ism));
    if (!$("oyna-wiki")) return;
    if (!mos) { $("oyna-wiki").innerHTML = `<div class="bo">Bu ${tur === "asar" ? "asar" : "unvon"} haqida Vikipediyada alohida maqola topilmadi.</div>`; return; }
    const e = await fetch(WAPI("uz.wikipedia.org") + new URLSearchParams({ action: "query", prop: "extracts", explaintext: "1", exsectionformat: "wiki", titles: mos.title, redirects: "1" })).then(r => r.json());
    const toliq = (e.query?.pages?.[0]?.extract || "").trim();
    const t = toliq.split(/\n=+/)[0];
    const qahr = bolimlar(toliq).filter(b => /qahramon|obraz|personaj|character/i.test(norm(b.sar)) && b.matn.trim());
    if (qahr.length && $("asar-qahramon")) $("asar-qahramon").innerHTML = `<h4><i data-ik=users></i> Asar qahramonlari — Vikipediyadan</h4>` + qahr.map(b => b.matn.trim().split(/\n+/).slice(0, 25).map(p => `<p>${esc(p)}</p>`).join("")).join("");
    const u = `https://uz.wikipedia.org/wiki/${encodeURIComponent(mos.title.replace(/ /g, "_"))}`;
    $("oyna-wiki").innerHTML = (t ? t.split(/\n+/).slice(0, 4).map(p => `<p>${esc(p)}</p>`).join("") : "") +
      `<div class="manba">Manba: <a href="${u}" target="_blank" rel="noopener">Vikipediya — «${esc(mos.title)}»</a> (CC BY-SA 4.0)</div>`;
  } catch { if ($("oyna-wiki")) $("oyna-wiki").innerHTML = '<div class="bo"><i data-ik=wifi-off></i> Yuklab bo\'lmadi — internetni tekshiring.</div>'; }
}
function asarLaqablariHTML(nom, x) {
  const k = Object.keys(window.ASAR_LAQAB || {}).find(a => norm(a) === norm(nom));
  const l = k ? ASAR_LAQAB[k] : [];
  return `<section class="asar-laqab"><h4><i data-ik=tag></i> Asardagi laqablar va ma'nolari${l.length ? " · " + l.length : ""}</h4>
    ${l.length ? `<div class="laqablar">${l.map(([q, m, kim]) => `<div class="laqab-k"><b>«${esc(q)}»</b><span class="kim"><i data-ik=user></i> ${esc(kim)}</span><p>${esc(m)}</p></div>`).join("")}</div>
      <div class="manba">Laqablar asar matni (Ziyouz), Vikipediya va adabiy tahlillar asosida tekshirilgan; xato ko'rsangiz, xabar bering.</div>`
    : `<div class="bo">Bu asardagi laqablar hali kiritilmagan. Bilsangiz, <a href="https://t.me/x3_stone" target="_blank" rel="noopener">Telegram orqali yuboring</a> — qo'shib qo'yamiz.</div>`}
    <div id="asar-qahramon"></div></section>`;
}
function belgilaGap(g, nom) {
  const i = norm(g).indexOf(norm(nom));
  return i < 0 || norm(g).length !== g.length ? esc(g) : esc(g.slice(0, i)) + "<mark>" + esc(g.slice(i, i + nom.length)) + "</mark>" + esc(g.slice(i + nom.length));
}

function matnHTML(t) {
  // Vikipediyaning ichki eslatmalarini («...boshqa kishilar haqida ham maqolalar mavjud», «Bu maqola ... haqida») olib tashlaymiz
  t = t.split("\n").filter(l => !/maqolalar mavjud|^Bu maqola .{0,200}haqida|^This article is about|^For other uses|^Not to be confused/i.test(l.trim())).join("\n");
  const qism = t.split(/\n(?===+ )/);
  const boshi = qism.shift().trim(), qolgan = qism.join("\n").replace(/\n(==+ *(Manbalar|Havolalar|Adabiyotlar|Izohlar|References|External links|Notes|Further reading|See also|Yana qarang) *==+)[\s\S]*$/i, "").trim();
  const html = s => s.split(/\n+/).map(l => { const h = l.match(/^(=+)\s*(.*?)\s*=+$/); return h ? (h[2] ? `<h4>${esc(h[2])}</h4>` : "") : (l.trim() ? `<p>${esc(l)}</p>` : ""); }).join("");
  return html(boshi) + (qolgan ? `<div id="p-toliq" hidden>${html(qolgan)}</div><button class="koproq" data-toliq>To'liq o'qish ↓</button>` : "");
}

// ---------- Rasm oynasi ----------
function rasmOch(k) {
  rasmI = (k + rasmlar.length) % rasmlar.length;
  const r = rasmlar[rasmI], md = r.extmetadata || {}, v = n => matn(md[n]?.value);
  const q = (n, val) => val ? `<dt>${n}</dt><dd>${val}</dd>` : "";
  const ch = v("Copyrighted");
  $("lb").innerHTML = `<div class="oyna" role="dialog" aria-label="Rasm haqida"><button class="yop" data-yop aria-label="Yopish"><i data-ik=x></i></button>
    <div class="rasmjoy"><img src="${esc(r.url)}" alt="${esc(rasmNomi(r))}">${rasmlar.length > 1 ? `<button class="strel chap" data-rk="-1" aria-label="Oldingi">‹</button><button class="strel ong" data-rk="1" aria-label="Keyingi">›</button>` : ""}</div>
    <div class="info"><h3>${esc(rasmNomi(r))}</h3><div class="muted">${rasmI + 1} / ${rasmlar.length}</div><dl>
      ${q("Tavsif", esc(v("ImageDescription")))}
      ${q("Muallif", esc(v("Artist")) || "Noma'lum")}
      ${q("Yaratilgan sana", esc(v("DateTimeOriginal")))}
      ${q("Manba", esc(v("Credit")))}
      ${q("O'lchami", `${r.width} × ${r.height} piksel`)}
      ${q("Litsenziya", md.LicenseUrl ? `<a href="${esc(v("LicenseUrl"))}" target="_blank" rel="noopener">${esc(lits(r))}</a>` : esc(lits(r)))}
      ${q("Mualliflik huquqi", ch === "False" ? "<i data-ik=circle-check></i> Jamoat mulki — erkin foydalanish mumkin" : ch === "True" ? "<i data-ik=copyright></i> Himoyalangan — faqat litsenziya shartlari bilan foydalaning (muallifni ko'rsatish shart)" : "")}
      ${q("Foydalanish shartlari", esc(v("UsageTerms")))}
      ${q("Asl fayl", `<a href="${esc(r.descriptionurl)}" target="_blank" rel="noopener">Wikimedia Commons sahifasi ↗</a>`)}
    </dl></div></div>`;
  $("lb").hidden = false;
}
$("lb").addEventListener("click", e => {
  if (e.target.id === "lb" || e.target.closest("[data-yop]")) { $("lb").hidden = true; if ("speechSynthesis" in window) speechSynthesis.cancel(); tozalaOqish(); }
  const s = e.target.closest("[data-rk]"); if (s) rasmOch(rasmI + +s.dataset.rk);
  const ik = e.target.closest(".lb [data-ismk]"); if (ik) { ismOyna(+ik.dataset.ismk); return; }
  const kq = e.target.closest("[data-kq]"); if (kq) { const el = $("lb").querySelector(".karusel"); if (el) karuselQadam(el, +kq.dataset.kq); return; }
  const o = e.target.closest("[data-oyna]"); if (o) { const [t, k] = o.dataset.oyna.split(":"); malumotOyna(t, +k); $("lb").scrollTop = 0; }
  const p = e.target.closest(".lb [data-p]"); if (p) { $("lb").hidden = true; location.hash = "alloma/" + p.dataset.p; }
});

// ---------- Haqida va mualliflik huquqi ----------
function haqidaSahifa() {
  const fon = Object.values(FON);
  const savol = [
    ["Ma'lumotlar qayerdan olinadi?", "Allomalar ro'yxati, taxallus va laqablar, ismlar va maqollar izohlari Alloma jamoasi tomonidan tayyorlangan. Batafsil tarjimai hol, rasmlar, asarlar ro'yxati va mashhur odamlar esa Vikipediya va Wikimedia Commons'dan avtomatik olinadi — har birining manbasi ko'rsatiladi."],
    ["Internet bo'lmasa ishlaydimi?", "Ha. Sayt bir marta ochilgach, asosiy bazasi — allomalar, ismlar, maqollar, fon rasmlari — qurilmada saqlanadi. Vikipediyadan keladigan matn va rasmlar uchun internet kerak."],
    ["Telefonga ilova sifatida o'rnatsa bo'ladimi?", "Ha. Brauzer menyusidan «Bosh ekranga qo'shish» (Add to Home screen) ni tanlang — Alloma alohida ilova kabi ochiladi."],
    ["Nega o'zbekcha ovoz chiqmayapti?", "Ovoz brauzer yoki qurilmadagi nutq sintezatoridan olinadi. O'zbekcha tabiiy ovozlar Microsoft Edge'da bor. Inglizcha va ruscha deyarli barcha brauzerlarda ishlaydi."],
    ["«Shu ismli mashhur odamlar» qanday tanlanadi?", "Vikipediyadagi sahifalar Wikidata orqali tekshiriladi: faqat haqiqiy inson bo'lgan va ismi aynan shu ism bo'lganlar ko'rsatiladi. Muzey, shahar, orden yoki «Shahzoda William» kabi unvonlar chiqmaydi."],
    ["Xato topsam nima qilay?", "Telegram yoki Gmail orqali yozing — tekshirib, tuzatamiz. Har bir xabar loyihani yaxshilaydi."]
  ];
  ilova.innerHTML = `<div class="sahifa haqida-yangi">
    <header class="hq-hero" style="--fon:url('fon/temur.jpg')">
      <div class="hq-hero-ichi">
        <small>Alloma.uz haqida</small>
        <h1>Ming yillik meros — <em>bir cho'ntakda</em>.</h1>
        <p>Alloma — o'zbek allomalari, ularning asarlari va laqablari, ismlar ma'nosi va xalq maqollarini bir joyga jamlagan bepul ta'lim korpusi. 10–11-sinf o'quvchilari, o'qituvchilar va adabiyot ixlosmandlari uchun.</p>
        <div class="hq-tugmalar"><a class="hq-asosiy" href="#allomalar"><i data-ik=landmark></i> Allomalarni ko'rish</a><a href="#aloqa" data-hq-aloqa><i data-ik=mail></i> Muallif bilan bog'lanish</a></div>
      </div>
      ${fonImzo("temur")}
    </header>

    <section class="hq-blok"><div class="hq-sar"><span>01</span><h2>Qanday foydalaniladi?</h2></div>
      <div class="hq-qadamlar">${[
        ["search", "Qidiring", "Alloma, asar, ism yoki maqolni yozing — kirill yozuvida ham topadi. Istalgan sahifada <kbd>/</kbd> tugmasi qidiruvni ochadi."],
        ["landmark", "Profilni oching", "Tarjimai hol, asarlar javoni, unvonlar, taxallus va laqablar, rasmlar galereyasi — hammasi bir sahifada."],
        ["volume-2", "Tinglang va o'rganing", "Maqollarning inglizcha va ruscha muqobillarini to'g'ri talaffuz bilan tinglang, so'zlar birma-bir yonib boradi."],
        ["sparkles", "Har kuni yangi narsa", "Kun allomasi, kun maqoli va kun ismi — har kuni almashadi. <kbd>M</kbd> tugmasi katta menyuni ochadi."]
      ].map(([i, n, t], j) => `<div class="hq-qadam" style="--i:${j}"><span class="hq-raqam">${j + 1}</span><span class="hq-ikon"><i data-ik=${i}></i></span><h3>${n}</h3><p>${t}</p></div>`).join("")}</div></section>

    <section class="hq-blok"><div class="hq-sar"><span>02</span><h2>Kim uchun?</h2></div>
      <div class="hq-kimlar">${[
        ["users", "O'quvchilar", "10–11-sinf adabiyot darslari, insho va olimpiadalarga tayyorlanish."],
        ["book-open", "O'qituvchilar", "Dars uchun tayyor ma'lumot, rasmlar va qiziqarli faktlar."],
        ["feather", "Adabiyotshunoslar", "Taxallus, laqab va davrlar bo'yicha tez ma'lumotnoma."],
        ["languages", "Tarjimonlar", "Maqol va iboralarning inglizcha va ruscha muqobillari."]
      ].map(([i, n, t]) => `<div class="hq-kim"><i data-ik=${i}></i><b>${n}</b><span>${t}</span></div>`).join("")}</div></section>

    <section class="hq-blok"><div class="hq-sar"><span>03</span><h2>Raqamlarda</h2></div>${statistikaHTML()}</section>

    <section class="hq-blok" id="aloqa"><div class="hq-sar"><span>04</span><h2>Muallif bilan bog'lanish</h2></div>
      <div class="hq-muallif">
        <div class="hq-m-chap naqsh"><span class="hq-avatar"><i data-ik=pen-tool></i></span><h3>Sayt muallifi</h3><p>Savol, taklif, xato haqida xabar yoki hamkorlik bo'yicha yozing — har bir xabarga javob beriladi.</p></div>
        <div class="aloqa">
          <a href="https://t.me/x3_stone" target="_blank" rel="noopener"><img src="icons/telegram.svg" alt=""><span>Telegram</span><em>@x3_stone</em></a>
          <a href="mailto:pb8074485@gmail.com?subject=Alloma.uz"><img src="icons/gmail.svg" alt=""><span>Gmail</span><em>pb8074485@gmail.com</em></a>
          <a href="tel:+998932838133"><img src="icons/telefon.svg" alt=""><span>Telefon</span><em>+998 93 283 81 33</em></a>
        </div>
      </div></section>

    <section class="hq-blok"><div class="hq-sar"><span>05</span><h2>Mualliflik huquqi</h2></div>
      <div class="hq-huquq">
        <div class="hq-h ha"><i data-ik=circle-check></i><h3>Mumkin</h3><p>Ta'lim, ilmiy ish va shaxsiy maqsadlarda foydalanish — manba sifatida «Alloma» va muallif ko'rsatilsa.</p></div>
        <div class="hq-h yoq"><i data-ik=circle-x></i><h3>Mumkin emas</h3><p>Yozma ruxsatsiz tijoriy maqsadda nusxa ko'chirish, sotish yoki boshqa sayt va ilovaga to'liq joylash.</p></div>
        <div class="hq-h iqtibos"><i data-ik=quote></i><h3>Manba ko'rsatish namunasi</h3><code id="hq-manba">Manba: «Alloma» — O'zbek tili korpusi, © 2026 Oybek 2009. https://oybek2009-chess.github.io/alloma/</code><button data-hq-nusxa><i data-ik=copyright></i> Nusxa olish</button></div>
      </div>
      <p class="hq-izoh"><b>© 2026 Oybek 2009.</b> Dizayn, dastur kodi va muallif tuzgan matnlar mualliflik huquqi bilan himoyalangan. Vikipediya matnlari, Commons rasmlari va Lucide belgilari o'z litsenziyasida qoladi. <a href="https://github.com/oybek2009-chess/alloma/blob/main/MUALLIFLIK.md" target="_blank" rel="noopener">To'liq hujjat →</a></p></section>

    <section class="hq-blok"><div class="hq-sar"><span>06</span><h2>Manbalar va litsenziyalar</h2></div>
      <div class="hq-manbalar">
        <details open><summary><i data-ik=book-open></i> Vikipediya <em>CC BY-SA 4.0</em></summary><p>«Tarjimai hol», asar va unvonlar ro'yxatlari o'zbek va ingliz Vikipediyasidan olinadi. Har bir matn ostida asl maqolaga havola bor. <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.uz" target="_blank" rel="noopener">Litsenziya matni</a>.</p></details>
        <details><summary><i data-ik=images></i> Wikimedia Commons <em>har bir rasmda alohida</em></summary><p>Portretlar va galereya rasmlari Commons'dan olinadi. Rasm bosilganda muallifi, sanasi va litsenziyasi ko'rsatiladi.</p></details>
        <details><summary><i data-ik=landmark></i> Fon rasmlari — obidalar <em>CC0 / jamoat mulki</em></summary>
          <div class="fon-royxat">${fon.map(f => `<a href="${esc(f.manba)}" target="_blank" rel="noopener"><img src="${esc(f.rasm)}" alt="" loading="lazy"><span><b>${esc(f.nom)}</b><small>${esc(f.muallif)} · ${esc(f.litsenziya)}</small></span></a>`).join("")}</div></details>
        <details><summary><i data-ik=users></i> Wikidata <em>CC0</em></summary><p>«Shu ismli mashhur odamlar» ro'yxatini tekshirish uchun ishlatiladi: inson ekani va ismi.</p></details>
        <details><summary><i data-ik=sparkles></i> Lucide belgilari <em>ISC</em></summary><p>Saytdagi barcha belgilar — Lucide Icons (lucide.dev), ochiq ISC litsenziyasi bilan.</p></details>
        <details><summary><i data-ik=library></i> Badiiy asarlar</summary><p>Mualliflik huquqi amal qilayotgan zamonaviy asarlar to'liq matn holida joylanmaydi — faqat nomi, tahlili va qisqa iqtiboslar keltiriladi.</p></details>
      </div></section>

    <section class="hq-blok"><div class="hq-sar"><span>07</span><h2>Ko'p beriladigan savollar</h2></div>
      <div class="hq-savollar">${savol.map(([q, j]) => `<details><summary>${esc(q)}<i data-ik=chevron-right></i></summary><p>${esc(j)}</p></details>`).join("")}</div>
      <div class="hq-ogoh"><i data-ik=triangle-alert></i><div><b>Ma'lumotlar aniqligi.</b> Ba'zi qadimgi allomalarning yillari manbalarda turlicha beriladi — ular «taxm.» (taxminan) deb belgilangan. Xato topsangiz, <a href="https://t.me/x3_stone" target="_blank" rel="noopener">xabar bering</a>.</div></div>
    </section>
  </div>`;
  for (const b of ilova.querySelectorAll("[data-son]")) sana(b);
}

// ---------- Umumiy bosishlar ----------
ilova.addEventListener("click", e => {
  const t = e.target;
  const tez = t.closest("[data-tez]"); if (tez) { $("q").value = tez.dataset.tez; umumiyQidiruv(norm(tez.dataset.tez)); return; }
  if (t.closest("[data-tasodif]")) { location.hash = "alloma/" + Math.floor(Math.random() * ALLOMALAR.length); return; }
  const ql = t.closest("[data-qolgan]"); if (ql) { holat = { davr: "", q: ql.dataset.qolgan }; return; }
  const dv = t.closest("[data-davr]");
  if (dv) {
    holat.davr = dv.dataset.davr;
    if (location.hash !== "#allomalar") { holat.q = ""; location.hash = "allomalar"; } else ilova.onclick_davr();
    return;
  }
  if (t.closest("[data-orqaga]")) { location.hash = "allomalar"; return; }
  if (t.closest("[data-toliq]")) { $("p-toliq").hidden = false; t.closest("[data-toliq]").remove(); return; }
  const bl = t.closest("[data-bolim]"); if (bl) { e.preventDefault(); $("b-" + bl.dataset.bolim).scrollIntoView({ behavior: "smooth" }); return; }
  const f = t.closest("figure[data-r]"); if (f) { rasmOch(+f.dataset.r); return; }
  const ik = t.closest("[data-ismk]"); if (ik) { ismOyna(+ik.dataset.ismk); return; }
  if (t.closest("[data-hq-aloqa]")) { e.preventDefault(); $("aloqa")?.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  const nu = t.closest("[data-hq-nusxa]"); if (nu) { navigator.clipboard?.writeText($("hq-manba").textContent); nu.innerHTML = '<i data-ik=circle-check></i> Nusxa olindi'; setTimeout(() => nu.isConnected && (nu.innerHTML = '<i data-ik=copyright></i> Nusxa olish'), 1800); return; }
  const tr = t.closest("[data-tur]"); if (tr) { e.preventDefault(); [...document.querySelectorAll("[data-javon]")].find(j => j.dataset.javon === tr.dataset.tur)?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  const as = t.closest("[data-asar]"); if (as) { malumotOyna("asar", +as.dataset.asar); return; }
  const un = t.closest("[data-unvon]"); if (un) { malumotOyna("unvon", +un.dataset.unvon); return; }
  if (t.closest(".p-ichi .portret") && rasmlar.length) { rasmOch(0); return; }
  const p = t.closest("[data-p]"); if (p) location.hash = "alloma/" + p.dataset.p;
});

// Klaviatura: "/" — qidiruv, Esc — yopish, ← → — rasmlar
addEventListener("keydown", e => {
  if (!$("lb").hidden) {
    if (e.key === "Escape") { $("lb").hidden = true; if ("speechSynthesis" in window) speechSynthesis.cancel(); tozalaOqish(); }
    const mq = $("lb").querySelector(".maqoloyna .oyna-past");
    if (mq && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { mq.querySelectorAll("[data-maqol]")[e.key === "ArrowRight" ? 1 : 0].click(); return; }
    if (!$("lb").querySelector(".rasmjoy")) return;
    if (e.key === "ArrowRight") rasmOch(rasmI + 1);
    if (e.key === "ArrowLeft") rasmOch(rasmI - 1);
    return;
  }
  if (e.key === "/" && document.activeElement?.tagName !== "INPUT" && $("q")) { e.preventDefault(); $("q").focus(); }
});

// ---------- Marshrut ----------
let oldingiBolim = "";
// ---------- Sichqoncha effektlari (sezilar-sezilmas) ----------
(() => {
  if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("sichqon");
  const NUR = ".karta, .ism-karta, .maqol-karta, .bolim-k, .raqam, .stat-panel > div, .mega-kun, .odam, .hq-qadam, .hq-kim, .hq-h, .kun, .bolim, .aloqa a, .til-qator, .mega-davr, .kv-el";
  const QIYA = ".bolim-k, .kitob, .hq-qadam, .kun";
  const MAGNIT = ".menyu-tugma, .say, .hq-tugmalar a, .tezkor button, .qadam, .yop";
  const nur = document.createElement("div"); nur.id = "nur"; document.body.appendChild(nur);
  let x = 0, y = 0, kut = false, ochiq = null, qiyaEl = null, magEl = null;
  addEventListener("pointermove", e => {
    x = e.clientX; y = e.clientY;
    if (kut) return; kut = true;
    requestAnimationFrame(() => {
      kut = false;
      nur.style.transform = `translate(${x}px, ${y}px)`; nur.classList.add("on");
      const t = document.elementFromPoint(x, y); if (!t) return;
      // 1) Karta ustida yumshoq yorug'lik sichqonchaga ergashadi
      const k = t.closest(NUR);
      if (k) { const r = k.getBoundingClientRect(); k.style.setProperty("--mx", (x - r.left) + "px"); k.style.setProperty("--my", (y - r.top) + "px"); }
      // 2) Ba'zi kartalar biroz qiyshayadi (3D)
      const q = t.closest(QIYA);
      if (qiyaEl && qiyaEl !== q) { qiyaEl.style.removeProperty("--rx"); qiyaEl.style.removeProperty("--ry"); }
      qiyaEl = q;
      if (q) { const r = q.getBoundingClientRect(); q.style.setProperty("--ry", ((x - r.left) / r.width - .5) * 8 + "deg"); q.style.setProperty("--rx", (.5 - (y - r.top) / r.height) * 8 + "deg"); }
      // 3) Tugmalar sichqonchaga biroz tortiladi (magnit)
      const m = t.closest(MAGNIT);
      if (magEl && magEl !== m) magEl.style.removeProperty("--tx"), magEl.style.removeProperty("--ty");
      magEl = m;
      if (m) { const r = m.getBoundingClientRect(); m.style.setProperty("--tx", (x - r.left - r.width / 2) * .18 + "px"); m.style.setProperty("--ty", (y - r.top - r.height / 2) * .25 + "px"); }
      // 4) Bosh sahifa surati sichqonchaga qarab sekin siljiydi (parallaks)
      const h = document.querySelector(".hero.fonli");
      if (h) { h.style.setProperty("--px", ((x / innerWidth) - .5) * -14 + "px"); h.style.setProperty("--py", ((y / innerHeight) - .5) * -10 + "px"); }
    });
  }, { passive: true });
  document.addEventListener("pointerleave", () => nur.classList.remove("on"));
  // Bosilganda to'lqin
  addEventListener("pointerdown", e => {
    const b = e.target.closest("button, .nav a, .bolim-k, .tezkor button, .mega-tez, .chiziq button"); if (!b) return;
    const r = b.getBoundingClientRect(), d = document.createElement("span");
    d.className = "tolqin"; d.style.left = (e.clientX - r.left) + "px"; d.style.top = (e.clientY - r.top) + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.style.overflow ||= "hidden"; b.appendChild(d); setTimeout(() => d.remove(), 600);
  });
})();

// ---------- Shaxsiy: sevimlilar, yaqinda ko'rilganlar, ulashish ----------
const SEV_KEY = "aloma-sevimli", YAQ_KEY = "aloma-yaqinda";
const SEV = Object.assign({ a: [], m: [] }, JSON.parse(localStorage.getItem(SEV_KEY) || "{}"));
let YAQIN_KORILGAN = JSON.parse(localStorage.getItem(YAQ_KEY) || "[]");
const sevimlimi = (t, k) => SEV[t].includes(k);
function amallar(t, k, sarlavha) {
  const on = sevimlimi(t, k);
  return `<button class="amal sevimli${on ? " on" : ""}" data-sevimli="${t}" data-k="${esc(k)}" data-tip="${on ? "Sevimlilardan olish" : "Sevimlilarga qo'shish"}" aria-pressed="${on}"><i data-ik=heart></i></button>
    <button class="amal" data-ulash="${esc(sarlavha)}" data-tip="Ulashish"><i data-ik=share-2></i></button>`;
}
function yaqindaQosh(ism) {
  YAQIN_KORILGAN = [ism, ...YAQIN_KORILGAN.filter(n => n !== ism)].slice(0, 10);
  localStorage.setItem(YAQ_KEY, JSON.stringify(YAQIN_KORILGAN));
}
function salomlash() {
  const s = new Date().getHours();
  const oy = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"][new Date().getMonth()];
  const [m, ik] = s < 5 ? ["Xayrli tun", "moon"] : s < 11 ? ["Xayrli tong", "sun"] : s < 17 ? ["Xayrli kun", "sun"] : s < 22 ? ["Xayrli kech", "moon"] : ["Xayrli tun", "moon"];
  return `<i data-ik=${ik}></i> ${m} · ${new Date().getDate()}-${oy}`;
}
function shaxsiyHTML() {
  const sevA = SEV.a.map(n => ALLOMALAR.find(x => x.ism === n)).filter(Boolean);
  const sevM = SEV.m.map(n => MAQOLLAR.findIndex(x => x.matn === n)).filter(i => i >= 0);
  const yaq = YAQIN_KORILGAN.map(n => ALLOMALAR.find(x => x.ism === n)).filter(Boolean);
  if (!sevA.length && !sevM.length && !yaq.length) return "";
  const chip = x => `<a class="sh-chip ${x.davr}" href="#alloma/${idx(x)}">${portret(x)}<span><b>${esc(x.ism)}</b><small>${esc(x.yil)}</small></span></a>`;
  return `<section class="shaxsiy">
    ${yaq.length ? `<div class="sh-qator"><h3><i data-ik=clock></i> Yaqinda ko'rganlaringiz <button class="sh-tozala" data-tozala="yaq">Tozalash</button></h3><div class="sh-chiplar">${yaq.map(chip).join("")}</div></div>` : ""}
    ${sevA.length || sevM.length ? `<div class="sh-qator"><h3><i data-ik=heart></i> Sevimlilaringiz <span class="sh-son">${sevA.length + sevM.length}</span></h3><div class="sh-chiplar">${sevA.map(chip).join("")}${sevM.map(i => `<button class="sh-chip sh-maqol" data-maqol="${i}"><i data-ik=quote></i><span><b>${esc(MAQOLLAR[i].matn)}</b><small>maqol</small></span></button>`).join("")}</div></div>` : ""}
  </section>`;
}
// Qisqa xabar (toast)
let xabarVaqt;
function xabar(t, ik = "check") {
  let el = $("xabar"); if (!el) { el = document.createElement("div"); el.id = "xabar"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.innerHTML = `${ikon(ik)}<span>${esc(t)}</span>`; el.classList.add("on");
  clearTimeout(xabarVaqt); xabarVaqt = setTimeout(() => el.classList.remove("on"), 2200);
}
async function nusxala(t, ok = "Nusxa olindi") {
  try { await navigator.clipboard.writeText(t); xabar(ok, "copy"); }
  catch { const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); xabar(ok, "copy"); }
}
document.addEventListener("click", async e => {
  const sv = e.target.closest("[data-sevimli]");
  if (sv) {
    e.stopPropagation(); const t = sv.dataset.sevimli, k = sv.dataset.k, on = !sevimlimi(t, k);
    SEV[t] = on ? [k, ...SEV[t]] : SEV[t].filter(n => n !== k); localStorage.setItem(SEV_KEY, JSON.stringify(SEV));
    document.querySelectorAll(`[data-sevimli="${t}"]`).forEach(b => { if (b.dataset.k === k) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.dataset.tip = on ? "Sevimlilardan olish" : "Sevimlilarga qo'shish"; } });
    if (on) { sv.classList.remove("urildi"); void sv.offsetWidth; sv.classList.add("urildi"); }
    xabar(on ? "Sevimlilarga qo'shildi" : "Sevimlilardan olindi", "heart");
    if ($("shaxsiy")) { $("shaxsiy").innerHTML = shaxsiyHTML(); }
    return;
  }
  const ul = e.target.closest("[data-ulash]");
  if (ul) {
    e.stopPropagation(); const url = location.href, title = ul.dataset.ulash;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { try { await navigator.share({ title, url }); } catch {} }
    else nusxala(title + "\n" + url, "Havola nusxalandi");
    return;
  }
  const nx = e.target.closest("[data-nusxa]");
  if (nx) { e.stopPropagation(); nusxala(nx.dataset.nusxa, "Maqol nusxalandi"); return; }
  const tz = e.target.closest("[data-tozala]");
  if (tz) { YAQIN_KORILGAN = []; localStorage.removeItem(YAQ_KEY); $("shaxsiy").innerHTML = shaxsiyHTML(); xabar("Tarix tozalandi"); }
}, true);

// ---------- O'qish chizig'i va «Yuqoriga» tugmasi ----------
(() => {
  const ch = document.createElement("div"); ch.id = "oqish"; document.body.appendChild(ch);
  const yb = document.createElement("button"); yb.id = "yuqori-btn"; yb.setAttribute("aria-label", "Sahifa boshiga qaytish"); yb.dataset.tip = "Yuqoriga";
  yb.innerHTML = `<svg class="halqa" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="20"/><circle class="t" cx="22" cy="22" r="20" pathLength="100"/></svg>${ikon("arrow-up")}`;
  yb.onclick = () => scrollTo({ top: 0, behavior: "smooth" }); document.body.appendChild(yb);
  let kut = false;
  const yangila = () => {
    kut = false; const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(1, scrollY / max) : 0;
    ch.style.transform = `scaleX(${p})`; yb.style.setProperty("--p", (p * 100).toFixed(1));
    yb.classList.toggle("on", scrollY > 700); document.body.classList.toggle("aylandi", scrollY > 8);
  };
  addEventListener("scroll", () => { if (!kut) { kut = true; requestAnimationFrame(yangila); } }, { passive: true });
  addEventListener("hashchange", () => setTimeout(yangila, 60)); yangila();
})();

// ---------- Klaviatura yorliqlari («?» tugmasi) ----------
function yorliqlarOyna() {
  const q = [["/", "Qidiruvga o'tish"], ["M", "Katta menyuni ochish / yopish"], ["?", "Shu oynani ochish"], ["Esc", "Oynani yopish"], ["← →", "Rasm va maqollar orasida yurish"], ["Enter", "Tanlangan kartani ochish"]];
  $("lb").innerHTML = `<div class="oyna yorliq-oyna" role="dialog" aria-label="Klaviatura yorliqlari"><button class="yop" data-yop aria-label="Yopish"><i data-ik=x></i></button>
    <h3><i data-ik=keyboard></i> Klaviatura yorliqlari</h3>
    <div class="yorliqlar">${q.map(([k, t]) => `<div><span>${k.split(" ").map(b => `<kbd>${b}</kbd>`).join(" ")}</span>${t}</div>`).join("")}</div>
    <p class="muted">Maslahat: sevimli alloma va maqollarni <i data-ik=heart></i> tugmasi bilan saqlang — ular bosh sahifada chiqadi.</p></div>`;
  $("lb").hidden = false;
}
addEventListener("keydown", e => {
  if (e.key !== "?" || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
  e.preventDefault(); $("lb").hidden ? yorliqlarOyna() : ($("lb").hidden = true);
});

// ---------- Rasm shakli: keng (16:9), tik (9:16) yoki kvadrat (1:1) ----------
document.addEventListener("load", e => {
  const im = e.target; if (im.tagName !== "IMG" || !im.parentElement?.classList.contains("rasmjoy")) return;
  const n = im.naturalWidth / im.naturalHeight, j = im.parentElement;
  j.classList.remove("keng", "tik", "kvadrat"); j.classList.add(n > 1.25 ? "keng" : n < 0.8 ? "tik" : "kvadrat");
}, true);

// ---------- Footer ----------
$("f-raqam").innerHTML = [[ALLOMALAR.length, "alloma"], [ISMLAR.length, "ism"], [MAQOLLAR.length, "maqol"], [Object.keys(DAVRLAR).length, "davr"]].map(([n, t]) => `<span><b>${n}</b>${t}</span>`).join("");
// Footer ko'rinsa, suzuvchi «Muallifga yozish» tugmasi yashirinadi (footerda bog'lanish bor)
new IntersectionObserver(([e]) => document.body.classList.toggle("futer-korinadi", e.isIntersecting), { threshold: 0.05 }).observe(document.querySelector("footer"));
document.querySelector("footer").addEventListener("click", e => {
  const t = e.target;
  if (t.closest("[data-f-yuqori]")) { scrollTo({ top: 0, behavior: "smooth" }); return; }
  const d = t.closest("[data-f-davr]");
  if (d) { e.preventDefault(); holat = { davr: d.dataset.fDavr, q: "" }; if (location.hash === "#allomalar") { marshrut(); scrollTo({ top: 0, behavior: "smooth" }); } else location.hash = "allomalar"; return; }
  if (t.closest("[data-f-tasodif]")) { e.preventDefault(); location.hash = "alloma/" + Math.floor(Math.random() * ALLOMALAR.length); return; }
  if (t.closest("[data-f-menyu]")) { e.preventDefault(); megaOch(true); }
});

// ---------- Reyting (leaderboard) ----------
const HAJM_KEY = "aloma-wikihajm-v1";
let HAJM = (() => { try { const o = JSON.parse(localStorage.getItem(HAJM_KEY) || "null"); return o && Date.now() - o.t < 30 * 864e5 ? o.d : null; } catch { return null; } })();
const hajm = x => HAJM?.[x.ism] || 0;
async function hajmlarniYukla() {
  if (HAJM) return HAJM;
  const juft = ALLOMALAR.map(x => [x.ism, (WIKI[x.ism] || [])[1]]).filter(j => j[1]), d = {};
  for (let i = 0; i < juft.length; i += 50) {
    const b = juft.slice(i, i + 50);
    const j = await (await fetch(WAPI("en.wikipedia.org") + "action=query&prop=info&redirects=1&titles=" + encodeURIComponent(b.map(x => x[1]).join("|")))).json();
    const yol = {}; for (const r of [...(j.query?.normalized || []), ...(j.query?.redirects || [])]) yol[r.from] = r.to;
    const uz = {}; for (const p of j.query?.pages || []) uz[p.title] = p.length || 0;
    for (const [ism, t] of b) { let k = t; for (let n = 0; n < 3 && yol[k]; n++) k = yol[k]; d[ism] = uz[k] || 0; }
  }
  localStorage.setItem(HAJM_KEY, JSON.stringify({ t: Date.now(), d })); return HAJM = d;
}
// Har bir tur: qatorlar [{x?: alloma, nom, qiymat, birlik, izoh, href}] — kattadan kichikka (yoki aksincha) saralangan
function reytingTurlari() {
  const A = ALLOMALAR, Y = A.map(x => ({ x, ...yillar(x) }));
  const pr = x => PROFIL[x.ism] || {};
  const al = (x, qiymat, birlik, izoh = "") => ({ x, nom: x.ism, qiymat, birlik, izoh: izoh || `${x.yil} · ${x.soha}`, href: `#alloma/${idx(x)}` });
  const M = window.REYTING_M || {};
  // Allomaning o'z ismlari: ism + asl ism + aniqlashtirilgan asl ism.
  // «ibn X» (ota ismi), «Abu X» (kunya — o'g'il ismi) va «X o'g'li» hisobga olinmaydi.
  const VARIANT = { abdulloh: "abdulla", abdullo: "abdulla" };
  const ozIsmlar = a => {
    const w = norm(a.ism + " " + (a.asl || "")).split(/[\s,;()«»—-]+/).filter(Boolean), r = new Set();
    w.forEach((t, i) => {
      if (["ibn", "bin", "abu", "abul"].includes(w[i - 1]) || ["o'g'li", "qizi"].includes(w[i + 1])) return;
      r.add(VARIANT[t] || t);
    });
    for (const q of M.ISM_QOSH?.[a.ism] || []) r.add(norm(q));
    for (const q of M.ISM_CHIQAR?.[a.ism] || []) r.delete(q);
    return r;
  };
  const ISM_TOP = new Map(A.map(a => [a, ozIsmlar(a)]));
  const ismdagilar = i => A.filter(a => ISM_TOP.get(a).has(norm(i.ism)));
  const asar = x => M.ASAR?.[x.ism] || [asarSoni(x), ""];
  const tillar = x => M.TIL?.[x.ism] || x.til.split(/,\s*/);
  const sohalar = x => M.SOHALAR?.[x.ism] || x.soha.split(/,\s*/);
  const Y2 = Y.map(o => o.tug ? o : M.TUG?.[o.x.ism] ? { ...o, tug: M.TUG[o.x.ism][0], vaf: o.vaf || M.TUG[o.x.ism][1], taxm: true } : o);
  return [
    { id: "ism", nom: "Ismlar", ik: "type", sar: "Allomalar orasida eng ko'p uchragan ismlar", izoh: "Ism nechta allomaning ismi, to'liq ismi yoki taxallusida uchrashi bo'yicha (ota ismi — «ibn …» — sanalmaydi).",
      q: ISMLAR.map(i => { const l = ismdagilar(i); return { nom: i.ism, qiymat: l.length, birlik: "alloma", izoh: l.slice(0, 3).map(a => a.ism).join(", ") + (l.length > 3 ? " …" : ""), ismk: ISMLAR.indexOf(i), harf: i.ism[0] }; }).filter(r => r.qiymat) },
    { id: "mashhur", nom: "Vikipediya", ik: "globe", sar: "Vikipediyada eng batafsil yoritilgan allomalar", izoh: HAJM ? "Inglizcha Vikipediyadagi maqola hajmi bo'yicha — dunyo miqyosidagi mashhurlik ko'rsatkichi." : "Ma'lumot yuklanmoqda…",
      q: A.filter(x => hajm(x)).map(x => al(x, Math.round(hajm(x) / 1024), "KB")) },
    { id: "laqab", nom: "Laqablar", ik: "tag", sar: "Eng ko'p laqab va taxallusga ega allomalar", izoh: "Profilda kiritilgan laqab va taxalluslar soni.",
      q: A.map(x => al(x, (pr(x).laqab || []).length + (pr(x).taxallus || []).length, "ta", [...(pr(x).taxallus || []), ...(pr(x).laqab || [])].map(l => l[0]).slice(0, 3).join(" · "))).filter(r => r.qiymat) },
    { id: "kitob", nom: "Kitoblar", ik: "book-open", sar: "Eng ko'p asar yozgan allomalar", izoh: "Manbalarda (Vikipediya, Ziyouz, qomuslar) keltirilgan asarlar soni; ko'pchiligi taxminiy.",
      q: A.map(x => { const [n, iz] = asar(x); return al(x, n || 0, "asar", iz || (x.asar || "").replace(/,.*$/, "")); }).filter(r => r.qiymat) },
    { id: "shoir", nom: "Shoirlar", ik: "feather", sar: "Shoir va adiblar — asarlari soni bo'yicha", izoh: "Sohasi she'riyat, nasr, dramaturgiya yoki hajv bo'lgan ijodkorlar; asarlar soni manbalardan.",
      q: A.filter(x => /she'r|shoir|nasr|dramaturg|doston|adabiyot|hajv/i.test(x.soha)).map(x => { const [n, iz] = asar(x); return al(x, n || 0, "asar", iz || x.soha); }).filter(r => r.qiymat) },
    { id: "eski", nom: "Eng eski", ik: "history", sar: "Eng qadimgi allomalar", izoh: "Tug'ilgan yili bo'yicha (taxminiy sanalar ham hisobga olingan).", kichik: true,
      q: Y2.filter(o => o.tug).map(o => al(o.x, o.tug, o.taxm ? "-yil (taxm.)" : "-yil")) },
    { id: "yangi", nom: "Eng yangi", ik: "sparkles", sar: "Eng yosh avlod allomalari", izoh: "Eng keyin tug'ilganlar.",
      q: Y2.filter(o => o.tug).map(o => al(o.x, o.tug, "-yil")) },
    { id: "umr", nom: "Uzoq umr", ik: "sprout", sar: "Eng uzoq umr ko'rgan allomalar", izoh: "Tug'ilgan va vafot yillari ma'lum bo'lganlar.",
      q: Y2.filter(o => o.vaf && o.tug).map(o => al(o.x, o.vaf - o.tug, "yosh", `${o.taxm ? `taxm. ${o.tug}–${o.vaf}` : o.x.yil} · ${o.x.soha}`)) },
    { id: "til", nom: "Ko'p tilli", ik: "languages", sar: "Eng ko'p tilda ijod qilganlar", izoh: "Zullisonayn — bir necha tilda ijod qilgan allomalar.",
      q: A.map(x => al(x, tillar(x).length, "til", tillar(x).join(", "))).filter(r => r.qiymat > 1) },
    { id: "qomus", nom: "Qomusiy olimlar", ik: "lightbulb", sar: "Eng ko'p sohada ijod qilganlar", izoh: "Sohalari soni — qomusiy (ensiklopedik) bilim egalari.",
      q: A.map(x => al(x, sohalar(x).length, "soha", sohalar(x).slice(0, 5).join(", ") + (sohalar(x).length > 5 ? " …" : ""))).filter(r => r.qiymat > 1) },
    { id: "qahramon", nom: "Qahramonlar", ik: "users", sar: "Qahramonlarining laqablari eng ko'p asarlar", izoh: "Asardagi qahramonlarga berilgan laqablar soni.",
      q: Object.entries(window.ASAR_LAQAB || {}).map(([k, v]) => { const mu = (window.ASAR_MUALLIF || {})[k]; const a = (mu && A.find(x => x.ism === mu)) || A.find(x => norm(x.asar || "").includes(norm(k))); return { x: a, nom: k, qiymat: v.length, birlik: "laqab", izoh: (a ? a.ism : mu || "xalq og'zaki ijodi") + " · " + v.map(l => l[0]).slice(0, 3).join(", ") + (v.length > 3 ? " …" : ""), href: a ? `#alloma/${idx(a)}` : "", kitob: true, hajmsiz: true }; }) },
    { id: "maqol", nom: "Maqollar", ik: "message-circle", sar: "Eng batafsil izohlangan maqol va iboralar", izoh: "Ma'nosi, kelib chiqishi, misol, tarjimalar va muqobillardagi so'zlar soni bo'yicha.",
      q: MAQOLLAR.map((m, i) => ({ nom: m.matn, qiymat: ["manosi", "kelib", "misol", "en", "enIzoh", "enKelib", "ru", "turkiy"].map(k => [].concat(m[k] || []).join(" ")).join(" ").split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length, birlik: "so'z", izoh: m.manosi, maqol: i, harf: "“" })) }
  ].map(t => ({ ...t, q: [...t.q].sort((a, b) => (t.kichik ? a.qiymat - b.qiymat : b.qiymat - a.qiymat) || (b.x && !b.hajmsiz ? hajm(b.x) : 0) - (a.x && !a.hajmsiz ? hajm(a.x) : 0) || String(a.nom).localeCompare(b.nom)) }));
}
// O'rinlar: teng natija — teng o'rin (1, 2, 2, 4 …)
// O'rinlar ketma-ket; teng natijada Vikipediyadagi mashhurlik hal qiladi (hajm bo'lmasa — teng o'rin)
const orinlar = q => { let o = 0; return q.map((r, i) => (i && r.qiymat === q[i - 1].qiymat && !(r.x && !r.hajmsiz && hajm(r.x)) ? o : (o = i + 1))); };
const qiymatMatn = (r) => r.birlik.startsWith("-yil") ? `${r.qiymat}${r.birlik}` : `${Math.floor(r.qiymat)} ${r.birlik}`;
function reytingYuz(r) {
  if (r.x) return portret(r.x);
  return `<span class="portret rt-belgi${r.kitob ? " kitobli" : ""}">${r.kitob ? ikon("book-open") : esc(r.harf || r.nom[0])}</span>`;
}
const rtAttr = r => r.href ? `href="${r.href}"` : r.ismk !== undefined ? `role="button" tabindex="0" data-ismk="${r.ismk}"` : r.maqol !== undefined ? `role="button" tabindex="0" data-maqol="${r.maqol}"` : "";
function reytingRoyxat(t) {
  if (!t.q.length) return `<div class="rt-sar"><h2><i data-ik=${t.ik}></i> ${esc(t.sar)}</h2></div><div class="bo" style="margin-top:16px">${navigator.onLine ? "Vikipediyadan ma'lumot yuklanmoqda…" : "Bu reyting uchun internet kerak."}</div>`;
  const q = t.q.slice(0, 20), o = orinlar(q), max = Math.max(...q.map(r => r.qiymat)), min = Math.min(...q.map(r => r.qiymat));
  const ulush = r => t.kichik ? (max - r.qiymat) / Math.max(1, max - min) * 85 + 15 : r.qiymat / max * 100;
  const supa = [1, 0, 2].filter(i => q[i]).map(i => `<a class="rt-supa o${o[i]} j${i + 1}" ${rtAttr(q[i])}>
      <span class="rt-toj">${o[i] === 1 ? ikon("crown") : o[i]}</span>${o.filter(v => v === o[i]).length > 1 ? `<span class="rt-teng" title="Natijasi teng">teng</span>` : ""}${reytingYuz(q[i])}
      <b>${esc(q[i].nom)}</b><span class="rt-qiymat">${qiymatMatn(q[i])}</span><small>${esc(q[i].izoh)}</small>
      <span class="rt-pog"><em>${o[i]}</em></span></a>`).join("");
  return `<div class="rt-sar"><h2><i data-ik=${t.ik}></i> ${esc(t.sar)}</h2><p class="muted">${esc(t.izoh)} · ${t.q.length} ta ishtirokchi${HAJM && t.id !== "mashhur" && t.q[0]?.x && !t.q[0].hajmsiz ? " · teng natijada Vikipediyadagi mashhurlik hal qiladi" : ""}</p></div>
    <div class="rt-shohsupa">${supa}</div>
    <ol class="rt-royxat">${q.slice(3).map((r, j) => `<li style="--i:${j}"><a ${rtAttr(r)}>
      <span class="rt-o">${o[j + 3]}</span>${reytingYuz(r)}<span class="rt-nom"><b>${esc(r.nom)}</b><small>${esc(r.izoh)}</small></span>
      <span class="rt-bar"><i style="--w:${ulush(r).toFixed(1)}%"></i></span><span class="rt-q">${qiymatMatn(r)}</span></a></li>`).join("")}</ol>
    ${t.q.length > 20 ? `<p class="muted rt-pastki">Eng yaxshi 20 tasi ko'rsatildi (jami ${t.q.length} ta).</p>` : ""}`;
}
function reytingSahifa(tur) {
  const T = reytingTurlari(), t = T.find(x => x.id === tur) || T[0];
  ilova.innerHTML = `<div class="sahifa reyting"><header class="sahifa-bosh" style="--fon:url('fon/allomalar.jpg')">${fonImzo("allomalar")}<h1 class="sar"><i data-ik=trophy></i> Reyting</h1><p class="ostsar">${T.length} xil reyting: ismlar, laqablar, kitoblar, shoirlar, eng eski va eng yangi allomalar va boshqalar. Ishtirokchi ustiga bosing — profili ochiladi.</p></header>
    <nav class="rt-tablar" role="tablist">${T.map(x => `<button role="tab" data-rt="${x.id}" class="${x === t ? "on" : ""}" aria-selected="${x === t}"><i data-ik=${x.ik}></i> ${esc(x.nom)}</button>`).join("")}</nav>
    <div id="rt-joy">${reytingRoyxat(t)}</div></div>`;
  if (!HAJM) hajmlarniYukla().then(() => { const b = document.querySelector("[data-rt].on"); if (b && $("rt-joy")) $("rt-joy").innerHTML = reytingRoyxat(reytingTurlari().find(x => x.id === b.dataset.rt)); }).catch(() => {});
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-rt]"); if (!b) return;
  const T = reytingTurlari(), t = T.find(x => x.id === b.dataset.rt);
  document.querySelectorAll("[data-rt]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b); });
  const joy = $("rt-joy"); joy.classList.remove("almash"); void joy.offsetWidth; joy.classList.add("almash");
  joy.innerHTML = reytingRoyxat(t); history.replaceState(null, "", "#reyting/" + t.id);
  b.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
});

function marshrut() {
  const h = location.hash.slice(1) || "bosh";
  const m = h.match(/^alloma\/(\d+)$/), rm = h.match(/^reyting(?:\/(\w+))?$/);
  const bolim = m ? "allomalar" : rm ? "reyting" : ["bosh", "allomalar", "ismlar", "maqollar", "haqida", "statistika"].includes(h) ? h : "bosh";
  for (const a of document.querySelectorAll("#nav a")) a.classList.toggle("on", a.dataset.s === bolim);
  $("lb").hidden = true;
  if (!m && bolim !== oldingiBolim && bolim !== "allomalar" && !holat.saqla) holat = { davr: "", q: "" };
  delete holat.saqla;
  oldingiBolim = m ? "profil" : bolim;
  const chiz = () => {
    if (m) profilSahifa(+m[1]);
    else if (bolim === "bosh") boshSahifa();
    else if (bolim === "haqida") haqidaSahifa();
    else if (bolim === "statistika") statistikaSahifa();
    else if (rm) reytingSahifa(rm[1]);
    else royxatSahifa(bolim);
    scrollTo({ top: 0 });
    document.title = (m ? ALLOMALAR[+m[1]]?.ism + " — " : bolim !== "bosh" ? (MENYU.find(x => x[0] === bolim)?.[1] || "Statistika") + " — " : "") + "Alloma";
  };
  if (document.startViewTransition) { const vt = document.startViewTransition(chiz); vt.ready.catch(() => {}); vt.finished.catch(() => {}); } else chiz();
}
addEventListener("hashchange", marshrut);
marshrut();
portretlarniYukla();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});

// ================= Ustozga syurpriz =================
(() => {
  const qator = document.querySelector(".f-ustoz");
  if (!qator) return;
  qator.setAttribute("role", "button");
  qator.setAttribute("tabindex", "0");
  qator.title = "Bosing — kichik syurpriz";
  const HARFLAR = "A B D E F G H I J K L M N O P Q R S T U V X Y Z Oʻ Gʻ Sh Ch a b d e f g h i j k l m n o p q r s t u v x y z".split(" ");
  const MAQOLLAR = [
    "Ustoz — otangdek ulug'",
    "Ustozing — ikkinchi otang",
    "Ustoz ko'rgan shogird — yo'l ko'rgan yo'lovchi",
    "Ilm — aql chirog'i, ustoz — uning yoquvchisi",
    "Bir harf o'rgatganning haqi — ming yil xizmat",
  ];
  const RAHMAT_KEY = "alloma-ustoz-rahmat";

  // O'zim chizgan naqshlar (offline ishlaydi, litsenziya muammosi yo'q)
  const lola = `<svg viewBox="0 0 64 64" aria-hidden="true"><defs>
      <linearGradient id="uoL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7aa2"/><stop offset="1" stop-color="#c2185b"/></linearGradient>
      <linearGradient id="uoB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7bd389"/><stop offset="1" stop-color="#2e7d4f"/></linearGradient></defs>
    <path d="M32 60V30" stroke="url(#uoB)" stroke-width="3" stroke-linecap="round"/>
    <path d="M32 50c-9-1-15-8-16-16 8 1 14 7 16 16z" fill="url(#uoB)"/>
    <path d="M32 46c8-2 13-8 14-15-7 1-12 7-14 15z" fill="url(#uoB)" opacity=".85"/>
    <path d="M32 32c-9 0-14-7-14-17l7 5 7-12 7 12 7-5c0 10-5 17-14 17z" fill="url(#uoL)"/>
    <path d="M32 32c-4 0-6-6-6-13l6-11 6 11c0 7-2 13-6 13z" fill="#fff" opacity=".18"/></svg>`;
  const burchak = `<svg viewBox="0 0 80 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
    <path d="M4 76V20Q4 4 20 4h56"/><path d="M12 76V26Q12 12 26 12h50" opacity=".55"/>
    <path d="M22 22c10 0 16 6 16 16-10 0-16-6-16-16z"/><path d="M22 22c4 8 10 12 16 16" opacity=".6"/>
    <circle cx="22" cy="22" r="3.2" fill="currentColor"/>
    <path d="M44 12c4 3 8 3 12 0M12 44c3 4 3 8 0 12" opacity=".7"/></g></svg>`;
  const yulduz = `<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2">
    <rect x="45" y="45" width="110" height="110"/><rect x="45" y="45" width="110" height="110" transform="rotate(45 100 100)"/>
    <circle cx="100" cy="100" r="78"/><circle cx="100" cy="100" r="40"/>
    <rect x="72" y="72" width="56" height="56" transform="rotate(22.5 100 100)"/><rect x="72" y="72" width="56" height="56" transform="rotate(67.5 100 100)"/></g></svg>`;

  const och = () => {
    if (document.querySelector(".ustoz-oyna")) return;
    const kam = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const navoiy = ALLOMALAR.find(a => a.ism === "Alisher Navoiy");
    const rahmat = +localStorage.getItem(RAHMAT_KEY) || 0;
    const o = document.createElement("div");
    o.className = "ustoz-oyna";
    o.innerHTML = `<div class="uo-orqa" aria-hidden="true"><span class="uo-yulduz">${yulduz}</span></div>
      <div class="uo-harflar" aria-hidden="true"></div>
      <div class="uo-karta" role="dialog" aria-modal="true" aria-labelledby="uo-sar">
        <span class="uo-bur b1">${burchak}</span><span class="uo-bur b2">${burchak}</span><span class="uo-bur b3">${burchak}</span><span class="uo-bur b4">${burchak}</span>
        <button class="uo-yop" aria-label="Yopish"><i data-ik=x></i></button>
        <div class="uo-medal" title="Lolani bosing"><span class="uo-medal-naqsh">${yulduz}</span><span class="uo-lola">${lola}</span></div>
        <div class="uo-lenta"><span>Ustozimga</span></div>
        <small class="uo-kasb"><i data-ik=book-open></i> Ona tili va adabiyot o'qituvchisi</small>
        <h2 id="uo-sar">Nasiba Imamnazarova</h2>
        <svg class="uo-chiziq" viewBox="0 0 300 16" aria-hidden="true"><path d="M4 10 C 60 2, 110 14, 150 8 S 240 2, 296 9" /></svg>

        <div class="uo-fazilat">
          <div><i data-ik=book-open></i><b>Bilim</b><span>Har bir so'zning qadrini o'rgatgan</span></div>
          <div><i data-ik=heart></i><b>Mehr</b><span>Har bir shogirdga e'tibor bergan</span></div>
          <div><i data-ik=feather></i><b>Ilhom</b><span>Adabiyotga muhabbat uyg'otgan</span></div>
        </div>

        <figure class="uo-bayt">
          <div class="uo-navoiy">${navoiy ? portret(navoiy) : ""}</div>
          <blockquote><i data-ik=quote></i>Haq yo'linda kim senga bir harf o'qitmish ranj ila,<br>Aylamak bo'lmas ado oning haqin yuz ganj ila.</blockquote>
          <figcaption>Alisher Navoiy</figcaption>
          <button class="uo-nusxa" title="Baytni nusxalash" aria-label="Baytni nusxalash"><i data-ik=copy></i></button>
        </figure>

        <p class="uo-matn">Har bir harfni, har bir so'zning qadrini o'rgatganingiz uchun rahmat. Bu saytdagi har bir alloma, har bir maqol — sizning darslaringizdan unib chiqqan bir nihol.</p>

        <div class="uo-maqol" aria-live="polite"><span>«${MAQOLLAR[0]}»</span></div>
        <div class="uo-nuqtalar">${MAQOLLAR.map((_, i) => `<button data-uo-m="${i}" class="${i ? "" : "on"}" aria-label="${i + 1}-maqol"><i></i></button>`).join("")}</div>

        <div class="uo-past">
          <button class="uo-rahmat" title="Ustozga rahmat ayting — sanoq shu qurilmada saqlanadi"><i data-ik=heart></i> Rahmat aytish <em>${rahmat || ""}</em></button>
          <div class="uo-imzo"><small>Shogirdingiz</small>
            <span class="uo-ism" aria-label="Oybek">${[..."Oybek"].map((h, i) => `<span style="--i:${i}" aria-hidden="true">${h}</span>`).join("")}</span>
            <svg class="uo-ism-chiziq" viewBox="0 0 120 12" aria-hidden="true"><path d="M4 8c20-6 40 4 60-1s34-5 52 1"/></svg></div>
          <div class="uo-muhr" aria-hidden="true" title="Muhrni bosing"><svg viewBox="0 0 100 100"><defs><path id="uoDoira" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0"/></defs>
            <text textLength="222" lengthAdjust="spacing"><textPath href="#uoDoira">USTOZ · MURABBIY · USTOZ · MURABBIY ·</textPath></text></svg><b>N.I.</b></div>
        </div>
      </div>`;
    document.body.appendChild(o);
    const r = qator.getBoundingClientRect();
    o.style.setProperty("--x", (r.left + r.width / 2) + "px");
    o.style.setProperty("--y", (r.top + r.height / 2) + "px");

    if (!kam) {
      const joy = o.querySelector(".uo-harflar");
      for (let i = 0; i < 46; i++) {
        const h = document.createElement("span");
        if (i % 6 === 0) { h.innerHTML = lola; h.className = "gul"; }
        else if (i % 5 === 0) { h.textContent = "✦"; h.className = "uchqun"; }
        else h.textContent = HARFLAR[Math.floor(Math.random() * HARFLAR.length)];
        h.style.left = Math.random() * 100 + "%";
        h.style.fontSize = (14 + Math.random() * 26) + "px";
        h.style.animationDelay = (Math.random() * 3) + "s";
        h.style.animationDuration = (5 + Math.random() * 5) + "s";
        h.style.setProperty("--siljish", (Math.random() * 140 - 70) + "px");
        joy.appendChild(h);
      }
    }

    // Maqollar almashib turadi
    let mi = 0;
    const maqolEl = o.querySelector(".uo-maqol span");
    const korsat = i => {
      mi = (i + MAQOLLAR.length) % MAQOLLAR.length;
      maqolEl.classList.add("ket");
      setTimeout(() => { maqolEl.textContent = `«${MAQOLLAR[mi]}»`; maqolEl.classList.remove("ket"); }, 280);
      o.querySelectorAll("[data-uo-m]").forEach((b, j) => { b.classList.remove("on"); if (j === mi) { void b.offsetWidth; b.classList.add("on"); } });
    };
    let taymer = kam ? 0 : setInterval(() => korsat(mi + 1), 4200);

    // Rahmat tugmasi — yurakchalar otilib chiqadi
    const rBtn = o.querySelector(".uo-rahmat");
    rBtn.addEventListener("click", () => {
      const n = (+localStorage.getItem(RAHMAT_KEY) || 0) + 1;
      localStorage.setItem(RAHMAT_KEY, n);
      rBtn.querySelector("em").textContent = n;
      rBtn.classList.remove("urildi"); void rBtn.offsetWidth; rBtn.classList.add("urildi");
      const BOSQICH = { 1: "Birinchi rahmat — eng qadrlisi", 5: "5 marta rahmat! Ustozingiz faxrlanadi", 10: "10 ta rahmat — chin shogird!", 25: "25 ta rahmat — mehringiz cheksiz", 50: "50 ta! Bu — ustozga munosib hurmat", 100: "100 ta rahmat! Haqiqiy minnatdor shogird" };
      if (BOSQICH[n]) xabar(BOSQICH[n], "heart");
      navigator.vibrate?.(n in BOSQICH ? [20, 40, 20] : 12);
      if (kam) return;
      const b = rBtn.getBoundingClientRect();
      for (let i = 0; i < 14; i++) {
        const y = document.createElement("span");
        y.className = "uo-yurak";
        y.textContent = ["❤", "🌷", "✦"][i % 3];
        y.style.left = b.left + b.width / 2 + "px";
        y.style.top = b.top + b.height / 2 + "px";
        const bur = Math.random() * Math.PI * 2, mas = 50 + Math.random() * 90;
        y.style.setProperty("--dx", Math.cos(bur) * mas + "px");
        y.style.setProperty("--dy", Math.sin(bur) * mas - 60 + "px");
        o.appendChild(y);
        setTimeout(() => y.remove(), 1200);
      }
    });

    // Orqadagi sahifa aylanmasin
    document.documentElement.classList.add("uo-qulf");

    // Maqollar: sichqoncha ustida — pauza, telefonda — surish
    const qayta = () => { clearInterval(taymer); if (!kam) taymer = setInterval(() => korsat(mi + 1), 4200); o.classList.remove("pauza"); };
    const mBlok = o.querySelector(".uo-maqol");
    mBlok.addEventListener("mouseenter", () => { clearInterval(taymer); o.classList.add("pauza"); });
    mBlok.addEventListener("mouseleave", qayta);
    let sx = null;
    mBlok.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
    mBlok.addEventListener("touchend", e => { if (sx === null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 40) { korsat(mi + (d < 0 ? 1 : -1)); qayta(); } });

    // Kartaning yengil 3D egilishi va nur aksi (faqat sichqoncha bilan)
    const karta = o.querySelector(".uo-karta");
    if (!kam && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      karta.addEventListener("pointermove", e => {
        const b = karta.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
        karta.style.setProperty("--rx", ((0.5 - py) * 5).toFixed(2) + "deg");
        karta.style.setProperty("--ry", ((px - 0.5) * 6).toFixed(2) + "deg");
        karta.style.setProperty("--nx", (px * 100).toFixed(1) + "%");
        karta.style.setProperty("--ny", (py * 100).toFixed(1) + "%");
      });
      karta.addEventListener("pointerleave", () => { karta.style.setProperty("--rx", "0deg"); karta.style.setProperty("--ry", "0deg"); });
    }

    o.querySelector(".uo-nusxa").addEventListener("click", () =>
      nusxala("Haq yo'linda kim senga bir harf o'qitmish ranj ila,\nAylamak bo'lmas ado oning haqin yuz ganj ila.\n— Alisher Navoiy", "Bayt nusxalandi"));
    o.querySelector(".uo-muhr").addEventListener("click", e => {
      const m = e.currentTarget; m.classList.remove("bos"); void m.offsetWidth; m.classList.add("bos");
      navigator.vibrate?.(15);
    });
    // Telefonda «orqaga» tugmasi oynani yopsin
    history.pushState({ ustoz: 1 }, "");
    const orqaga = () => yop(true);
    addEventListener("popstate", orqaga);

    // Lola gullaydi
    o.querySelector(".uo-medal").addEventListener("click", e => {
      const m = e.currentTarget; m.classList.remove("gulla"); void m.offsetWidth; m.classList.add("gulla");
    });

    requestAnimationFrame(() => o.classList.add("ochiq"));
    setTimeout(() => o.classList.add("tayyor"), 700);
    const yop = (tarixdan) => {
      if (o.classList.contains("yopilmoqda")) return;
      removeEventListener("popstate", orqaga);
      if (tarixdan !== true && history.state?.ustoz) history.back();
      clearInterval(taymer);
      document.documentElement.classList.remove("uo-qulf");
      o.classList.remove("ochiq"); o.classList.add("yopilmoqda");
      setTimeout(() => o.remove(), 450);
      removeEventListener("keydown", tugma);
      qator.focus({ preventScroll: true });
    };
    const tugma = e => {
      if (e.key === "Escape") yop();
      else if (e.key === "Tab") {
        const f = [...karta.querySelectorAll("button")]; const bir = f[0], ox = f[f.length - 1];
        if (e.shiftKey && document.activeElement === bir) { e.preventDefault(); ox.focus(); }
        else if (!e.shiftKey && document.activeElement === ox) { e.preventDefault(); bir.focus(); }
        else if (!karta.contains(document.activeElement)) { e.preventDefault(); bir.focus(); }
      }
      else if (e.key === "ArrowRight") { korsat(mi + 1); qayta(); }
      else if (e.key === "ArrowLeft") { korsat(mi - 1); qayta(); }
    };
    addEventListener("keydown", tugma);
    o.addEventListener("click", e => {
      const m = e.target.closest("[data-uo-m]");
      if (m) { korsat(+m.dataset.uoM); qayta(); return; }
      if (e.target === o || e.target.classList.contains("uo-orqa") || e.target.closest(".uo-yop")) yop();
    });
    o.querySelector(".uo-yop").focus({ preventScroll: true });
  };
  qator.addEventListener("click", och);
  let yozuv = "";
  addEventListener("keydown", e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.target.closest?.("input, textarea, [contenteditable]")) return;
    yozuv = (yozuv + e.key.toLowerCase()).slice(-5);
    if (yozuv === "ustoz") { yozuv = ""; och(); }
  });
  qator.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); och(); } });
})();
