/* Faith App on the web (faithin.co/faith-app): the iPhone app's screens rebuilt one by one, same look and words.
   Home, Bible (Khmer 1954 through faithin.co's Bible service + English BSB), Learn (Bible quiz) and Me.
   Every word comes in Khmer and English: T("ខ្មែរ", "English"). */
(function () {
  "use strict";

  // ---------- Settings and progress kept on this phone ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem("fa." + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("fa." + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const S = {
    lang: store.get("lang", "km"),
    version: store.get("version", "khov+bsb"),
    size: store.get("size", 20),
    roundLength: store.get("roundLength", 10),
    timer: store.get("timer", 20),
    dailyGoal: store.get("dailyGoal", 10),
    name: store.get("name", ""),
  };
  const T = (km, en) => (S.lang === "km" ? km : en);
  const KD = "០១២៣៤៥៦៧៨៩";
  const kh = (n) => (S.lang === "km" ? String(n).replace(/[0-9]/g, (d) => KD[d]) : String(n));
  const khCount = (n) => kh(Number(n).toLocaleString("en-US"));
  const toLatin = (s) => String(s).replace(/[០-៩]/g, (c) => KD.indexOf(c));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const NB = "\u00a0";
  const $app = document.getElementById("app");
  const $tabs = document.getElementById("tabs");

  // ---------- Icons (drawn to look like the app's symbols) ----------
  const ST = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    house: '<path d="M12 2.8a1.3 1.3 0 0 1 .85.32l9 7.6a1 1 0 0 1-1.3 1.53L19.5 11.3V20a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-4v6H6A1.5 1.5 0 0 1 4.5 20v-8.7l-1.05.95a1 1 0 0 1-1.3-1.53l9-7.6A1.3 1.3 0 0 1 12 2.8z"/>',
    bookClosed: '<path d="M6.6 2.2h11.2a2 2 0 0 1 2 2v13.4a.9.9 0 0 1-.9.9H7a1.4 1.4 0 0 0 0 2.8h12a.85.85 0 0 1 0 1.7H7a3.1 3.1 0 0 1-3.1-3.1V4.9a2.7 2.7 0 0 1 2.7-2.7z"/>',
    people: '<circle cx="12" cy="7" r="3.3"/><circle cx="4.9" cy="8.6" r="2.5"/><circle cx="19.1" cy="8.6" r="2.5"/><path d="M6.4 19.2c0-3.3 2.5-5.6 5.6-5.6s5.6 2.3 5.6 5.6c0 .5-.4.8-.8.8H7.2a.8.8 0 0 1-.8-.8z"/><path d="M.6 18.4c0-2.6 1.9-4.5 4.3-4.5.9 0 1.7.2 2.4.7a7.6 7.6 0 0 0-1.9 4.9v.2H1.4a.8.8 0 0 1-.8-.8zM23.4 18.4c0-2.6-1.9-4.5-4.3-4.5-.9 0-1.7.2-2.4.7a7.6 7.6 0 0 1 1.9 4.9v.2h4a.8.8 0 0 0 .8-.8z"/>',
    gradcap: '<path d="M12 3.2 1.2 8.6 12 14l8.6-4.3v5.9a.9.9 0 0 0 1.8 0V8.6z"/><path d="M5.3 12.2v4.1c0 1.7 3 3.5 6.7 3.5s6.7-1.8 6.7-3.5v-4.1L12 15.6z"/>',
    person: '<path fill-rule="evenodd" d="M12 1.8a10.2 10.2 0 1 1 0 20.4 10.2 10.2 0 0 1 0-20.4zm0 4.4a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4zm0 9c-2.9 0-5.3 1.3-6.6 3.2A8.4 8.4 0 0 0 12 20.6a8.4 8.4 0 0 0 6.6-2.2c-1.3-1.9-3.7-3.2-6.6-3.2z"/>',
    search: '<g ' + ST + '><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></g>',
    bookOpen: '<path d="M1.8 5.4c2.6-1.6 5.7-1.8 9.3-.3v15c-3.4-1.4-6.4-1.3-9.3.1zM22.2 5.4c-2.6-1.6-5.7-1.8-9.3-.3v15c3.4-1.4 6.4-1.3 9.3.1z"/>',
    bookLine: '<g ' + ST + ' stroke-width="1.9"><path d="M2.5 5.5c2.6-1.5 5.6-1.6 9.5 0v14c-3.9-1.6-6.9-1.5-9.5 0z"/><path d="M21.5 5.5c-2.6-1.5-5.6-1.6-9.5 0v14c3.9-1.6 6.9-1.5 9.5 0z"/></g>',
    bookClosedLine: '<g ' + ST + ' stroke-width="1.9"><path d="M5 19.5V5a2.2 2.2 0 0 1 2.2-2.2H19v14.2H7.2A2.2 2.2 0 0 0 5 19.2a2.2 2.2 0 0 0 2.2 2.2H19"/></g>',
    calendar: '<path fill-rule="evenodd" d="M7.2 1.8a1 1 0 0 1 1 1v1h7.6v-1a1 1 0 1 1 2 0v1h.7A2.7 2.7 0 0 1 21.2 6.5v12A2.7 2.7 0 0 1 18.5 21.2h-13A2.7 2.7 0 0 1 2.8 18.5v-12A2.7 2.7 0 0 1 5.5 3.8h.7v-1a1 1 0 0 1 1-1zM4.8 9.4v9.1c0 .4.3.7.7.7h13c.4 0 .7-.3.7-.7V9.4z"/><rect x="6.6" y="11.4" width="2.6" height="2.4" rx=".5"/><rect x="10.7" y="11.4" width="2.6" height="2.4" rx=".5"/><rect x="14.8" y="11.4" width="2.6" height="2.4" rx=".5"/><rect x="6.6" y="15.2" width="2.6" height="2.4" rx=".5"/><rect x="10.7" y="15.2" width="2.6" height="2.4" rx=".5"/>',
    bookPages: '<path fill-rule="evenodd" d="M6.3 2h8.6l4.8 4.8v13A2.2 2.2 0 0 1 17.5 22h-11.2a2.2 2.2 0 0 1-2.2-2.2V4.2A2.2 2.2 0 0 1 6.3 2zm1.7 9v1.6h8V11zm0 3.4V16h8v-1.6zm0-6.8v1.6h5V7.6z"/>',
    cup: '<path d="M3.6 5.6h13.6v5.6a5.8 5.8 0 0 1-5.8 5.8H9.4a5.8 5.8 0 0 1-5.8-5.8z"/><path d="M17 7h1.3a3 3 0 0 1 0 6h-1.9l.5-1.8h1.4a1.2 1.2 0 0 0 0-2.4H17z"/><path d="M2.4 18.6h17.2c.3 0 .5.2.4.5A2.4 2.4 0 0 1 17.7 21H4.3A2.4 2.4 0 0 1 2 19.1c-.1-.3.1-.5.4-.5z"/>',
    flame: '<path d="M12.3 1.8c.5 3.2-1.4 4.9-2.9 6.6C7.9 10.1 6.8 11.7 6.8 14a5.2 5.2 0 0 0 10.4 0c0-2.4-1.2-3.8-2.1-4.9-.2 1.4-.9 2.3-1.9 2.7.4-3.8-.3-7.3-.9-10z"/>',
    chev: '<path ' + ST + ' stroke-width="2.6" d="m9 5 7 7-7 7"/>',
    chevLeft: '<path ' + ST + ' stroke-width="2.6" d="m15 5-7 7 7 7"/>',
    chevDown: '<path ' + ST + ' stroke-width="2.6" d="m5 9 7 7 7-7"/>',
    checkCircle: '<path fill-rule="evenodd" d="M12 1.8a10.2 10.2 0 1 1 0 20.4 10.2 10.2 0 0 1 0-20.4zm4.6 6.4a1 1 0 0 0-1.4 0l-4.4 4.6-1.9-1.9a1 1 0 0 0-1.4 1.4l2.6 2.6a1 1 0 0 0 1.4 0l5.1-5.3a1 1 0 0 0 0-1.4z"/>',
    xCircle: '<path fill-rule="evenodd" d="M12 1.8a10.2 10.2 0 1 1 0 20.4 10.2 10.2 0 0 1 0-20.4zM8.9 7.5a1 1 0 0 0-1.4 1.4L10.6 12l-3.1 3.1a1 1 0 1 0 1.4 1.4l3.1-3.1 3.1 3.1a1 1 0 0 0 1.4-1.4L13.4 12l3.1-3.1a1 1 0 0 0-1.4-1.4L12 10.6z"/>',
    qBubble: '<path fill-rule="evenodd" d="M4.5 2.5h15a2.5 2.5 0 0 1 2.5 2.5v10a2.5 2.5 0 0 1-2.5 2.5h-6.6l-5.3 4a.6.6 0 0 1-1-.5v-3.5H4.5A2.5 2.5 0 0 1 2 15V5a2.5 2.5 0 0 1 2.5-2.5zM12 5.3c-2 0-3.4 1.2-3.5 3h2c.1-.8.6-1.2 1.5-1.2.8 0 1.4.5 1.4 1.2s-.4 1-1.1 1.5c-.9.6-1.3 1.2-1.3 2.3v.5h1.9v-.4c0-.7.3-1 1.1-1.6.9-.6 1.5-1.3 1.5-2.5 0-1.7-1.4-2.8-3.5-2.8zM11 13.4v2h2v-2z"/>',
    check: '<path ' + ST + ' stroke-width="3" d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrowRight: '<path ' + ST + ' stroke-width="2.4" d="M4.5 12h14.5M13 6l6 6-6 6"/>',
    map: '<path d="M2.5 5.8 8.4 3.5v15.2l-5 2a.7.7 0 0 1-.9-.6zM9.9 3.5l4.2 1.8v15.2l-4.2-1.8zM15.6 5.3l5-2a.7.7 0 0 1 .9.6v14.3l-5.9 2.3z"/>',
    bolt: '<path d="M13.6 1.8 4.4 13.4a.6.6 0 0 0 .5 1h5.8L9.5 22.1a.3.3 0 0 0 .5.2l9.6-11.7a.6.6 0 0 0-.5-1h-5.9l1-7.5a.3.3 0 0 0-.6-.3z"/>',
    ccw: '<g ' + ST + ' stroke-width="2.4"><path d="M4.6 10.2A7.8 7.8 0 1 1 4.5 14"/><path d="M3.8 4.6v5.6h5.6"/></g>',
    bookmark: '<path d="M6.8 2.5h10.4A1.3 1.3 0 0 1 18.5 3.8v17.1c0 .5-.6.8-1 .5L12 17.3l-5.5 4.1c-.4.3-1 0-1-.5V3.8a1.3 1.3 0 0 1 1.3-1.3z"/>',
    bookmarkLine: '<path ' + ST + ' d="M6.8 3h10.4c.4 0 .8.4.8.8v16.6L12 16.2l-6 4.2V3.8c0-.4.4-.8.8-.8z"/>',
    scroll: '<path d="M7.2 2.6h10.6a2.7 2.7 0 0 1 2.7 2.7v1.6h-3.1v12a2.7 2.7 0 0 1-2.7 2.7H6.1a2.7 2.7 0 0 1-2.6-2.7v-1.7h3V5.3a2.7 2.7 0 0 1 .7-2.7z"/>',
    gamepad: '<path fill-rule="evenodd" d="M7.3 6.5h9.4a5 5 0 0 1 4.9 4.1l1 5.4a2.6 2.6 0 0 1-4.5 2.2l-2.3-2.5H8.2l-2.3 2.5a2.6 2.6 0 0 1-4.5-2.2l1-5.4a5 5 0 0 1 4.9-4.1zm-.7 3.1v1.6H5v1.6h1.6v1.6h1.6v-1.6h1.6v-1.6H8.2V9.6zm9.6.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-1.9 2.1a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',
    x: '<path ' + ST + ' stroke-width="2.5" d="M6 6l12 12M18 6 6 18"/>',
    star: '<path d="M12 2.2l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 16.9l-5.9 3.2 1.3-6.5L2.5 9l6.6-.8z"/>',
    starLine: '<path ' + ST + ' stroke-width="1.8" d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.2 6L12 16.5l-5.5 2.9 1.2-6-4.5-4.2 6.1-.8z"/>',
    clock: '<g ' + ST + '><circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/></g>',
    clockFill: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 4a1 1 0 0 0-1 1v5.3c0 .3.2.7.5.8l3.3 2a1 1 0 1 0 1-1.7L13 11.7V7a1 1 0 0 0-1-1z"/>',
    half: '<circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 3.4a8.6 8.6 0 0 0 0 17.2z"/>',
    timer: '<g ' + ST + '><circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.5V9.5M10 2.5h4M18.5 6.5l1.5-1.5"/></g>',
    share: '<g ' + ST + '><path d="M12 14V3M8 7l4-4 4 4"/><path d="M8.5 10.5H6.8A1.8 1.8 0 0 0 5 12.3v7A1.8 1.8 0 0 0 6.8 21h10.4a1.8 1.8 0 0 0 1.8-1.7v-7a1.8 1.8 0 0 0-1.8-1.8h-1.7"/></g>',
    shareCircle: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 3.8-3.4 3.4 1.1 1.1 1.5-1.5v6h1.6v-6l1.5 1.5 1.1-1.1zm-4.3 6.7v4.2c0 .9.7 1.5 1.5 1.5h5.6c.8 0 1.5-.6 1.5-1.5v-4.2h-1.6v4.1H9.3v-4.1z"/>',
    speaker: '<path d="M3 9h3.6L11.3 5c.5-.4 1.2-.1 1.2.6v12.8c0 .7-.7 1-1.2.6L6.6 15H3a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z"/><path ' + ST + ' stroke-width="2" d="M15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.6a7.8 7.8 0 0 1 0 10.8"/>',
    bell: '<g ' + ST + ' stroke-width="2"><path d="M6 16.5V10a6 6 0 1 1 12 0v6.5l1.5 2H4.5z"/><path d="M10 21h4"/></g>',
    plus: '<path ' + ST + ' stroke-width="2.6" d="M12 4.5v15M4.5 12h15"/>',
    camera: '<path fill-rule="evenodd" d="M9 3.5h6l1.6 2.3h2.9A2.5 2.5 0 0 1 22 8.3v10.2a2.5 2.5 0 0 1-2.5 2.5h-15A2.5 2.5 0 0 1 2 18.5V8.3a2.5 2.5 0 0 1 2.5-2.5h2.9zm3 5a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2z"/>',
    pencil: '<path d="M16.6 2.9a2 2 0 0 1 2.8 0l1.7 1.7a2 2 0 0 1 0 2.8L9 19.5l-5.4 1.4a.4.4 0 0 1-.5-.5L4.5 15z"/>',
    pie: '<path d="M11 2.6v9.9l7 7A9.9 9.9 0 1 1 11 2.6z"/><path d="M13 2.6a9.9 9.9 0 0 1 8.4 8.4H13z"/><path d="M13 13h8.4a9.9 9.9 0 0 1-2 4.9z"/>',
    note: '<path fill-rule="evenodd" d="M5.5 2.5h13A2.5 2.5 0 0 1 21 5v14a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 19V5a2.5 2.5 0 0 1 2.5-2.5zM7 7.5V9h10V7.5zm0 3.8v1.5h10v-1.5zm0 3.7v1.5h6.5V15z"/>',
    headphones: '<g ' + ST + ' stroke-width="2"><path d="M3.5 17v-4.5a8.5 8.5 0 0 1 17 0V17"/><rect x="3.5" y="13.5" width="4" height="7" rx="1.8" fill="currentColor"/><rect x="16.5" y="13.5" width="4" height="7" rx="1.8" fill="currentColor"/></g>',
    more: '<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
    target: '<g ' + ST + ' stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/></g><circle cx="12" cy="12" r="1.6"/>',
    qCircle: '<path fill-rule="evenodd" d="M12 1.8a10.2 10.2 0 1 1 0 20.4 10.2 10.2 0 0 1 0-20.4zm0 4c-2.1 0-3.6 1.3-3.7 3.2h2.1c.1-.9.7-1.4 1.6-1.4.9 0 1.5.6 1.5 1.3 0 .8-.4 1.1-1.2 1.6-1 .6-1.4 1.3-1.4 2.4v.5h2v-.4c0-.8.3-1.1 1.2-1.7 1-.6 1.6-1.4 1.6-2.6 0-1.8-1.5-2.9-3.7-2.9zM11 15.3v2.1h2.1v-2.1z"/>',
    seal: '<path fill-rule="evenodd" d="M12 1.5l2.5 1.9 3.1-.2.9 3 2.6 1.7-1 3 1 3-2.6 1.7-.9 3-3.1-.2L12 22.5l-2.5-1.9-3.1.2-.9-3-2.6-1.7 1-3-1-3 2.6-1.7.9-3 3.1.2zm3.8 7.1a.9.9 0 0 0-1.3 0l-3.6 3.8-1.6-1.6a.9.9 0 1 0-1.3 1.3l2.3 2.3c.4.4.9.4 1.3 0l4.2-4.4a.9.9 0 0 0 0-1.4z"/>',
    stack: '<path d="M5 6.5h14a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V8A1.5 1.5 0 0 1 5 6.5zM6 3.5h12v1.6H6z"/>',
    info: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1 8v7h2v-7zm1-4a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 12 6z"/>',
    books: '<rect x="3" y="3.5" width="4.6" height="17" rx="1.2"/><rect x="9.2" y="3.5" width="4.6" height="17" rx="1.2"/><path d="m15.6 5.2 4.3-1.1c.6-.1 1.1.2 1.3.8l3 14.2c.1.6-.2 1.1-.8 1.3l-4.3 1.1z" transform="translate(-1.4 0)"/>',
    cross: '<path d="M10.2 2h3.6v5.4h5.2V11h-5.2v11h-3.6V11H5V7.4h5.2z"/>',
    walk: '<circle cx="13.5" cy="4" r="2.2"/><path d="M11.2 7.4c1.4-.6 2.6-.2 3.3 1l1.5 2.8 2.6 1.1-.8 1.8-3.2-1.3-.8-1.4-1 3.6 2.7 2.8.8 4.7-2 .3-.7-3.9-2.9-2.6-1.4 3.6-3.4 2.7-1.2-1.6 3-2.4 2.4-6.8-1.5.8-.8 2.7-1.9-.6 1-3.6z"/>',
    music: '<path d="M18.5 2.5v12.3a3.2 3.2 0 1 1-2-2.9V6.7l-7 1.6v9.4a3.2 3.2 0 1 1-2-2.9V5.1z"/>',
    envelope: '<path d="M12 2.6 21.5 9v10.4a1.6 1.6 0 0 1-1.6 1.6H4.1a1.6 1.6 0 0 1-1.6-1.6V9zm0 9.9L5 8.9l-.9.6L12 15l7.9-5.5-.9-.6z"/>',
    ring: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    play: '<path d="M7 4.2v15.6c0 .8.9 1.3 1.6.8l12-7.8c.6-.4.6-1.3 0-1.7l-12-7.8C7.9 2.9 7 3.4 7 4.2z"/>',
    pause: '<rect x="5.5" y="4" width="4.5" height="16" rx="1.2"/><rect x="14" y="4" width="4.5" height="16" rx="1.2"/>',
    trophy: '<path d="M6 3h12v2h3v3a4 4 0 0 1-4.1 4 6 6 0 0 1-3.9 3.4V18h3v3H7v-3h3v-2.6A6 6 0 0 1 6.1 12 4 4 0 0 1 2 8V5h4zm-2 4v1a2 2 0 0 0 2 2V7zm16 0h-2v3a2 2 0 0 0 2-2z"/>',
    flag: '<path d="M5 2.5a1 1 0 0 1 1 1V4h11.6a.8.8 0 0 1 .7 1.2L16.2 9l2.1 3.8a.8.8 0 0 1-.7 1.2H6v6.5a1 1 0 1 1-2 0v-17a1 1 0 0 1 1-1z"/>',
    flagChecker: '<path d="M4 2.5a1 1 0 0 1 1 1V21a1 1 0 1 1-2 0V3.5a1 1 0 0 1 1-1zm2 1h15v10H6zm0 0v3.3h3.7V3.5zm3.7 3.3v3.4h3.7V6.8zm3.7-3.3v3.3H17V3.5zM17 6.8v3.4h4V6.8zM6 10.2v3.3h3.7v-3.3zm7.4 0v3.3H17v-3.3z" fill-rule="evenodd"/>',
    lock: '<path d="M12 2a5 5 0 0 1 5 5v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1V7a5 5 0 0 1 5-5zm0 2.2A2.8 2.8 0 0 0 9.2 7v3h5.6V7A2.8 2.8 0 0 0 12 4.2z"/>',
    heart: '<path d="M12 21s-8.5-5.2-8.5-11.4A4.9 4.9 0 0 1 12 6.4a4.9 4.9 0 0 1 8.5 3.2C20.5 15.8 12 21 12 21z"/>',
    stopwatch: '<path d="M9.5 1.5h5v2h-1.5v1.6A8.5 8.5 0 1 1 6 7.2L4.8 6l1.4-1.4 1.3 1.3A8.4 8.4 0 0 1 11 5.1V3.5H9.5zM12 8a1 1 0 0 0-1 1v4.6a1 1 0 0 0 2 0V9a1 1 0 0 0-1-1z"/>',
    stairs: '<path d="M21 3v18H3v-4.5h4.5V12H12V7.5h4.5V3z"/>',
    balloon: '<path d="M12 2a7 7 0 0 1 7 7.2c0 3.7-3.1 7.5-6 8.2l.9 1.6H11l.9-1.6C8.9 16.7 5 12.9 5 9.2A7 7 0 0 1 12 2zM11.4 20h1.3l-.2 2h-.9z"/>',
    run: '<circle cx="15" cy="3.8" r="2.2"/><path d="M12.4 7c1.6-.7 2.9-.2 3.7 1.2l1.4 2.6 3 .9-.6 2-3.9-1.2-.9-1.6-1.2 3.4 3 3-.5 5.2-2.1-.2.4-4.2-3-2.4-1.8 4.4-4.9.6-.3-2.1 3.7-.5 2.6-7.4-1.8.9-1 2.9-2-.6 1.3-3.9z"/>',
    globe: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1.6 2.2A8 8 0 0 0 4.1 11h3.4c.1-2.6.9-5 2.9-6.8zm3.2 0c2 1.8 2.8 4.2 2.9 6.8h3.4a8 8 0 0 0-6.3-6.8zM9.5 11h5c-.1-2.4-.9-4.5-2.5-6-1.6 1.5-2.4 3.6-2.5 6zm-5.4 2a8 8 0 0 0 6.3 6.8c-2-1.8-2.8-4.2-2.9-6.8zm5.4 0c.1 2.4.9 4.5 2.5 6 1.6-1.5 2.4-3.6 2.5-6zm7 0c-.1 2.6-.9 5-2.9 6.8a8 8 0 0 0 6.3-6.8z"/>',
  };
  const icon = (name, cls) => '<svg class="i' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  const tileHTML = (name, color, size) => '<span class="tile" style="width:' + size + "px;height:" + size + "px;border-radius:" + (size * 0.26).toFixed(1) + "px;background:" + color + '">' + icon(name) + "</span>";

  // ---------- Data ----------
  const cache = {};
  const json = (url) => cache[url] || (cache[url] = fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { delete cache[url]; throw e; }));
  const data = (name) => json("/faith-app/data/" + name + ".json");
  const optional = (url) => json(url).catch(() => null);
  let BOOKS = [];
  const bookOf = (c) => BOOKS.find((b) => b.c === c) || BOOKS.find((b) => b.c === "JHN");
  const bookName = (b) => (S.lang === "km" ? b.km.replace(/\u200b/g, "") : b.en);
  const GROUPS = [[0, "ក្រឹត្យវិន័យ", "The Law"], [5, "ប្រវត្តិសាស្ត្រ", "History"], [17, "កំណាព្យ និងប្រាជ្ញា", "Poetry and Wisdom"], [22, "ហោរាធំ", "Major Prophets"],
    [27, "ហោរាតូច", "Minor Prophets"], [39, "ដំណឹងល្អ", "Gospels"], [43, "ប្រវត្តិក្រុមជំនុំ", "Church History"], [44, "សំបុត្ររបស់ប៉ុល", "Paul's Letters"],
    [57, "សំបុត្រទូទៅ", "General Letters"], [65, "ទំនាយ", "Prophecy"]];
  const groupOf = (b) => { const i = BOOKS.indexOf(b); let g = GROUPS[0]; GROUPS.forEach((x) => { if (x[0] <= i) g = x; }); return g; };

  // ---------- Days and the same picks as the iPhone app (SplitMix64 + Swift's shuffle) ----------
  const MONTHS_KM = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
  const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const DAYS_KM = ["អាទិត្យ", "ច័ន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
  const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const SHORT_KM = ["អា", "ច", "អ", "ពុ", "ព្រ", "សុ", "ស"];
  const SHORT_EN = ["S", "M", "T", "W", "T", "F", "S"];
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const DAY0 = new Date(2024, 0, 1);
  const dayNum = (d) => Math.round((startOfDay(d || new Date()) - DAY0) / 86400000);
  const dateOf = (n) => new Date(2024, 0, 1 + n);
  const today = () => dayNum(new Date());
  const eraDay = () => Math.floor(Date.now() / 86400000) + 719163;
  const M64 = (1n << 64n) - 1n;
  function splitmix(seed) {
    let state = BigInt.asUintN(64, BigInt(seed));
    return () => {
      state = (state + 0x9E3779B97F4A7C15n) & M64;
      let z = state;
      z = ((z ^ (z >> 30n)) * 0xBF58476D1CE4E5B9n) & M64;
      z = ((z ^ (z >> 27n)) * 0x94D049BB133111EBn) & M64;
      return z ^ (z >> 31n);
    };
  }
  function nextBelow(next, bound) {          // Swift's RandomNumberGenerator.next(upperBound:)
    const ub = BigInt(bound);
    let r = next(), m = r * ub;
    let low = m & M64;
    if (low < ub) {
      const t = ((M64 + 1n) - ub) % ub;
      while (low < t) { r = next(); m = r * ub; low = m & M64; }
    }
    return Number(m >> 64n);
  }
  function swiftShuffled(list, next) {       // Swift's MutableCollection.shuffle(using:)
    const a = list.slice();
    let amount = a.length, i = 0;
    while (amount > 1) {
      const r = nextBelow(next, amount);
      amount -= 1;
      const j = i + r; const t = a[i]; a[i] = a[j]; a[j] = t;
      i += 1;
    }
    return a;
  }
  const shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ---------- Stats (like Stats in the app) ----------
  const ST0 = { readStories: [], storyDays: [], answered: 0, correct: 0, quizzes: 0, streak: 0, bestStreak: 0, dailyDays: [], todayScore: null, today: { d: -1, n: 0 }, missed: [], saved: [], mastered: [], readDays: [], readChapters: [] };
  const stats = Object.assign({}, ST0, store.get("stats", {}));
  const saveStats = () => store.set("stats", stats);
  const answeredToday = () => (stats.today.d === today() ? stats.today.n : 0);
  const doneToday = () => stats.dailyDays.includes(today());
  function liveStreak(days) {
    const set = new Set(days); let d = today();
    if (!set.has(d)) d -= 1;
    let n = 0; while (set.has(d)) { n++; d--; }
    return n;
  }
  const bibleStreak = () => liveStreak(stats.readDays);
  const quizStreak = () => liveStreak(stats.dailyDays);

  // ---------- Shell: page, header, tab bar ----------
  const TABS = [
    { id: "home", km: "ទំព័រដើម", en: "Home", icon: "house" },
    { id: "bible", km: "ព្រះគម្ពីរ", en: "Bible", icon: "bookClosed" },
    { id: "community", km: "សហគមន៍", en: "Community", icon: "people" },
    { id: "learn", km: "សិក្សា", en: "Learn", icon: "gradcap" },
    { id: "me", km: "ខ្ញុំ", en: "Me", icon: "person" },
  ];
  function tabs(active) {
    $tabs.innerHTML = '<a class="brand" href="#/home"><img src="/faith-app/icons/logo.png" alt="">Faith App</a>' + TABS.map((t) => '<a href="#/' + t.id + '" class="' + (t.id === active ? "on" : "") + '"' + (t.id === active ? ' aria-current="page"' : "") + ">" +
      icon(t.icon) + "<span>" + T(t.km, t.en) + "</span></a>").join("").replace('<a href="#/community"', '<a class="dk' + (active === "stories" ? " on" : "") + '" href="#/stories">' + icon("bookPages") + "<span>" + T("រឿង", "Stories") + '</span></a><a href="#/community"');
  }
  let keepScroll = false;
  const WIDE = new Set(["home", "learn", "me", "community"]);
  function page(html, tab, wide) {
    document.body.classList.toggle("no-tabs", !tab);
    $app.classList.toggle("wide", !!wide || (WIDE.has(tab) && !/^#\/(quiz|story)/.test(location.hash)));
    if (tab) tabs(tab); else if (!$tabs.innerHTML) tabs("");
    $app.innerHTML = html + (tab ? siteFooter() : "");
    if (!keepScroll) window.scrollTo(0, 0);
    keepScroll = false;
  }
  const siteFooter = () => '<footer class="sitefoot"><div class="in"><div><p class="logo"><img src="/faith-app/icons/logo.png" alt="">Faith App</p><p style="line-height:1.7">' +
    T("ព្រះគម្ពីរ រឿង សំណួរ និងផែនការអាន ជាភាសាខ្មែរ និងអង់គ្លេស។", "The Bible, stories, quizzes and reading plans in Khmer and English.") + '</p></div><div><h3>' + T("កម្មវិធី", "App") + '</h3><a href="#/home">' + T("ទំព័រដើម", "Home") +
    '</a><a href="#/bible/1">' + T("ព្រះគម្ពីរ", "Bible") + '</a><a href="#/bible/3">' + T("ផែនការអាន", "Reading plans") + '</a><a href="#/stories">' + T("រឿងព្រះគម្ពីរ", "Bible stories") + '</a><a href="#/learn/0">' + T("សំណួរព្រះគម្ពីរ", "Bible quiz") +
    '</a></div><div><h3>Faith In</h3><a href="/home">' + T("សហគមន៍ Faith In", "Faith In community") + '</a><a href="/about">' + T("អំពីយើង", "About") + '</a><a href="/contact">' + T("ទំនាក់ទំនង", "Contact") + '</a><a href="/privacy">' + T("ឯកជនភាព", "Privacy") +
    '</a><a href="/terms">' + T("លក្ខខណ្ឌ", "Terms") + '</a></div></div><p class="copy">© ' + new Date().getFullYear() + " Faith App · faithin.co · " + T("ព្រះគម្ពីរខ្មែរ ១៩៥៤ © 1954, 1962 Bible Society in Cambodia · Berean Standard Bible (សាធារណៈ)", "Khmer Old Version 1954 © 1954, 1962 Bible Society in Cambodia · Berean Standard Bible (public domain)") + "</p></footer>";
  const header = (title, caption, tools) => '<header class="ph"><div class="grow">' + (caption ? '<p class="cap">' + esc(caption) + "</p>" : "") +
    "<h1>" + esc(title) + '</h1></div><div class="tools">' + (tools || "") + "</div></header>";
  const sectionTitle = (t, right) => '<div class="st-row"><h2 class="st">' + esc(t) + "</h2>" + (right || "") + "</div>";
  const entryRow = (href, iconName, color, title, sub, trailing, attrs) => '<a class="entry press" href="' + href + '"' + (attrs || "") + ">" + tileHTML(iconName, color, 44) +
    '<span class="grow"><span class="tt" style="display:block">' + esc(title) + '</span><span class="ss" style="display:block">' + esc(sub) + "</span></span>" + (trailing == null ? icon("chev", "chev") : trailing) + "</a>";
  const goalRing = () => {
    const done = answeredToday(), goal = S.dailyGoal, f = goal ? Math.min(1, done / goal) : 0, C = 2 * Math.PI * 14.5;
    return '<a class="goal press" href="#/goal" aria-label="' + T("គោលដៅប្រចាំថ្ងៃ", "Daily goal") + '"><svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="14.5" fill="none" stroke="rgba(128,128,128,.18)" stroke-width="3"/>' +
      (f > 0 ? '<circle cx="16" cy="16" r="14.5" fill="none" stroke="' + (f >= 1 ? "var(--correct)" : "var(--brand-color)") + '" stroke-width="3" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - f) + '"/>' : "") +
      "</svg>" + (f >= 1 ? '<b style="color:var(--correct)">' + icon("check") + "</b>" : '<b class="' + (done ? "on" : "") + '">' + kh(done) + "</b>") + "</a>";
  };
  const avatarImg = () => icon("person") + '<img alt="" src="/faith-app/scenes/avatar.png" style="position:absolute;inset:0" onerror="this.remove()">';

  // ---------- Home ----------
  const greeting = () => { const h = new Date().getHours(); return h < 12 ? T("អរុណសួស្ដី", "Good morning") : h < 18 ? T("ទិវាសួស្ដី", "Good afternoon") : T("សាយណ្ហសួស្ដី", "Good evening"); };
  const nudge = () => { const h = new Date().getHours(); return h < 12 ? T("ចាប់ផ្ដើមថ្ងៃថ្មីជាមួយព្រះបន្ទូល", "Start the day with God’s Word") : h < 18 ? T("សម្រាកបន្តិចជាមួយព្រះបន្ទូល", "Take a short break with God’s Word") : T("បញ្ចប់ថ្ងៃនេះជាមួយព្រះបន្ទូល", "End the day with God’s Word"); };
  function dateLine() {
    const d = new Date();
    return S.lang === "km" ? "ថ្ងៃ" + DAYS_KM[d.getDay()] + " " + kh(d.getDate()) + " " + MONTHS_KM[d.getMonth()] + " " + kh(d.getFullYear())
      : DAYS_EN[d.getDay()] + ", " + d.getDate() + " " + MONTHS_EN[d.getMonth()] + " " + d.getFullYear();
  }
  const lastRead = () => { const p = String(store.get("lastRead", "JHN.1")).split("."); return { b: p[0] || "JHN", c: Number(p[1]) || 1 }; };
  const coverImg = (covers, code, ch) => {
    if (!covers) return "";
    const f = (covers.chapters || []).includes(code + "." + ch) ? "cover-" + code + "." + ch + ".jpg" : (covers.books || {})[code];
    return f ? '<img alt="" style="position:absolute;inset:0" src="/faith-app/scenes/' + f + '" onerror="this.remove()">' : "";
  };

  async function home() {
    await loadLengths();
    const [verses, words, pics, covers, allStories] = await Promise.all([data("verses"), optional("/faith-app/scenes/words.json"), todayPic(), optional("/faith-app/scenes/covers.json"), (STORIES ? Promise.resolve(STORIES) : data("storyindex")).catch(() => [])]);
    const nextStory = allStories.find((s) => !isRead(s.id)) || allStories[0];
    const storyToday = (stats.storyDays || []).includes(today());
    const name = S.name.trim();
    const pos = lastRead(), b = bookOf(pos.b);
    // Verse of the day: the app's own rule (same verse for everyone each day).
    const n = today();
    const order = swiftShuffled([...verses.keys()], splitmix(BigInt(Math.floor(n / verses.length)) + 77n));
    const v = verses[order[((n % verses.length) + verses.length) % verses.length]];
    const vText = S.lang === "km" ? v.text : (v.text_en || v.text);
    const vRef = S.lang === "km" ? v.book + " " + v.ref : (v.en || v.book + " " + v.ref);
    const bs = bibleStreak(), qs = quizStreak();
    const readToday = stats.readDays.includes(n);
    const html = '<div class="stack">' +
      header(name ? greeting() + ", " + name : greeting(), dateLine(),
        goalRing() + '<a class="hbtn press" href="#/search" aria-label="' + T("ស្វែងរក", "Search") + '">' + icon("search") + "</a>" +
        '<a class="avatar press" href="#/me" aria-label="' + T("ប្រវត្តិរូប", "Profile") + '">' + avatarImg(44) + "</a>") +
      // Continue reading
      '<a class="cont press" href="#/bible/read/' + b.c + "/" + pos.c + '"><span class="thumb">' + icon("bookOpen") + coverImg(covers, b.c, pos.c) + "</span>" +
        '<span class="grow"><span class="lbl" style="display:block">' + T("អានព្រះគម្ពីរបន្ត", "Continue reading") + '</span><span class="ttl" style="display:block">' + esc(bookName(b)) + " " + kh(pos.c) + "</span>" +
        '<span class="sub" style="display:block">' + T("ជំពូក " + kh(pos.c) + " នៃ " + kh(b.ch) + NB + "· " + kh(1954), "Chapter " + pos.c + " of " + b.ch) + '</span><span class="prog"><i style="width:' + Math.round(pos.c / b.ch * 100) + '%"></i></span></span>' +
        '<span class="go">' + icon("bookOpen") + "</span></a>" +
      '<div class="cols"><div>' +
      // Verse of the day
      '<div class="votd" data-act="votd"><div class="top"><span class="lbl">' + T("ខគម្ពីរប្រចាំថ្ងៃ", "Verse of the day") + '</span><button class="circ" data-act="sharev" aria-label="' + T("ចែករំលែក", "Share") + '"><span>' + icon("share") + "</span></button></div>" +
        '<p class="txt">' + esc(vText) + '</p><div class="foot"><span class="dash"></span><span class="ref">' + esc(vRef) + '</span><span class="more">' + T("អានបន្ត", "Read more") + "</span></div></div>" +
      // Today's reading
      '<div class="stack12"><div><div class="st-row"><h2 class="st">' + T("ការអានថ្ងៃនេះ", "Today’s reading") + "</h2>" +
        (bs > 0 ? '<a class="pill ' + (readToday ? "gold" : "grey") + ' press" href="#/bible/4">' + icon("flame") + T(kh(bs) + NB + "ថ្ងៃជាប់គ្នា", bs === 1 ? "1" + NB + "day in a row" : bs + NB + "days in a row") + "</a>" : "") + "</div>" +
        '<p class="t-sub sec" style="margin-top:2px">' + nudge() + "</p></div>" +
        '<div class="group" style="--div:70px">' +
          homePlanRow() +
          todayRow(nextStory ? "#/story/" + nextStory.id : "#/stories", "bookPages", "var(--teal)", T("រឿងព្រះគម្ពីរ", "Bible story"), nextStory ? storyTitle(nextStory) : "", storyToday) +
          todayRow("#/bible/2", "cup", "var(--gold)", T("នំម៉ាណាប្រចាំថ្ងៃ", "Our Daily Bread"), T("សេចក្ដីសញ្ជឹងគិតថ្ងៃនេះ" + NB + "· មានសំឡេង", "Today’s devotion" + NB + "· With audio"), false) +
        "</div></div>" +
      "</div><div>" + dailyCard(qs) +
      wordCard(words) +
      versePicCard(pics) +
      '<a class="card entry press" href="#/churches" style="min-height:68px;padding-top:0;padding-bottom:0">' + tileHTML("map", "var(--brand-solid)", 42) +
        '<span class="grow"><span class="tt" style="display:block">' + T("រកព្រះវិហារ", "Find a church") + '</span><span class="ss" style="display:block;margin-top:2px">' + T("ព្រះវិហារនៅទូទាំងកម្ពុជា នៅលើផែនទី", "Churches across Cambodia on a map") + "</span></span>" + icon("chev", "chev") + "</a></div></div>" +
      '<footer class="footer"><img src="/faith-app/icons/logo.png" alt=""><span class="t-foot sb">Faith App</span><span class="t-cap1">' +
        T("ព្រះបន្ទូលទ្រង់ជាចង្កៀងដល់ជើងទូលបង្គំ" + NB + "· ទំនុកដំកើង" + NB + "១១៩:១០៥", "Your word is a lamp to my feet" + NB + "· Psalm" + NB + "119:105") + "</span></footer>" +
      "</div>";
    page(html, "home");
    if (words) fillWordVerse(words);
  }
  function homePlanRow() {
    if (!BOOKS.length) return "";
    const run = activePlans().filter((d) => { const s = planState(d.id); return s.pausedAt == null && s.finished == null; }).map((d) => {
      const cur = currentDay(d.id), nx = nextDay(d.id), day = nx <= cur ? nx : cur; return { d, day, done: planState(d.id).doneDays.includes(day) }; });
    const p = run.find((x) => !x.done) || run[0];
    if (!p) return todayRow("#/bible/3", "calendar", "var(--brand-color)", T("ផែនការអាន", "Reading plans"), T("ព្រះគម្ពីរក្នុងមួយឆ្នាំ ដំណឹងល្អ និងច្រើនទៀត", "Bible in a year, the Gospels and more"), false);
    return todayRow("#/bible/3", p.d.icon, planTone(p.d.id), T("ថ្ងៃទី " + khN(p.day) + NB + "· " + pTitle(p.d), "Day " + p.day + NB + "· " + pTitle(p.d)), planLabel(schedule(p.d.id)[p.day - 1] || []), p.done);
  }
  function todayRow(href, iconName, color, title, detail, done) {
    return '<a class="today press" href="' + href + '">' + tileHTML(iconName, color, 42) + '<span class="grow"><span class="tt" style="display:block">' + esc(title) + '</span><span class="ss">' + esc(detail) + "</span></span>" +
      (done ? icon("checkCircle", "done-tick") : icon("chev", "chev")) + "</a>";
  }
  function dailyCard(streak) {
    const t = today(), done = doneToday();
    let week = "";
    for (let off = 6; off >= 0; off--) {
      const d = t - off, on = stats.dailyDays.includes(d), wd = dateOf(d).getDay();
      week += '<div><span class="d">' + (S.lang === "km" ? SHORT_KM : SHORT_EN)[wd] + '</span><span class="c' + (on ? " on" : "") + (off === 0 && !on ? " now" : "") + '">' + (on ? icon("check") : "") + "</span></div>";
    }
    const score = stats.todayScore || 0;
    return '<div class="card daily"><div class="row" style="gap:12px">' + tileHTML("qBubble", "var(--brand-solid)", 42) +
      '<div class="grow"><p class="t-headline">' + T("សំណួរប្រចាំថ្ងៃ", "Daily challenge") + '</p><p class="t-cap1 sec" style="margin-top:2px">' + T(kh(5) + NB + "សំណួរថ្មីរាល់ថ្ងៃ", "5 new questions each day") + "</p></div>" +
      '<span class="pill ' + (streak > 0 ? "goldtext" : "grey") + '">' + icon("flame") + T(kh(streak) + NB + "ថ្ងៃ", streak === 1 ? "1" + NB + "day" : streak + NB + "days") + "</span></div>" +
      '<div class="week">' + week + "</div>" +
      (done ? '<div class="donebox">' + icon("checkCircle") + '<span class="t-sub b grow one">' + (score > 0 ? T("ឆ្លើយត្រូវ " + kh(score) + " ក្នុងចំណោម " + kh(5), score + " of 5 correct") : T("បានបញ្ចប់ថ្ងៃនេះ", "Done for today")) +
        '</span><span class="t-cap1 sec">' + (score > 0 ? T("ជួបគ្នាថ្ងៃស្អែក", "See you tomorrow") : T("សាកម្ដងទៀតថ្ងៃស្អែក", "Try again tomorrow")) + "</span></div>"
        : '<a class="startbtn press" href="#/quiz/daily">' + T("ចាប់ផ្ដើម", "Start") + icon("arrowRight") + "</a>") + "</div>";
  }
  let WORD = null;
  function pickWord(words) {
    if (!Array.isArray(words) || !words.length) return null;
    const N = words.length, d = eraDay();
    return words[((d * 37) % N + N) % N] || null;
  }

  function wordCard(words) {
    if (!words) return "";
    const w = pickWord(words);
    if (!w) return "";
    WORD = w;
    const saved = store.get("words", []).includes(w.en);
    return '<div class="word">' + (w.img ? '<div class="pic"><img alt="" src="/faith-app/scenes/' + esc(w.img) + '"></div>' : "") + '<div class="in">' +
      '<div class="row"><span class="t-sub sb grow" style="opacity:.85">' + T("ពាក្យប្រចាំថ្ងៃ", "Word of the day") + '</span><span class="chip">' + icon("bell") + T("រំលឹកខ្ញុំ", "Remind me") + "</span></div>" +
      '<p class="km">' + esc(w.km) + "</p>" +
      '<div class="langs"><button class="lang" data-say="en">' + '<span class="h"><span>English</span>' + icon("speaker") + '</span><span class="w">' + esc(w.en) + '</span><span class="s">' + esc(partName(w.p)) + "</span></button>" +
      (w.ko ? '<button class="lang" data-say="ko"><span class="h"><span>한국어</span>' + icon("speaker") + '</span><span class="w">' + esc(w.ko) + '</span><span class="s">' + esc(w.r || "") + "</span></button>" : "") + "</div>" +
      '<div class="quote" id="wordverse" style="display:none"><span class="bar"></span><div><p class="v"></p><p class="r"></p></div></div>' +
      '<div class="acts"><a class="a1 press" href="#/bible/read/' + w.b + "/" + w.c + '">' + icon("bookLine") + T("អានខគម្ពីរ", "Read verse") + '</a><button class="a2 press' + (saved ? " saved" : "") + '" data-act="saveword">' +
        (saved ? icon("check") + T("បានរក្សាទុក", "Saved") : icon("plus") + T("រក្សាទុកពាក្យ", "Save word")) + "</button></div>" +
      '<a class="all" href="#/learn/words">' + T("មើលពាក្យទាំងអស់ក្នុងព្រះគម្ពីរ (" + khCount(5859) + ")", "See all Bible words (5,859)") + icon("chev") + "</a>" +
      "</div></div>";
  }
  function partName(p) {
    const m = { n: ["នាម", "noun"], v: ["កិរិយាសព្ទ", "verb"], adj: ["គុណនាម", "adjective"], adv: ["គុណកិរិយា", "adverb"], prep: ["ធ្នាក់", "preposition"], pron: ["សព្វនាម", "pronoun"],
      conj: ["ឈ្នាប់", "conjunction"], int: ["ឧទានសព្ទ", "interjection"], name: ["ឈ្មោះ", "name"] };
    return p && m[p] ? T(m[p][0], m[p][1]) : (p || "");
  }

  async function fillWordVerse() {
    const w = WORD; if (!w) return;
    try {
      const r = await json("/api/bible/chapter?book=" + w.b + "&chapter=" + w.c + "&version=KHMER_OLD_1954");
      const it = (r.items || []).find((x) => x.v === w.v);
      const box = document.getElementById("wordverse");
      if (!it || !box) return;
      box.querySelector(".v").textContent = String(it.text).replace(/\n/g, " ");
      box.querySelector(".r").textContent = bookName(bookOf(w.b)) + " " + kh(w.c) + ":" + kh(w.v);
      box.style.display = "";
    } catch (e) { /* no verse line */ }
  }
  let PIC = null;
  async function todayPic() { const m = await optional("/faith-app/scenes/vp/meta.json"); if (!m || !m.len) return null; return optional("/faith-app/scenes/vp/" + (eraDay() % m.len) + ".json"); }
  function versePicCard(p) {
    if (!p) return "";
    PIC = p;
    return '<a class="card vpic press" href="#/versepic"><div class="pic"><img alt="" src="/faith-app/scenes/' + esc(S.lang === "km" ? p.img : p.imgEn) + '" onerror="this.remove()"></div><div class="in">' +
      '<p class="t-foot sb sec">' + T("រូបភាពខគម្ពីរថ្ងៃនេះ", "Verse picture of the day") + '</p><p class="t-headline">' + esc(T(p.km, p.en)) + "</p>" +
      '<p class="t-sub sec vclamp">' + esc(T(p.meanKm, p.meanEn)) + "</p>" +
      '<div class="meta"><span class="r">' + esc(T(p.refKm, p.refEn)) + '</span><span class="m">' + T("មើលអត្ថន័យ", "See what it means") + icon("chev") + "</span></div></div></a>";
  }
  async function versePicDetail() {
    if (!PIC) PIC = await todayPic();
    const p = PIC; if (!p) { location.hash = "#/home"; return; }
    page('<div class="stack">' + header(T(p.km, p.en), T("រូបភាពខគម្ពីរថ្ងៃនេះ", "Verse picture of the day"), '<button class="hbtn press" data-act="back" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</button>") +
      '<div class="card vpic"><div class="pic"><img alt="" src="/faith-app/scenes/' + esc(S.lang === "km" ? p.img : p.imgEn) + '" onerror="this.remove()"></div><div class="in" style="gap:10px">' +
      '<p class="t-title3" style="line-height:1.7">' + esc(T(p.textKm, p.textEn)) + '</p><p class="t-sub b brandc">' + esc(T(p.refKm, p.refEn)) + "</p></div></div>" +
      '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:8px"><p class="t-headline">' + T("អត្ថន័យ", "What it means") + '</p><p class="t-body sec" style="line-height:1.6">' + esc(T(p.meanKm, p.meanEn)) + "</p></div>" +
      ((p.parts || []).length ? '<div class="group" style="--div:16px">' + p.parts.map((x) => '<div class="entry" style="min-height:52px"><span class="t-sub">' + esc(T(x[0], x[1])) + "</span></div>").join("") + "</div>" : "") +
      '<a class="btn primary press" href="#/bible/read/' + p.b + "/" + p.c + '">' + icon("bookOpen") + T("អានជំពូកនេះ", "Read this chapter") + "</a></div>", null);
  }


  // ---------- Bible tab ----------
  const BIBLE_SEG = () => [[1, T("ព្រះគម្ពីរ", "Bible")], [2, T("នំម៉ាណា", "Daily Bread")], [3, T("ផែនការអាន", "Plans")], [4, T("ការសិក្សា", "Study")]];
  const seg = (name, value, options) => '<div class="seg" role="tablist">' + options.map(([v, t]) => '<button role="tab" class="' + (String(v) === String(value) ? "on" : "") + '" data-seg="' + name + '" data-val="' + v + '">' + esc(t) + "</button>").join("") + "</div>";
  const soon = (iconName, color, title, text) => '<div class="card soon">' + tileHTML(iconName, color, 52) + '<p class="t-headline">' + esc(title) + '</p><p class="t-sub sec" style="line-height:1.6">' + esc(text) + "</p></div>";

  async function bible(section) {
    const sec = Number(section) || store.get("bibleSection", 1);
    store.set("bibleSection", sec);
    if (sec === 1) { const p = lastRead(); return reader(p.b, p.c); }
    let body = "";
    if (sec === 2) body = header(T("នំម៉ាណាប្រចាំថ្ងៃ", "Our Daily Bread"), T("សេចក្ដីសញ្ជឹងគិតរាល់ថ្ងៃ", "A devotion each day")) +
      soon("cup", "var(--gold)", T("មាននៅក្នុងកម្មវិធី iPhone", "In the iPhone app"), T("សេចក្ដីសញ្ជឹងគិត «នំម៉ាណាប្រចាំថ្ងៃ» ជារបស់ Our Daily Bread Ministries ហើយមានតែនៅក្នុងកម្មវិធី iPhone ប៉ុណ្ណោះ។", "Our Daily Bread devotions belong to Our Daily Bread Ministries, so they are only in the iPhone app."));
    if (sec === 3) return plansPage();
    if (sec === 4) return studyPage();
    if (sec === 3) body = header(T("ផែនការអាន", "Reading plans"), T("អានព្រះគម្ពីររាល់ថ្ងៃ", "Read the Bible every day")) +
      soon("calendar", "var(--brand-color)", T("ឆាប់ៗនេះនៅលើវេប", "Coming to the web soon"), T("ផែនការអាន «ព្រះគម្ពីរក្នុងមួយឆ្នាំ» និងផ្សេងៗទៀត កំពុងរៀបចំសម្រាប់វេបសាយ។", "Bible in a year and the other plans are being added to the website."));
    if (sec === 4) body = header(T("ការសិក្សា", "Study"), T("កំណត់ចំណាំ ការគូសពណ៌ និងការអានរបស់ខ្ញុំ", "My notes, highlights and reading")) +
      soon("bookPages", "var(--teal)", T("ឆាប់ៗនេះនៅលើវេប", "Coming to the web soon"), T("ការសិក្សា កំណត់ចំណាំ និងការគូសពណ៌ កំពុងរៀបចំសម្រាប់វេបសាយ។", "Study, notes and highlights are being added to the website."));
    page('<div class="stack">' + '<div style="padding-top:12px">' + seg("bible", sec, BIBLE_SEG()) + "</div>" + body + "</div>", "bible");
  }

  async function reader(code, chapter) {
    const b = bookOf(code), c = Math.max(1, Math.min(b.ch, Number(chapter) || 1));
    store.set("lastRead", b.c + "." + c);
    store.set("bibleSection", 1);
    const lengths = await data("lengths").catch(() => ({}));
    const meta = (lengths[b.c] || [])[c - 1];
    const g = groupOf(b);
    const verLabel = { "khov+bsb": T("១៩៥៤<br>+ BSB", "1954<br>+ BSB"), khov: T("១៩៥៤", "1954"), bsb: "BSB" }[S.version] || "១៩៥៤";
    const idx = BOOKS.indexOf(b);
    page('<div style="padding-top:12px">' + seg("bible", 1, BIBLE_SEG()) + "</div>" +
      '<div class="rtools"><a class="rpill press" href="#/bible/pick/' + (idx >= 39 ? "nt" : "ot") + '">' + esc(bookName(b)) + " " + kh(c) + icon("chevDown") + "</a>" +
      '<button class="rpill small press" data-act="version">' + verLabel + "</button>" + '<span class="grow"></span>' +
      '<button class="ricon" data-act="listen" aria-label="' + T("ស្ដាប់", "Listen") + '">' + icon("headphones") + "</button>" +
      '<a class="ricon" href="#/search" aria-label="' + T("ស្វែងរក", "Search") + '">' + icon("search") + "</a>" +
      '<button class="ricon" data-act="size" aria-label="' + T("ទំហំអក្សរ", "Text size") + '">' + icon("more") + "</button></div>" +
      '<article class="paper"><div class="chead"><span class="cat">' + esc(T(g[1], g[2])) + '</span><h1 class="cbook">' + esc(bookName(b)) + "</h1>" +
        '<div class="cchap"><i></i><span>' + T("ជំពូកទី " + kh(c), (S.lang === "en" ? "" : "") + "Chapter " + c) + "</span><i></i></div>" +
        (meta ? '<span class="cmeta">' + T(kh(meta[0]) + NB + "ខ" + NB + "· ប្រហែល " + kh(meta[1]) + NB + "នាទី", meta[0] + NB + "verses" + NB + "· About " + meta[1] + NB + "min") + "</span>" : "") + "</div>" +
        '<div id="reader" class="vtext" style="--rs:' + S.size + 'px"><p class="loading">' + T("កំពុងបើក…", "Loading…") + "</p></div></article>" +
      '<nav class="rnav">' + (c > 1 || idx > 0 ? '<a class="nb press" href="#/bible/read/' + prevCh(b, c) + '" aria-label="' + T("ជំពូកមុន", "Previous chapter") + '">' + icon("chevLeft") + "</a>" : '<span style="width:56px"></span>') +
        '<div class="mid"><p class="t-headline">' + esc(bookName(b)) + " " + kh(c) + '</p><p class="t-cap1 sec">' + T("ក្នុងចំណោម " + kh(b.ch) + " ជំពូក", "of " + b.ch + (b.ch === 1 ? " chapter" : " chapters")) + "</p></div>" +
        (c < b.ch || idx < BOOKS.length - 1 ? '<a class="nb press" href="#/bible/read/' + nextCh(b, c) + '" aria-label="' + T("ជំពូកបន្ទាប់", "Next chapter") + '">' + icon("chev") + "</a>" : '<span style="width:56px"></span>') + "</nav>",
      "bible");
    // Reading counts toward the Bible streak, like the app.
    if (!stats.readDays.includes(today())) { stats.readDays.push(today()); stats.readDays = stats.readDays.slice(-400); }
    const key = b.c + "." + c; if (!stats.readChapters.includes(key)) stats.readChapters.push(key);
    saveStats();
    try {
      const wantKm = S.version !== "bsb", wantEn = S.version !== "khov";
      const [km, en] = await Promise.all([
        wantKm ? json("/api/bible/chapter?book=" + b.c + "&chapter=" + c + "&version=KHMER_OLD_1954") : null,
        wantEn ? data("bsb/bsb_" + b.c).catch(() => null) : null,
      ]);
      const el = document.getElementById("reader");
      if (!el) return;
      const enVerses = {};
      let enTitle = "";
      if (en && en[c - 1]) {
        for (const p of en[c - 1]) {
          if (p.k === "d" && !enTitle) enTitle = p.t;
          let last = null;
          for (const v of p.v || []) { if (v.n > 0) { last = v.n; enVerses[v.n] = (enVerses[v.n] ? enVerses[v.n] + " " : "") + v.t; } else if (last || Object.keys(enVerses).length) { const k = last || Math.max(...Object.keys(enVerses).map(Number)); enVerses[k] += " " + v.t; } }
        }
      }
      let html = "";
      const title = km && km.data && km.data.title ? km.data.title : "";
      if (wantKm && title) html += '<p class="ptitle">' + esc(title) + "</p>";
      else if (!wantKm && enTitle) html += '<p class="ptitle">' + esc(enTitle) + "</p>";
      if (wantKm) {
        const items = (km && km.items) || [];
        if (!items.length) throw new Error("empty");
        items.forEach((it, i) => {
          const t = esc(String(it.text).replace(/\s*\n\s*/g, " "));
          html += '<p class="vb" data-v="' + it.v + '">' + (i === 0 ? '<span class="drop">' + kh(c) + "</span>" : '<span class="vn">' + kh(it.v) + "</span>") + t + "</p>";
          if (wantEn && enVerses[it.v]) html += '<span class="en">' + esc(enVerses[it.v]) + "</span>";
        });
      } else {
        const nums = Object.keys(enVerses).map(Number).sort((a, z) => a - z);
        if (!nums.length) throw new Error("empty");
        nums.forEach((n, i) => { html += '<p class="vb" style="font-family:var(--font)">' + (i === 0 ? '<span class="drop">' + c + "</span>" : '<span class="vn">' + n + "</span>") + esc(enVerses[n]) + "</p>"; });
      }
      html += '<p class="t-cap1 sec" style="text-align:center;margin-top:22px;clear:both">' + (wantKm ? "© 1954, 1962 Bible Society in Cambodia" : "") + (wantKm && wantEn ? " · " : "") + (wantEn ? "Berean Standard Bible · Public domain" : "") + "</p>";
      el.dataset.b = b.c; el.dataset.c = c;
      el.innerHTML = html;
      applyMarks();
    } catch (e) {
      const el = document.getElementById("reader");
      if (el) el.innerHTML = '<p class="loading">' + T("មិនអាចបើកជំពូកនេះបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត។", "Could not open this chapter. Check the internet.") + '<br><br><button class="btn secondary" style="width:auto;display:inline-flex;padding:10px 18px" data-act="retry">' + T("ព្យាយាមម្ដងទៀត", "Try again") + "</button></p>";
    }
  }
  function prevCh(b, c) { if (c > 1) return b.c + "/" + (c - 1); const p = BOOKS[BOOKS.indexOf(b) - 1]; return p.c + "/" + p.ch; }
  function nextCh(b, c) { if (c < b.ch) return b.c + "/" + (c + 1); const n = BOOKS[BOOKS.indexOf(b) + 1]; return n.c + "/1"; }

  function picker(testament, chosen) {
    const nt = testament === "nt";
    const pos = lastRead();
    if (chosen) {
      const b = bookOf(chosen);
      page('<div class="stack">' + header(bookName(b), T("ជ្រើសរើសជំពូក", "Choose a chapter"), '<a class="hbtn press" href="#/bible/pick/' + (nt ? "nt" : "ot") + '" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a>") +
        '<div class="chaps">' + Array.from({ length: b.ch }, (_, i) => '<a class="press' + (pos.b === b.c && pos.c === i + 1 ? " on" : "") + '" href="#/bible/read/' + b.c + "/" + (i + 1) + '">' + kh(i + 1) + "</a>").join("") + "</div></div>", "bible");
      return;
    }
    const list = nt ? BOOKS.slice(39) : BOOKS.slice(0, 39);
    page('<div class="stack">' + header(T("គម្ពីរ", "Books"), T("ជ្រើសរើសគម្ពីរ", "Choose a book"), '<a class="hbtn press" href="#/bible/1" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</a>") +
      seg("pick", nt ? "nt" : "ot", [["ot", T("គម្ពីរសញ្ញាចាស់", "Old Testament")], ["nt", T("គម្ពីរសញ្ញាថ្មី", "New Testament")]]) +
      '<div class="group" style="--div:16px">' + list.map((b) => '<a class="entry press" style="min-height:58px" href="#/bible/pick/' + (nt ? "nt" : "ot") + "/" + b.c + '"><span class="grow"><span class="tt" style="display:block">' + esc(bookName(b)) +
        '</span><span class="ss" style="display:block">' + esc(T(groupOf(b)[1], groupOf(b)[2])) + " · " + T(kh(b.ch) + " ជំពូក", b.ch + (b.ch === 1 ? " chapter" : " chapters")) + "</span></span>" + icon("chev", "chev") + "</a>").join("") + "</div></div>", "bible");
  }

  // ---------- Community ----------
  function community() {
    page('<div class="stack">' + header(T("សហគមន៍", "Community"), T("ការចែករំលែក ការជជែក និងព្រះវិហារ", "Posts, chats and churches")) +
      '<a class="card entry press" href="#/churches">' + tileHTML("map", "var(--brand-solid)", 44) + '<span class="grow"><span class="tt" style="display:block">' + T("រកព្រះវិហារ", "Find a church") + '</span><span class="ss" style="display:block">' + T("ព្រះវិហារនៅទូទាំងកម្ពុជា នៅលើផែនទី", "Churches across Cambodia on a map") + "</span></span>" + icon("chev", "chev") + "</a>" +
      soon("people", "var(--navy)", T("មាននៅក្នុងកម្មវិធី iPhone", "In the iPhone app"), T("សហគមន៍ ការជជែក និងផែនទីព្រះវិហារ ត្រូវការចូលគណនី។ វានឹងមកលើវេបសាយបន្តិចម្ដងៗ។", "Community, chats and the church map need you to sign in. They come to the website step by step.")) + "</div>", "community");
  }

  // ---------- Learn ----------
  async function learn(group) {
    const g = group != null ? Number(group) : store.get("learnGroup", 0);
    store.set("learnGroup", g);
    const qs = await data("questions");
    let body = "";
    if (g === 0) {
      const missed = stats.missed.length, saved = stats.saved.length;
      const prog = (from, to) => { const names = new Set(BOOKS.slice(from, to).map((b) => b.q)); const ids = qs.filter((q) => names.has(q.book)); const known = new Set(stats.mastered); return { n: ids.length, p: ids.length ? ids.filter((q) => known.has(q.id)).length / ids.length : 0 }; };
      const ot = prog(0, 39), nt = prog(39, 66);
      body = '<div class="stack12">' + sectionTitle(T("លេងសំណួរព្រះគម្ពីរ", "Play a Bible quiz")) + '<div class="grid2">' +
        actionTile("#/quiz/quick", "bolt", "var(--brand-color)", T("សំណួររហ័ស", "Quick quiz"), T(kh(S.roundLength) + NB + "សំណួរចៃដន្យ", S.roundLength + " random questions")) +
        actionTile("#/quiz/practice", "bookOpen", "var(--teal)", T("ហាត់រៀន", "Practice"), T("គ្មានកំណត់ពេល", "No timer")) +
        actionTile("#/team", "people", "var(--navy)", T("លេងជាក្រុម", "Team play"), T("សម្រាប់ក្រុមជំនុំ", "For church groups")) +
        actionTile(missed ? "#/quiz/missed" : "", "ccw", missed ? "var(--gold)" : "var(--gray3)", T("សំណួរធ្លាប់ខុស", "Missed questions"), missed ? qCount(missed) : T("មិនទាន់មាន", "None yet")) +
        "</div>" +
        '<a class="card entry press" href="' + (saved ? "#/quiz/saved" : "#/learn/0") + '">' + tileHTML("bookmark", "var(--gold)", 44) + '<span class="grow"><span class="tt" style="display:block">' + T("សំណួរដែលបានរក្សាទុក", "Saved questions") +
          '</span><span class="ss" style="display:block">' + (saved ? qCount(saved) : T("ចុចរូបចំណាំ ពេលលេង ដើម្បីរក្សាទុក", "Tap the bookmark while playing to save")) + "</span></span>" + icon("chev", "chev") + "</a></div>" +
        '<div class="stack12">' + sectionTitle(T("តាមគម្ពីរ", "By book")) + '<div class="grid2">' +
          testamentTile("ot", "scroll", "var(--teal)", T("គម្ពីរសញ្ញាចាស់", "Old Testament"), ot) + testamentTile("nt", "bookClosed", "var(--brand-color)", T("គម្ពីរសញ្ញាថ្មី", "New Testament"), nt) + "</div></div>" +
        '<div class="stack12">' + sectionTitle(T("រឿង និងហ្គេម", "Stories and games")) + '<div class="group" style="--div:72px">' +
          entryRow("#/stories", "bookPages", "var(--teal)", T("រឿងព្រះគម្ពីរ", "Bible stories"), T(kh(150) + NB + "រឿង មានរូបភាព", "150 picture stories")) +
          entryRow("#/games", "gamepad", "var(--brand-color)", T("ហ្គេមព្រះគម្ពីរ", "Bible games"), T("ដំណើរព្រះគម្ពីរ ប៉េងប៉ោង រត់ប្រណាំងជំនឿ" + NB + "និងច្រើនទៀត", "Journey, balloons, Faith Run and more")) + "</div></div>";
    } else if (g === 1) {
      body = wordsGroup();
    } else if (g === 2) {
      body = childrenGroup();
    } else if (g === 3) {
      body = churchGroup();
    } else {
      const what = [null, [T("ពាក្យ និងភាសា", "Words and languages"), "globe", "var(--teal)"], [T("កុមារ", "Children"), "gradcap", "var(--brand-color)"], [T("ក្រុមជំនុំ", "Church"), "people", "var(--navy)"]][g];
      body = soon(what[1], what[2], T("ឆាប់ៗនេះនៅលើវេប", "Coming to the web soon"), T("ផ្នែក «" + what[0] + "» មាននៅក្នុងកម្មវិធី iPhone ហើយនឹងមកលើវេបសាយបន្តិចម្ដងៗ។", "“" + what[0] + "” is in the iPhone app and comes to the website step by step."));
    }
    page('<div class="stack">' + header(T("សិក្សា", "Learn"), T("សំណួរ ពាក្យ កុមារ និងក្រុមជំនុំ", "Quiz, words, children and church")) +
      seg("learn", g, [[0, T("សំណួរ", "Quiz")], [1, T("ពាក្យ", "Words")], [2, T("កុមារ", "Children")], [3, T("ក្រុមជំនុំ", "Church")]]) + body + "</div>", "learn");
  }
  const qCount = (n) => T(khCount(n) + NB + "សំណួរ", n === 1 ? "1" + NB + "question" : Number(n).toLocaleString("en-US") + NB + "questions");
  function actionTile(href, iconName, color, title, sub) {
    const tag = href ? 'a href="' + href + '"' : 'button disabled';
    return "<" + tag + ' class="atile press">' + tileHTML(iconName, color, 44) + '<span><span class="tt" style="display:block">' + esc(title) + '</span><span class="ss" style="display:block">' + esc(sub) + "</span></span></" + (href ? "a" : "button") + ">";
  }
  function testamentTile(t, iconName, color, title, p) {
    return '<a class="atile press" href="#/learn/books/' + t + '">' + tileHTML(iconName, color, 44) + '<span><span class="tt" style="display:block">' + esc(title) + '</span><span class="ss" style="display:block">' + qCount(p.n) + "</span></span>" +
      '<span class="bar"><span class="track"><i style="width:' + Math.round(p.p * 100) + "%;background:" + color + '"></i></span><span class="t-cap1 sb sec num">' + kh(Math.round(p.p * 100)) + "%</span></span></a>";
  }
  async function quizBooks(t) {
    const qs = await data("questions");
    const nt = t === "nt";
    const list = (nt ? BOOKS.slice(39) : BOOKS.slice(0, 39));
    const count = {}; qs.forEach((q) => { count[q.book] = (count[q.book] || 0) + 1; });
    page('<div class="stack">' + header(nt ? T("គម្ពីរសញ្ញាថ្មី", "New Testament") : T("គម្ពីរសញ្ញាចាស់", "Old Testament"), T("លេងសំណួរតាមគម្ពីរ", "Play a quiz by book"),
      '<a class="hbtn press" href="#/learn/0" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a>") +
      '<a class="btn primary press" href="#/quiz/testament/' + t + '">' + icon("bolt") + T("លេងគម្ពីរទាំងអស់", "Play the whole testament") + "</a>" +
      '<div class="group" style="--div:16px">' + list.filter((b) => count[b.q]).map((b) => '<a class="entry press" style="min-height:58px" href="#/quiz/book/' + b.c + '"><span class="grow"><span class="tt" style="display:block">' + esc(bookName(b)) +
        '</span><span class="ss" style="display:block">' + qCount(count[b.q]) + "</span></span>" + icon("chev", "chev") + "</a>").join("") + "</div></div>", null);
  }

  // ---------- A quiz round (QuizView, QuizComponents, ResultView) ----------
  let Q = null, tick = null;
  const stopTimer = () => { if (tick) { clearInterval(tick); tick = null; } };
  const qText = (q) => (S.lang === "en" && q.q_en ? q.q_en : q.question);
  const qAnswer = (q) => (S.lang === "en" && q.a_en ? q.a_en : q.answer);
  const qWrong = (q) => (S.lang === "en" && q.w_en && q.w_en.length === q.wrong.length ? q.w_en : q.wrong);
  const qBook = (q) => BOOKS.find((b) => b.q === q.book);
  const qRef = (q) => { const b = qBook(q); const name = S.lang === "km" ? q.book : (b ? b.en : q.book); return q.ref ? name + " " + kh(toLatin(q.ref)) : name; };
  function refGivesAnswer(q) {
    const b = qBook(q);
    const answers = [q.answer, q.a_en || ""].map((a) => a.trim().toLowerCase()).filter(Boolean);
    for (const name of [q.book, b ? b.en : q.book].map((x) => x.toLowerCase())) {
      if (!name) continue;
      for (const a of answers) if (a === name || a.includes(name) || (a.length > 2 && name.includes(a))) return true;
    }
    return false;
  }
  async function startQuiz(kind, arg) {
    stopTimer();
    const all = await data("questions");
    const timeLimit = S.timer > 0 ? S.timer : null;
    let list, title, limit = timeLimit;
    if (kind === "daily") {
      list = swiftShuffled(all, splitmix(BigInt.asUintN(64, BigInt(today()) * 2654435761n))).slice(0, 5); title = T("សំណួរប្រចាំថ្ងៃ", "Daily challenge");
    } else if (kind === "practice") { list = shuffle(all).slice(0, 20); title = T("ហាត់រៀន", "Practice"); limit = null; }
    else if (kind === "missed" || kind === "saved") {
      const ids = new Set(kind === "missed" ? stats.missed : stats.saved);
      list = shuffle(all.filter((q) => ids.has(q.id))).slice(0, 20); limit = null;
      title = kind === "missed" ? T("សំណួរដែលធ្លាប់ខុស", "Missed questions") : T("សំណួរដែលបានរក្សាទុក", "Saved questions");
    } else if (kind === "review") { const ids = new Set(arg); list = shuffle(all.filter((q) => ids.has(q.id))).slice(0, 20); limit = null; title = T("សំណួរដែលធ្លាប់ខុស", "Missed questions"); }
    else if (kind === "story") { const st = (await loadStories()).find((x) => x.id === arg); const pool = st ? await storyQuestions(st) : []; list = shuffle(pool).slice(0, Math.min(S.roundLength, pool.length)); title = st ? storyTitle(st) : ""; }
    else if (kind === "journey") { const b = bookOf(arg); list = shuffle(all.filter((q) => q.book === b.q)).slice(0, 10); title = bookName(b); }
    else if (kind === "book") { const b = bookOf(arg); list = shuffle(all.filter((q) => q.book === b.q)).slice(0, S.roundLength); title = bookName(b); }
    else if (kind === "testament") { const names = new Set((arg === "nt" ? BOOKS.slice(39) : BOOKS.slice(0, 39)).map((b) => b.q)); list = shuffle(all.filter((q) => names.has(q.book))).slice(0, S.roundLength); title = arg === "nt" ? T("គម្ពីរសញ្ញាថ្មី", "New Testament") : T("គម្ពីរសញ្ញាចាស់", "Old Testament"); }
    else { list = shuffle(all).slice(0, S.roundLength); title = T("សំណួររហ័ស", "Quick quiz"); kind = "quick"; }
    if (!list.length) { location.hash = "#/learn/0"; return; }
    Q = { kind, arg, title, limit, i: 0, score: 0, combo: 0, bestCombo: 0, fifty: false, time: false, left: limit || 0, total: limit || 0,
      items: list.map((q) => ({ q, choices: shuffle([qAnswer(q)].concat(qWrong(q))), picked: undefined, removed: [] })) };
    showQuestion();
  }
  function showQuestion(resume) {
    const it = Q.items[Q.i], q = it.q, answered = it.picked !== undefined;
    const right = qAnswer(q);
    const showRef = answered || !refGivesAnswer(q);
    const saved = stats.saved.includes(q.id);
    const letters = S.lang === "km" ? ["ក", "ខ", "គ", "ឃ"] : ["A", "B", "C", "D"];
    const prog = Q.items.length <= 30 ? '<div class="prog">' + Q.items.map((x, k) => {
      const r = x.picked !== undefined ? (x.picked === qAnswer(x.q) ? "ok" : "no") : (k === Q.i ? "now" : "");
      return '<i class="' + r + '"></i>'; }).join("") + "</div>" : "";
    page('<div class="qtop"><div class="bar1"><button class="hbtn press" data-act="quit" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</button><div class="mid"><p class="t-cap1 sec">' + esc(Q.title) +
      '</p><p class="t-sub sb num">' + T("សំណួរ " + kh(Q.i + 1) + " / " + kh(Q.items.length), "Question " + (Q.i + 1) + " of " + Q.items.length) + '</p></div><span class="score">' + icon("star") + kh(Q.score) + "</span></div>" + prog +
      (Q.limit ? '<div class="timer" id="timer">' + icon("clock") + '<span class="track"><i style="width:100%"></i></span><span class="sec">' + kh(Math.ceil(Q.left)) + "</span></div>" : "") + "</div>" +
      '<div class="stack10' + (answered ? " quiz-pad" : "") + '" style="gap:16px;padding-top:16px">' +
      '<div class="qcard"><div class="refrow">' + (showRef ? '<span class="refchip">' + icon("bookClosedLine") + esc(qRef(q)) + "</span>" : "") + '<span class="grow"></span>' +
        '<button class="markhit" data-act="save" aria-label="' + (saved ? T("ដកចេញពីការរក្សាទុក", "Remove from saved") : T("រក្សាទុកសំណួរ", "Save question")) + '"><span class="mark' + (saved ? " on" : "") + '">' + icon(saved ? "bookmark" : "bookmarkLine") + "</span></button></div>" +
        '<p class="q">' + esc(qText(q)) + "</p></div>" +
      (Q.kind !== "daily" && !answered ? '<div class="lifes"><button class="life press" data-act="fifty"' + (Q.fifty ? " disabled" : "") + ">" + icon(Q.fifty ? "check" : "half") + T("៥០/៥០", "50/50") + "</button>" +
        (Q.limit ? '<button class="life press" data-act="time"' + (Q.time ? " disabled" : "") + ">" + icon(Q.time ? "check" : "timer") + T("+១០" + NB + "វិនាទី", "+10 sec") + "</button>" : "") + "</div>" : "") +
      '<div class="opts">' + it.choices.map((ch, k) => {
        let cls = "opt press", mk = "";
        if (it.removed.includes(ch) && !answered) cls += " gone";
        else if (answered) { if (ch === right) { cls += " right"; mk = icon("checkCircle"); } else if (ch === it.picked) { cls += " bad shake"; mk = icon("xCircle"); } else cls += " dim"; }
        return '<button class="' + cls + '" data-answer="' + k + '"' + (answered || it.removed.includes(ch) ? " disabled" : "") + '><span class="k">' + letters[k % 4] + '</span><span class="tx">' + esc(ch) + '</span><span class="mk">' + mk + "</span></button>";
      }).join("") + "</div></div>" +
      (answered ? feedbackBar(it) : ""), null);
    if (!answered && Q.limit) runTimer(resume);
    if (answered) loadSnippet(q);
  }
  function feedbackBar(it) {
    const ok = it.picked === qAnswer(it.q), timedOut = it.picked === null;
    const last = Q.i === Q.items.length - 1;
    return '<div class="fb ' + (ok ? "ok" : "no") + '"><div class="in"><div class="head">' + icon(ok ? "checkCircle" : timedOut ? "clockFill" : "xCircle") +
      '<div class="grow"><p class="h1">' + (ok ? T("ត្រឹមត្រូវ", "Correct") : timedOut ? T("អស់ពេលហើយ", "Time’s up") : T("មិនត្រឹមត្រូវ", "Not quite")) + "</p>" +
      (ok ? "" : '<p class="ans">' + T("ចម្លើយត្រឹមត្រូវ៖ ", "Correct answer: ") + esc(qAnswer(it.q)) + "</p>") + "</div>" +
      (ok && Q.combo >= 2 ? '<span class="combo">' + icon("flame") + T("ត្រូវជាប់ " + kh(Q.combo), Q.combo + " in a row") + "</span>" : "") + "</div>" +
      '<div id="snip"></div><button class="btn solid press" data-act="next">' + (last ? T("មើលលទ្ធផល", "See results") : T("សំណួរបន្ទាប់", "Next question")) + "</button></div></div>";
  }
  async function loadSnippet(q) {
    try {
      const ref = String(toLatin(q.ref || "")).split(",")[0].trim().split(":");
      if (ref.length !== 2) return;
      const ch = parseInt(ref[0], 10), nums = ref[1].split("-").map((x) => parseInt(x, 10)).filter((x) => !isNaN(x));
      if (!ch || !nums.length) return;
      const first = nums[0], last = Math.min(nums[nums.length - 1] || first, first + 3);
      const b = qBook(q); if (!b) return;
      let text = "";
      if (S.lang === "km") {
        const r = await json("/api/bible/chapter?book=" + b.c + "&chapter=" + ch + "&version=KHMER_OLD_1954");
        text = (r.items || []).filter((x) => x.v >= first && x.v <= last).map((x) => String(x.text).replace(/\s*\n\s*/g, " ")).join(" ");
      } else {
        const book = await data("bsb/bsb_" + b.c);
        const paras = book[ch - 1] || []; const out = {}; let lastN = null;
        paras.forEach((p) => (p.v || []).forEach((v) => { if (v.n > 0) lastN = v.n; if (lastN) out[lastN] = (out[lastN] ? out[lastN] + " " : "") + v.t; }));
        for (let n = first; n <= last; n++) if (out[n]) text += (text ? " " : "") + out[n];
      }
      text = text.replace(/[៚៙]/g, "").trim();
      const box = document.getElementById("snip");
      if (!box || !text || Q.items[Q.i].q !== q) return;
      box.innerHTML = '<button class="snip press" data-act="snip"><span class="r">' + icon("bookClosed") + esc(qRef(q)) + '</span><span class="v">' + esc(text) + "</span></button>";
    } catch (e) { /* no verse */ }
  }
  function runTimer(resume) {
    stopTimer();
    if (!resume) { Q.left = Q.limit; Q.total = Q.limit; }
    const draw = () => {
      const el = document.getElementById("timer"); if (!el) return;
      const f = Q.left / Q.limit;
      el.querySelector("i").style.width = Math.max(0, Math.min(1, f)) * 100 + "%";
      el.classList.toggle("low", f <= 0.25);
      el.querySelector(".sec").textContent = kh(Math.max(0, Math.ceil(Q.left - 1e-9)));
      const hurry = Math.ceil(Q.left) <= 5 && Q.left > 0;
      el.firstElementChild.outerHTML = icon(hurry ? "clockFill" : "clock");
    };
    draw();
    tick = setInterval(() => { Q.left = Math.max(0, Q.left - 0.1); draw(); if (Q.left <= 0) { stopTimer(); answer(null); } }, 100);
  }
  function answer(choice) {
    const it = Q.items[Q.i];
    if (!it || it.picked !== undefined) return;
    stopTimer();
    it.picked = choice;
    const ok = choice === qAnswer(it.q);
    if (ok) { Q.score++; Q.combo++; Q.bestCombo = Math.max(Q.bestCombo, Q.combo); } else Q.combo = 0;
    // Stats, like Stats.record in the app.
    stats.answered++; if (ok) stats.correct++;
    if (stats.today.d !== today()) stats.today = { d: today(), n: 0 };
    stats.today.n++;
    const id = it.q.id;
    if (ok) { stats.missed = stats.missed.filter((x) => x !== id); if (!stats.mastered.includes(id)) stats.mastered.push(id); }
    else if (!stats.missed.includes(id)) stats.missed.push(id);
    saveStats();
    if (navigator.vibrate) navigator.vibrate(ok ? 12 : [20, 40, 20]);
    showQuestion();
  }
  function next() { if (Q.i < Q.items.length - 1) { Q.i++; showQuestion(); } else result(); }

  function journeyStarsHTML(pct) {
    const e = starsFor(pct);
    return '<div class="row" style="gap:10px;justify-content:center">' + [0, 1, 2].map((k) => '<span style="color:' + (k < e ? "var(--gold)" : "rgba(128,128,128,.35)") + '">' + icon(k < e ? "star" : "starLine", "star32") + "</span>").join("") + "</div>" +
      '<p class="t-sub sb" style="color:' + (e > 0 ? "var(--correct)" : "var(--secondary)") + '">' + (e > 0 ? T("បានបើកកម្រិតបន្ទាប់", "Next level unlocked") : T("ត្រូវការ ៥០% ដើម្បីបើកកម្រិតបន្ទាប់", "Get 50% to unlock the next level")) + "</p>";
  }
  async function result() {
    stopTimer();
    const total = Q.items.length, pct = Math.round(Q.score / total * 100);
    stats.quizzes++;
    if (Q.kind === "daily" && !stats.dailyDays.includes(today())) {
      stats.dailyDays.push(today()); stats.dailyDays = stats.dailyDays.slice(-400);
      stats.todayScore = Q.score;
      stats.streak = quizStreak(); stats.bestStreak = Math.max(stats.bestStreak, stats.streak);
    }
    saveStats();
    const head = pct >= 90 ? T("ល្អប្រសើរណាស់", "Excellent") : pct >= 70 ? T("ល្អណាស់", "Great job") : pct >= 50 ? T("ល្អ", "Good") : T("បន្តព្យាយាម", "Keep trying");
    const R = 78, C = 2 * Math.PI * R, color = pct >= 70 ? "var(--correct)" : "var(--brand-color)";
    const daily = Q.kind === "daily";
    const wrongFirst = Q.items.slice().sort((a, z) => (a.picked === qAnswer(a.q)) - (z.picked === qAnswer(z.q)));
    const missedIDs = Q.items.filter((x) => x.picked !== qAnswer(x.q)).map((x) => x.q.id);
    Q.missedIDs = missedIDs; Q.showAll = false; Q.wrongFirst = wrongFirst;
    let nextLevel = null;
    if (Q.kind === "journey") {
      const b = bookOf(Q.arg), js = stats.journeyStars || (stats.journeyStars = {});
      js[b.q] = Math.max(js[b.q] || 0, starsFor(pct)); saveStats();
      if (starsFor(pct) > 0) { const qs = await data("questions"); const has = new Set(qs.map((q) => q.book)); const jb = BOOKS.filter((x) => has.has(x.q)); nextLevel = jb[jb.indexOf(b) + 1] || null; }
    }
    const actions = nextLevel ? '<a class="btn primary press" href="#/quiz/journey/' + nextLevel.c + '">' + icon("arrowRight") + T("កម្រិតបន្ទាប់", "Next level") + '</a><div class="hrow"><button class="btn secondary press" data-act="again">' + icon("ccw") + T("លេងម្ដងទៀត", "Play again") + '</button><a class="btn secondary press" href="#/home">' + icon("house") + T("ទំព័រដើម", "Home") + "</a></div>" : !daily
      ? '<button class="btn primary press" data-act="again">' + icon("ccw") + T("លេងម្ដងទៀត", "Play again") + '</button><div class="hrow"><a class="btn secondary press" href="#/home">' + icon("house") + T("ទំព័រដើម", "Home") + '</a><button class="btn secondary press" data-act="share">' + icon("share") + T("ចែករំលែក", "Share") + "</button></div>"
      : '<a class="btn primary press" href="#/home">' + icon("house") + T("ទំព័រដើម", "Home") + '</a><button class="btn secondary press" data-act="share">' + icon("share") + T("ចែករំលែក", "Share") + '</button><p class="t-foot sec center row" style="justify-content:center;gap:6px">' + icon("calendar") + T("សំណួរប្រចាំថ្ងៃថ្មីនឹងមកដល់ថ្ងៃស្អែក", "A new daily challenge comes tomorrow") + "</p>";
    page('<div class="stack" style="padding-top:12px"><div class="card res"><p class="t-sub sb sec one">' + esc(Q.title) + "</p>" +
      '<div class="ring"><svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="' + R + '" fill="none" stroke="rgba(128,128,128,.15)" stroke-width="14"/><circle class="p" id="ringp" cx="85" cy="85" r="' + R + '" fill="none" stroke="' + color + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg>' +
        '<div class="n"><b id="pct">' + kh(0) + '%</b><span class="t-sub sec">' + kh(Q.score) + " / " + kh(total) + "</span></div></div>" +
      '<h1 class="t-title1">' + head + '</h1><p class="t-body sec">' + T("អ្នកឆ្លើយត្រូវ " + kh(Q.score) + " ក្នុងចំណោម " + kh(total) + NB + "សំណួរ", "You got " + Q.score + " of " + total + " right") + "</p>" +
      (Q.bestCombo >= 3 ? '<span class="cpill blue">' + icon("bolt") + T("ត្រូវជាប់គ្នា " + kh(Q.bestCombo) + NB + "សំណួរ", Q.bestCombo + " right in a row") + "</span>" : "") +
      (Q.kind === "journey" ? journeyStarsHTML(pct) : "") +
      (daily ? '<span class="cpill gold">' + icon("flame") + T("ថ្ងៃជាប់គ្នា " + kh(stats.streak) + NB + "ថ្ងៃ", stats.streak === 1 ? "1-day streak" : stats.streak + "-day streak") + "</span>" : "") +
      '</div><div class="stack12">' + actions + '</div><div class="stack10" id="review"></div></div>', null);
    drawReview();
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const p = document.getElementById("ringp"); if (p) p.style.strokeDashoffset = C * (1 - pct / 100);
      const el = document.getElementById("pct"); const t0 = performance.now() + 150;
      const step = (t) => { const f = Math.min(1, Math.max(0, (t - t0) / 1000)); if (el) el.textContent = kh(Math.round(pct * (1 - Math.pow(1 - f, 3)))) + "%"; if (f < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }));
  }
  function drawReview() {
    const box = document.getElementById("review"); if (!box) return;
    const items = Q.showAll ? Q.wrongFirst : Q.wrongFirst.slice(0, 5);
    box.innerHTML = sectionTitle(T("ពិនិត្យចម្លើយ", "Review answers")) +
      (Q.missedIDs.length && Q.kind !== "daily" ? '<button class="btn secondary press" data-act="practise" style="margin-bottom:4px">' + T("ហាត់សំណួរដែលខុស (" + kh(Q.missedIDs.length) + ")", "Practise the ones I missed (" + Q.missedIDs.length + ")") + "</button>" : "") +
      items.map((x) => {
        const ok = x.picked === qAnswer(x.q), saved = stats.saved.includes(x.q.id);
        return '<div class="card rev">' + icon(ok ? "checkCircle" : "xCircle") + '<div class="grow stack10" style="gap:6px"><p class="q" style="color:var(--label)">' + esc(qText(x.q)) + "</p>" +
          (ok ? "" : '<p class="t-foot" style="color:var(--wrong)">' + T("ចម្លើយរបស់អ្នក៖ ", "Your answer: ") + esc(x.picked === null ? T("អស់ពេល", "Time’s up") : x.picked) + "</p>") +
          '<p class="t-foot" style="color:var(--correct);font-weight:500">' + T("ចម្លើយ៖ ", "Answer: ") + esc(qAnswer(x.q)) + '</p><p class="t-cap1 sec">' + esc(qRef(x.q)) + "</p></div>" +
          '<button class="markhit" style="margin:-10px -10px 0 0" data-mark="' + x.q.id + '"><span class="mark' + (saved ? " on" : "") + '">' + icon(saved ? "bookmark" : "bookmarkLine") + "</span></button></div>";
      }).join("") +
      (Q.wrongFirst.length > 5 && !Q.showAll ? '<button class="t-sub sb brandc" style="padding:8px;text-align:center" data-act="showall">' + T("មើលទាំងអស់ (" + kh(Q.wrongFirst.length) + ")", "Show all (" + Q.wrongFirst.length + ")") + "</button>" : "");
    box.querySelectorAll(".rev > svg.i").forEach((s, k) => { s.style.color = items[k].picked === qAnswer(items[k].q) ? "var(--correct)" : "var(--wrong)"; });
  }

  // ---------- Bible stories (Storybook.swift: library, reader, end page) ----------
  let STORIES = null;
  const loadStories = async () => STORIES || (STORIES = await data("storybooks"));
  const STORY_SECTIONS = () => [["beginnings", T("ដើមកំណើត", "Beginnings")], ["patriarchs", T("បុព្វបុរស", "The patriarchs")], ["exodus", T("ការចេញពីស្រុកអេស៊ីព្ទ", "Out of Egypt")],
    ["judges", T("ទឹកដីសន្យា និងពួកចៅហ្វាយ", "The promised land and the judges")], ["kingdom", T("រាជាណាចក្រ", "The kingdom")], ["prophets", T("ពួកហោរា", "The prophets")],
    ["exile", T("ការនិរទេស", "The exile")], ["birth", T("កំណើតព្រះយេស៊ូវ", "The birth of Jesus")], ["ministry", T("ការបម្រើរបស់ព្រះយេស៊ូវ", "Jesus’ ministry")],
    ["miracles", T("ការអស្ចារ្យ", "Miracles")], ["parables", T("រឿងប្រៀបប្រដូច", "Parables")], ["passion", T("ការសុគត និងការរស់ឡើងវិញ", "The cross and the resurrection")],
    ["church", T("ក្រុមជំនុំដំបូង", "The early church")], ["end", T("ថ្ងៃចុងក្រោយ", "The last days")]];
  const FEATURED = { creation: "creation", noah: "noah", stars_promise: "abraham", joseph_dreams: "joseph", red_sea: "moses", jericho: "jericho", david_goliath: "david",
    daniel_lions: "daniel", jonah: "jonah", jesus_birth: "birth", resurrection: "cross", shipwreck: "paul" };
  const storyTitle = (s) => (S.lang === "en" && s.title_en ? s.title_en : s.title);
  const pageText = (p) => (S.lang === "en" && p.text_en ? p.text_en : p.text);
  function englishRef(ref) {     // "លោកុប្បត្តិ ១:១-៥" -> "Genesis 1:1-5" (BibleBooks.englishRef)
    const names = BOOKS.map((b) => b.q).filter(Boolean).sort((a, z) => z.length - a.length);
    const k = names.find((q) => ref.startsWith(q));
    const b = k && BOOKS.find((x) => x.q === k);
    return (b ? b.en : k || "") + toLatin(k ? ref.slice(k.length) : ref);
  }
  const pageRef = (p) => (S.lang === "en" ? englishRef(p.ref) : p.ref);
  const storyPages = () => store.get("storyPages", {});
  const savePlace = (id, page, count) => {
    const d = storyPages();
    if (page > 0 && page < count - 1) { d[id] = page; store.set("storyLast", id); }
    else { delete d[id]; if (store.get("storyLast", "") === id) store.set("storyLast", ""); }
    store.set("storyPages", d);
  };
  const isRead = (id) => (stats.readStories || []).includes(id);
  function markRead(id) {
    stats.readStories = stats.readStories || []; stats.storyDays = stats.storyDays || [];
    if (!stats.readStories.includes(id)) { stats.readStories.push(id); if (navigator.vibrate) navigator.vibrate(15); }
    if (!stats.storyDays.includes(today())) stats.storyDays.push(today());
    saveStats();
  }
  async function storyQuestions(st) {
    const qs = await data("questions");
    return qs.filter((q) => st.ranges.some((r) => { const ch = parseInt(String(q.ref), 10); return q.book === r.book && ch >= r.from && ch <= r.to; }));
  }

  // Pictures: drawn live by scenes.js (the app's own picture engine).
  let sceneStops = [], coverWatch = null;
  function stopScenes() { sceneStops.forEach((f) => { try { if (typeof f === "function") f(); } catch (e) { /* gone */ } }); sceneStops = []; if (coverWatch) { coverWatch.disconnect(); coverWatch = null; } }
  function drawScene(cv, animate) {
    const FS = window.FaithScenes, st = STORIES && STORIES.find((s) => s.id === cv.dataset.story);
    if (!FS || !st) return;
    const opts = { lang: S.lang, names: cv.dataset.names === "1" };
    const run = (spec) => { if (animate && FS.attach) sceneStops.push(FS.attach(cv, spec, opts)); else FS.render(cv, spec, opts); };
    const runStory = (key) => { if (animate && FS.attachStory) sceneStops.push(FS.attachStory(cv, key, opts)); else if (FS.renderStory) FS.renderStory(cv, key, opts); };
    if (cv.dataset.page === "cover") {
      if (FEATURED[st.id] && FS.renderStory) return runStory(FEATURED[st.id]);
      opts.names = false;
      return st.pages[0] && run(st.pages[0].scene);
    }
    const p = st.pages[Number(cv.dataset.page)];
    if (p) run(p.scene);
  }
  function paintScenes() {
    const list = $app.querySelectorAll("canvas[data-story]");
    if (!list.length) return;
    coverWatch = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { coverWatch.unobserve(en.target); drawScene(en.target, false); } }), { rootMargin: "300px" }) : null;
    list.forEach((cv) => { if (cv.dataset.anim === "1") drawScene(cv, true); else if (coverWatch) coverWatch.observe(cv); else drawScene(cv, false); });
  }
  const sceneCanvas = (id, page, names, anim) => '<canvas class="scene" data-story="' + esc(id) + '" data-page="' + page + '" data-names="' + (names ? 1 : 0) + '" data-anim="' + (anim ? 1 : 0) + '" aria-hidden="true"></canvas>';

  const STORY_UI = { search: "", filter: 0 };
  async function storyLibrary() {
    const all = await loadStories();
    const read = all.filter((s) => isRead(s.id)).length, total = all.length, pct = total ? Math.round(read / total * 100) : 0;
    const lastId = store.get("storyLast", ""), lastPage = storyPages()[lastId] || 0, last = all.find((s) => s.id === lastId);
    const resume = last && lastPage > 0 && lastPage < last.pages.length ? last : null;
    page('<div class="stack"><div class="row"><a class="hbtn press" href="#/learn/0" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" +
      header(T("រឿងព្រះគម្ពីរ", "Bible stories"), T(kh(total) + NB + "រឿង មានរូបភាព", total + " picture stories")) +
      '<div class="stack12"><label class="sfield">' + icon("search") + '<input id="storysearch" type="search" placeholder="' + T("ស្វែងរករឿង", "Search stories") + '" value="' + esc(STORY_UI.search) + '" autocomplete="off"></label>' +
        (resume ? '<a class="card entry press" style="padding:14px" href="#/story/' + resume.id + "/" + lastPage + '"><span class="cthumb">' + sceneCanvas(resume.id, "cover", false, false) + "</span>" +
          '<span class="grow"><span class="t-cap1 sb brandc" style="display:block">' + T("អានបន្ត", "Continue reading") + '</span><span class="tt" style="display:block">' + esc(storyTitle(resume)) + '</span><span class="ss" style="display:block">' +
          T("ទំព័រ " + kh(lastPage + 1) + " / " + kh(resume.pages.length), "Page " + (lastPage + 1) + " of " + resume.pages.length) + "</span></span>" + icon("chev", "chev") + "</a>" : "") +
        '<div class="card" style="padding:12px 16px;display:flex;flex-direction:column;gap:8px"><div class="row"><span class="t-sub sb grow">' + T("បានអាន " + kh(read) + " / " + kh(total) + NB + "រឿង", read + " of " + total + NB + "stories read") +
          '</span><span class="t-sub sb brandc num">' + kh(pct) + '%</span></div><span class="track1"><i style="width:' + pct + '%"></i></span></div>' +
        seg("storyfilter", STORY_UI.filter, [[0, T("ទាំងអស់", "All")], [1, T("មិនទាន់អាន", "Not read yet")], [2, T("បានអាន", "Read")]]) + "</div>" +
      '<div id="storylist" class="stack"></div></div>', "stories", true);
    drawStoryList();
    const input = document.getElementById("storysearch");
    let timer = null;
    input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => { STORY_UI.search = input.value.trim(); drawStoryList(); }, 150); });
  }
  function drawStoryList() {
    const box = document.getElementById("storylist"); if (!box) return;
    stopScenes();
    const q = STORY_UI.search.toLowerCase();
    const match = (s) => !q || storyTitle(s).toLowerCase().includes(q) || s.pages.some((p) => pageText(p).toLowerCase().includes(q));
    const pass = (s) => STORY_UI.filter === 0 || (STORY_UI.filter === 1 ? !isRead(s.id) : isRead(s.id));
    let html = "";
    STORY_SECTIONS().forEach(([key, title]) => {
      const list = STORIES.filter((s) => s.section === key && match(s) && pass(s));
      if (!list.length) return;
      html += '<div class="stack12">' + sectionTitle(title) + '<div class="sgrid">' + list.map((s) =>
        '<a class="stile press" href="#/story/' + s.id + '"><span class="cov">' + sceneCanvas(s.id, "cover", false, false) + (isRead(s.id) ? '<span class="rd">' + icon("checkCircle") + "</span>" : "") + "</span>" +
        '<span class="tt">' + esc(storyTitle(s)) + '</span><span class="t-cap1 sec" style="padding:0 4px">' + T(kh(s.pages.length) + NB + "ទំព័រ", s.pages.length === 1 ? "1" + NB + "page" : s.pages.length + NB + "pages") + "</span></a>").join("") + "</div></div>";
    });
    if (!html) html = '<p class="t-sub sec center" style="padding-top:20px">' + (q ? T("រកមិនឃើញ «" + esc(STORY_UI.search) + "» ទេ។ សាកពាក្យផ្សេង ឬពិនិត្យអក្ខរាវិរុទ្ធ។", "Nothing matches “" + esc(STORY_UI.search) + "”. Try another word or check the spelling.")
      : STORY_UI.filter === 1 ? T("អ្នកបានអានរឿងទាំងអស់ហើយ។", "You have read every story.") : T("មិនទាន់អានរឿងណាមួយនៅឡើយ។ ចុចលើរឿងមួយ ដើម្បីចាប់ផ្ដើមអាន។", "No stories read yet. Tap a story to start reading.")) + "</p>";
    box.innerHTML = html;
    paintScenes();
  }

  let READING = null;
  async function storyReader(id, pageArg) {
    const all = await loadStories();
    const st = all.find((s) => s.id === id);
    if (!st) { location.hash = "#/stories"; return; }
    const count = st.pages.length + 1;
    let p = pageArg != null && pageArg !== "" ? Math.max(0, Math.min(count - 1, Number(pageArg) || 0)) : (storyPages()[id] || 0);
    if (p >= st.pages.length - 1) markRead(st.id);
    savePlace(st.id, p, st.pages.length);
    READING = { st, p, count };
    let body;
    if (p < st.pages.length) {
      const pg = st.pages[p];
      body = '<div class="spage"><span class="sframe">' + sceneCanvas(st.id, p, true, true) + "</span>" +
        '<div><span class="refchip">' + icon("bookClosedLine") + esc(pageRef(pg)) + '</span></div><p class="stext">' + esc(pageText(pg)) + "</p></div>";
    } else {
      const qs = await storyQuestions(st);
      const next = all[all.indexOf(st) + 1];
      body = '<div class="spage" style="align-items:stretch;gap:16px"><span class="sframe endcov">' + sceneCanvas(st.id, "cover", false, true) + '<span class="seal">' + icon("seal") + "</span></span>" +
        '<div class="center" style="display:flex;flex-direction:column;gap:4px"><h2 class="t-title2">' + T("អានចប់ហើយ", "The end") + '</h2><p class="t-headline sec">' + esc(storyTitle(st)) + "</p></div>" +
        (qs.length ? '<a class="btn primary press" href="#/quiz/story/' + st.id + '">' + icon("qCircle") + T("សំណួរអំពីរឿងនេះ (" + kh(qs.length) + ")", "Quiz on this story (" + qs.length + ")") + "</a>" : "") +
        '<a class="btn secondary press" href="#/story/' + st.id + '/0">' + icon("ccw") + T("អានម្ដងទៀត", "Read again") + "</a>" +
        (next ? '<a class="btn secondary press one" href="#/story/' + next.id + '/0">' + icon("arrowRight") + '<span class="one">' + esc(T("រឿងបន្ទាប់៖ ", "Next story: ") + storyTitle(next)) + "</span></a>" : "") + "</div>";
    }
    let dots = "";
    for (let i = 0; i < count; i++) dots += '<i class="' + (i === p ? "on" : "") + '"></i>';
    page('<div class="snav"><a class="hbtn press" href="#/stories" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</a><p class="t-headline one grow center">' + esc(storyTitle(st)) + '</p><span style="width:44px"></span></div>' +
      body + '<div class="sctl"><div class="in"><a class="sprev press' + (p === 0 ? " off" : "") + '" href="#/story/' + st.id + "/" + Math.max(0, p - 1) + '" aria-label="' + T("ទំព័រមុន", "Previous page") + '">' + icon("chevLeft") + "</a>" +
      '<div class="grow center"><div class="dots">' + dots + '</div><p class="t-cap1 sb sec num" style="margin-top:6px">' + (p < st.pages.length ? T("ទំព័រ " + kh(p + 1) + " / " + kh(st.pages.length), "Page " + (p + 1) + " of " + st.pages.length) : T("ចប់", "End")) + "</p></div>" +
      '<a class="snext press' + (p === count - 1 ? " off" : "") + '" href="#/story/' + st.id + "/" + Math.min(count - 1, p + 1) + '" aria-label="' + T("ទំព័របន្ទាប់", "Next page") + '">' + icon("chev") + "</a></div></div>", null);
    paintScenes();
  }
  // Swipe left or right to turn the page, like the app.
  let touch0 = null;
  document.addEventListener("touchstart", (e) => { if (READING && e.target.closest(".spage")) { const t = e.touches[0]; touch0 = { x: t.clientX, y: t.clientY }; } else touch0 = null; }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (!touch0 || !READING) return;
    const t = e.changedTouches[0], dx = t.clientX - touch0.x, dy = t.clientY - touch0.y; touch0 = null;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const { st, p, count } = READING;
    if (dx < 0 && p < count - 1) location.replace("#/story/" + st.id + "/" + (p + 1));
    else if (dx > 0 && p > 0) location.replace("#/story/" + st.id + "/" + (p - 1));
  }, { passive: true });

  // ---------- Reading plans (KhmerBiblePlans.swift, KBPlans, KBStore plan rules) ----------
  let LEN = null;
  const loadLengths = async () => LEN || (LEN = await data("lengths").catch(() => ({})));
  const chMeta = (b, c) => (LEN && LEN[b] && LEN[b][c - 1]) || null;           // [verses, minutes]
  const chMinutes = (list) => list.reduce((n, x) => n + ((chMeta(x[0], x[1]) || [0, 3])[1]), 0);
  const PLAN_DEFS = () => {
    const base = [
      { id: "year", km: "ព្រះគម្ពីរក្នុងមួយឆ្នាំ", en: "Bible in a year", kmAbout: "អានព្រះគម្ពីរទាំងមូល ពីលោកុប្បត្តិដល់វិវរណៈ ប្រហែល ៣ ជំពូកក្នុងមួយថ្ងៃ។", enAbout: "Read the whole Bible from Genesis to Revelation, about 3 chapters a day.", icon: "books", days: 365 },
      { id: "chrono", km: "តាមលំដាប់ព្រឹត្តិការណ៍ក្នុងមួយឆ្នាំ", en: "Chronological year", kmAbout: "អានព្រះគម្ពីរទាំងមូលតាមលំដាប់ដែលរឿងបានកើតឡើង៖ យ៉ូបនៅជាមួយលោកុប្បត្តិ ទំនុកដំកើងនៅសម័យដាវីឌ ហោរានៅក្នុងរឿងរបស់ស្ដេច និងសំបុត្ររបស់ប៉ុលនៅក្នុងកិច្ចការ។", enAbout: "The whole Bible in the order things happened (broadly): Job with Genesis, the Psalms in David’s time, the prophets inside the story of the kings, and Paul’s letters inside Acts.", icon: "ccw", days: 365 },
      { id: "nt90", km: "សញ្ញាថ្មីក្នុង ៩០ ថ្ងៃ", en: "New Testament in 90 days", kmAbout: "អានសញ្ញាថ្មីទាំងមូល ពីម៉ាថាយដល់វិវរណៈ ប្រហែល ៣ ជំពូកក្នុងមួយថ្ងៃ។", enAbout: "Read the whole New Testament, Matthew to Revelation, about 3 chapters a day.", icon: "cross", days: 90 },
      { id: "gospels30", km: "ដំណឹងល្អទាំងបួនក្នុង ៣០ ថ្ងៃ", en: "The Gospels in 30 days", kmAbout: "ដើរតាមព្រះយេស៊ូវ តាមរយៈម៉ាថាយ ម៉ាកុស លូកា និងយ៉ូហាន ប្រហែល ៣ ជំពូកក្នុងមួយថ្ងៃ។", enAbout: "Walk with Jesus through Matthew, Mark, Luke and John, about 3 chapters a day.", icon: "walk", days: 30 },
      { id: "pspr31", km: "ទំនុកដំកើង និងសុភាសិតក្នុង ៣១ ថ្ងៃ", en: "Psalms and Proverbs in 31 days", kmAbout: "រាល់ថ្ងៃ៖ ទំនុកដំកើងប្រហែល ៥ ជំពូក និងសុភាសិត ១ ជំពូក សម្រាប់ការអធិស្ឋាន និងប្រាជ្ញា។", enAbout: "Each day about 5 psalms and one chapter of Proverbs, for prayer and wisdom.", icon: "music", days: 31 },
      { id: "paul30", km: "សំបុត្ររបស់ប៉ុលក្នុង ៣០ ថ្ងៃ", en: "Paul’s letters in 30 days", kmAbout: "អានសំបុត្រទាំង ១៣ របស់សាវកប៉ុល ពីរ៉ូមដល់ភីលេម៉ូន ប្រហែល ៣ ជំពូកក្នុងមួយថ្ងៃ។", enAbout: "Read Paul’s 13 letters, Romans to Philemon, about 3 chapters a day.", icon: "envelope", days: 30 },
    ];
    const total = wholeBible().reduce((n, x) => n + x[2], 0);
    const byTime = [10, 15, 20, 30, 45, 60, 90, 120].map((m) => {
      const days = Math.round(total / m), months = Math.round(days / 30.4), weeks = Math.round(days / 7);
      const spanEn = days >= 60 ? "about " + months + " months" : "about " + weeks + " weeks", spanKm = days >= 60 ? "ប្រហែល " + khN(months) + " ខែ" : "ប្រហែល " + khN(weeks) + " សប្ដាហ៍";
      return { id: "time" + m, m, km: "ព្រះគម្ពីរទាំងមូល · " + khN(m) + " នាទីក្នុងមួយថ្ងៃ", en: "Whole Bible · " + m + " minutes a day",
        kmAbout: "អានព្រះគម្ពីរទាំងមូល ពីលោកុប្បត្តិដល់វិវរណៈ ប្រហែល " + khN(m) + " នាទីរាល់ថ្ងៃ។ ចប់ក្នុង " + khN(days) + " ថ្ងៃ (" + spanKm + ")។",
        enAbout: "Read the whole Bible, Genesis to Revelation, about " + m + " minutes every day. Finish in " + days + " days (" + spanEn + ").", icon: "timer", days };
    });
    return base.concat(byTime);
  };
  const khN = (n) => String(n).replace(/[0-9]/g, (d) => KD[d]);
  let WHOLE = null;
  function wholeBible() { return WHOLE || (WHOLE = BOOKS.flatMap((b) => Array.from({ length: b.ch }, (_, i) => [b.c, i + 1, Math.max(1, ((LEN && LEN[b.c] && LEN[b.c][i]) || [0, 3])[1] || 1)]))); }
  const bookCh = (c) => { const b = BOOKS.find((x) => x.c === c); return Array.from({ length: b ? b.ch : 1 }, (_, i) => [c, i + 1]); };
  const rangeCh = (c, a, z) => Array.from({ length: z - a + 1 }, (_, i) => [c, a + i]);
  const booksCh = (codes) => codes.flatMap(bookCh);
  const split = (list, days) => Array.from({ length: days }, (_, k) => list.slice(Math.floor(k * list.length / days), Math.floor((k + 1) * list.length / days)));
  function byMinutes(days) {
    const list = wholeBible(), n = list.length, total = list.reduce((s, x) => s + x[2], 0), out = [];
    let i = 0, sum = 0;
    for (let d = 1; d <= days; d++) {
      if (d === days) { out.push(list.slice(i).map((x) => [x[0], x[1]])); break; }
      const goal = total * d / days; let j = i;
      do { sum += list[j][2]; j++; } while (j < n - (days - d) && sum + list[j][2] / 2 <= goal);
      out.push(list.slice(i, j).map((x) => [x[0], x[1]])); i = j;
    }
    return out;
  }
  const SCHED = {};
  function schedule(id) {
    if (SCHED[id]) return SCHED[id];
    const def = PLAN_DEFS().find((d) => d.id === id); let s;
    if (id.startsWith("time")) s = byMinutes(def.days);
    else if (id === "chrono") s = split(rangeCh("GEN", 1, 11).concat(bookCh("JOB"), rangeCh("GEN", 12, 50), booksCh(["EXO", "LEV", "NUM", "DEU", "JOS", "JDG", "RUT", "1SA", "2SA", "1CH", "PSA"]),
      rangeCh("1KI", 1, 11), rangeCh("2CH", 1, 9), booksCh(["PRO", "SNG", "ECC"]), rangeCh("1KI", 12, 22), rangeCh("2KI", 1, 14), booksCh(["JOL", "JON", "AMO", "HOS"]),
      rangeCh("2KI", 15, 17), booksCh(["ISA", "MIC"]), rangeCh("2KI", 18, 25), rangeCh("2CH", 10, 36), booksCh(["NAM", "ZEP", "HAB", "JER", "LAM", "OBA", "EZK", "DAN"]),
      rangeCh("EZR", 1, 6), booksCh(["HAG", "ZEC", "EST"]), rangeCh("EZR", 7, 10), booksCh(["NEH", "MAL"]), booksCh(["MAT", "MRK", "LUK", "JHN"]), rangeCh("ACT", 1, 14), booksCh(["GAL", "JAS"]),
      rangeCh("ACT", 15, 18), booksCh(["1TH", "2TH"]), rangeCh("ACT", 19, 20), booksCh(["1CO", "2CO", "ROM"]), rangeCh("ACT", 21, 28),
      booksCh(["EPH", "PHP", "COL", "PHM", "1TI", "TIT", "1PE", "HEB", "2TI", "2PE", "JUD", "1JN", "2JN", "3JN", "REV"])), 365);
    else if (id === "nt90") s = split(BOOKS.slice(39).flatMap((b) => bookCh(b.c)), 90);
    else if (id === "gospels30") s = split(booksCh(["MAT", "MRK", "LUK", "JHN"]), 30);
    else if (id === "pspr31") { const ps = split(bookCh("PSA"), 31); s = ps.map((x, k) => x.concat([["PRO", k + 1]])); }
    else if (id === "paul30") s = split(booksCh(["ROM", "1CO", "2CO", "GAL", "EPH", "PHP", "COL", "1TH", "2TH", "1TI", "2TI", "TIT", "PHM"]), 30);
    else s = split(BOOKS.flatMap((b) => bookCh(b.c)), 365);
    return (SCHED[id] = s);
  }
  const planTone = (id) => (id === "year" || id === "gospels30" ? "var(--brand-solid)" : id === "chrono" || id === "pspr31" ? "var(--navy)" : "var(--teal)");
  const planAccent = (id) => (id === "year" || id === "gospels30" ? "var(--brand-color)" : planTone(id));
  const pTitle = (d) => T(d.km, d.en);
  const daysText = (d) => T(khN(d.days) + NB + "ថ្ងៃ", d.days + NB + "days");
  const minutesPerDay = (d) => Math.max(3, Math.round(schedule(d.id).reduce((n, l) => n + chMinutes(l), 0) / Math.max(d.days, 1)));
  const minutesText = (d) => T("ប្រហែល " + khN(minutesPerDay(d)) + NB + "នាទី ក្នុងមួយថ្ងៃ", "About " + minutesPerDay(d) + NB + "min a day");
  function lengthText(d) {
    if (d.days < 60) { const w = Math.round(d.days / 7); return T(khN(d.days) + NB + "ថ្ងៃ" + NB + "· ប្រហែល " + khN(w) + NB + "សប្ដាហ៍", d.days + NB + "days" + NB + "· About " + w + NB + "weeks"); }
    const m = Math.round(d.days / 30.4); return T(khN(d.days) + NB + "ថ្ងៃ" + NB + "· ប្រហែល " + khN(m) + NB + "ខែ", d.days + NB + "days" + NB + "· About " + m + NB + "months");
  }
  function planLabel(list) {   // KBPlan.label: "លោកុប្បត្តិ ១–៣, ..."
    const parts = []; let i = 0;
    while (i < list.length) {
      let j = i; while (j + 1 < list.length && list[j + 1][0] === list[i][0]) j++;
      const b = bookOf(list[i][0]), name = bookName(b);
      parts.push(i === j ? name + " " + kh(list[i][1]) : name + " " + kh(list[i][1]) + "–" + kh(list[j][1]));
      i = j + 1;
    }
    return parts.join(", ");
  }
  // Progress kept on this phone, like KBStore.plans.
  const plans = () => store.get("plans", {});
  const savePlans = (p) => store.set("plans", p);
  const planState = (id) => { const s = plans()[id]; if (s) { s.doneDays = s.doneDays || []; s.ticks = s.ticks || []; } return s || null; };
  const setState = (id, s) => { const p = plans(); if (s) p[id] = s; else delete p[id]; savePlans(p); };
  const defOf = (id) => PLAN_DEFS().find((d) => d.id === id);
  function currentDay(id) { const s = planState(id), d = defOf(id); if (!s || !d) return 0; const now = s.pausedAt != null ? s.pausedAt : eraDay(); return Math.min(Math.max(now - s.start + 1, 1), d.days); }
  function nextDay(id) { const s = planState(id), d = defOf(id); if (!s) return 1; for (let k = 1; k <= d.days; k++) if (!s.doneDays.includes(k)) return k; return d.days; }
  function behind(id) { const s = planState(id); if (!s) return 0; const cur = currentDay(id); let n = 0; for (let k = 1; k < cur; k++) if (!s.doneDays.includes(k)) n++; return n; }
  const isTicked = (id, day, ch) => { const s = planState(id); return !!s && (s.doneDays.includes(day) || s.ticks.includes(day + ":" + ch[0] + "." + ch[1])); };
  function completeDay(s, id, day) {
    if (!s.doneDays.includes(day)) s.doneDays.push(day);
    const list = schedule(id)[day - 1] || []; s.ticks = s.ticks.filter((t) => !list.some((c) => t === day + ":" + c[0] + "." + c[1]));
    if (navigator.vibrate) navigator.vibrate(15);
    const d = defOf(id);
    if (s.doneDays.length >= d.days && s.finished == null) { s.finished = eraDay(); setTimeout(() => alert(T("អបអរសាទរ!\nអ្នកបានអាន «" + pTitle(d) + "» ចប់ហើយ។ «ព្រះបន្ទូលទ្រង់ជាចង្កៀងដល់ជើងទូលបង្គំ»។", "Congratulations!\nYou finished “" + pTitle(d) + "”. “Your word is a lamp to my feet.”")), 300); }
  }
  function logRead(b, c) { if (!stats.readDays.includes(today())) stats.readDays.push(today()); const k = b + "." + c; if (!stats.readChapters.includes(k)) stats.readChapters.push(k); saveStats(); }
  function toggleTick(id, day, ch) {
    const s = planState(id); if (!s) return;
    const key = day + ":" + ch[0] + "." + ch[1], list = schedule(id)[day - 1] || [];
    if (isTicked(id, day, ch)) {
      if (s.doneDays.includes(day)) { s.doneDays = s.doneDays.filter((x) => x !== day); list.forEach((c) => { const k = day + ":" + c[0] + "." + c[1]; if (!s.ticks.includes(k)) s.ticks.push(k); }); }
      s.ticks = s.ticks.filter((t) => t !== key);
    } else {
      s.ticks.push(key); logRead(ch[0], ch[1]);
      if (list.every((c) => s.ticks.includes(day + ":" + c[0] + "." + c[1]))) completeDay(s, id, day);
    }
    setState(id, s);
  }
  function toggleDay(id, day) {
    const s = planState(id); if (!s) return;
    if (s.doneDays.includes(day)) { s.doneDays = s.doneDays.filter((x) => x !== day); s.ticks = s.ticks.filter((t) => !t.startsWith(day + ":")); }
    else { (schedule(id)[day - 1] || []).forEach((c) => logRead(c[0], c[1])); completeDay(s, id, day); }
    setState(id, s);
  }
  const activePlans = () => PLAN_DEFS().filter((d) => planState(d.id));
  const ring = (v, size, line, color) => { const r = (size - line) / 2, C = 2 * Math.PI * r, pct = Math.round(v * 100);
    return '<span class="pring" style="width:' + (size + line) + "px;height:" + (size + line) + 'px"><svg viewBox="0 0 ' + (size + line) + " " + (size + line) + '"><circle cx="' + (size + line) / 2 + '" cy="' + (size + line) / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-opacity=".15" stroke-width="' + line + '"/><circle cx="' + (size + line) / 2 + '" cy="' + (size + line) / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + line + '" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - Math.max(0.001, Math.min(v, 1))) + '"/></svg><b style="font-size:' + Math.round(size * 0.24) + 'px">' + kh(pct) + "%</b></span>"; };

  function planTile(d, short) {
    const s = planState(d.id);
    const title = short && d.m ? T(khN(d.m) + NB + "នាទី ក្នុងមួយថ្ងៃ", d.m + NB + "minutes a day") : pTitle(d);
    const sub = d.id.startsWith("time") ? lengthText(d) : (pTitle(d).includes(daysText(d)) ? minutesText(d) : daysText(d) + " · " + minutesText(d));
    return '<a class="entry press" href="#/plan/' + d.id + '" style="padding:12px 16px">' + tileHTML(d.icon, planTone(d.id), 42) + '<span class="grow"><span class="tt" style="display:block;white-space:normal">' + esc(title) + '</span><span class="ss" style="display:block">' + esc(sub) + "</span>" +
      (s ? '<span class="t-cap1 b" style="display:block;color:' + (s.finished != null ? "var(--correct)" : "var(--brand-color)") + '">' + (s.finished != null ? T("បានបញ្ចប់", "Finished") : s.pausedAt != null ? T("បានផ្អាក", "Paused") : T("កំពុងអាន" + NB + "· ថ្ងៃទី " + khN(currentDay(d.id)), "Reading" + NB + "· Day " + currentDay(d.id))) + "</span>" : "") + "</span>" +
      (s ? ring(s.doneDays.length / d.days, 40, 4, planAccent(d.id)) : "") + icon("chev", "chev") + "</a>";
  }
  const AHEAD = {};
  function planReading(d, showTitle, link) {
    const s = planState(d.id), cur = currentDay(d.id), next = nextDay(d.id);
    const finished = (s && s.finished != null) || (s && s.doneDays.length >= d.days);
    const todayDay = next <= cur ? next : cur, todayDone = s && s.doneDays.includes(todayDay);
    const canAhead = todayDone && next > cur && !(s && s.doneDays.includes(next));
    const day = AHEAD[d.id] && canAhead ? next : todayDay, list = schedule(d.id)[day - 1] || [], dayDone = s && s.doneDays.includes(day);
    const bh = behind(d.id), paused = s && s.pausedAt != null;
    let h = '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:12px">';
    if (showTitle) h += "<" + (link ? 'a href="#/plan/' + d.id + '"' : "div") + ' class="row" style="gap:12px">' + tileHTML(d.icon, planTone(d.id), 42) + '<span class="grow"><span class="t-headline one" style="display:block">' + esc(pTitle(d)) + '</span><span class="t-cap1 sb sec num" style="display:block">' +
      T("ថ្ងៃទី " + khN(day) + " នៃ " + khN(d.days), "Day " + day + " of " + d.days) + (list.length ? T(NB + "· ប្រហែល " + khN(chMinutes(list)) + NB + "នាទី", NB + "· About " + chMinutes(list) + NB + "min") : "") + "</span></span>" +
      (dayDone && !finished ? '<span class="t-cap1 b" style="color:var(--correct);display:inline-flex;gap:4px;align-items:center">' + icon("checkCircle") + T("រួចរាល់", "Done") + "</span>" : "") + (link ? icon("chev", "chev") : "") + "</" + (link ? "a" : "div") + ">";
    h += '<span class="track1"><i style="width:' + ((s ? s.doneDays.length : 0) / d.days * 100) + "%;background:" + planAccent(d.id) + '"></i></span>';
    if (finished) h += '<p class="t-sub sb" style="color:var(--correct)">' + T("អ្នកបានបញ្ចប់ផែនការនេះហើយ។ សរសើរព្រះអម្ចាស់។", "You finished this plan. Praise the Lord.") + "</p>";
    else if (paused) h += '<p class="t-sub sec">' + T("ផែនការនេះបានផ្អាក។ បើកទំព័រផែនការដើម្បីបន្ត។", "This plan is paused. Open the plan to carry on.") + "</p>";
    else {
      if (bh > 0) h += '<div style="padding:12px;border-radius:12px;background:color-mix(in srgb,var(--brand-color) 8%,transparent)"><p class="t-sub sec" style="line-height:1.55">' +
        T("អ្នកនៅក្រោយ " + khN(bh) + NB + "ថ្ងៃ។ មិនអីទេ សូមបន្តពីកន្លែងដែលអ្នកបានឈប់។", "You’re " + bh + " " + (bh === 1 ? "day" : "days") + " behind. That’s fine, carry on where you stopped.") +
        '</p><button class="t-sub sb brandc" style="min-height:44px" data-plan="catchup" data-id="' + d.id + '">' + T("ប្ដូរកាលវិភាគឲ្យថ្ងៃនេះជាថ្ងៃទី " + khN(next), "Make today day " + next) + "</button></div>";
      h += '<div class="chlist">' + list.map((ch) => { const on = isTicked(d.id, day, ch), m = chMeta(ch[0], ch[1]);
        return '<div class="chrow"><button class="tick' + (on ? " on" : "") + '" data-plan="tick" data-id="' + d.id + '" data-day="' + day + '" data-ch="' + ch[0] + "." + ch[1] + '" aria-label="' + T("បានអាន", "Read") + '">' + icon(on ? "checkCircle" : "ring") + "</button>" +
          '<a class="grow row" href="#/bible/read/' + ch[0] + "/" + ch[1] + '" style="min-height:44px;padding-right:12px"><span class="grow"><span class="t-body sb" style="display:block;' + (on ? "color:var(--secondary);text-decoration:line-through" : "") + '">' + esc(bookName(bookOf(ch[0])) + " " + kh(ch[1])) + "</span>" +
          (m ? '<span class="t-cap1 sec">' + T(khN(m[0]) + NB + "ខ" + NB + "· " + khN(m[1]) + NB + "នាទី", m[0] + NB + "verses" + NB + "· " + m[1] + NB + "min") + "</span>" : "") + '</span><span class="t-sub sb brandc">' + T("អាន", "Read") + "</span>" + icon("chev", "chev") + "</a></div>"; }).join("") + "</div>";
      if (!dayDone) h += '<button class="startbtn press" style="background:var(--brand-solid);font-size:15px;font-weight:700" data-plan="day" data-id="' + d.id + '" data-day="' + day + '">' + icon("check") + T("ខ្ញុំបានអានរួចហើយ", "I’ve read it") + "</button>";
      else {
        h += '<p class="t-sub sec">' + T("ល្អណាស់។ ការអានថ្ងៃនេះរួចរាល់។ ជួបគ្នាថ្ងៃស្អែក។", "Well done. Today’s reading is done. See you tomorrow.") + "</p>";
        if (canAhead && !AHEAD[d.id]) h += '<button class="pill press" style="min-height:44px;padding:0 16px;font-size:15px;color:var(--brand-color);background:color-mix(in srgb,var(--brand-color) 10%,transparent);align-self:flex-start" data-plan="ahead" data-id="' + d.id + '">' + T("អានទុកមុន" + NB + "· ថ្ងៃទី " + khN(next), "Read ahead" + NB + "· Day " + next) + "</button>";
      }
      if (AHEAD[d.id] && canAhead && day !== todayDay) h += '<button class="t-sub sb sec" style="min-height:44px;align-self:flex-start" data-plan="back" data-id="' + d.id + '">' + T("ត្រឡប់ទៅថ្ងៃនេះ", "Back to today") + "</button>";
    }
    return h + "</div>";
  }
  async function plansPage() {
    await loadLengths();
    const active = activePlans(), all = PLAN_DEFS();
    const list = (defs, short) => '<div class="group plangrid" style="--div:72px">' + defs.map((d) => planTile(d, short)).join("") + "</div>";
    const head = (t, n) => '<div style="display:flex;flex-direction:column;gap:4px">' + sectionTitle(t) + (n ? '<p class="t-sub sec" style="line-height:1.55">' + esc(n) + "</p>" : "") + "</div>";
    page('<div class="stack" style="gap:22px"><div style="padding-top:12px">' + seg("bible", 3, BIBLE_SEG()) + "</div>" + header(T("ផែនការអាន", "Reading plans"), T("អានព្រះគម្ពីររាល់ថ្ងៃ", "Read the Bible every day")) +
      (active.length ? '<div class="stack12">' + sectionTitle(T("ការអានថ្ងៃនេះ", "Today’s reading")) + active.map((d) => planReading(d, true, true)).join("") + "</div>" : "") +
      '<div class="stack12">' + head(active.length ? T("ផែនការទាំងអស់", "All plans") : T("ជ្រើសផែនការមួយ", "Choose a plan"), active.length ? null : T("ផែនការជួយអ្នកឲ្យអានព្រះគម្ពីរបន្តិចៗរាល់ថ្ងៃ។ ចុចលើផែនការមួយដើម្បីមើល ហើយចាប់ផ្ដើម។", "A plan helps you read a little of the Bible every day. Tap a plan to see it, then start.")) + list(all.filter((d) => !d.id.startsWith("time"))) + "</div>" +
      '<div class="stack12">' + head(T("តាមពេលអានរាល់ថ្ងៃ", "By reading time each day"), T("ព្រះគម្ពីរទាំងមូល ពីលោកុប្បត្តិដល់វិវរណៈ។ ជ្រើសរយៈពេលដែលអ្នកមានរាល់ថ្ងៃ។", "The whole Bible, Genesis to Revelation. Choose the time you have each day.")) + list(all.filter((d) => d.id.startsWith("time")), true) + "</div></div>", "bible", true);
  }
  async function planDetail(id) {
    await loadLengths();
    const d = defOf(id); if (!d) { location.hash = "#/bible/3"; return; }
    const s = planState(id), cur = currentDay(id), sched = schedule(id);
    const chapters = sched.reduce((n, l) => n + l.length, 0);
    const fact = (ic, t) => '<div class="fact">' + icon(ic) + "<span>" + esc(t) + "</span></div>";
    let days = "";
    for (let k = 1; k <= d.days; k++) {
      const l = sched[k - 1] || [], done = s && s.doneDays.includes(k), first = l.find((c) => !isTicked(id, k, c)) || l[0];
      days += '<div class="dayrow" id="day' + k + '">' + (s ? '<button class="tick' + (done ? " on" : "") + '" data-plan="day" data-id="' + id + '" data-day="' + k + '" aria-label="' + T("ថ្ងៃទី " + khN(k) + " បានអាន", "Day " + k + " read") + '">' + icon(done ? "checkCircle" : "ring") + "</button>" : "") +
        '<a class="grow" style="min-height:44px;display:flex;flex-direction:column;justify-content:center;padding:6px 0" href="' + (first ? "#/bible/read/" + first[0] + "/" + first[1] : "#") + '"><span class="t-cap1 b num" style="color:' + (s && k === cur ? "var(--brand-color)" : "var(--secondary)") + '">' + T("ថ្ងៃទី " + khN(k), "Day " + k) + (s && k === cur && !done ? T(NB + "· ថ្ងៃនេះ", NB + "· Today") : "") + "</span>" +
        '<span class="t-sub" style="' + (done ? "color:var(--secondary)" : "") + '">' + esc(planLabel(l)) + "</span></a></div>";
    }
    const actions = !s ? '<button class="btn solid press" data-plan="start" data-id="' + id + '">' + icon("play") + T("ចាប់ផ្ដើម", "Start") + "</button>"
      : '<div class="hrow">' + (s.finished == null ? (s.pausedAt != null ? '<button class="btn solid press" data-plan="resume" data-id="' + id + '">' + icon("play") + T("បន្ត", "Resume") + "</button>" : '<button class="btn secondary press" data-plan="pause" data-id="' + id + '">' + icon("pause") + T("ផ្អាក", "Pause") + "</button>") : "") +
        '<button class="btn secondary press" data-plan="restart" data-id="' + id + '">' + icon("ccw") + T("ចាប់ផ្ដើមឡើងវិញ", "Restart") + '</button></div><button class="t-sub sb" style="color:var(--wrong);min-height:44px;width:100%;text-align:center" data-plan="stop" data-id="' + id + '">' + T("ឈប់ផែនការនេះ", "Stop this plan") + "</button>";
    page('<div class="stack" style="gap:20px"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/bible/3" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" +
      '<div style="display:flex;flex-direction:column;gap:16px"><div class="row" style="gap:16px">' + tileHTML(d.icon, planTone(id), 56) + '<div class="grow"><h1 class="t-title2" style="line-height:1.4">' + esc(pTitle(d)) + '</h1><p class="t-sub sb" style="color:' +
        (s && s.finished != null ? "var(--correct)" : !s ? "var(--secondary)" : "var(--brand-color)") + '">' + (!s ? T("មិនទាន់ចាប់ផ្ដើម", "Not started") : s.finished != null ? T("បានបញ្ចប់", "Finished") : s.pausedAt != null ? T("បានផ្អាក", "Paused") : T("កំពុងអាន" + NB + "· ថ្ងៃទី " + khN(cur), "Reading" + NB + "· Day " + cur)) + "</p></div>" +
        (s ? ring(s.doneDays.length / d.days, 64, 7, planAccent(id)) : "") + '</div><p class="t-body" style="line-height:1.6">' + esc(T(d.kmAbout, d.enAbout)) + "</p>" +
        '<div class="facts">' + fact("calendar", daysText(d)) + fact("bookClosed", T(khCount(chapters) + NB + "ជំពូក", chapters + NB + "chapters")) + fact("clockFill", minutesText(d)) + "</div>" + actions + "</div>" +
      (s ? '<div class="stack12"><p class="t-sub sb sec">' + T("ការអានថ្ងៃនេះ", "Today’s reading") + "</p>" + planReading(d, false, false) + "</div>" : "") +
      '<div class="stack12"><p class="t-sub sb sec">' + T("គ្រប់ថ្ងៃ", "All days") + '</p><div class="group" style="--div:16px">' + days + "</div></div></div>", null);
    if (s && cur > 3) { const el = document.getElementById("day" + cur); if (el) el.scrollIntoView({ block: "center" }); }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-plan]"); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const a = b.dataset.plan, id = b.dataset.id, day = Number(b.dataset.day);
    const s = planState(id);
    if (a === "tick") { const [c, n] = b.dataset.ch.split("."); toggleTick(id, day, [c, Number(n)]); }
    else if (a === "day") toggleDay(id, day);
    else if (a === "catchup" && s) { s.start = eraDay() - nextDay(id) + 1; setState(id, s); }
    else if (a === "ahead") AHEAD[id] = true;
    else if (a === "back") AHEAD[id] = false;
    else if (a === "start") setState(id, { start: eraDay(), doneDays: [], ticks: [] });
    else if (a === "pause" && s) { s.pausedAt = eraDay(); setState(id, s); }
    else if (a === "resume" && s && s.pausedAt != null) { s.start += eraDay() - s.pausedAt; delete s.pausedAt; setState(id, s); }
    else if (a === "restart") { if (!confirm(T("ចាប់ផ្ដើមពីថ្ងៃទី ១ វិញ?\nថ្ងៃដែលបានធីកទាំងអស់នឹងត្រូវលុប។", "Start again from day 1?\nAll ticked days will be cleared."))) return; setState(id, { start: eraDay(), doneDays: [], ticks: [] }); }
    else if (a === "stop") { if (!confirm(T("ឈប់ផែនការនេះ?\nវានឹងលែងបង្ហាញនៅទំព័រថ្ងៃនេះ ហើយថ្ងៃដែលបានធីកនឹងត្រូវលុប។", "Stop this plan?\nIt leaves the Today page and its ticked days are cleared."))) return; setState(id, null); }
    keepScroll = true; route();
  }, true);

  // ---------- Bible games (GamesView.swift: hub and Bible journey) ----------
  const journeyBooks = async () => { const qs = await data("questions"); const has = new Set(qs.map((q) => q.book)); return BOOKS.filter((b) => has.has(b.q)); };
  const jStars = () => stats.journeyStars || {};
  const starsFor = (p) => (p >= 90 ? 3 : p >= 70 ? 2 : p >= 50 ? 1 : 0);
  async function gamesHub() {
    const jb = await journeyBooks(), st = jStars();
    const done = jb.filter((b) => (st[b.q] || 0) > 0).length, stars = jb.reduce((n, b) => n + (st[b.q] || 0), 0);
    const best = stats.bestArcade || {};
    const row = (href, ic, color, title, sub, b) => '<a class="card entry press" href="' + href + '">' + tileHTML(ic, color, 52) + '<span class="grow"><span class="tt" style="display:block">' + esc(title) + '</span><span class="ss" style="display:block">' + esc(sub) + "</span></span>" +
      (b > 0 ? '<span class="t-sub sb sec row" style="gap:4px"><span style="color:var(--gold)">' + icon("trophy") + "</span>" + kh(b) + "</span>" : "") + icon("chev", "chev") + "</a>";
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/0" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" +
      header(T("ហ្គេមព្រះគម្ពីរ", "Bible games"), T("ដំណើរព្រះគម្ពីរ ប៉េងប៉ោង រត់ប្រណាំងជំនឿ" + NB + "និងច្រើនទៀត", "Journey, balloons, Faith Run and more")) +
      '<a class="jcard press" href="#/journey"><div class="row" style="align-items:flex-start"><div class="grow"><p class="t-title3 b">' + T("ដំណើរព្រះគម្ពីរ", "Bible journey") + '</p><p class="t-sub" style="opacity:.85;margin-top:4px">' +
        T("ធ្វើដំណើរពីលោកុប្បត្តិ ដល់វិវរណៈ", "Travel from Genesis to Revelation") + '</p></div><span style="opacity:.9">' + icon("map", "big") + '</span></div><span class="wtrack"><i style="width:' + (done ? Math.max(2, done / jb.length * 100) : 0) + '%"></i></span>' +
        '<div class="row t-sub sb num"><span class="grow row" style="gap:6px">' + icon("flag") + T(kh(done) + " នៃ " + kh(jb.length) + " កម្រិត", done + " of " + jb.length + NB + "levels") + '</span><span class="row" style="gap:6px">' + icon("star") + T(kh(stars) + " នៃ " + kh(jb.length * 3), stars + " of " + jb.length * 3) + "</span></div></a>" +
      '<h2 class="st" style="padding-top:10px">' + T("ហ្គេម", "Games") + '</h2><div class="gcols">' +
        row("#/balloons", "balloon", "#E65261", T("ប៉េងប៉ោងព្រះគម្ពីរ", "Bible balloons"), T("ចុចប៉េងប៉ោងចម្លើយត្រូវ មុនវាហោះបាត់", "Pop the right answer before it floats away"), 0) +
        row("#/runner", "run", "#E86A1A", T("រត់ប្រណាំងជំនឿ", "Faith Run"), T("រត់ លោត ហើយឆ្លើយសំណួរ" + NB + "· ពិភព ៤", "Run, jump, answer" + NB + "· 4 worlds"), 0) +
        row("#/block", "stack", "#3E8E5E", T("កោះប្លុក", "Block Island"), T("ហ្គេមព្រះគម្ពីរសម្រាប់គ្រប់វ័យ៖ កម្រិត ១៦ និងផ្កាយ", "Bible game for all ages: 16" + NB + "levels and stars"), 0) + "</div>" +
      '<h2 class="st" style="padding-top:10px">' + T("សំណួររហ័ស", "Quick challenges") + '</h2><div class="gcols">' +
        row("#/arcade/survival", "heart", "#E04D66", T("បីជីវិត", "Three lives"), T("ឆ្លើយខុស បាត់មួយជីវិត", "Lose a life for each wrong answer"), best.survival || 0) +
        row("#/arcade/speed", "stopwatch", "#F28C1F", T("ល្បឿន ៦០" + NB + "វិនាទី", "60-second speed"), T("ឆ្លើយឲ្យបានច្រើនបំផុត", "Answer as many as you can"), best.speed || 0) +
        row("#/arcade/ladder", "stairs", "#21949E", T("ឡើងជណ្ដើរ", "Ladder climb"), T("១៥ ជាន់ ពិបាកឡើងៗ", "15 steps, each one harder"), best.ladder || 0) + "</div></div>", null, true);
  }
  async function journeyMap() {
    const jb = await journeyBooks(), st = jStars();
    const total = jb.length, finished = jb.filter((b) => (st[b.q] || 0) > 0).length, stars = jb.reduce((n, b) => n + (st[b.q] || 0), 0);
    const cur = Math.max(0, jb.findIndex((b) => !(st[b.q] > 0))) === -1 ? total - 1 : jb.findIndex((b) => !(st[b.q] > 0));
    const off = (i) => Math.sin(i * Math.PI / 3) * 90;
    let h = '<div class="snav"><a class="hbtn press" href="#/games" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</a><p class="t-headline grow center">' + T("ដំណើរព្រះគម្ពីរ", "Bible journey") + '</p><span style="width:44px"></span></div>' +
      '<div class="jmap"><div class="card" style="padding:16px;display:flex;flex-direction:column;gap:10px;width:100%;max-width:520px"><div class="row"><span class="t-headline grow">' + T("បានបញ្ចប់ " + kh(finished) + " នៃ " + kh(total) + NB + "គម្ពីរ", finished + " of " + total + NB + "books done") +
      '</span><span class="t-sub sec">' + T("ផ្កាយ " + kh(stars) + " នៃ " + kh(total * 3), stars + " of " + total * 3 + NB + "stars") + '</span></div><span class="track1"><i style="width:' + finished / total * 100 + '%;background:var(--correct)"></i></span><p class="t-foot sec">' +
      T("ឆ្លើយត្រូវ ៥០% ដើម្បីបើកគម្ពីរបន្ទាប់។", "Get 50% right to open the next book.") + "</p></div>";
    jb.forEach((b, i) => {
      if (i === 0 || i === jb.findIndex((x) => BOOKS.indexOf(x) >= 39)) { const nt = i !== 0; h += '<div class="jsec" style="--c:' + (nt ? "var(--brand-color)" : "var(--teal)") + '"><i></i><span>' + (nt ? T("គម្ពីរសញ្ញាថ្មី", "New Testament") : T("គម្ពីរសញ្ញាចាស់", "Old Testament")) + "</span><i></i></div>"; }
      const s = st[b.q] || 0, open = i === 0 || (st[jb[i - 1].q] || 0) > 0, color = BOOKS.indexOf(b) < 39 ? "var(--teal)" : "var(--brand-color)";
      h += '<a class="jnode press" style="transform:translateX(' + off(i) + 'px)" ' + (open ? 'href="#/quiz/journey/' + b.c + '"' : 'href="#/journey" data-locked="1"') + ">" +
        '<span class="jc' + (i === cur ? " cur" : "") + '" style="--c:' + color + '"><b style="background:' + (open ? color : "rgba(128,128,128,.18)") + '">' + (open ? kh(i + 1) : '<span class="sec">' + icon("lock") + "</span>") + "</b></span>" +
        '<span class="jst">' + [0, 1, 2].map((k) => '<span style="color:' + (k < s ? "var(--gold)" : "rgba(128,128,128,.35)") + '">' + icon(k < s ? "star" : "starLine") + "</span>").join("") + "</span>" +
        '<span class="t-cap1 sb one" style="color:' + (open ? "var(--label)" : "var(--secondary)") + '">' + esc(bookName(b)) + "</span></a>";
      if (i < jb.length - 1) { const a = off(i), z = off(i + 1), dn = s > 0;
        h += '<svg class="jcon" viewBox="0 0 300 44" width="300" height="44"><path d="M' + (150 + a) + " 10 L" + (150 + z) + ' 36" stroke="' + (dn ? "var(--correct)" : "rgba(128,128,128,.3)") + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9" fill="none"/></svg>'; }
    });
    h += '<div class="center" style="padding-top:24px"><span style="color:var(--gold)">' + icon("flagChecker", "big") + '</span><p class="t-sub sb sec">' + T("ចប់ដំណើរ", "Finish") + "</p></div></div>";
    page(h, null);
    const node = $app.querySelectorAll(".jnode")[cur];
    if (cur > 2 && node) node.scrollIntoView({ block: "center" });
  }
  document.addEventListener("click", (e) => { const l = e.target.closest("[data-locked]"); if (!l) return; e.preventDefault(); alert(T("កម្រិតនេះនៅចាក់សោ\nឆ្លើយត្រូវយ៉ាងហោចណាស់ ៥០% នៅកម្រិតមុន ដើម្បីបើកកម្រិតនេះ។", "This level is locked\nGet at least 50% right on the previous level to unlock this one.")); }, true);

  // ---------- Quick challenges (ArcadeGame.swift) ----------
  const ARC = {
    survival: { km: "បីជីវិត", en: "Three lives", icon: "heart", color: "#E04D66", rules: [["heart", "var(--wrong)", "អ្នកមាន ៣ ជីវិត។ ឆ្លើយខុស ឬអស់ពេល បាត់មួយជីវិត", "You have 3 lives. A wrong answer or running out of time costs one"], ["clockFill", "var(--gold)", "មាន ១៥" + NB + "វិនាទីសម្រាប់សំណួរនីមួយៗ", "15" + NB + "seconds for each question"], ["arrowRight", "var(--correct)", "សំណួរពិបាកឡើងៗ ពេលអ្នកលេងយូរ", "Questions get harder as you go"]] },
    speed: { km: "ល្បឿន ៦០" + NB + "វិនាទី", en: "60-second speed", icon: "stopwatch", color: "#F28C1F", rules: [["stopwatch", "var(--gold)", "មាន ៦០" + NB + "វិនាទីសម្រាប់ហ្គេមទាំងមូល", "60" + NB + "seconds for the whole game"], ["check", "var(--correct)", "ចុចចម្លើយ ហើយសំណួរបន្ទាប់មកភ្លាម", "Tap an answer and the next question comes at once"], ["flame", "#F28C1F", "ឆ្លើយត្រូវជាប់គ្នា បានពិន្ទុបន្ថែម", "Right answers in a row earn bonus points"]] },
    ladder: { km: "ឡើងជណ្ដើរ", en: "Ladder climb", icon: "stairs", color: "#21949E", rules: [["stairs", "#21949E", "ឆ្លើយត្រូវ ដើម្បីឡើងមួយជាន់ ដល់ជាន់ទី ១៥", "Answer right to climb one step, up to step 15"], ["xCircle", "var(--wrong)", "ឆ្លើយខុសម្ដង ហ្គេមចប់", "One wrong answer ends the game"], ["half", "var(--brand-color)", "ជំនួយ៖ លុបចម្លើយខុស ២ និងរំលងសំណួរ (ម្ដងៗ)", "Helpers: remove 2 wrong answers and skip a question (once each)"]] },
  };
  const LADDER = [10, 20, 30, 50, 75, 100, 150, 200, 300, 400, 500, 650, 800, 900, 1000];
  const FAMILIAR = new Set(["លោកុប្បត្តិ", "និក្ខមនំ", "យ៉ូស្វេ", "ពួកចៅហ្វាយ", "នាងរស់", "សាំយូអែល ទី១", "សាំយូអែល ទី២", "ដានីយ៉ែល", "យ៉ូណាស", "ទំនុកដំកើង", "ម៉ាថាយ", "ម៉ាកុស", "លូកា", "យ៉ូហាន", "កិច្ចការ"]);
  const MIDDLE = new Set(["លេវីវិន័យ", "ជនគណនា", "ចោទិយកថា", "ពង្សាវតារក្សត្រ ទី១", "ពង្សាវតារក្សត្រ ទី២", "អេសធើរ", "យ៉ូប", "សុភាសិត", "អេសាយ", "យេរេមា", "រ៉ូម", "កូរិនថូស ទី១", "កាឡាទី", "អេភេសូរ", "ភីលីព", "ហេព្រើរ", "យ៉ាកុប", "ពេត្រុស ទី១", "យ៉ូហាន ទី១", "វិវរណៈ"]);
  const difficulty = (q) => { let s = FAMILIAR.has(q.book) ? 0 : MIDDLE.has(q.book) ? 2 : 3; if ([...q.answer].length > 30) s++; if ([...q.question].length > 110) s++; return s <= 1 ? 0 : s <= 3 ? 1 : 2; };
  let A = null, aTick = null;
  const aStop = () => { if (aTick) { clearInterval(aTick); aTick = null; } };
  function arcadeIntro(mode) {
    const m = ARC[mode]; if (!m) { location.hash = "#/games"; return; }
    const best = (stats.bestArcade || {})[mode] || 0;
    page('<div class="stack" style="padding-top:8px"><div class="row"><a class="hbtn press" href="#/games" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</a></div>" +
      '<div class="center" style="display:flex;flex-direction:column;align-items:center;gap:12px">' + tileHTML(m.icon, m.color, 84) + '<h1 class="t-title1">' + esc(T(m.km, m.en)) + "</h1>" +
      (best ? '<span class="cpill gold">' + icon("trophy") + T("ពិន្ទុខ្ពស់បំផុត " + khCount(best), "Best score " + best) + "</span>" : "") + "</div>" +
      '<div class="card" style="padding:6px 16px">' + m.rules.map((r) => '<div class="row" style="gap:14px;min-height:56px"><span style="color:' + r[1] + '">' + icon(r[0], "big24") + '</span><span class="t-body">' + esc(T(r[2], r[3])) + "</span></div>").join("") + "</div>" +
      '<button class="btn primary press" data-arc="start" data-mode="' + mode + '">' + icon("play") + T("ចាប់ផ្ដើម", "Start") + "</button></div>", null);
  }
  async function arcadeStart(mode) {
    const all = await data("questions");
    const pools = [[], [], []]; shuffle(all).forEach((q) => pools[difficulty(q)].push(q));
    A = { mode, pools, score: 0, correct: 0, answered: 0, lives: 3, combo: 0, bestCombo: 0, step: 0, fifty: false, skip: false, n: 1, hist: [], left: mode === "speed" ? 60 : mode === "ladder" ? 30 : 15, done: false };
    aNext(true);
  }
  function aTarget() { const a = A; return a.mode === "ladder" ? (a.step < 5 ? 0 : a.step < 10 ? 1 : 2) : a.mode === "survival" ? (a.answered < 8 ? 0 : a.answered < 20 ? 1 : 2) : (a.answered < 10 ? 0 : 1); }
  function aDraw() { let l = aTarget(); for (let k = 0; k < 3; k++) { const q = A.pools[l].pop(); if (q) return q; l = (l + 1) % 3; } return null; }
  function aNext(first) {
    if (!first) A.n++;
    A.q = aDraw(); if (!A.q) { A.done = true; return arcadeEnd(); }
    A.choices = shuffle([qAnswer(A.q)].concat(qWrong(A.q))); A.sel = undefined; A.removed = [];
    if (A.mode !== "speed") A.left = A.mode === "ladder" ? 30 : 15;
    aShow(); aRun();
  }
  function aRun() {
    aStop(); tStop(); clearInterval(PT); if (p[0] !== "balloons") { cancelAnimationFrame(bRaf); BG = null; }
    aTick = setInterval(() => {
      A.left = Math.max(0, A.left - 0.1);
      const el = document.getElementById("atimer"); if (el) { const tot = A.mode === "speed" ? 60 : A.mode === "ladder" ? 30 : 15; el.querySelector("i").style.width = A.left / tot * 100 + "%"; el.querySelector(".sec").textContent = kh(Math.ceil(A.left - 1e-9)); el.classList.toggle("low", A.left / tot <= 0.25); }
      if (A.left <= 0) { aStop(); if (A.mode === "speed") { A.done = true; arcadeEnd(); } else if (A.sel === undefined) { A.sel = null; A.answered++; A.hist.push({ q: A.q, picked: null }); A.combo = 0; if (A.mode === "survival") A.lives--; aShow(); } }
    }, 100);
  }
  function aShow() {
    const m = ARC[A.mode], q = A.q, answered = A.sel !== undefined, right = qAnswer(q), letters = S.lang === "km" ? ["ក", "ខ", "គ", "ឃ"] : ["A", "B", "C", "D"];
    const tot = A.mode === "speed" ? 60 : A.mode === "ladder" ? 30 : 15;
    let status = "";
    if (A.mode === "survival") status = '<div class="row" style="gap:4px;color:var(--wrong)">' + [0, 1, 2].map((k) => '<span style="opacity:' + (k < A.lives ? 1 : 0.25) + '">' + icon("heart") + "</span>").join("") + "</div>";
    if (A.mode === "ladder") status = '<span class="t-sub sb sec">' + T("ជាន់ទី " + kh(A.step + 1) + " / ១៥ · " + khCount(LADDER[Math.min(A.step, 14)]) + " ពិន្ទុ", "Step " + (A.step + 1) + " of 15 · " + LADDER[Math.min(A.step, 14)] + " points") + "</span>";
    page('<div class="qtop"><div class="bar1"><button class="hbtn press" data-arc="quit" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</button><div class="mid"><p class="t-cap1 sec">' + esc(T(m.km, m.en)) + '</p><p class="t-sub sb num">' + T("សំណួរ " + kh(A.n), "Question " + A.n) + '</p></div><span class="score">' + icon("star") + khCount(A.score) + "</span></div>" +
      '<div class="row" style="justify-content:space-between;min-height:24px">' + status + "</div>" +
      '<div class="timer' + (A.left / tot <= 0.25 ? " low" : "") + '" id="atimer">' + icon("clock") + '<span class="track"><i style="width:' + A.left / tot * 100 + '%"></i></span><span class="sec">' + kh(Math.ceil(A.left)) + "</span></div></div>" +
      '<div class="stack10' + (answered && A.mode !== "speed" ? " quiz-pad" : "") + '" style="gap:16px;padding-top:16px"><div class="qcard"><div class="refrow"><span class="refchip">' + icon("bookClosedLine") + esc(qRef(q)) + '</span></div><p class="q">' + esc(qText(q)) + "</p></div>" +
      (A.mode === "ladder" && !answered ? '<div class="lifes"><button class="life press" data-arc="fifty"' + (A.fifty ? " disabled" : "") + ">" + icon(A.fifty ? "check" : "half") + T("៥០/៥០", "50/50") + '</button><button class="life press" data-arc="skip"' + (A.skip ? " disabled" : "") + ">" + icon(A.skip ? "check" : "arrowRight") + T("រំលង", "Skip") + "</button></div>" : "") +
      '<div class="opts">' + A.choices.map((ch, k) => { let cls = "opt press", mk = "";
        if (A.removed.includes(ch) && !answered) cls += " gone"; else if (answered) { if (ch === right) { cls += " right"; mk = icon("checkCircle"); } else if (ch === A.sel) { cls += " bad shake"; mk = icon("xCircle"); } else cls += " dim"; }
        return '<button class="' + cls + '" data-arcans="' + k + '"' + (answered || A.removed.includes(ch) ? " disabled" : "") + '><span class="k">' + letters[k] + '</span><span class="tx">' + esc(ch) + '</span><span class="mk">' + mk + "</span></button>"; }).join("") + "</div></div>" +
      (answered && A.mode !== "speed" ? (function () { const ok = A.sel === right, end = (A.mode === "survival" && A.lives <= 0) || (A.mode === "ladder" && (!ok || A.step === 15));
        return '<div class="fb ' + (ok ? "ok" : "no") + '"><div class="in"><div class="head">' + icon(ok ? "checkCircle" : A.sel === null ? "clockFill" : "xCircle") + '<div class="grow"><p class="h1">' + (ok ? T("ត្រឹមត្រូវ", "Correct") : A.sel === null ? T("អស់ពេលហើយ", "Time’s up") : T("មិនត្រឹមត្រូវ", "Not quite")) + "</p>" +
          (ok ? "" : '<p class="ans">' + T("ចម្លើយត្រឹមត្រូវ៖ ", "Correct answer: ") + esc(right) + "</p>") + '</div></div><button class="btn solid press" data-arc="next">' + (end ? T("មើលលទ្ធផល", "See results") : T("សំណួរបន្ទាប់", "Next question")) + "</button></div></div>"; })() : ""), null);
  }
  function aAnswer(k) {
    if (A.sel !== undefined || A.done) return;
    const ch = A.choices[k]; if (A.removed.includes(ch)) return;
    A.sel = ch; A.answered++; A.hist.push({ q: A.q, picked: ch });
    const ok = ch === qAnswer(A.q);
    if (ok) { A.correct++; A.combo++; A.bestCombo = Math.max(A.bestCombo, A.combo); if (A.mode === "survival") A.score++; else if (A.mode === "speed") A.score += 10 + Math.min(A.combo - 1, 5) * 2; else { A.score = LADDER[A.step]; A.step++; } }
    else { A.combo = 0; if (A.mode === "survival") A.lives--; }
    if (navigator.vibrate) navigator.vibrate(ok ? 12 : [20, 40, 20]);
    if (A.mode === "speed") { aShow(); setTimeout(() => { if (A && !A.done) aNext(); }, 450); }
    else { aStop(); aShow(); }
  }
  function aContinue() {
    const ok = A.sel === qAnswer(A.q);
    if ((A.mode === "survival" && A.lives <= 0) || (A.mode === "ladder" && (!ok || A.step === 15))) { A.done = true; return arcadeEnd(); }
    aNext();
  }
  function arcadeEnd() {
    aStop();
    const m = ARC[A.mode], best = stats.bestArcade || (stats.bestArcade = {}), isBest = A.score > (best[A.mode] || 0);
    if (isBest) best[A.mode] = A.score;
    stats.answered += A.answered; stats.correct += A.correct; saveStats();
    const won = A.mode === "ladder" && A.step === 15;
    page('<div class="stack" style="padding-top:12px"><div class="card res">' + tileHTML(m.icon, m.color, 64) + '<p class="t-sub sb sec">' + esc(T(m.km, m.en)) + '</p><p style="font-size:48px;font-weight:700" class="num">' + khCount(A.score) + "</p>" +
      '<h1 class="t-title2">' + (won ? T("អ្នកឡើងដល់កំពូល!", "You reached the top!") : isBest && A.score > 0 ? T("ពិន្ទុខ្ពស់បំផុតថ្មី!", "New best score!") : T("ហ្គេមចប់", "Game over")) + "</h1>" +
      '<p class="t-body sec">' + T("ឆ្លើយត្រូវ " + kh(A.correct) + " ក្នុងចំណោម " + kh(A.answered) + NB + "សំណួរ", A.correct + " of " + A.answered + " right") + "</p>" +
      (A.bestCombo >= 3 ? '<span class="cpill blue">' + icon("bolt") + T("ត្រូវជាប់គ្នា " + kh(A.bestCombo) + NB + "សំណួរ", A.bestCombo + " right in a row") + "</span>" : "") +
      '<span class="cpill gold">' + icon("trophy") + T("ពិន្ទុខ្ពស់បំផុត " + khCount(best[A.mode] || 0), "Best " + (best[A.mode] || 0)) + "</span></div>" +
      '<div class="stack12"><button class="btn primary press" data-arc="start" data-mode="' + A.mode + '">' + icon("ccw") + T("លេងម្ដងទៀត", "Play again") + '</button><a class="btn secondary press" href="#/games">' + icon("gamepad") + T("ហ្គេមព្រះគម្ពីរ", "Bible games") + "</a></div></div>", null);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-arc],[data-arcans]"); if (!b) return;
    if (b.dataset.arcans != null) { if (!b.disabled) aAnswer(Number(b.dataset.arcans)); return; }
    const a = b.dataset.arc;
    if (a === "start") arcadeStart(b.dataset.mode);
    else if (a === "next") aContinue();
    else if (a === "quit") { if (confirm(T("ចាកចេញពីហ្គេមនេះ?", "Quit this game?"))) { aStop(); A = null; location.hash = "#/games"; } }
    else if (a === "fifty" && !A.fifty) { A.fifty = true; A.removed = shuffle(A.choices.filter((c) => c !== qAnswer(A.q))).slice(0, 2); aShow(); }
    else if (a === "skip" && !A.skip) { A.skip = true; aStop(); const q = aDraw(); if (q) { A.q = q; A.choices = shuffle([qAnswer(q)].concat(qWrong(q))); A.removed = []; A.left = 30; } aShow(); aRun(); }
  });

  // ---------- Words (KhmerBibleWords.swift, KBWordQuiz) ----------
  let WORDS = null, NAMES = null;
  const loadWords = async () => { if (!WORDS) { const [w, n] = await Promise.all([data("bible_words"), data("bible_names")]); WORDS = w; NAMES = n; } return WORDS; };
  const isName = (w) => w.p === "name" || w.p === "place" || w.p === "person";
  const myWords = () => store.get("words", []);
  const WUI = { search: "", sort: 0, filter: 0, limit: 120 };
  const wordKey = (w) => encodeURIComponent(w.en);
  function wordsGroup() {
    const n = myWords().length;
    return '<div class="stack12">' + sectionTitle(T("ពាក្យ និងភាសា", "Words and languages")) + '<div class="group" style="--div:72px">' +
      entryRow("#/words", "bookClosed", "var(--teal)", T("ពាក្យទាំងអស់ក្នុងព្រះគម្ពីរ", "Every word in the Bible"), T(khCount(5859) + NB + "ពាក្យ" + NB + "· ខ្មែរ" + NB + "· អង់គ្លេស" + NB + "· កូរ៉េ", "5,859" + NB + "words" + NB + "· Khmer" + NB + "· English" + NB + "· Korean")) +
      entryRow("#/practice", "globe", "var(--navy)", T("ហាត់ភាសាអង់គ្លេស និងកូរ៉េ", "English and Korean practice"), T("អាន" + NB + "· ស្ដាប់" + NB + "· និយាយ" + NB + "· បកប្រែ", "Read" + NB + "· Listen" + NB + "· Speak" + NB + "· Translate")) +
      entryRow("#/mywords", "bookmark", "var(--gold)", T("ពាក្យរបស់ខ្ញុំ", "My words"), n ? (n === 1 ? T("ពាក្យដែលបានរក្សាទុក ១", "1 saved word") : T("ពាក្យដែលបានរក្សាទុក " + khCount(n), n + " saved words")) : T("រក្សាទុកពាក្យពេលអានព្រះគម្ពីរ", "Save words as you read the Bible")) + "</div>" +
      '<a class="card entry press" href="#/wordquiz" style="padding:14px">' + tileHTML("qBubble", "var(--teal)", 44) + '<span class="grow"><span class="tt" style="display:block">' + T("ល្បែងសំណួរពាក្យ", "Word quiz") + '</span><span class="ss" style="display:block">' +
        T("រូបភាព" + NB + "· ស្ដាប់" + NB + "· ៣" + NB + "ភាសា", "Pictures" + NB + "· Listening" + NB + "· 3" + NB + "languages") + '</span></span><span class="playpill">' + T("លេង", "Play") + "</span></a></div>";
  }
  const wordCanvas = (w, cls) => w.sc ? '<canvas class="scene ' + (cls || "") + '" data-word="' + wordKey(w) + '" aria-hidden="true"></canvas>' : "";
  function paintWords(animate) {
    const FS = window.FaithScenes; if (!FS) return;
    const all = (WORDS || []).concat(NAMES || []);
    const find = (k) => all.find((w) => wordKey(w) === k);
    const obs = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => { if (!en.isIntersecting) return; obs.unobserve(en.target); const w = find(en.target.dataset.word); if (w && w.sc) FS.render(en.target, w.sc, { names: false, lang: S.lang }); }), { rootMargin: "300px" }) : null;
    $app.querySelectorAll("canvas[data-word]").forEach((cv) => { const w = find(cv.dataset.word); if (!w || !w.sc) return; if (animate && cv.classList.contains("big") && FS.attach) sceneStops.push(FS.attach(cv, w.sc, { names: false, lang: S.lang })); else if (obs) obs.observe(cv); else FS.render(cv, w.sc, { names: false, lang: S.lang }); });
  }
  async function wordsList() {
    await loadWords();
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/1" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" +
      header(T("ពាក្យក្នុងព្រះគម្ពីរ", "Bible words"), T("ខ្មែរ" + NB + "· English" + NB + "· 한국어", "Khmer" + NB + "· English" + NB + "· Korean")) +
      '<p class="t-sub sec" style="line-height:1.55">' + T("ពាក្យ " + khCount(5859) + " ក្នុងព្រះគម្ពីរ ជាភាសាខ្មែរ អង់គ្លេស និងកូរ៉េ។ ចុចលើពាក្យ ដើម្បីស្ដាប់ មើលខគម្ពីរ និងរក្សាទុក។", "5,859" + NB + "words of the Bible in Khmer, English and Korean. Tap a word to hear it, see a verse and save it.") + "</p>" +
      '<label class="sfield">' + icon("search") + '<input id="wsearch" type="search" placeholder="' + T("ស្វែងរក (ខ្មែរ" + NB + "· English" + NB + "· 한국어)", "Find (ខ្មែរ" + NB + "· English" + NB + "· 한국어)") + '" value="' + esc(WUI.search) + '" autocomplete="off"></label>' +
      seg("wfilter", WUI.filter, [[0, T("ទាំងអស់", "All")], [1, T("នាម", "Nouns")], [2, T("កិរិយា", "Verbs")], [3, T("គុណនាម", "Describing")], [4, T("ឈ្មោះ", "Names")]]) +
      seg("wsort", WUI.sort, [[0, T("ប្រើញឹកញាប់", "Most used")], [1, T("A ដល់ Z", "A to Z")]]) +
      '<a class="btn primary press" href="#/wordquiz">' + icon("qBubble") + T("លេងល្បែងសំណួរពាក្យ", "Play word quiz") + '</a><div id="wlist"></div></div>', null);
    drawWords();
    const inp = document.getElementById("wsearch"); let t = null;
    inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { WUI.search = inp.value.trim(); WUI.limit = 120; drawWords(); }, 150); });
  }
  function drawWords() {
    const box = document.getElementById("wlist"); if (!box) return;
    const s = WUI.search.toLowerCase();
    const sorted = (l) => WUI.sort === 1 ? l.slice().sort((a, z) => a.en.localeCompare(z.en, "en", { sensitivity: "base" })) : l;
    const kind = (w) => WUI.filter === 1 ? (w.p === "n" || w.p === "name") : WUI.filter === 2 ? w.p === "v" : WUI.filter === 3 ? (w.p === "adj" || w.p === "adv") : WUI.filter === 4 ? true : true;
    const base = WUI.filter === 4 ? sorted(NAMES) : (s ? sorted(WORDS).concat(sorted(NAMES)) : sorted(WORDS));
    let list = base.filter((w) => kind(w) && (!s || w.en.toLowerCase().startsWith(s) || w.km.includes(s) || (w.ko || "").includes(s)));
    if (s) list = list.concat(base.filter((w) => kind(w) && !w.en.toLowerCase().startsWith(s) && w.en.toLowerCase().includes(s)));
    const shown = list.slice(0, WUI.limit);
    box.innerHTML = (list.length ? '<p class="t-cap1 sb sec" style="margin:4px 4px 8px">' + (WUI.filter === 4 ? T(khCount(list.length) + " ឈ្មោះ", list.length + " names") : T(khCount(list.length) + NB + "ពាក្យ", list.length + NB + "words")) + "</p>" : "") +
      (list.length ? '<div class="group" style="--div:76px">' + shown.map((w) => '<a class="entry press wrow" href="#/word/' + wordKey(w) + '">' + (w.sc ? '<span class="wthumb">' + wordCanvas(w) + "</span>" : "") +
        '<span class="grow"><span class="one" style="display:block"><b style="font-size:18px">' + esc(w.en) + "</b>" + (w.ko ? ' <span class="sec" style="font-size:16px">' + esc(w.ko) + "</span>" : "") + (w.r ? ' <span class="sec t-cap2">' + esc(w.r) + "</span>" : "") + "</span>" +
        '<span class="t-body sb brandc one" style="display:block">' + esc(w.km) + '</span></span><span class="t-cap2 sec">' + T(khCount(w.n) + NB + "ដង", Number(w.n).toLocaleString("en-US") + "×") + "</span>" + icon("chev", "chev") + "</a>").join("") + "</div>" +
        (list.length > shown.length ? '<button class="btn secondary press" style="margin-top:12px" data-act="wmore">' + T("បង្ហាញបន្ថែម", "Show more") + " (" + kh(list.length - shown.length) + ")</button>" : "")
        : '<div class="card soon">' + icon("search", "big24") + '<p class="t-headline">' + T("រកមិនឃើញពាក្យនេះទេ", "No word found") + '</p><p class="t-sub sec">' + T("សាកល្បងសរសេរខុសពីនេះ ឬជ្រើស" + NB + "«ទាំងអស់»។", "Try another spelling, or choose All.") + "</p></div>");
    paintWords(false);
  }
  async function wordDetail(key) {
    await loadWords();
    const w = WORDS.concat(NAMES).find((x) => wordKey(x) === key); if (!w) { location.hash = "#/words"; return; }
    WORD = w;
    const saved = myWords().includes(w.en);
    page('<div class="stack" style="gap:16px"><div class="row" style="padding-top:8px"><button class="hbtn press" data-act="back" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</button><p class="t-headline grow center">' + esc(w.en) + '</p><span style="width:44px"></span></div>' +
      '<div class="word">' + (w.sc ? '<div class="pic">' + wordCanvas(w, "big") + "</div>" : "") + '<div class="in"><div class="row"><span class="t-sub sb grow" style="opacity:.85">' + (isName(w) ? T("ឈ្មោះក្នុងព្រះគម្ពីរ", "Bible name") : T("ពាក្យក្នុងព្រះគម្ពីរ", "Bible word")) +
      '</span><span class="chip">' + T("ប្រើ " + khCount(w.n) + NB + "ដង", w.n === 1 ? "Used once" : "Used " + Number(w.n).toLocaleString("en-US") + NB + "times") + '</span></div><p class="km">' + esc(w.km) + "</p>" +
      '<div class="langs"><button class="lang" data-say="en"><span class="h"><span>English</span>' + icon("speaker") + '</span><span class="w">' + esc(w.en) + '</span><span class="s">' + esc(partName(w.p)) + "</span></button>" +
      (w.ko ? '<button class="lang" data-say="ko"><span class="h"><span>한국어</span>' + icon("speaker") + '</span><span class="w">' + esc(w.ko) + '</span><span class="s">' + esc(w.r || "") + "</span></button>" : "") + "</div>" +
      '<div class="quote" id="wordverse" style="display:none"><span class="bar"></span><div><p class="v"></p><p class="r"></p></div></div>' +
      '<div class="acts"><a class="a1 press" href="#/bible/read/' + w.b + "/" + w.c + '">' + icon("bookLine") + T("អានខគម្ពីរ", "Read verse") + '</a><button class="a2 press' + (saved ? " saved" : "") + '" data-act="saveword">' + (saved ? icon("check") + T("បានរក្សាទុក", "Saved") : icon("plus") + T("រក្សាទុកពាក្យ", "Save word")) + "</button></div></div></div>" +
      '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:6px" id="enverse" hidden><p class="t-sub sb sec">' + T("ជាភាសាអង់គ្លេស", "In English") + '</p><p class="t-body" style="line-height:1.6"></p><p class="t-cap1 sb brandc"></p></div></div>', null);
    paintWords(true); fillWordVerse();
    try { const book = await data("bsb/bsb_" + w.b); const out = {}; let last = null; (book[w.c - 1] || []).forEach((p) => (p.v || []).forEach((v) => { if (v.n > 0) last = v.n; if (last) out[last] = (out[last] ? out[last] + " " : "") + v.t; }));
      const box = document.getElementById("enverse"); if (box && out[w.v]) { box.querySelector(".t-body").textContent = out[w.v]; box.querySelector(".t-cap1").textContent = bookOf(w.b).en + " " + w.c + ":" + w.v + " · BSB"; box.hidden = false; } } catch (e) { /* none */ }
  }
  async function myWordsPage() {
    await loadWords();
    const saved = myWords(), all = WORDS.concat(NAMES), list = saved.map((en) => all.find((w) => w.en === en)).filter(Boolean);
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/1" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" +
      header(T("ពាក្យរបស់ខ្ញុំ", "My words"), list.length ? T("ពាក្យដែលបានរក្សាទុក " + khCount(list.length), list.length + " saved words") : null) +
      (list.length ? '<div class="group" style="--div:76px">' + list.map((w) => '<div class="entry wrow">' + (w.sc ? '<span class="wthumb">' + wordCanvas(w) + "</span>" : "") + '<a class="grow" href="#/word/' + wordKey(w) + '"><b style="font-size:18px">' + esc(w.en) + '</b> <span class="sec">' + esc(w.ko || "") + '</span><span class="t-body sb brandc" style="display:block">' + esc(w.km) + "</span></a>" +
        '<button class="hbtn" style="background:none;color:var(--wrong)" data-act="unsave" data-en="' + esc(w.en) + '" aria-label="' + T("លុប", "Remove") + '">' + icon("x") + "</button></div>").join("") + "</div>"
        : soon("bookmark", "var(--gold)", T("មិនទាន់មានពាក្យ", "No words yet"), T("ចុច «រក្សាទុកពាក្យ» លើពាក្យប្រចាំថ្ងៃ ឬពាក្យណាមួយក្នុងបញ្ជី។", "Tap “Save word” on the word of the day or any word in the list."))) + "</div>", null);
    paintWords(false);
  }
  // Word quiz: pictures, Khmer to English, English to Khmer (KBWordQuiz, simple version)
  let WQ = null;
  async function wordQuiz(level) {
    await loadWords();
    if (!level) {
      const lv = [["easy", T("ងាយ", "Easy"), T("ពាក្យ ៣០០ ដែលប្រើញឹកញាប់បំផុត", "The 300 most used words")], ["medium", T("មធ្យម", "Medium"), T("ពាក្យ ១,៥០០ ដែលប្រើញឹកញាប់", "The 1,500 most used words")],
        ["hard", T("ពិបាក", "Hard"), T("ពាក្យទាំងអស់ " + khCount(WORDS.length + NAMES.length) + " រួមទាំងឈ្មោះ", "All " + (WORDS.length + NAMES.length).toLocaleString("en-US") + NB + "words, names too")], ["names", T("មនុស្ស និងទីកន្លែង", "People & places"), T("ម៉ូសេ ដាវីឌ យេរូសាឡិម… ឈ្មោះ " + kh(NAMES.length), "Moses, David, Jerusalem… " + NAMES.length + " names")]];
      page('<div class="stack12"><div class="row" style="padding-top:8px"><button class="hbtn press" data-act="back" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</button></div>" + header(T("ល្បែងសំណួរពាក្យ", "Word quiz"), T("រូបភាព" + NB + "· ស្ដាប់" + NB + "· ៣" + NB + "ភាសា", "Pictures" + NB + "· Listening" + NB + "· 3" + NB + "languages")) +
        '<div class="group" style="--div:72px">' + lv.map((l, i) => entryRow("#/wordquiz/" + l[0], ["bolt", "bookOpen", "stairs", "people"][i], ["var(--brand-color)", "var(--teal)", "var(--navy)", "var(--gold)"][i], l[1], l[2])).join("") + "</div></div>", null);
      return;
    }
    const pool = level === "easy" ? WORDS.slice(0, 300) : level === "medium" ? WORDS.slice(0, 1500) : level === "names" ? NAMES : WORDS.concat(NAMES);
    const items = shuffle(pool).slice(0, 10).map((w, i) => {
      const kind = w.sc && i % 3 === 0 ? "picture" : i % 2 ? "toKhmer" : "fromKhmer";
      const others = shuffle(pool.filter((x) => x.en !== w.en)).slice(0, 3);
      const opt = (x) => (kind === "fromKhmer" ? x.en : x.km);
      return { w, kind, choices: shuffle([opt(w)].concat(others.map(opt))), right: opt(w), picked: undefined };
    });
    WQ = { level, items, i: 0, score: 0 };
    wqShow();
  }
  function wqShow() {
    const it = WQ.items[WQ.i], w = it.w, answered = it.picked !== undefined, letters = S.lang === "km" ? ["ក", "ខ", "គ", "ឃ"] : ["A", "B", "C", "D"];
    const prompt = it.kind === "picture" ? T("តើរូបនេះជាពាក្យអ្វី?", "Which word is this picture?") : it.kind === "toKhmer" ? T("តើ «" + w.en + "» ជាភាសាខ្មែរថាអ្វី?", "What is “" + w.en + "” in Khmer?") : T("តើ «" + w.km + "» ជាភាសាអង់គ្លេសថាអ្វី?", "What is “" + w.km + "” in English?");
    page('<div class="qtop"><div class="bar1"><a class="hbtn press" href="#/wordquiz" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</a><div class="mid"><p class="t-cap1 sec">' + T("ល្បែងសំណួរពាក្យ", "Word quiz") + '</p><p class="t-sub sb num">' + T("សំណួរ " + kh(WQ.i + 1) + " / " + kh(WQ.items.length), "Question " + (WQ.i + 1) + " of " + WQ.items.length) + '</p></div><span class="score">' + icon("star") + kh(WQ.score) + "</span></div>" +
      '<div class="prog">' + WQ.items.map((x, k) => '<i class="' + (x.picked !== undefined ? (x.picked === x.right ? "ok" : "no") : k === WQ.i ? "now" : "") + '"></i>').join("") + "</div></div>" +
      '<div class="stack10' + (answered ? " quiz-pad" : "") + '" style="gap:16px;padding-top:16px"><div class="qcard">' + (it.kind === "picture" ? '<div class="sframe" style="border-radius:12px">' + wordCanvas(w, "big") + "</div>" : "") +
      '<p class="q">' + esc(prompt) + "</p>" + (it.kind !== "picture" ? '<button class="life" data-say="' + (it.kind === "toKhmer" ? "en" : "km") + '" style="align-self:flex-start">' + icon("speaker") + T("ស្ដាប់", "Listen") + "</button>" : "") + "</div>" +
      '<div class="opts">' + it.choices.map((c, k) => { let cls = "opt press", mk = ""; if (answered) { if (c === it.right) { cls += " right"; mk = icon("checkCircle"); } else if (c === it.picked) { cls += " bad shake"; mk = icon("xCircle"); } else cls += " dim"; }
        return '<button class="' + cls + '" data-wq="' + k + '"' + (answered ? " disabled" : "") + '><span class="k">' + letters[k] + '</span><span class="tx">' + esc(c) + '</span><span class="mk">' + mk + "</span></button>"; }).join("") + "</div></div>" +
      (answered ? '<div class="fb ' + (it.picked === it.right ? "ok" : "no") + '"><div class="in"><div class="head">' + icon(it.picked === it.right ? "checkCircle" : "xCircle") + '<div class="grow"><p class="h1">' + (it.picked === it.right ? T("ត្រឹមត្រូវ", "Correct") : T("មិនត្រឹមត្រូវ", "Not quite")) +
        '</p><p class="ans">' + esc(w.km + " · " + w.en + (w.ko ? " · " + w.ko : "")) + '</p></div></div><button class="btn solid press" data-wq="next">' + (WQ.i === WQ.items.length - 1 ? T("មើលលទ្ធផល", "See results") : T("សំណួរបន្ទាប់", "Next question")) + "</button></div></div>" : ""), null);
    WORD = w; paintWords(true);
  }
  function wqEnd() {
    const pct = Math.round(WQ.score / WQ.items.length * 100);
    page('<div class="stack" style="padding-top:12px"><div class="card res"><p class="t-sub sb sec">' + T("ល្បែងសំណួរពាក្យ", "Word quiz") + '</p><p style="font-size:48px;font-weight:700">' + kh(pct) + '%</p><h1 class="t-title1">' + (pct >= 90 ? T("ល្អប្រសើរណាស់", "Excellent") : pct >= 70 ? T("ល្អណាស់", "Great job") : pct >= 50 ? T("ល្អ", "Good") : T("បន្តព្យាយាម", "Keep trying")) +
      '</h1><p class="t-body sec">' + T("អ្នកឆ្លើយត្រូវ " + kh(WQ.score) + " ក្នុងចំណោម " + kh(WQ.items.length), "You got " + WQ.score + " of " + WQ.items.length + " right") + '</p></div><div class="stack12"><a class="btn primary press" href="#/wordquiz/' + WQ.level + '">' + icon("ccw") + T("លេងម្ដងទៀត", "Play again") +
      '</a><a class="btn secondary press" href="#/learn/1">' + icon("house") + T("សិក្សា", "Learn") + "</a></div></div>", null);
  }
  document.addEventListener("click", (e) => {
    const sg = e.target.closest('[data-seg="wfilter"],[data-seg="wsort"]');
    if (sg) { e.stopPropagation(); if (sg.dataset.seg === "wfilter") WUI.filter = Number(sg.dataset.val); else WUI.sort = Number(sg.dataset.val); WUI.limit = 120; sg.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === sg)); drawWords(); return; }
    const q = e.target.closest("[data-wq]");
    if (q && WQ) { e.stopPropagation(); if (q.dataset.wq === "next") { if (WQ.i < WQ.items.length - 1) { WQ.i++; wqShow(); } else wqEnd(); return; } const it = WQ.items[WQ.i]; if (it.picked !== undefined) return; it.picked = it.choices[Number(q.dataset.wq)]; if (it.picked === it.right) WQ.score++; wqShow(); return; }
    const a = e.target.closest("[data-act]"); if (!a) return;
    if (a.dataset.act === "wmore") { e.stopPropagation(); WUI.limit += 200; drawWords(); }
    if (a.dataset.act === "unsave") { e.stopPropagation(); store.set("words", myWords().filter((x) => x !== a.dataset.en)); keepScroll = true; route(); }
  }, true);

  // ---------- Search (SearchTab) and Daily goal (GoalSheet) ----------
  let SQ = "";
  async function searchPage() {
    const sugg = S.lang === "en" ? ["Moses", "David", "Jesus", "Genesis", "Love", "Noah"] : SUGG_KM;
    page('<div class="stack12"><div class="row" style="padding-top:8px"><button class="hbtn press" data-act="back" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</button></div>" + header(T("ស្វែងរក", "Search"), null) +
      '<label class="sfield">' + icon("search") + '<input id="gsearch" type="search" placeholder="' + T("ព្រះគម្ពីរ កំណត់ចំណាំ រឿង និងច្រើនទៀត", "Bible, notes, stories and more") + '" value="' + esc(SQ) + '" autocomplete="off"></label><div id="sres"></div></div>', null);
    const inp = document.getElementById("gsearch"); let t = null;
    inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { SQ = inp.value.trim(); drawSearch(sugg); }, 250); });
    if (!SQ) setTimeout(() => inp.focus(), 50);
    drawSearch(sugg);
  }
  const SUGG_KM = ["ម៉ូសេ", "ដាវីឌ", "ព្រះយេស៊ូវ", "លោកុប្បត្តិ", "សេចក្ដីស្រឡាញ់", "ណូអេ"];
  async function drawSearch(sugg) {
    const box = document.getElementById("sres"); if (!box) return;
    const q = SQ, head = (t) => '<p class="t-cap1 sb sec" style="margin:18px 4px 8px">' + esc(t) + "</p>";
    if (q.length < 2) { box.innerHTML = head(T("សាកស្វែងរក", "Try searching")) + '<div class="group" style="--div:16px">' + sugg.map((s) => '<button class="entry press" style="min-height:48px" data-sugg="' + esc(s) + '"><span class="sec">' + icon("search") + '</span><span class="t-body grow">' + esc(s) + "</span></button>").join("") + "</div>"; return; }
    box.innerHTML = '<p class="t-sub sec" style="padding:16px 4px">' + T("កំពុងស្វែងរក…", "Searching…") + "</p>";
    const low = q.toLowerCase();
    const [stories, qs, verses, words] = await Promise.all([loadStories(), data("questions"), data("verses"), loadWords()]);
    const st = stories.filter((s) => storyTitle(s).toLowerCase().includes(low) || s.pages.some((p) => pageText(p).toLowerCase().includes(low))).slice(0, 20);
    const vs = verses.filter((v) => (v.text + " " + (v.text_en || "") + " " + v.book + " " + (v.en || "")).toLowerCase().includes(low)).slice(0, 20);
    const ws = words.concat(NAMES).filter((w) => w.en.toLowerCase().startsWith(low) || w.km.includes(q) || (w.ko || "").includes(q)).slice(0, 12);
    const qq = qs.filter((x) => (qText(x) + " " + qAnswer(x)).toLowerCase().includes(low));
    let bible = [];
    if (/[ក-៿]/.test(q)) { try { const r = await json("/api/bible/search?q=" + encodeURIComponent(q) + "&limit=30"); bible = (r.data && r.data.items) || []; } catch (e) { /* none */ } }
    if (SQ !== q) return;
    let h = "";
    if (bible.length) h += head(T("ព្រះគម្ពីរ" + NB + "· ១៩៥៤", "Bible" + NB + "· 1954")) + '<div class="group" style="--div:16px">' + bible.map((v) => { const m = String(v.reference).match(/^(.+?)\s+(\d+):(\d+)/), b = m && BOOKS.find((x) => x.km.replace(/​/g, "") === m[1].replace(/​/g, "") || x.q === m[1]);
      return '<a class="entry press" style="flex-direction:column;align-items:flex-start;gap:4px" href="' + (b ? "#/bible/read/" + b.c + "/" + m[2] : "#/search") + '"><span class="t-cap1 b brandc">' + esc(kh(v.reference)) + '</span><span class="t-sub" style="line-height:1.6">' + esc(v.text) + "</span></a>"; }).join("") + "</div>";
    if (st.length) h += head(T("រឿង", "Stories")) + '<div class="group" style="--div:92px">' + st.map((s) => '<a class="entry press" href="#/story/' + s.id + '"><span class="cthumb" style="width:64px;height:48px">' + sceneCanvas(s.id, "cover", false, false) + '</span><span class="grow"><span class="tt" style="display:block">' + esc(storyTitle(s)) + '</span><span class="ss" style="display:block">' + esc(pageRef(s.pages[0])) + "</span></span></a>").join("") + "</div>";
    if (ws.length) h += head(T("ពាក្យ", "Words")) + '<div class="group" style="--div:76px">' + ws.map((w) => '<a class="entry press wrow" href="#/word/' + wordKey(w) + '">' + (w.sc ? '<span class="wthumb">' + wordCanvas(w) + "</span>" : "") + '<span class="grow"><b>' + esc(w.en) + '</b> <span class="sec">' + esc(w.ko || "") + '</span><span class="t-body sb brandc" style="display:block">' + esc(w.km) + "</span></span></a>").join("") + "</div>";
    if (vs.length) h += head(T("ខគម្ពីរប្រចាំថ្ងៃ", "Verses of the day")) + '<div class="group" style="--div:16px">' + vs.map((v) => '<div class="entry" style="flex-direction:column;align-items:flex-start;gap:4px"><span class="t-cap1 b brandc">' + esc(S.lang === "km" ? v.book + " " + v.ref : v.en) + '</span><span class="t-sub" style="line-height:1.6">' + esc(S.lang === "km" ? v.text : v.text_en) + "</span></div>").join("") + "</div>";
    if (qq.length) { SEARCHQ = qq.map((x) => x.id); h += head(T("សំណួរ", "Questions")) + '<button class="btn secondary press" data-act="searchquiz" style="margin-bottom:10px">' + icon("play") + T("ហាត់សំណួរទាំងនេះ", "Practise these questions") + "</button>" + '<div class="group" style="--div:16px">' + qq.slice(0, 20).map((x) => '<div class="entry" style="flex-direction:column;align-items:flex-start;gap:4px"><span class="t-sub sb" style="line-height:1.55">' + esc(qText(x)) + '</span><span class="t-foot" style="color:var(--correct)">' + T("ចម្លើយ៖ ", "Answer: ") + esc(qAnswer(x)) + '</span><span class="t-cap1 sec">' + esc(qRef(x)) + "</span></div>").join("") + "</div>"; }
    box.innerHTML = h || '<div class="card soon">' + icon("search", "big24") + '<p class="t-headline">' + T("រកមិនឃើញ", "No results") + '</p><p class="t-sub sec">' + T("រកមិនឃើញ «" + esc(q) + "» ទេ។ សាកពាក្យផ្សេង ឬពិនិត្យអក្ខរាវិរុទ្ធ។", "Nothing matches “" + esc(q) + "”. Try another word or check the spelling.") + "</p></div>";
    stopScenes(); paintScenes(); paintWords(false);
  }
  let SEARCHQ = [];
  function goalPage() {
    const done = answeredToday(), goal = S.dailyGoal, f = goal ? Math.min(1, done / goal) : 0, C = 2 * Math.PI * 34;
    page('<div class="stack" style="align-items:center;text-align:center;padding-top:30px;gap:18px;max-width:520px;margin:0 auto">' +
      '<span class="goal" style="width:80px;height:80px;border-radius:40px"><svg viewBox="0 0 80 80" style="inset:8px;width:64px;height:64px"><circle cx="40" cy="40" r="34" fill="none" stroke="rgba(128,128,128,.18)" stroke-width="5"/>' + (f > 0 ? '<circle cx="40" cy="40" r="34" fill="none" stroke="' + (f >= 1 ? "var(--correct)" : "var(--brand-color)") + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - f) + '"/>' : "") +
      '</svg><b style="font-size:20px" class="' + (done ? "on" : "") + '">' + kh(done) + '</b></span><h1 class="t-title2">' + T("គោលដៅប្រចាំថ្ងៃ", "Daily goal") + '</h1><p class="t-sub sec">' + T("ថ្ងៃនេះ អ្នកបានឆ្លើយ " + kh(done) + " ក្នុងចំណោម " + kh(goal) + NB + "សំណួរ", "You’ve answered " + done + " of " + goal + NB + "questions today") + "</p>" +
      '<div class="row" style="gap:10px;width:100%">' + [5, 10, 20, 30, 50].map((n) => '<button class="press goalopt' + (n === goal ? " on" : "") + '" data-goal="' + n + '">' + kh(n) + "</button>").join("") + '</div><p class="t-cap1 sec">' + T("សំណួរក្នុងមួយថ្ងៃ", "Questions a day") + "</p>" +
      '<button class="btn primary press" data-act="back" style="margin-top:12px">' + T("រួចរាល់", "Done") + "</button></div>", null);
  }
  document.addEventListener("click", (e) => {
    const sg = e.target.closest("[data-sugg]"); if (sg) { SQ = sg.dataset.sugg; const i = document.getElementById("gsearch"); if (i) i.value = SQ; drawSearch([]); return; }
    const g = e.target.closest("[data-goal]"); if (g) { S.dailyGoal = Number(g.dataset.goal); store.set("dailyGoal", S.dailyGoal); goalPage(); return; }
    const a = e.target.closest('[data-act="searchquiz"]'); if (a) { startQuiz("review", SEARCHQ); }
  });

  // ---------- Study (KBStudyHub) with verse highlights, saved verses and notes ----------
  const MARKS = () => store.get("marks", {}), SAVED = () => store.get("savedVerses", []), NOTES = () => store.get("notes", {});
  const HL = { yellow: "rgba(245,200,60,.38)", green: "rgba(80,190,120,.30)", blue: "rgba(80,140,240,.28)", pink: "rgba(240,110,150,.28)" };
  const vKey = (b, c, v) => b + "." + c + "." + v;
  const vLabel = (k) => { const [b, c, v] = k.split("."); return bookName(bookOf(b)) + " " + kh(c) + ":" + kh(v); };
  function studyPage() {
    const marks = Object.keys(MARKS()).length, saved = SAVED().length, notes = Object.keys(NOTES()).length, bs = bibleStreak();
    const row = (href, ic, color, title, sub) => '<a class="today press" href="' + href + '">' + tileHTML(ic, color, 42) + '<span class="grow"><span class="tt" style="display:block">' + esc(title) + '</span><span class="ss">' + esc(sub) + "</span></span>" + icon("chev", "chev") + "</a>";
    const t = today(); let week = "";
    for (let off = 6; off >= 0; off--) { const d = t - off, on = stats.readDays.includes(d), wd = dateOf(d).getDay(); week += '<div><span class="d">' + (S.lang === "km" ? SHORT_KM : SHORT_EN)[wd] + '</span><span class="c' + (on ? " on" : "") + (off === 0 && !on ? " now" : "") + '">' + (on ? icon("check") : "") + "</span></div>"; }
    page('<div class="stack" style="gap:22px"><div style="padding-top:12px">' + seg("bible", 4, BIBLE_SEG()) + "</div>" + header(T("ការសិក្សា", "Study"), T("ព្រះគម្ពីររបស់ខ្ញុំ", "My Bible")) +
      '<div class="cols"><div>' +
      '<a class="cont press" href="#/iphone/studybible"><span class="thumb" style="width:52px;height:52px">' + icon("bookPages") + '</span><span class="grow"><span class="t-headline" style="display:block">' + T("ព្រះគម្ពីរសិក្សា", "Study Bible") + '</span><span class="t-cap1" style="display:block;opacity:.85">' +
        T("សេចក្ដីផ្ដើម និងកំណត់ចំណាំសិក្សា គម្ពីរទាំង ៦៦", "Introductions and study notes for all 66" + NB + "books") + "</span></span>" + icon("chev") + "</a>" +
      '<div class="stack12">' + sectionTitle(T("ឧបករណ៍សិក្សា", "Study tools")) + '<div class="group" style="--div:70px">' + row("#/lessons", "gradcap", "var(--brand-solid)", T("មេរៀនព្រះគម្ពីរ", "Bible lessons"), T("មេរៀនខ្លីៗ សម្រាប់គម្ពីរនីមួយៗ", "Short lessons for each book")) +
        row("#/home", "bookPages", "var(--teal)", T("រូបភាពខគម្ពីរ", "Verse pictures"), T("រូបភាពខគម្ពីរថ្ងៃនេះ នៅទំព័រដើម", "Today’s verse picture is on Home")) + "</div></div>" +
      '<div class="stack12">' + sectionTitle(T("ការអានរបស់ខ្ញុំ", "My reading")) + '<div class="card daily"><div class="row" style="gap:12px">' + tileHTML("flame", "var(--gold)", 42) + '<div class="grow"><p class="t-headline">' +
        T(kh(bs) + NB + "ថ្ងៃជាប់គ្នា", bs === 1 ? "1" + NB + "day in a row" : bs + NB + "days in a row") + '</p><p class="t-cap1 sec">' + T("ជំពូកបានអាន " + khCount(stats.readChapters.length), stats.readChapters.length + " chapters read") + '</p></div></div><div class="week">' + week + "</div></div></div>" +
      '</div><div><div class="stack12">' + sectionTitle(T("ទុកក្នុងព្រះគម្ពីររបស់ខ្ញុំ", "Kept in my Bible")) + '<div class="group" style="--div:70px">' +
        row("#/kept", "pencil", "#D99E1A", T("ខដាក់ពណ៌ និងខដែលបានរក្សាទុក", "Highlights and saved verses"), marks + saved === 0 ? T("ចុចលើខណាមួយ ដើម្បីដាក់ពណ៌ ឬរក្សាទុក", "Tap a verse to highlight or save it") : T(kh(marks) + " ដាក់ពណ៌" + NB + "· " + kh(saved) + " រក្សាទុក", marks + " highlighted" + NB + "· " + saved + " saved")) +
        row("#/notes", "note", "var(--brand-solid)", T("កំណត់ចំណាំ", "Notes"), notes === 0 ? T("ចុចលើខណាមួយ ដើម្បីកត់ចំណាំ", "Tap a verse to write a note") : T(kh(notes) + " កំណត់ចំណាំ", notes + " " + (notes === 1 ? "note" : "notes"))) +
        row("#/collections", "stack", "var(--teal)", T("បញ្ជីខគម្ពីរ", "Verse collections"), COLS().length ? T(kh(COLS().length) + " បញ្ជី", COLS().length + (COLS().length === 1 ? " collection" : " collections")) : T("ដាក់ខដែលអ្នកចូលចិត្តជាក្រុម", "Keep favourite verses together")) +
        row("#/memory", "heart", "var(--navy)", T("ខគម្ពីរចងចាំ", "Memory verses"), MEM().length ? T(kh(MEM().length) + NB + "ខ" + NB + "· ចាំបាន " + kh(MEM().filter((x) => x.known).length), MEM().length + " verses" + NB + "· " + MEM().filter((x) => x.known).length + " known") : T("រៀនខគម្ពីរឲ្យចាំ ម្ដងមួយខ", "Learn verses by heart, one at a time")) + "</div></div></div></div></div>", "bible", true);
  }
  async function keptPage(kind) {
    const isNotes = kind === "notes", marks = MARKS(), saved = SAVED(), notes = NOTES();
    const keys = isNotes ? Object.keys(notes) : Array.from(new Set(Object.keys(marks).concat(saved)));
    keys.sort((a, z) => { const [ab, ac, av] = a.split("."), [zb, zc, zv] = z.split("."); return BOOKS.indexOf(bookOf(ab)) - BOOKS.indexOf(bookOf(zb)) || ac - zc || av - zv; });
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/bible/4" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" +
      header(isNotes ? T("កំណត់ចំណាំ", "Notes") : T("ខដាក់ពណ៌ និងខដែលបានរក្សាទុក", "Highlights and saved verses"), null) +
      (keys.length ? '<div class="group" style="--div:16px" id="keptlist">' + keys.map((k) => { const [b, c] = k.split(".");
        return '<a class="entry press" style="flex-direction:column;align-items:flex-start;gap:4px" href="#/bible/read/' + b + "/" + c + '"><span class="row" style="gap:8px;width:100%"><span class="t-cap1 b brandc grow">' + esc(vLabel(k)) + "</span>" +
          (marks[k] ? '<span style="width:14px;height:14px;border-radius:7px;background:' + HL[marks[k]] + '"></span>' : "") + (saved.includes(k) ? '<span style="color:var(--gold)">' + icon("bookmark") + "</span>" : "") + "</span>" +
          '<span class="t-sub" data-vtext="' + k + '" style="line-height:1.6">' + (isNotes ? esc(notes[k]) : "…") + "</span></a>"; }).join("") + "</div>"
        : soon(isNotes ? "note" : "pencil", isNotes ? "var(--brand-solid)" : "#D99E1A", isNotes ? T("មិនទាន់មានកំណត់ចំណាំ", "No notes yet") : T("មិនទាន់មានទេ", "Nothing yet"), isNotes ? T("ចុចលើខណាមួយក្នុងព្រះគម្ពីរ ដើម្បីកត់ចំណាំ", "Tap a verse in the Bible to write a note") : T("ចុចលើខណាមួយក្នុងព្រះគម្ពីរ ដើម្បីដាក់ពណ៌ ឬរក្សាទុក", "Tap a verse in the Bible to highlight or save it"))) + "</div>", null);
    if (!isNotes) for (const k of keys) { const [b, c, v] = k.split("."); try { const r = await json("/api/bible/chapter?book=" + b + "&chapter=" + c + "&version=KHMER_OLD_1954"); const it = (r.items || []).find((x) => String(x.v) === v); const el = $app.querySelector('[data-vtext="' + k + '"]'); if (el && it) el.textContent = String(it.text).replace(/\s*\n\s*/g, " "); } catch (e) { /* skip */ } }
  }
  // Tap a verse in the reader: highlight, save, note, copy (like the app's verse panel).
  function verseSheet(b, c, v, text) {
    const k = vKey(b, c, v), mk = MARKS()[k], sv = SAVED().includes(k), nt = NOTES()[k] || "";
    closeSheet();
    const d = document.createElement("div"); d.className = "vsheet"; d.id = "vsheet";
    d.innerHTML = '<div class="in"><div class="row"><span class="t-headline grow">' + esc(vLabel(k)) + '</span><button class="hbtn" data-vs="close" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</button></div>" +
      '<div class="row" style="gap:12px">' + Object.keys(HL).map((h) => '<button class="hlc' + (mk === h ? " on" : "") + '" style="background:' + HL[h] + '" data-vs="hl" data-h="' + h + '" aria-label="' + h + '"></button>').join("") +
      (mk ? '<button class="t-sub sb sec" data-vs="hl" data-h="">' + T("លុបពណ៌", "Remove colour") + "</button>" : "") + "</div>" +
      '<div class="hrow"><button class="btn secondary press" data-vs="save">' + icon(sv ? "bookmark" : "bookmarkLine") + (sv ? T("បានរក្សាទុក", "Saved") : T("រក្សាទុក", "Save")) + '</button><button class="btn secondary press" data-vs="copy">' + icon("stack") + T("ចម្លង", "Copy") + "</button></div>" +
      '<div class="hrow"><button class="btn secondary press" data-vs="col">' + icon("stack") + T("ដាក់ក្នុងបញ្ជី", "Add to collection") + '</button><button class="btn secondary press" data-vs="mem">' + icon("heart") + (MEM().some((x) => x.k === k) ? T("កំពុងរៀន", "Learning") : T("រៀនឲ្យចាំ", "Learn by heart")) + "</button></div>" +
      '<textarea id="vnote" rows="3" placeholder="' + T("កត់ចំណាំ…", "Write a note…") + '">' + esc(nt) + '</textarea><button class="btn solid press" data-vs="note">' + T("រក្សាទុកកំណត់ចំណាំ", "Save note") + "</button></div>";
    d.dataset.k = k; d.dataset.text = text;
    document.body.appendChild(d);
  }
  function closeSheet() { const o = document.getElementById("vsheet"); if (o) o.remove(); }
  document.addEventListener("click", (e) => {
    const vs = e.target.closest(".vb[data-v]");
    if (vs && !e.target.closest("a,button")) { const r = vs.closest("#reader"); if (r) { verseSheet(r.dataset.b, r.dataset.c, vs.dataset.v, vs.textContent); return; } }
    const a = e.target.closest("[data-vs]"); if (!a) return;
    const sh = document.getElementById("vsheet"), k = sh && sh.dataset.k; if (!k) return;
    const act = a.dataset.vs;
    if (act === "close") return closeSheet();
    if (act === "hl") { const m = MARKS(); if (a.dataset.h) m[k] = a.dataset.h; else delete m[k]; store.set("marks", m); }
    if (act === "save") { const s = SAVED(); store.set("savedVerses", s.includes(k) ? s.filter((x) => x !== k) : s.concat(k)); }
    if (act === "copy") { const t = sh.dataset.text.replace(/^[០-៩0-9]+/, "").trim() + " — " + vLabel(k); if (navigator.clipboard) navigator.clipboard.writeText(t); }
    if (act === "col") { const cols = COLS(); let name = cols.length ? prompt(T("ដាក់ក្នុងបញ្ជីណា? សរសេរឈ្មោះ៖\n", "Which collection? Type its name:\n") + cols.map((c) => c.name).join("\n"), cols[0].name) : prompt(T("ឈ្មោះបញ្ជីថ្មី", "New collection name"));
      if (name && name.trim()) { name = name.trim(); let c = cols.find((x) => x.name === name); if (!c) { c = { name, items: [] }; cols.push(c); } if (!c.items.includes(k)) c.items.push(k); store.set("collections", cols); } }
    if (act === "mem") { const m = MEM(); if (!m.some((x) => x.k === k)) { m.push({ k, known: false }); store.set("memory", m); } }
    if (act === "note") { const n = NOTES(), t = document.getElementById("vnote").value.trim(); if (t) n[k] = t; else delete n[k]; store.set("notes", n); }
    closeSheet(); applyMarks();
  });
  function applyMarks() {
    const r = document.getElementById("reader"); if (!r) return;
    const m = MARKS(), s = SAVED(), n = NOTES();
    r.querySelectorAll(".vb[data-v]").forEach((el) => { const k = vKey(r.dataset.b, r.dataset.c, el.dataset.v); el.style.background = m[k] ? HL[m[k]] : ""; el.classList.toggle("saved", s.includes(k)); el.classList.toggle("noted", !!n[k]); });
  }

  // ---------- Notepad (on this device) ----------
  const NOTEPAD = () => store.get("notepad", []);
  function notepadList() {
    const list = NOTEPAD().slice().sort((a, z) => (z.pin ? 1 : 0) - (a.pin ? 1 : 0) || z.t - a.t);
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/me" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</a><span class="grow"></span><a class="hbtn press" href="#/note/new" aria-label="' + T("កំណត់ត្រាថ្មី", "New note") + '">' + icon("plus") + "</a></div>" +
      header(T("សៀវភៅកត់ត្រា", "Notepad"), list.length ? T(kh(list.length) + NB + "កំណត់ត្រា", list.length === 1 ? "1" + NB + "note" : list.length + NB + "notes") : T("គំនិត សេចក្ដីអធិស្ឋាន បញ្ជី និងគំរូ", "Thoughts, prayers, lists and templates")) +
      '<p class="t-cap1 sec">' + T("កំណត់ត្រារក្សាទុកនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។", "Notes are kept on this device only.") + "</p>" +
      (list.length ? '<div class="group" style="--div:16px">' + list.map((n) => '<a class="entry press" style="flex-direction:column;align-items:flex-start;gap:2px" href="#/note/' + n.id + '"><span class="row" style="gap:6px;width:100%"><span class="tt grow">' + esc(n.title || T("គ្មានចំណងជើង", "Untitled")) + "</span>" + (n.pin ? '<span class="brandc">' + icon("bookmark") + "</span>" : "") + '</span><span class="ss" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(n.body || "") + '</span><span class="t-cap2 sec">' + new Date(n.t).toLocaleDateString(S.lang === "km" ? "km-KH" : "en-GB") + "</span></a>").join("") + "</div>"
        : '<a class="card soon press" href="#/note/new">' + tileHTML("note", "var(--navy)", 52) + '<p class="t-headline">' + T("កំណត់ត្រាថ្មី", "New note") + '</p><p class="t-sub sec">' + T("សរសេរគំនិត សេចក្ដីអធិស្ឋាន ឬបញ្ជី", "Write a thought, a prayer or a list") + "</p></a>") + "</div>", null);
  }
  function noteEditor(id) {
    let n = NOTEPAD().find((x) => x.id === id);
    if (!n) n = { id: "n" + Date.now(), title: "", body: "", pin: false, t: Date.now(), fresh: true };
    page('<div class="stack12"><div class="row" style="padding-top:8px;gap:8px"><button class="hbtn press" data-np="done" aria-label="' + T("រួចរាល់", "Done") + '">' + icon("chevLeft") + '</button><span class="grow"></span><button class="hbtn press" data-np="pin" aria-label="' + T("ខ្ទាស់", "Pin") + '"><span class="' + (n.pin ? "brandc" : "") + '">' + icon(n.pin ? "bookmark" : "bookmarkLine") + '</span></button>' +
      (n.fresh ? "" : '<button class="hbtn press" data-np="del" aria-label="' + T("លុប", "Delete") + '" style="color:var(--wrong)">' + icon("x") + "</button>") + "</div>" +
      '<input id="ntitle" class="ntitle" placeholder="' + T("ចំណងជើង", "Title") + '" value="' + esc(n.title) + '"><textarea id="nbody" class="nbody" placeholder="' + T("សរសេរនៅទីនេះ…", "Write here…") + '">' + esc(n.body) + "</textarea></div>", null);
    const save = () => { const t = document.getElementById("ntitle"), b = document.getElementById("nbody"); if (!t) return; n.title = t.value; n.body = b.value; n.t = Date.now(); delete n.fresh; const list = NOTEPAD().filter((x) => x.id !== n.id); if (n.title.trim() || n.body.trim()) list.push(n); store.set("notepad", list); };
    $app.querySelectorAll("#ntitle,#nbody").forEach((el) => el.addEventListener("input", save));
    NOTE_CUR = { n, save };
    if (n.fresh) setTimeout(() => { const t = document.getElementById("ntitle"); if (t) t.focus(); }, 50);
  }
  let NOTE_CUR = null;
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-np]"); if (!a || !NOTE_CUR) return;
    const { n, save } = NOTE_CUR;
    if (a.dataset.np === "done") { save(); location.hash = "#/notepad"; }
    if (a.dataset.np === "pin") { n.pin = !n.pin; save(); noteEditor(n.id); }
    if (a.dataset.np === "del" && confirm(T("លុបកំណត់ត្រានេះ?", "Delete this note?"))) { store.set("notepad", NOTEPAD().filter((x) => x.id !== n.id)); location.hash = "#/notepad"; }
  });

  // ---------- Learn > Children, Church; Bible lessons; World history ----------
  function childrenGroup() {
    const card = (href, ic, color, title, sub) => '<a class="card entry press" href="' + href + '">' + tileHTML(ic, color, 44) + '<span class="grow"><span class="tt" style="display:block">' + esc(title) + '</span><span class="ss" style="display:block">' + esc(sub) + "</span></span>" + icon("chev", "chev") + "</a>";
    return '<div class="stack"><div class="stack12"><div class="jcard" style="gap:6px"><p class="t-sub" style="opacity:.85">' + T("សួស្ដី", "Hello") + '</p><p class="t-title2">' + T("កូនៗ", "Children") + '</p><p class="t-sub" style="opacity:.85">' + T("ថ្ងៃនេះរៀនអ្វី?", "What shall we learn today?") + "</p></div></div>" +
      '<div class="stack12">' + sectionTitle(T("សៀវភៅ និងហ្គេមសម្រាប់កូនៗ", "Books and games for children")) + '<div class="gcols">' +
      card("#/letters", "bookClosed", "#D9792E", T("អក្សរខ្មែរ", "Khmer letters"), T("ព្យញ្ជនៈ ៣៣ និងស្រៈ", "33 consonants and the vowels")) +
      card("#/iphone/grade1", "bookPages", "var(--teal)", T("ភាសាខ្មែរ ថ្នាក់ទី ១", "Grade 1 Khmer"), T("មេរៀន ១១២ មានសំឡេង និងហ្គេម", "112 lessons with sound and games")) +
      card("#/maths", "stack", "var(--brand-color)", T("គណិតវិទ្យា ថ្នាក់ទី ១", "Grade 1 maths"), T("រាប់ បូក ដក និងរូបរាង", "Counting, adding, taking away and shapes")) +
      card("#/stories", "bookOpen", "var(--navy)", T("រឿងព្រះគម្ពីរ", "Bible stories"), T(kh(150) + NB + "រឿង មានរូបភាព", "150 picture stories")) + "</div></div></div>";
  }
  function churchGroup() {
    return '<div class="stack12">' + sectionTitle(T("សម្រាប់ក្រុមជំនុំ", "For the church")) + '<div class="group" style="--div:72px">' +
      entryRow("#/sermons", "bookClosed", "var(--brand-color)", T("ជំនួយការអធិប្បាយ", "Sermon Helper"), T("សេចក្ដីអធិប្បាយ " + kh(SERMONS().length) + NB + "· ខចងចាំ " + kh(MEM().length), SERMONS().length + " sermons" + NB + "· " + MEM().length + " memory verses")) +
      entryRow("#/pdfs", "note", "var(--navy)", T("អាន PDF និងកត់ចំណាំ", "Sermon PDFs and notes"), T("អាន គូសពណ៌ និងកត់ចំណាំ", "Read, highlight and take notes")) +
      entryRow("#/audio", "speaker", "var(--teal)", T("សេចក្ដីអធិប្បាយជាសំឡេង", "Audio sermons"), T("ស្ដាប់បន្តពីកន្លែងដែលឈប់", "Listen and pick up where you stopped")) +
      entryRow("#/iphone/churchhistory", "stack", "var(--navy)", T("ប្រវត្តិក្រុមជំនុំ", "Church history"), T("១២" + NB + "សម័យ ពីដំណឹងល្អ រហូតដល់សព្វថ្ងៃ", "12" + NB + "eras, from the Gospel to today")) +
      entryRow("#/history", "globe", "var(--teal)", T("ប្រវត្តិសាស្ត្រពិភពលោក", "World history"), T("១២" + NB + "សម័យ មេរៀន ៣៦ និងសំណួរខ្លីៗ", "12" + NB + "eras, 36" + NB + "lessons and short quizzes")) + "</div></div>";
  }
  const KM_CONS = "កខគឃងចឆជឈញដឋឌឍណតថទធនបផពភមយរលវសហឡអ".split("");
  const KM_VOW = ["ា", "ិ", "ី", "ឹ", "ឺ", "ុ", "ូ", "ួ", "ើ", "ឿ", "ៀ", "េ", "ែ", "ៃ", "ោ", "ៅ", "ុំ", "ំ", "ាំ", "ះ", "ុះ", "េះ", "ោះ"];
  function lettersPage() {
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/2" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" + header(T("អក្សរខ្មែរ", "Khmer letters"), T("ចុចលើអក្សរ ដើម្បីមើលធំ", "Tap a letter to see it big")) +
      sectionTitle(T("ព្យញ្ជនៈ", "Consonants")) + '<div class="lgrid">' + KM_CONS.map((c) => '<button class="lt press" data-letter="' + c + '">' + c + "</button>").join("") + "</div>" +
      sectionTitle(T("ស្រៈ", "Vowels")) + '<div class="lgrid">' + KM_VOW.map((v) => '<button class="lt press" data-letter="ក' + v + '"><span class="sec">ក</span>' + v.replace(/^/, "") + "</button>").join("") + '</div><div id="bigl"></div></div>', null);
  }
  async function lessonsPage() {
    const ls = await data("bible_lessons");
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/bible/4" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" + header(T("មេរៀនព្រះគម្ពីរ", "Bible lessons"), T("មេរៀនខ្លីៗ សម្រាប់គម្ពីរនីមួយៗ", "Short lessons for each book")) +
      '<div class="group" style="--div:16px">' + ls.map((l) => '<a class="entry press" href="#/lesson/' + l.book + '" style="flex-direction:column;align-items:flex-start;gap:3px"><span class="tt">' + esc(bookName(bookOf(l.book))) + '</span><span class="ss" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">' + esc(T(l.theme_km, l.theme_en)) + "</span></a>").join("") + "</div></div>", null);
  }
  async function lessonPage(code) {
    const l = (await data("bible_lessons")).find((x) => x.book === code); if (!l) { location.hash = "#/lessons"; return; }
    const b = bookOf(code);
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/lessons" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" + header(bookName(b), T("មេរៀនព្រះគម្ពីរ", "Bible lesson")) +
      '<div class="jcard"><p class="t-sub" style="opacity:.85">' + T("ប្រធានបទ", "Theme") + '</p><p class="t-title3" style="line-height:1.6">' + esc(T(l.theme_km, l.theme_en)) + "</p></div>" +
      sectionTitle(T("អាន", "Read")) + '<div class="group" style="--div:16px">' + l.read.map((c) => '<a class="entry press" href="#/bible/read/' + code + "/" + c + '" style="min-height:52px"><span class="tt grow">' + esc(bookName(b) + " " + kh(c)) + '</span><span class="t-sub sb brandc">' + T("អាន", "Read") + "</span>" + icon("chev", "chev") + "</a>").join("") + "</div>" +
      sectionTitle(T("សំណួរសម្រាប់ពិភាក្សា", "Questions to talk about")) + '<div class="group" style="--div:16px">' + l.questions.map((q, i) => '<div class="entry" style="align-items:flex-start"><b class="brandc">' + kh(i + 1) + '.</b><span class="t-body" style="line-height:1.6">' + esc(T(q.km, q.en)) + "</span></div>").join("") + "</div>" +
      (l.prayer_km ? sectionTitle(T("សេចក្ដីអធិស្ឋាន", "Prayer")) + '<div class="card note" style="color:var(--label)">' + esc(T(l.prayer_km, l.prayer_en)) + "</div>" : "") + "</div>", null);
  }
  async function historyPage() {
    const h = await data("worldhistory");
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/3" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" + header(T("ប្រវត្តិសាស្ត្រពិភពលោក", "World history"), T("១២" + NB + "សម័យ មេរៀន ៣៦ និងសំណួរខ្លីៗ", "12" + NB + "eras, 36" + NB + "lessons and short quizzes")) +
      '<div class="group" style="--div:72px">' + h.map((e) => '<a class="entry press" href="#/era/' + e.id + '"><span class="tile" style="width:44px;height:44px;border-radius:11px;background:var(--teal);font-weight:700;font-size:17px">' + kh(e.id) + '</span><span class="grow"><span class="tt" style="display:block;white-space:normal">' + esc(T(e.title, e.en)) + '</span><span class="ss" style="display:block">' + esc(T(e.years, e.yearsEn)) + "</span></span>" + icon("chev", "chev") + "</a>").join("") + "</div></div>", null);
  }
  async function eraPage(id) {
    const e = (await data("worldhistory")).find((x) => String(x.id) === String(id)); if (!e) { location.hash = "#/history"; return; }
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/history" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" + header(T(e.title, e.en), T(e.years, e.yearsEn)) +
      '<div class="card note" style="color:var(--label);line-height:1.7">' + esc(T(e.summary, e.summaryEn)) + "</div>" + sectionTitle(T("មេរៀន", "Lessons")) +
      '<div class="group" style="--div:72px">' + e.lessons.map((l, i) => entryRow("#/hlesson/" + l.id, "bookPages", "var(--teal)", T(l.title, l.en), T("មេរៀនទី " + kh(i + 1), "Lesson " + (i + 1)))).join("") + "</div></div>", null);
  }
  let HQ = null;
  async function historyLesson(id) {
    const all = await data("worldhistory"); let era, l;
    all.forEach((e) => e.lessons.forEach((x) => { if (x.id === id) { era = e; l = x; } }));
    if (!l) { location.hash = "#/history"; return; }
    HQ = { l, picks: {} };
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/era/' + era.id + '" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" + header(T(l.title, l.en), T(era.title, era.en)) +
      '<p class="t-body" style="line-height:1.8">' + esc(T(l.intro, l.introEn)) + "</p>" +
      (l.sections || []).map((s) => '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:8px"><p class="t-headline">' + esc(T(s.h, s.hEn)) + '</p><p class="t-body" style="line-height:1.8">' + esc(T(s.p, s.pEn || s.p)) + "</p></div>").join("") +
      ((l.dates || []).length ? sectionTitle(T("កាលបរិច្ឆេទសំខាន់ៗ", "Key dates")) + '<div class="group" style="--div:16px">' + l.dates.map((d) => '<div class="entry" style="flex-direction:column;align-items:flex-start;gap:2px"><span class="t-cap1 b brandc">' + esc(T(d.y, d.yEn)) + '</span><span class="t-sub" style="line-height:1.55">' + esc(T(d.t, d.tEn || d.t)) + "</span></div>").join("") + "</div>" : "") +
      ((l.people || []).length ? sectionTitle(T("មនុស្សសំខាន់ៗ", "Key people")) + '<div class="group" style="--div:16px">' + l.people.map((p) => '<div class="entry" style="flex-direction:column;align-items:flex-start;gap:2px"><span class="tt">' + esc(T(p.name, p.nameEn)) + '</span><span class="t-sub sec" style="line-height:1.55">' + esc(T(p.role, p.roleEn)) + "</span></div>").join("") + "</div>" : "") +
      ((l.ideas || []).length ? sectionTitle(T("គំនិតសំខាន់ៗ", "Big ideas")) + '<div class="card" style="padding:14px 16px">' + (S.lang === "km" ? l.ideas : l.ideasEn || l.ideas).map((x) => '<p class="t-body" style="line-height:1.7;margin:4px 0">• ' + esc(x) + "</p>").join("") + "</div>" : "") +
      ((l.quiz || []).length ? sectionTitle(T("សំណួរខ្លីៗ", "Short quiz")) + '<div id="hquiz" class="stack12"></div>' : "") + "</div>", null);
    drawHQ();
  }
  function drawHQ() {
    const box = document.getElementById("hquiz"); if (!box || !HQ) return;
    const letters = S.lang === "km" ? ["ក", "ខ", "គ", "ឃ"] : ["A", "B", "C", "D"];
    box.innerHTML = HQ.l.quiz.map((q, i) => { const p = HQ.picks[i], ans = S.lang === "km" ? q.a : (q.aEn || q.a);
      return '<div class="qcard" style="gap:10px"><p class="t-headline" style="line-height:1.6">' + esc(T(q.q, q.qEn)) + '</p><div class="opts">' + ans.map((a, k) => { let cls = "opt press"; if (p != null) cls += k === q.ok ? " right" : k === p ? " bad" : " dim";
        return '<button class="' + cls + '" data-hq="' + i + ":" + k + '"' + (p != null ? " disabled" : "") + '><span class="k">' + letters[k] + '</span><span class="tx">' + esc(a) + '</span><span class="mk">' + (p != null && k === q.ok ? icon("checkCircle") : p === k ? icon("xCircle") : "") + "</span></button>"; }).join("") + "</div></div>"; }).join("");
  }
  document.addEventListener("click", (e) => {
    const h = e.target.closest("[data-hq]"); if (h && HQ) { const [i, k] = h.dataset.hq.split(":").map(Number); if (HQ.picks[i] == null) { HQ.picks[i] = k; drawHQ(); } return; }
    const l = e.target.closest("[data-letter]"); if (l) { const b = document.getElementById("bigl"); if (b) { b.innerHTML = '<div class="bigletter" data-close="1">' + esc(l.dataset.letter) + '<span class="t-sub sec">' + T("ចុចដើម្បីបិទ", "Tap to close") + "</span></div>"; } return; }
    const c = e.target.closest("[data-close]"); if (c) c.remove();
  });

  // ---------- Team play (GroupGame.swift) ----------
  const TS = { count: 2, names: [], rounds: 5, from: "all" };
  let TG = null, tTick = null;
  const tStop = () => { if (tTick) { clearInterval(tTick); tTick = null; } };
  function teamSetup() {
    for (let i = 0; i < 6; i++) if (!TS.names[i]) TS.names[i] = "";
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/0" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</a></div>" + header(T("លេងជាក្រុម", "Team play"), T("សម្រាប់ក្រុមជំនុំ", "For church groups")) +
      '<p class="t-cap1 sb sec" style="margin:8px 4px 0">' + T("ក្រុម", "Teams") + '</p><div class="group" style="--div:16px"><div class="setrow"><span class="grow t-body">' + T("ចំនួនក្រុម", "Number of teams") + "</span>" + seg("tcount", TS.count, [2, 3, 4, 5, 6].map((n) => [n, kh(n)])) + "</div>" +
      Array.from({ length: TS.count }, (_, i) => '<div class="setrow"><input class="tname" data-i="' + i + '" placeholder="' + T("ក្រុម " + kh(i + 1), "Team " + (i + 1)) + '" value="' + esc(TS.names[i]) + '"></div>').join("") + '</div><p class="t-foot sec" style="margin:0 4px">' + T("ចុចលើឈ្មោះ ដើម្បីប្ដូរឈ្មោះក្រុម។", "Tap a name to rename the team.") + "</p>" +
      '<p class="t-cap1 sb sec" style="margin:8px 4px 0">' + T("សំណួរ និងគម្ពីរ", "Questions and books") + '</p><div class="group" style="--div:16px"><div class="setrow"><span class="grow t-body">' + T("សំណួរសម្រាប់ក្រុមនីមួយៗ", "Questions per team") + "</span>" + seg("trounds", TS.rounds, [[3, kh(3)], [5, kh(5)], [10, kh(10)]]) + "</div>" +
      '<div class="setrow"><span class="grow t-body">' + T("ពីគម្ពីរ", "From") + "</span>" + seg("tfrom", TS.from, [["all", T("ទាំងអស់", "Whole Bible")], ["ot", T("សញ្ញាចាស់", "Old Testament")], ["nt", T("សញ្ញាថ្មី", "New Testament")]]) + "</div></div>" +
      '<p class="t-foot sec" style="margin:0 4px;line-height:1.55">' + T("សរុប " + kh(TS.count * TS.rounds) + NB + "សំណួរ។ ក្រុមនីមួយៗឆ្លើយតាមវេន ដោយប្រើទូរស័ព្ទតែមួយ។", TS.count * TS.rounds + NB + "questions in total. Teams take turns on one phone.") + "</p>" +
      '<button class="btn primary press" data-tm="start">' + icon("play") + T("ចាប់ផ្ដើមលេង", "Start game") + "</button></div>", null);
    $app.querySelectorAll(".tname").forEach((inp) => inp.addEventListener("input", () => { TS.names[Number(inp.dataset.i)] = inp.value; }));
  }
  async function teamStart() {
    const all = await data("questions");
    const names = new Set((TS.from === "nt" ? BOOKS.slice(39) : TS.from === "ot" ? BOOKS.slice(0, 39) : BOOKS).map((b) => b.q));
    const pool = all.filter((q) => names.has(q.book));
    TG = { teams: Array.from({ length: TS.count }, (_, i) => ({ name: (TS.names[i] || "").trim() || T("ក្រុម " + kh(i + 1), "Team " + (i + 1)), score: 0 })), qs: shuffle(pool).slice(0, TS.count * TS.rounds), i: 0, phase: "handoff" };
    teamShow();
  }
  function teamShow() {
    tStop();
    const g = TG, team = g.teams[g.i % g.teams.length], round = Math.floor(g.i / g.teams.length) + 1;
    const top = '<div class="qtop"><div class="bar1"><button class="hbtn press" data-tm="quit" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</button><div class="mid"><p class="t-cap1 sec">' + T("លេងជាក្រុម", "Team play") + '</p><p class="t-sub sb">' + T("ជុំទី " + kh(round) + " នៃ " + kh(TS.rounds), "Round " + round + " of " + TS.rounds) + '</p></div><span style="width:44px"></span></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap">' + g.teams.map((t, k) => '<span class="pill ' + (k === g.i % g.teams.length ? "goldtext" : "grey") + '">' + esc(t.name) + " · " + kh(t.score) + "</span>").join("") + "</div></div>";
    if (g.phase === "handoff") {
      page(top + '<div class="card res" style="margin-top:24px"><p class="t-sub sec">' + T("វេនរបស់", "Next up") + '</p><p class="t-large">' + esc(team.name) + '</p><p class="t-sub sec">' + T("ហុចទូរស័ព្ទទៅក្រុមនេះ", "Pass the phone to this team") + '</p><button class="btn primary press" data-tm="ready" style="margin-top:8px">' + T("ត្រៀមរួចហើយ", "Ready") + "</button></div>", null);
      return;
    }
    const q = g.qs[g.i], right = qAnswer(q), answered = g.picked !== undefined, letters = S.lang === "km" ? ["ក", "ខ", "គ", "ឃ"] : ["A", "B", "C", "D"];
    page(top + (S.timer && !answered ? '<div class="timer" id="ttimer" style="margin-top:12px">' + icon("clock") + '<span class="track"><i style="width:100%"></i></span><span class="sec">' + kh(S.timer) + "</span></div>" : "") +
      '<div class="stack10' + (answered ? " quiz-pad" : "") + '" style="gap:16px;padding-top:16px"><div class="qcard"><p class="t-sub sb brandc">' + esc(team.name) + NB + "· " + T("ជុំទី " + kh(round), "Round " + round) + '</p><p class="q">' + esc(qText(q)) + '</p></div><div class="opts">' +
      g.choices.map((c, k) => { let cls = "opt press", mk = ""; if (answered) { if (c === right) { cls += " right"; mk = icon("checkCircle"); } else if (c === g.picked) { cls += " bad shake"; mk = icon("xCircle"); } else cls += " dim"; }
        return '<button class="' + cls + '" data-tmans="' + k + '"' + (answered ? " disabled" : "") + '><span class="k">' + letters[k] + '</span><span class="tx">' + esc(c) + '</span><span class="mk">' + mk + "</span></button>"; }).join("") + "</div></div>" +
      (answered ? '<div class="fb ' + (g.picked === right ? "ok" : "no") + '"><div class="in"><div class="head">' + icon(g.picked === right ? "checkCircle" : g.picked === null ? "clockFill" : "xCircle") + '<div class="grow"><p class="h1">' + (g.picked === right ? T("ត្រឹមត្រូវ", "Correct") : g.picked === null ? T("អស់ពេលហើយ", "Time’s up") : T("មិនត្រឹមត្រូវ", "Not quite")) + "</p>" +
        (g.picked === right ? "" : '<p class="ans">' + T("ចម្លើយត្រឹមត្រូវ៖ ", "Correct answer: ") + esc(right) + "</p>") + '</div></div><button class="btn solid press" data-tm="next">' + (g.i === g.qs.length - 1 ? T("មើលអ្នកឈ្នះ", "See the winner") : T("ក្រុមបន្ទាប់", "Next team")) + "</button></div></div>" : ""), null);
    if (S.timer && !answered) { let left = S.timer; tTick = setInterval(() => { left = Math.max(0, left - 0.1); const el = document.getElementById("ttimer"); if (el) { el.querySelector("i").style.width = left / S.timer * 100 + "%"; el.querySelector(".sec").textContent = kh(Math.ceil(left - 1e-9)); el.classList.toggle("low", left / S.timer <= 0.25); } if (left <= 0) { tStop(); g.picked = null; teamShow(); } }, 100); }
  }
  function teamEnd() {
    const rank = TG.teams.slice().sort((a, z) => z.score - a.score), top = rank[0].score, winners = TG.teams.filter((t) => t.score === top);
    page('<div class="stack" style="padding-top:12px"><div class="card res">' + icon("trophy", "star32") + '<h1 class="t-title1">' + (winners.length === 1 ? esc(T(winners[0].name + " ឈ្នះ", winners[0].name + " wins")) : T("ស្មើគ្នា", "It’s a tie")) + "</h1></div>" +
      '<div class="group" style="--div:16px">' + rank.map((t, i) => '<div class="entry" style="min-height:56px"><b class="brandc">' + kh(i + 1) + '</b><span class="tt grow">' + esc(t.name) + '</span><span class="t-headline num">' + kh(t.score) + "</span></div>").join("") + "</div>" +
      '<div class="stack12"><button class="btn primary press" data-tm="start">' + icon("ccw") + T("លេងម្ដងទៀត", "Play again") + '</button><a class="btn secondary press" href="#/home">' + icon("house") + T("ទំព័រដើម", "Home") + "</a></div></div>", null);
  }
  document.addEventListener("click", (e) => {
    const sg = e.target.closest('[data-seg="tcount"],[data-seg="trounds"],[data-seg="tfrom"]');
    if (sg) { e.stopPropagation(); const v = sg.dataset.val; if (sg.dataset.seg === "tcount") TS.count = Number(v); else if (sg.dataset.seg === "trounds") TS.rounds = Number(v); else TS.from = v; teamSetup(); return; }
    const an = e.target.closest("[data-tmans]"); if (an && TG && TG.picked === undefined) { tStop(); TG.picked = TG.choices[Number(an.dataset.tmans)]; if (TG.picked === qAnswer(TG.qs[TG.i])) TG.teams[TG.i % TG.teams.length].score++; teamShow(); return; }
    const b = e.target.closest("[data-tm]"); if (!b) return;
    const a = b.dataset.tm;
    if (a === "start") teamStart();
    else if (a === "ready") { TG.phase = "q"; TG.picked = undefined; const q = TG.qs[TG.i]; TG.choices = shuffle([qAnswer(q)].concat(qWrong(q))); teamShow(); }
    else if (a === "next") { if (TG.i === TG.qs.length - 1) teamEnd(); else { TG.i++; TG.phase = "handoff"; teamShow(); } }
    else if (a === "quit") { if (confirm(T("បញ្ចប់ហ្គេម?", "End the game?"))) { tStop(); TG = null; location.hash = "#/learn/0"; } }
  });

  // ---------- Verse collections and memory verses (on this device) ----------
  const COLS = () => store.get("collections", []), MEM = () => store.get("memory", []);
  async function verseText(k) { const [b, c, v] = k.split("."); try { const r = await json("/api/bible/chapter?book=" + b + "&chapter=" + c + "&version=KHMER_OLD_1954"); const it = (r.items || []).find((x) => String(x.v) === v); return it ? String(it.text).replace(/\s*\n\s*/g, " ") : ""; } catch (e) { return ""; } }
  async function fillTexts() { for (const el of $app.querySelectorAll("[data-vtext]")) { if (el.textContent !== "…") continue; el.textContent = await verseText(el.dataset.vtext); } }
  function collectionsPage() {
    const cols = COLS();
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/bible/4" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</a><span class="grow"></span><button class="hbtn press" data-mc="newcol" aria-label="' + T("បញ្ជីថ្មី", "New collection") + '">' + icon("plus") + "</button></div>" +
      header(T("បញ្ជីខគម្ពីរ", "Verse collections"), T("ដាក់ខដែលអ្នកចូលចិត្តជាក្រុម", "Keep favourite verses together")) +
      (cols.length ? '<div class="group" style="--div:72px">' + cols.map((c, i) => entryRow("#/collection/" + i, "stack", "var(--teal)", c.name, T(kh(c.items.length) + NB + "ខ", c.items.length === 1 ? "1 verse" : c.items.length + NB + "verses"))).join("") + "</div>"
        : '<button class="card soon press" data-mc="newcol" style="width:100%">' + tileHTML("stack", "var(--teal)", 52) + '<p class="t-headline">' + T("បញ្ជីថ្មី", "New collection") + '</p><p class="t-sub sec">' + T("បន្ទាប់មក ចុចលើខណាមួយក្នុងព្រះគម្ពីរ ហើយជ្រើស «ដាក់ក្នុងបញ្ជី»។", "Then tap a verse in the Bible and choose “Add to collection”.") + "</p></button>") + "</div>", null);
  }
  function collectionPage(i) {
    const c = COLS()[Number(i)]; if (!c) { location.hash = "#/collections"; return; }
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/collections" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</a><span class="grow"></span><button class="hbtn press" style="color:var(--wrong)" data-mc="delcol" data-i="' + i + '" aria-label="' + T("លុប", "Delete") + '">' + icon("x") + "</button></div>" + header(c.name, T(kh(c.items.length) + NB + "ខ", c.items.length + NB + "verses")) +
      (c.items.length ? '<div class="group" style="--div:16px">' + c.items.map((k) => { const [b, ch] = k.split("."); return '<a class="entry press" style="flex-direction:column;align-items:flex-start;gap:4px" href="#/bible/read/' + b + "/" + ch + '"><span class="t-cap1 b brandc">' + esc(vLabel(k)) + '</span><span class="t-sub" data-vtext="' + k + '" style="line-height:1.6">…</span></a>'; }).join("") + "</div>"
        : '<p class="t-sub sec">' + T("ចុចលើខណាមួយក្នុងព្រះគម្ពីរ ហើយជ្រើស «ដាក់ក្នុងបញ្ជី»។", "Tap a verse in the Bible and choose “Add to collection”.") + "</p>") + "</div>", null);
    fillTexts();
  }
  function memoryPage() {
    const m = MEM(), known = m.filter((x) => x.known).length;
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/bible/4" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" + header(T("ខគម្ពីរចងចាំ", "Memory verses"), m.length ? T(kh(m.length) + NB + "ខ" + NB + "· ចាំបាន " + kh(known), m.length + " verses" + NB + "· " + known + " known") : T("រៀនខគម្ពីរឲ្យចាំ ម្ដងមួយខ", "Learn verses by heart, one at a time")) +
      (m.length ? '<button class="btn primary press" data-mc="review">' + icon("play") + T("រំលឹកខគម្ពីរចងចាំ", "Review memory verses") + '</button><div class="group" style="--div:16px">' + m.map((x) => { const [b, ch] = x.k.split("."); return '<a class="entry press" style="flex-direction:column;align-items:flex-start;gap:4px" href="#/bible/read/' + b + "/" + ch + '"><span class="row" style="width:100%"><span class="t-cap1 b brandc grow">' + esc(vLabel(x.k)) + "</span>" + (x.known ? '<span class="t-cap1 b" style="color:var(--correct)">' + T("ចាំបាន", "Known") + "</span>" : "") + '</span><span class="t-sub" data-vtext="' + x.k + '" style="line-height:1.6">…</span></a>'; }).join("") + "</div>"
        : soon("heart", "var(--navy)", T("មិនទាន់មានខគម្ពីរចងចាំ", "No memory verses yet"), T("ចុចលើខណាមួយក្នុងព្រះគម្ពីរ ហើយជ្រើស «រៀនឲ្យចាំ»។", "Tap a verse in the Bible and choose “Learn by heart”."))) + "</div>", null);
    fillTexts();
  }
  let MR = null;
  async function memoryReview() {
    const m = MEM(); if (!m.length) { location.hash = "#/memory"; return; }
    if (!MR) MR = { list: shuffle(m.map((x) => x.k)), i: 0, show: false };
    const k = MR.list[MR.i], text = await verseText(k);
    const words = text.split(/\s+/), hint = words.map((w, i) => (i % 2 ? w : w.replace(/[^\s]/g, "_").slice(0, 3) + "…")).join(" ");
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/memory" data-mc="endreview" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</a><p class="t-sub sb grow center num">' + kh(MR.i + 1) + " / " + kh(MR.list.length) + '</p><span style="width:44px"></span></div>' +
      '<div class="card res"><p class="t-title2 brandc">' + esc(vLabel(k)) + '</p><p class="t-title3" style="line-height:1.8">' + esc(MR.show ? text : hint) + "</p></div>" +
      (MR.show ? '<div class="hrow"><button class="btn secondary press" data-mc="again">' + T("ម្ដងទៀត", "Again") + '</button><button class="btn primary press" data-mc="knew">' + icon("check") + T("ខ្ញុំចាំបាន", "I knew it") + "</button></div>" : '<button class="btn primary press" data-mc="show">' + T("បង្ហាញខគម្ពីរ", "Show the verse") + "</button>") + "</div>", null);
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-mc]"); if (!b) return;
    const a = b.dataset.mc;
    if (a === "newcol") { const n = prompt(T("ឈ្មោះបញ្ជី (ឧ. ខគម្ពីរនៃការលើកទឹកចិត្ត)", "Collection name (e.g. Verses of comfort)")); if (n && n.trim()) { store.set("collections", COLS().concat({ name: n.trim().slice(0, 60), items: [] })); route(); } }
    else if (a === "delcol") { if (confirm(T("លុបបញ្ជីនេះ?", "Delete this collection?"))) { const c = COLS(); c.splice(Number(b.dataset.i), 1); store.set("collections", c); location.hash = "#/collections"; } }
    else if (a === "review") { MR = null; location.hash = "#/memoryreview"; }
    else if (a === "endreview") MR = null;
    else if (a === "show") { MR.show = true; memoryReview(); }
    else if (a === "knew" || a === "again") { const m = MEM(); const x = m.find((y) => y.k === MR.list[MR.i]); if (x) x.known = a === "knew" ? true : x.known; store.set("memory", m); if (a === "again") MR.list.push(MR.list[MR.i]); MR.i++; MR.show = false; if (MR.i >= MR.list.length) { MR = null; location.hash = "#/memory"; } else memoryReview(); }
  });

  // ---------- Bible balloons (BalloonGame.swift) ----------
  let BG = null, bRaf = 0;
  const HUES = ["#E65261", "#F28C1F", "#F5B333", "#3E9E6A", "#2957BD", "#8A5BD6", "#21949E"];
  function balloonIntro() {
    const best = (stats.bestArcade || {}).balloon || 0;
    page('<div class="stack" style="padding-top:8px"><div class="row"><a class="hbtn press" href="#/games" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + "</a></div>" +
      '<div class="center" style="display:flex;flex-direction:column;align-items:center;gap:10px">' + tileHTML("balloon", "#E65261", 84) + '<h1 class="t-title1">' + T("ប៉េងប៉ោងព្រះគម្ពីរ", "Bible balloons") + '</h1><p class="t-sub sec">' + T("បំបែកប៉េងប៉ោងដែលមានចម្លើយត្រឹមត្រូវ", "Pop the balloon with the right answer") + "</p></div>" +
      '<div class="card" style="padding:6px 16px">' + [["qBubble", "var(--brand-color)", "អានសំណួរនៅខាងលើ", "Read the question at the top"], ["check", "var(--correct)", "ចុចចម្លើយត្រឹមត្រូវ មុនវាហោះបាត់", "Tap the right answer before it floats away"], ["heart", "var(--wrong)", "ចុចខុស ឬខកចម្លើយត្រូវ នឹងបាត់មួយជីវិត", "A wrong tap or a missed answer costs a life"], ["arrowRight", "var(--gold)", "រាល់ចម្លើយត្រូវ ៥ ប៉េងប៉ោងនឹងហោះលឿនជាងមុន", "Every 5 right answers, balloons rise faster"]]
        .map((r) => '<div class="row" style="gap:14px;min-height:52px"><span style="color:' + r[1] + '">' + icon(r[0], "big24") + '</span><span class="t-body">' + T(r[2], r[3]) + "</span></div>").join("") + "</div>" +
      (best ? '<p class="t-sub sec center">' + T("ពិន្ទុខ្ពស់បំផុត " + khCount(best), "High score " + best) + "</p>" : "") + '<button class="btn primary press" data-bl="start">' + T("ចាប់ផ្ដើម", "Start") + "</button></div>", null);
  }
  async function balloonStart() {
    const all = await data("questions");
    BG = { pool: shuffle(all), lives: 3, score: 0, correct: 0, answered: 0, combo: 0, bestCombo: 0, mistake: false, t0: performance.now(), clock: 0, result: null, resultAt: 0 };
    page('<div class="bgame"><div class="bhud"><button class="hbtn" data-bl="quit" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</button><span id="blives" class="row" style="gap:3px;color:var(--wrong)"></span><span class="grow"></span><span class="score" id="bscore"></span></div>' +
      '<div class="bq card" id="bq"></div><div class="bsky" id="bsky"></div></div>', null);
    bRound(); cancelAnimationFrame(bRaf); bRaf = requestAnimationFrame(bStep);
  }
  const bLevel = () => 1 + Math.floor(BG.correct / 5);
  const bSpeed = () => Math.min(72 + (bLevel() - 1) * 11, 160);
  function bRound() {
    BG.q = BG.pool.pop(); if (!BG.q) return bEnd();
    BG.result = null; BG.mistake = false;
    const sky = document.getElementById("bsky"), H = sky.clientHeight, vh = 150, gap = vh * 0.62 / bSpeed(), lane0 = Math.random() < 0.5 ? 0 : 1, hues = shuffle(HUES);
    BG.balloons = shuffle([qAnswer(BG.q)].concat(qWrong(BG.q))).map((text, i) => ({ text, ok: text === qAnswer(BG.q), lane: (lane0 + i) % 2, spawn: BG.clock + 0.6 + i * gap, speed: bSpeed(), hue: hues[i % hues.length], phase: Math.random() * 6.28, popped: false, wrongAt: null, H }));
    sky.innerHTML = BG.balloons.map((b, i) => '<button class="balloon" data-bb="' + i + '" style="--h:' + b.hue + '"><span class="bb"><span>' + esc(b.text) + '</span></span><i></i></button>').join("");
    document.getElementById("bq").innerHTML = '<p class="t-cap1 sb sec">' + T("កម្រិត " + kh(bLevel()), "Level " + bLevel()) + " · " + esc(qRef(BG.q)) + '</p><p class="t-headline" style="line-height:1.6">' + esc(qText(BG.q)) + "</p>";
    bHud();
  }
  function bHud() {
    const l = document.getElementById("blives"); if (l) l.innerHTML = [0, 1, 2].map((k) => '<span style="opacity:' + (k < BG.lives ? 1 : 0.25) + '">' + icon("heart") + "</span>").join("");
    const s = document.getElementById("bscore"); if (s) s.innerHTML = icon("star") + khCount(BG.score);
  }
  function bStep(now) {
    if (!BG || !document.getElementById("bsky")) return;
    BG.clock = (performance.now() - BG.t0) / 1000;
    const sky = document.getElementById("bsky"), W = sky.clientWidth, H = sky.clientHeight;
    if (BG.result !== null) { if (BG.clock - BG.resultAt > (BG.result ? 0.9 : 2.2)) { if (BG.lives <= 0) return bEnd(); bRound(); } }
    else { const right = BG.balloons.find((b) => b.ok && !b.popped); if (right && H + 75 - right.speed * (BG.clock - right.spawn) < -150) { BG.lives--; BG.combo = 0; BG.answered++; bSettle(false); } }
    BG.balloons.forEach((b, i) => {
      const el = sky.querySelector('[data-bb="' + i + '"]'); if (!el) return;
      const t = b.wrongAt != null ? b.wrongAt : BG.clock;
      let x = W * (b.lane === 0 ? 0.28 : 0.72) + Math.sin(t * 1.4 + b.phase) * 16, y = H + 75 - b.speed * (t - b.spawn);
      if (b.wrongAt != null) { const age = BG.clock - b.wrongAt; x += (b.lane === 0 ? -1 : 1) * age * 55; y += age * 25 + age * age * 170; }
      const vis = !b.popped && BG.clock >= b.spawn && (b.wrongAt == null || BG.clock - b.wrongAt < 1.3);
      el.style.display = vis ? "" : "none"; el.style.transform = "translate(" + (x - 70) + "px," + (y - 75) + "px)";
      el.classList.toggle("wrong", b.wrongAt != null); el.classList.toggle("reveal", BG.result === false && b.ok);
    });
    bRaf = requestAnimationFrame(bStep);
  }
  function bSettle(good) { BG.result = good; BG.resultAt = BG.clock; bHud(); if (!good) { const r = BG.balloons.find((b) => b.ok); if (r && r.popped === false) r.spawn = Math.min(r.spawn, BG.clock); } }
  function bPop(i) {
    const b = BG.balloons[i]; if (!b || BG.result !== null || b.popped || b.wrongAt != null) return;
    if (b.ok) { b.popped = true; BG.combo++; BG.bestCombo = Math.max(BG.bestCombo, BG.combo); BG.score += 10 * bLevel() + Math.min(BG.combo - 1, 5) * 2; if (!BG.mistake) BG.correct++; BG.answered++; if (navigator.vibrate) navigator.vibrate(12); bSettle(true); }
    else { b.wrongAt = BG.clock; BG.mistake = true; BG.combo = 0; BG.lives--; if (navigator.vibrate) navigator.vibrate([20, 40, 20]); bHud(); if (BG.lives <= 0) { BG.answered++; bSettle(false); } }
  }
  function bEnd() {
    cancelAnimationFrame(bRaf);
    const best = stats.bestArcade || (stats.bestArcade = {}), isBest = BG.score > (best.balloon || 0); if (isBest) best.balloon = BG.score; saveStats();
    const acc = BG.answered ? Math.round(BG.correct / BG.answered * 100) : 0;
    page('<div class="stack" style="padding-top:12px"><div class="card res">' + tileHTML("balloon", "#E65261", 64) + '<p style="font-size:48px;font-weight:700" class="num">' + khCount(BG.score) + '</p><h1 class="t-title2">' + (isBest && BG.score ? T("ពិន្ទុខ្ពស់បំផុតថ្មី!", "New high score!") : T("ហ្គេមចប់", "Game over")) + "</h1></div>" +
      '<div class="grid2">' + [["checkCircle", "var(--correct)", kh(BG.correct) + "/" + kh(BG.answered), T("ត្រឹមត្រូវ", "Correct")], ["target", "var(--brand-color)", kh(acc) + "%", T("ភាពត្រឹមត្រូវ", "Accuracy")], ["flag", "#8763D9", kh(bLevel()), T("កម្រិត", "Level")], ["flame", "#F28033", kh(BG.bestCombo), T("ជាប់គ្នាច្រើនបំផុត", "Best streak")]]
        .map((x) => '<div class="card row" style="gap:12px;padding:14px">' + tileHTML(x[0], x[1], 38) + '<div><p class="t-title3 b num">' + x[2] + '</p><p class="t-cap1 sec">' + x[3] + "</p></div></div>").join("") + "</div>" +
      '<div class="stack12"><button class="btn primary press" data-bl="start">' + icon("ccw") + T("លេងម្ដងទៀត", "Play again") + '</button><a class="btn secondary press" href="#/games">' + icon("gamepad") + T("ហ្គេមព្រះគម្ពីរ", "Bible games") + "</a></div></div>", null);
    BG = null;
  }
  document.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-bb]"); if (b && BG) { e.preventDefault(); bPop(Number(b.dataset.bb)); } });
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-bl]"); if (!b) return; if (b.dataset.bl === "start") balloonStart(); else if (b.dataset.bl === "quit" && confirm(T("បញ្ចប់ហ្គេម?\nពិន្ទុនៃហ្គេមនេះនឹងមិនត្រូវបានរក្សាទុកទេ។", "End the game?\nYour score for this game won’t be saved."))) { cancelAnimationFrame(bRaf); BG = null; location.hash = "#/games"; } });

  // ---------- Language practice (KhmerBibleTranslate.swift, English) ----------
  let EW = null, PR = null;
  const PMODES = () => [["read", T("អាន", "Read")], ["listen", T("ស្ដាប់", "Listen")], ["speak", T("និយាយ", "Speak")], ["translate", T("បកប្រែ", "Translate")]];
  const PHELP = { read: ["អានខគម្ពីរ ស្ដាប់ ហើយចុច" + NB + "«ពាក្យ» ដើម្បីមើលន័យ។ បង្ហាញភាសាខ្មែរ ពេលអ្នកត្រូវការ។", "Read the verse, listen, and tap a word to see what it means. Show the Khmer when you need it."], listen: ["ស្ដាប់ខគម្ពីរ ហើយសរសេរអ្វីដែលអ្នកឮ។", "Listen to the verse and write what you hear."], speak: ["អានខគម្ពីរឲ្យឮៗ។ ទូរស័ព្ទនឹងពិនិត្យពាក្យដែលអ្នកនិយាយ។", "Read the verse aloud. The phone checks the words you say."], translate: ["បកប្រែខគម្ពីរដោយខ្លួនឯង រួចប្រៀបធៀបជាមួយអត្ថបទព្រះគម្ពីរ។", "Translate the verse yourself, then compare it with the Bible text."] };
  const say = (t, rate) => { if (!("speechSynthesis" in window)) return; const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = rate || 0.95; speechSynthesis.cancel(); speechSynthesis.speak(u); };
  const norm = (t) => t.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean);
  async function practicePage() {
    if (!EW) EW = await data("english_words");
    const verses = await data("verses");
    if (!PR) PR = { mode: "read", v: null, khmer: false, answer: "", checked: null, word: null };
    if (!PR.v) PR.v = verses[Math.floor(Math.random() * verses.length)];
    const st = store.get("practice", { done: 0, good: 0 }), saved = myWords().length, v = PR.v;
    const wordsHTML = v.text_en.split(/(\s+)/).map((w) => /\s+/.test(w) ? w : '<button class="pw" data-pw="' + esc(w.replace(/[^A-Za-z']/g, "").toLowerCase()) + '">' + esc(w) + "</button>").join("");
    let body = "";
    if (PR.mode === "read") body = '<p class="ptext">' + wordsHTML + "</p>" + (PR.word ? '<div class="pgloss"><b>' + esc(PR.word) + "</b> · " + esc(EW[PR.word] ? EW[PR.word].k : T("រកមិនឃើញ", "Not found")) + (EW[PR.word] && EW[PR.word].e ? '<span class="sec"> — ' + esc(EW[PR.word].e) + "</span>" : "") + "</div>" : "");
    else if (PR.mode === "listen") body = '<div class="row" style="gap:16px;justify-content:center"><button class="pround on" data-pr="play" aria-label="' + T("ស្ដាប់", "Play") + '">' + icon("play") + '</button><button class="pround" data-pr="slow" aria-label="' + T("យឺតៗ", "Slow") + '">' + icon("speaker") + '</button></div><p class="t-cap1 sec center">' + T("ស្ដាប់ប៉ុន្មានដងក៏បាន", "Listen as many times as you like") + "</p>";
    else if (PR.mode === "speak") body = '<p class="ptext">' + esc(v.text_en) + '</p><button class="btn secondary press" data-pr="mic">' + icon("speaker") + T("ចុច ហើយអានខគម្ពីរឲ្យឮៗ", "Tap, then read the verse aloud") + "</button>";
    else body = '<p class="ptext" style="font-family:\'Koh Santepheap\',var(--font)">' + esc(v.text) + "</p>";
    const needsAnswer = PR.mode === "listen" || PR.mode === "translate" || PR.mode === "speak";
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/1" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</a></div>" +
      '<div class="jcard"><div><p class="t-cap1 sb" style="opacity:.75">' + T("រៀនភាសាជាមួយព្រះគម្ពីរ", "Learn with the Bible") + '</p><p class="t-title2">' + T("ហាត់ភាសាអង់គ្លេស", "English practice") + '</p></div><div class="stats3" style="background:none;padding:0"><div><b>' + kh(st.done) + "</b><span>" + T("បានហាត់", "Practised") + "</span></div><i></i><div><b>" + (st.done ? kh(Math.round(st.good / st.done * 100)) + "%" : "–") + "</b><span>" + T("ត្រឹមត្រូវ", "Correct") + "</span></div><i></i><div><b>" + kh(saved) + "</b><span>" + T("ពាក្យរក្សាទុក", "Words saved") + "</span></div></div></div>" +
      seg("pmode", PR.mode, PMODES()) + '<p class="t-sub sec" style="line-height:1.55">' + esc(T(PHELP[PR.mode][0], PHELP[PR.mode][1])) + "</p>" +
      '<div class="card" style="padding:18px;display:flex;flex-direction:column;gap:14px"><span class="refchip" style="align-self:flex-start">' + icon("bookClosedLine") + esc(S.lang === "km" ? v.book + " " + v.ref : v.en) + "</span>" + body +
      (PR.mode === "read" ? '<div class="row" style="gap:8px;flex-wrap:wrap"><button class="life" data-pr="play">' + icon("speaker") + T("ស្ដាប់", "Listen") + '</button><button class="life" data-pr="slow">' + T("យឺតៗ", "Slow") + '</button><button class="life" data-pr="khmer">' + (PR.khmer ? T("លាក់ខ្មែរ", "Hide Khmer") : T("ខ្មែរ", "Khmer")) + "</button></div>" + (PR.khmer ? '<p class="t-body sec" style="line-height:1.8">' + esc(v.text) + "</p>" : "") : "") + "</div>" +
      (needsAnswer && PR.mode !== "speak" ? '<textarea id="pans" rows="3" class="pans" placeholder="' + (PR.mode === "listen" ? T("សរសេរអ្វីដែលអ្នកឮ", "Write what you hear") : T("សរសេរការបកប្រែរបស់អ្នក ជាភាសាអង់គ្លេស", "Write your translation in English")) + '">' + esc(PR.answer) + '</textarea><button class="btn solid press" data-pr="check">' + T("ពិនិត្យ", "Check") + "</button>" : "") +
      (PR.checked ? '<div class="card" style="padding:16px;display:flex;flex-direction:column;gap:6px"><p class="t-headline" style="color:' + (PR.checked.pct >= 70 ? "var(--correct)" : "var(--wrong)") + '">' + T("ត្រូវ " + kh(PR.checked.pct) + "%", PR.checked.pct + "% right") + '</p><p class="t-sub sec">' + T("ខគម្ពីរ៖", "The verse:") + '</p><p class="t-body" style="line-height:1.6">' + esc(v.text_en) + "</p></div>" : "") +
      '<button class="btn secondary press" data-pr="next">' + T("ខគម្ពីរបន្ទាប់", "Next verse") + icon("arrowRight") + "</button></div>", null);
    const ta = document.getElementById("pans"); if (ta) ta.addEventListener("input", () => { PR.answer = ta.value; });
  }
  function prCheck(text) {
    const want = norm(PR.v.text_en), got = new Set(norm(text));
    const pct = want.length ? Math.round(want.filter((w) => got.has(w)).length / want.length * 100) : 0;
    PR.checked = { pct };
    const st = store.get("practice", { done: 0, good: 0 }); st.done++; if (pct >= 70) st.good++; store.set("practice", st);
    practicePage();
  }
  document.addEventListener("click", (e) => {
    const sg = e.target.closest('[data-seg="pmode"]'); if (sg) { e.stopPropagation(); PR.mode = sg.dataset.val; PR.checked = null; PR.answer = ""; PR.word = null; practicePage(); return; }
    const w = e.target.closest("[data-pw]"); if (w) { PR.word = w.dataset.pw; say(w.textContent); practicePage(); return; }
    const b = e.target.closest("[data-pr]"); if (!b || !PR) return;
    const a = b.dataset.pr;
    if (a === "play") say(PR.v.text_en);
    else if (a === "slow") say(PR.v.text_en, 0.6);
    else if (a === "khmer") { PR.khmer = !PR.khmer; practicePage(); }
    else if (a === "check") prCheck(PR.answer);
    else if (a === "next") { PR.v = null; PR.checked = null; PR.answer = ""; PR.word = null; PR.khmer = false; practicePage(); }
    else if (a === "mic") {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { alert(T("មិនអាចស្គាល់សំឡេងភាសានេះបានទេ ពេលនេះ។", "Speech checking for this language is not available now.")); return; }
      const r = new SR(); r.lang = "en-US"; r.interimResults = false; b.textContent = T("កំពុងស្ដាប់…", "Listening…");
      r.onresult = (ev) => prCheck(Array.from(ev.results).map((x) => x[0].transcript).join(" "));
      r.onerror = () => alert(T("សូមអនុញ្ញាតមីក្រូហ្វូន។", "Please allow the microphone."));
      r.start();
    }
  });

  // ---------- Find a church (ChurchMap.swift areas; opens Google Maps) ----------
  const AREAS = [["pp", "ភ្នំពេញ", "Phnom Penh", 11.5564, 104.9282], ["sr", "សៀមរាប", "Siem Reap", 13.3633, 103.8564], ["bb", "បាត់ដំបង", "Battambang", 13.0957, 103.2022], ["shv", "ព្រះសីហនុ", "Sihanoukville", 10.6253, 103.5234],
    ["kd", "កណ្ដាល", "Kandal", 11.4833, 104.95], ["kc", "កំពង់ចាម", "Kampong Cham", 11.9934, 105.4635], ["kpt", "កំពត", "Kampot", 10.6104, 104.1815], ["kep", "កែប", "Kep", 10.4829, 104.3167], ["tk", "តាកែវ", "Takeo", 10.9908, 104.785],
    ["ksp", "កំពង់ស្ពឺ", "Kampong Speu", 11.4533, 104.5206], ["kch", "កំពង់ឆ្នាំង", "Kampong Chhnang", 12.25, 104.6667], ["ps", "ពោធិ៍សាត់", "Pursat", 12.5388, 103.9192], ["kt", "កំពង់ធំ", "Kampong Thom", 12.7111, 104.8887],
    ["pv", "ព្រៃវែង", "Prey Veng", 11.4868, 105.3253], ["svr", "ស្វាយរៀង", "Svay Rieng", 11.0879, 105.7993], ["tbk", "ត្បូងឃ្មុំ", "Tbong Khmum", 11.912, 105.6556], ["kr", "ក្រចេះ", "Kratie", 12.4881, 106.0188], ["st", "ស្ទឹងត្រែង", "Stung Treng", 13.5259, 105.9683],
    ["rk", "រតនគិរី", "Ratanakiri", 13.7394, 106.9873], ["mk", "មណ្ឌលគិរី", "Mondulkiri", 12.4558, 107.1881], ["pvh", "ព្រះវិហារ", "Preah Vihear", 13.8077, 104.98], ["om", "ឧត្ដរមានជ័យ", "Oddar Meanchey", 14.1818, 103.5176],
    ["bm", "បន្ទាយមានជ័យ", "Banteay Meanchey", 13.5859, 102.9737], ["pl", "ប៉ៃលិន", "Pailin", 12.8489, 102.6093], ["kk", "កោះកុង", "Koh Kong", 11.6175, 102.9849]];
  const mapsURL = (lat, lon) => "https://www.google.com/maps/search/church/@" + lat + "," + lon + ",13z";
  function churchesPage() {
    page('<div class="stack12"><div class="row" style="padding-top:8px"><button class="hbtn press" data-act="back" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</button></div>" + header(T("រកព្រះវិហារ", "Find a church"), T("ព្រះវិហារនៅទូទាំងកម្ពុជា នៅលើផែនទី", "Churches across Cambodia on a map")) +
      '<button class="btn primary press" data-church="near">' + icon("map") + T("ព្រះវិហារនៅជិតខ្ញុំ", "Churches near me") + "</button>" + sectionTitle(T("តាមខេត្ត", "By province")) +
      '<div class="group" style="--div:72px">' + AREAS.map((a) => '<a class="entry press" style="min-height:56px" target="_blank" rel="noopener" href="' + mapsURL(a[3], a[4]) + '">' + tileHTML("map", "var(--brand-solid)", 40) + '<span class="tt grow">' + esc(T(a[1], a[2])) + "</span>" + icon("chev", "chev") + "</a>").join("") + "</div>" +
      '<p class="t-cap1 sec" style="line-height:1.55">' + T("បើកក្នុងផែនទី Google។ ផែនទីព្រះវិហារពេញលេញ និងព្រះវិហារដែលបានរក្សាទុក មាននៅក្នុងកម្មវិធី iPhone។", "Opens in Google Maps. The full church map and saved churches are in the iPhone app.") + "</p></div>", null);
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest('[data-church="near"]')) return;
    if (!navigator.geolocation) { window.open(mapsURL(11.5564, 104.9282), "_blank"); return; }
    navigator.geolocation.getCurrentPosition((p) => window.open(mapsURL(p.coords.latitude.toFixed(4), p.coords.longitude.toFixed(4)), "_blank"), () => window.open("https://www.google.com/maps/search/church", "_blank"), { timeout: 8000 });
  });

  // ---------- Sermon Helper (SermonHelperApp: sermons with an outline, on this device) ----------
  const SERMONS = () => store.get("sermons", []);
  const saveSermons = (l) => store.set("sermons", l);
  const SSTAT = () => ({ draft: [T("សេចក្ដីព្រាង", "Draft"), "var(--secondary)"], ready: [T("រួចរាល់", "Ready"), "var(--brand-color)"], preached: [T("បានអធិប្បាយ", "Preached"), "var(--correct)"] });
  let SH_FILTER = "all";
  function sermonsPage() {
    const all = SERMONS().slice().sort((a, z) => (z.date || "").localeCompare(a.date || "")), list = all.filter((s) => SH_FILTER === "all" || s.status === SH_FILTER);
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/learn/3" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</a><span class="grow"></span><a class="hbtn press" href="#/sermon/new" aria-label="' + T("សេចក្ដីអធិប្បាយថ្មី", "New sermon") + '">' + icon("plus") + "</a></div>" +
      header(T("ជំនួយការអធិប្បាយ", "Sermon Helper"), T("សេចក្ដីអធិប្បាយ " + kh(all.length), all.length + (all.length === 1 ? " sermon" : " sermons"))) +
      seg("shf", SH_FILTER, [["all", T("ទាំងអស់", "All")], ["draft", SSTAT().draft[0]], ["ready", SSTAT().ready[0]], ["preached", SSTAT().preached[0]]]) +
      (list.length ? '<div class="group" style="--div:16px">' + list.map((s) => '<a class="entry press" href="#/sermon/' + s.id + '" style="flex-direction:column;align-items:flex-start;gap:3px"><span class="row" style="width:100%;gap:8px"><span class="tt grow">' + esc(s.title || T("គ្មានចំណងជើង", "Untitled Sermon")) + '</span><span class="t-cap1 b" style="color:' + SSTAT()[s.status || "draft"][1] + '">' + SSTAT()[s.status || "draft"][0] + "</span></span>" +
        '<span class="ss">' + esc([s.scripture, s.date].filter(Boolean).join(" · ")) + "</span>" + (s.bigIdea ? '<span class="t-sub sec" style="line-height:1.5">' + esc(s.bigIdea) + "</span>" : "") + "</a>").join("") + "</div>"
        : '<a class="card soon press" href="#/sermon/new">' + tileHTML("bookClosed", "var(--brand-color)", 52) + '<p class="t-headline">' + T("សេចក្ដីអធិប្បាយថ្មី", "New sermon") + '</p><p class="t-sub sec">' + T("ចំណងជើង បទគម្ពីរ គំនិតធំ ចំណុច និងការអនុវត្ត", "Title, scripture, big idea, points and application") + "</p></a>") +
      '<p class="t-cap1 sec">' + T("រក្សាទុកនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។", "Kept on this device only.") + "</p></div>", null);
  }
  let SHC = null;
  function sermonEdit(id) {
    let s = SERMONS().find((x) => x.id === id);
    if (!s) s = { id: "s" + Date.now(), title: "", scripture: "", bigIdea: "", intro: "", points: [{ h: "", e: "", v: "", i: "", a: "" }], conclusion: "", invitation: "", status: "draft", date: new Date().toISOString().slice(0, 10), minutes: 30 };
    SHC = s;
    const f = (key, label, rows, ph) => '<label class="shf"><span class="t-cap1 sb sec">' + label + "</span>" + (rows ? '<textarea data-sk="' + key + '" rows="' + rows + '" placeholder="' + esc(ph || "") + '">' + esc(s[key] || "") + "</textarea>" : '<input data-sk="' + key + '" placeholder="' + esc(ph || "") + '" value="' + esc(s[key] || "") + '">') + "</label>";
    const pf = (i, key, label, rows) => '<label class="shf"><span class="t-cap1 sb sec">' + label + '</span><textarea data-pk="' + i + ":" + key + '" rows="' + rows + '">' + esc(s.points[i][key] || "") + "</textarea></label>";
    page('<div class="stack12"><div class="row" style="padding-top:8px;gap:8px"><a class="hbtn press" href="#/sermons" aria-label="' + T("រួចរាល់", "Done") + '">' + icon("chevLeft") + '</a><span class="grow"></span><a class="pill grey press" style="min-height:40px" href="#/preach/' + s.id + '">' + icon("play") + T("អធិប្បាយ", "Preach") + "</a>" +
      '<button class="hbtn press" style="color:var(--wrong)" data-sh="del" aria-label="' + T("លុប", "Delete") + '">' + icon("x") + "</button></div>" +
      '<input data-sk="title" class="ntitle" placeholder="' + T("ចំណងជើងសេចក្ដីអធិប្បាយ", "Sermon title") + '" value="' + esc(s.title) + '">' +
      seg("shs", s.status, [["draft", SSTAT().draft[0]], ["ready", SSTAT().ready[0]], ["preached", SSTAT().preached[0]]]) +
      '<div class="card shcard">' + f("scripture", T("បទគម្ពីរសំខាន់", "Main scripture"), 0, T("ឧ. យ៉ូហាន ១០:១-១៨", "e.g. John 10:1-18")) + f("date", T("កាលបរិច្ឆេទ", "Date"), 0) + f("minutes", T("រយៈពេល (នាទី)", "Length (minutes)"), 0) + f("bigIdea", T("គំនិតធំ (មួយប្រយោគ)", "Big idea (one sentence)"), 2) + f("intro", T("សេចក្ដីផ្ដើម", "Introduction"), 4) + "</div>" +
      s.points.map((p, i) => '<div class="card shcard"><div class="row"><span class="t-headline grow">' + T("ចំណុចទី " + kh(i + 1), "Point " + (i + 1)) + "</span>" + (i > 0 ? '<button class="life" data-sh="up" data-i="' + i + '">↑</button>' : "") + (s.points.length > 1 ? '<button class="life" style="color:var(--wrong)" data-sh="rm" data-i="' + i + '">' + icon("x") + "</button>" : "") + "</div>" +
        pf(i, "h", T("ចំណងជើងចំណុច", "Heading"), 1) + pf(i, "e", T("ការពន្យល់", "Explanation"), 3) + pf(i, "v", T("ខគម្ពីរគាំទ្រ", "Supporting verses"), 2) + pf(i, "i", T("រឿងឧទាហរណ៍", "Illustration"), 2) + pf(i, "a", T("ការអនុវត្ត", "Application"), 2) + "</div>").join("") +
      '<button class="btn secondary press" data-sh="add">' + icon("plus") + T("បន្ថែមចំណុច", "Add a point") + "</button>" +
      '<div class="card shcard">' + f("conclusion", T("សេចក្ដីបញ្ចប់", "Conclusion"), 4) + f("invitation", T("ការអញ្ជើញ ឬសេចក្ដីអធិស្ឋានបញ្ចប់", "Invitation or closing prayer"), 3) + "</div></div>", null);
    const save = () => { s.minutes = Number(s.minutes) || 30; const l = SERMONS().filter((x) => x.id !== s.id); l.push(s); saveSermons(l); };
    $app.querySelectorAll("[data-sk]").forEach((el) => el.addEventListener("input", () => { s[el.dataset.sk] = el.value; save(); }));
    $app.querySelectorAll("[data-pk]").forEach((el) => el.addEventListener("input", () => { const [i, k] = el.dataset.pk.split(":"); s.points[Number(i)][k] = el.value; save(); }));
    SHC.save = save;
  }
  let PT = null;
  function preachPage(id) {
    const s = SERMONS().find((x) => x.id === id); if (!s) { location.hash = "#/sermons"; return; }
    clearInterval(PT); const t0 = Date.now();
    const block = (h, t) => t ? '<div class="pblock"><p class="t-cap1 b brandc">' + esc(h) + '</p><p class="ptext2">' + esc(t) + "</p></div>" : "";
    page('<div class="stack12"><div class="row" style="padding-top:8px"><a class="hbtn press" href="#/sermon/' + id + '" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</a><span class="grow"></span><span class="score" id="ptimer">0:00 / ' + (s.minutes || 30) + ":00</span></div>" +
      '<h1 class="t-title1" style="line-height:1.4">' + esc(s.title || T("គ្មានចំណងជើង", "Untitled Sermon")) + "</h1>" + (s.scripture ? '<p class="t-headline brandc">' + esc(s.scripture) + "</p>" : "") +
      block(T("គំនិតធំ", "Big idea"), s.bigIdea) + block(T("សេចក្ដីផ្ដើម", "Introduction"), s.intro) +
      s.points.map((p, i) => '<div class="pblock" style="border-left:4px solid var(--brand-color);padding-left:14px"><p class="t-title3 b">' + kh(i + 1) + ". " + esc(p.h) + '</p><p class="ptext2">' + esc(p.e) + "</p>" + (p.v ? '<p class="t-sub brandc">' + esc(p.v) + "</p>" : "") + (p.i ? '<p class="ptext2 sec">' + esc(p.i) + "</p>" : "") + (p.a ? '<p class="ptext2"><b>' + T("អនុវត្ត៖ ", "Apply: ") + "</b>" + esc(p.a) + "</p>" : "") + "</div>").join("") +
      block(T("សេចក្ដីបញ្ចប់", "Conclusion"), s.conclusion) + block(T("ការអញ្ជើញ", "Invitation"), s.invitation) + "</div>", null);
    PT = setInterval(() => { const el = document.getElementById("ptimer"); if (!el) return clearInterval(PT); const sec = Math.floor((Date.now() - t0) / 1000), lim = (s.minutes || 30) * 60; el.textContent = Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0") + " / " + (s.minutes || 30) + ":00"; el.style.color = sec > lim ? "var(--wrong)" : ""; }, 1000);
  }
  document.addEventListener("click", (e) => {
    const sg = e.target.closest('[data-seg="shf"],[data-seg="shs"]');
    if (sg) { e.stopPropagation(); if (sg.dataset.seg === "shf") { SH_FILTER = sg.dataset.val; sermonsPage(); } else if (SHC) { SHC.status = sg.dataset.val; SHC.save(); sg.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === sg)); } return; }
    const b = e.target.closest("[data-sh]"); if (!b || !SHC) return;
    const a = b.dataset.sh, i = Number(b.dataset.i);
    if (a === "add") { SHC.points.push({ h: "", e: "", v: "", i: "", a: "" }); SHC.save(); sermonEdit(SHC.id); }
    if (a === "rm" && confirm(T("លុបចំណុចនេះ?", "Remove this point?"))) { SHC.points.splice(i, 1); SHC.save(); sermonEdit(SHC.id); }
    if (a === "up") { const p = SHC.points; [p[i - 1], p[i]] = [p[i], p[i - 1]]; SHC.save(); sermonEdit(SHC.id); }
    if (a === "del" && confirm(T("លុបសេចក្ដីអធិប្បាយនេះ?", "Delete this sermon?"))) { saveSermons(SERMONS().filter((x) => x.id !== SHC.id)); location.hash = "#/sermons"; }
  });

  // ---------- Family finance (FamilyFinance.swift; kept on this device) ----------
  const FCATS = [["food","អាហារ","Food","cup","#FF9500",0],["market","ផ្សារ និងគ្រឿងប្រើប្រាស់","Groceries","stack","#F28C33",0],["transport","ធ្វើដំណើរ និងប្រេង","Transport & fuel","map","#007AFF",0],
    ["housing","ផ្ទះ និងជួល","Housing & rent","house","#A2845E",0],["utilities","ទឹក ភ្លើង អ៊ីនធឺណិត","Utilities & internet","bolt","#E6B800",0],["education","ការសិក្សា","Education","gradcap","#5856D6",0],
    ["health","សុខភាព","Health","cross","#FF3B30",0],["tithe","តង្វាយ និងដង្វាយ","Tithe & offering","heart","#8C4DBF",0],["giving","ជួយអ្នកដទៃ","Giving & helping","people","#FF2D55",0],
    ["family","ឪពុកម្ដាយ និងសាច់ញាតិ","Parents & relatives","people","#30B0C7",0],["kids","កូនៗ","Children","person","#00C7BE",0],["clothes","សម្លៀកបំពាក់","Clothing","star","#AF52DE",0],
    ["phone","ទូរស័ព្ទ","Phone","bell","#32ADE6",0],["fun","កម្សាន្ត","Leisure","gamepad","#34C759",0],["debt","សងបំណុល","Loan payment","lock","#8E8E93",0],["other","ផ្សេងៗ","Other","more","#8A8A8E",0],
    ["salary","ប្រាក់ខែ","Salary","checkCircle","#219E6B",1],["business","អាជីវកម្ម","Business","stack","#34C759",1],["gift","អំណោយទទួលបាន","Gifts received","star","#FF2D55",1],
    ["interest","ការប្រាក់","Interest","pie","#30B0C7",1],["other_in","ចំណូលផ្សេងៗ","Other income","plus","#00C7BE",1]].map(([id, km, en, ic, color, inc]) => ({ id, km, en, ic, color, inc }));
  const fcat = (id) => FCATS.find((c) => c.id === id) || FCATS.find((c) => c.id === "other");
  const FKIND = () => ({ expense: [T("ចំណាយ", "Expense"), "#556179"], income: [T("ចំណូល", "Income"), "var(--correct)"], transfer: [T("ផ្ទេរ", "Transfer"), "#4073D9"] });
  const FACC = () => ({ cash: T("សាច់ប្រាក់", "Cash"), bank: T("គណនីធនាគារ", "Bank account"), wallet: T("កាបូបអេឡិចត្រូនិក", "E-wallet"), savings: T("សន្សំ", "Savings"), credit: T("កាតឥណទាន / បំណុល", "Credit card / loan") });
  const FACC_IC = { cash: "pie", bank: "house", wallet: "bell", savings: "lock", credit: "stack" };
  const FCOL = ["#264D85", "#CC4059", "#59339E", "#1A6166", "#402673", "#141419"];
  const KMM = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
  const ENM = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function FD() {
    let d = store.get("finance", null);
    if (!d) d = { accounts: [{ id: "a1", name: T("សាច់ប្រាក់ដុល្លារ", "Cash (USD)"), kind: "cash", currency: "USD", opening: 0, color: 0 }, { id: "a2", name: T("សាច់ប្រាក់រៀល", "Cash (riel)"), kind: "cash", currency: "KHR", opening: 0, color: 1 }],
      transactions: [], budgets: {}, goals: [], members: [T("ឪពុក", "Dad"), T("ម្ដាយ", "Mum")], rate: 4100, base: "USD" };
    return d;
  }
  const fsave = (d) => store.set("finance", d);
  const alabel = (a) => !a ? "" : (a.name === "សាច់ប្រាក់ដុល្លារ" || a.name === "Cash (USD)") ? T("សាច់ប្រាក់ដុល្លារ", "Cash (USD)") : (a.name === "សាច់ប្រាក់រៀល" || a.name === "Cash (riel)") ? T("សាច់ប្រាក់រៀល", "Cash (riel)") : a.name;
  const money = (v, c, sign) => { const n = Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: c === "USD" ? 2 : 0, maximumFractionDigits: c === "USD" ? 2 : 0 }); const s = sign ? (v < 0 ? "−" : "+") : v < 0 ? "−" : ""; return c === "USD" ? s + "$" + n : s + n + " ៛"; };
  const parseMoney = (s) => { const v = parseFloat(String(s).replace(/,/g, "").replace(/[០-៩]/g, (x) => "០១២៣៤៥៦៧៨៩".indexOf(x)).trim()); return isNaN(v) ? null : v; };
  const facc = (d, id) => d.accounts.find((a) => a.id === id);
  const fbal = (d, a) => d.transactions.reduce((b, t) => t.kind === "income" && t.account === a.id ? b + t.amount : t.kind === "expense" && t.account === a.id ? b - t.amount : t.kind === "transfer" ? b - (t.account === a.id ? t.amount : 0) + (t.toAccount === a.id ? (t.toAmount ?? t.amount) : 0) : b, a.opening || 0);
  const toBase = (d, v, c) => c === d.base ? v : c === "KHR" ? v / Math.max(d.rate, 1) : v * d.rate;
  const ym = (dt) => dt.slice(0, 7);
  const ftotal = (d, kind, m) => d.transactions.filter((t) => t.kind === kind && ym(t.date) === m).reduce((s, t) => s + toBase(d, t.amount, facc(d, t.account)?.currency || d.base), 0);
  const fspent = (d, cat, m) => d.transactions.filter((t) => t.kind === "expense" && t.category === cat && ym(t.date) === m).reduce((s, t) => s + toBase(d, t.amount, facc(d, t.account)?.currency || d.base), 0);
  const fmonth = (m) => { const [y, mo] = m.split("-").map(Number); return T(KMM[mo - 1] + " " + kh(y), ENM[mo - 1] + " " + y); };
  const fday = (dt) => { const [, mo, dd] = dt.split("-").map(Number); return T(kh(dd) + " " + KMM[mo - 1], dd + " " + ENM[mo - 1]); };
  const shiftMonth = (m, n) => { const [y, mo] = m.split("-").map(Number); const x = new Date(y, mo - 1 + n, 1); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0"); };
  const todayISO = () => { const x = new Date(); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  let FMONTH = todayISO().slice(0, 7);
  const ftile = (ic, color) => '<span class="ftile" style="background:' + color + '">' + icon(ic) + "</span>";
  const fempty = (t, ic) => '<div class="card fempty">' + icon(ic) + '<p class="t-sub sec">' + t + "</p></div>";
  const fhead = (t, href, label) => '<div class="st-row"><h2 class="st">' + t + "</h2>" + (href ? '<a class="st-link press" href="' + href + '">' + label + "</a>" : "") + "</div>";
  const finBack = (href, title, tools) => '<div class="row" style="padding-top:8px;gap:8px"><a class="hbtn press" href="' + href + '" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + '</a><span class="grow t-headline" style="text-align:center">' + title + "</span>" + (tools || '<span style="width:44px"></span>') + "</div>";
  function txRow(d, t) {
    const a = facc(d, t.account), c = fcat(t.category);
    const title = t.kind === "transfer" ? T("ផ្ទេរទៅ " + alabel(facc(d, t.toAccount)), "To " + alabel(facc(d, t.toAccount))) : (t.note || T(c.km, c.en));
    return '<a class="frow press" href="#/fin/tx/' + t.id + '">' + ftile(t.kind === "transfer" ? "ccw" : c.ic, t.kind === "transfer" ? "#4073D9" : c.color) + '<span class="grow" style="min-width:0"><span class="t-sub b ell">' + esc(title) + '</span><span class="t-cap1 sec ell">' + esc([fday(t.date), alabel(a), t.member].filter(Boolean).join(" · ")) + "</span></span>" +
      '<span class="t-sub b num" style="color:' + (t.kind === "income" ? "var(--correct)" : t.kind === "transfer" ? "#4073D9" : "var(--label)") + '">' + money(t.kind === "expense" ? -t.amount : t.amount, a?.currency || "USD", t.kind !== "transfer") + "</span></a>";
  }
  function goalRow(g) {
    const p = g.target > 0 ? Math.min(g.saved / g.target, 1) : 0, C = 2 * Math.PI * 22;
    return '<a class="card fgoal press" href="#/fin/goal/' + g.id + '"><svg width="50" height="50" viewBox="0 0 50 50"><circle cx="25" cy="25" r="22" fill="none" stroke="var(--fill)" stroke-width="6"/><circle cx="25" cy="25" r="22" fill="none" stroke="var(--brand-color)" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (C * p).toFixed(1) + " " + C.toFixed(1) + '" transform="rotate(-90 25 25)"/></svg>' +
      '<span class="grow"><span class="t-sub b">' + esc(g.name) + '</span><span class="t-cap1 b sec num">' + money(g.saved, g.currency) + " / " + money(g.target, g.currency) + '</span></span><span class="t-headline b brandc num">' + kh(Math.round(p * 100)) + "%</span></a>";
  }
  function financePage() {
    const d = FD(), m = FMONTH, base = d.base, inc = ftotal(d, "income", m), exp = ftotal(d, "expense", m);
    const net = d.accounts.filter((a) => !a.archived).reduce((s, a) => s + toBase(d, fbal(d, a), a.currency), 0);
    const stat = (t, v, arrow, col) => '<div class="fstat"><span class="t-cap1 b" style="color:rgba(255,255,255,.9)"><b style="color:' + col + '">' + arrow + "</b> " + t + '</span><span class="num" style="font-weight:600;font-size:15px">' + money(v, base) + "</span></div>";
    const hero = '<div class="fhero"><div class="row"><span class="t-sub b grow" style="color:rgba(255,255,255,.8)">' + T("ទ្រព្យសម្បត្តិសរុប", "Net worth") + '</span><span class="fmonth"><button data-fin="mprev" aria-label="' + T("ខែមុន", "Previous month") + '">' + icon("chevLeft") + '</button><span class="t-cap1 b">' + fmonth(m) + '</span><button data-fin="mnext" aria-label="' + T("ខែក្រោយ", "Next month") + '">' + icon("chev") + "</button></span></div>" +
      '<p class="num fnet">' + money(net, base) + '</p><div class="row" style="gap:12px">' + stat(T("ចំណូល", "Income"), inc, "↙", "#9EF5C2") + stat(T("ចំណាយ", "Expense"), exp, "↗", "#FFCCBD") + stat(T("នៅសល់", "Left"), inc - exp, "=", "#fff") + "</div></div>";
    const quick = '<div class="row" style="gap:10px">' + ["expense", "income", "transfer"].map((k) => '<a class="card fquick press" href="#/fin/new/' + k + '"><span class="fq" style="background:' + FKIND()[k][1] + '">' + icon(k === "expense" ? "x" : k === "income" ? "plus" : "ccw") + '</span><span class="t-cap1 b">' + FKIND()[k][0] + "</span></a>").join("") + "</div>";
    const accs = d.accounts.filter((a) => !a.archived);
    const accounts = fhead(T("គណនី", "Accounts"), "#/fin/acct/new", T("បន្ថែម", "Add")) + (accs.length ? '<div class="group" style="--div:64px">' + accs.map((a) => '<a class="frow press" href="#/fin/acct/' + a.id + '">' + ftile(FACC_IC[a.kind] || "pie", FCOL[a.color % FCOL.length]) + '<span class="grow"><span class="t-sub b ell">' + esc(alabel(a)) + '</span><span class="t-cap1 sec">' + a.currency + '</span></span><span class="t-headline b num">' + money(fbal(d, a), a.currency) + '</span><span class="chev">' + icon("chev") + "</span></a>").join("") + "</div>" : fempty(T("បន្ថែមគណនី ដូចជាសាច់ប្រាក់ ឬធនាគារ។", "Add an account, like cash or a bank."), "stack"));
    const goals = fhead(T("គោលដៅសន្សំ", "Savings goals"), "#/fin/goals", T("គ្រប់គ្រង", "Manage")) + (d.goals.length ? '<div class="stack12">' + d.goals.map(goalRow).join("") + "</div>" : fempty(T("សន្សំសម្រាប់ថ្លៃសិក្សាកូន ផ្ទះ ឬម៉ូតូ។ កំណត់គោលដៅ ហើយតាមដានការសន្សំ។", "Save for school fees, a home or a motorbike. Set a goal and track" + NB + "it."), "flagChecker"));
    const bitems = Object.entries(d.budgets).filter(([, v]) => v > 0).sort();
    const budgets = fhead(T("ថវិកាខែនេះ", "Budgets this month"), "#/fin/budgets", T("កែប្រែ", "Edit")) + (bitems.length ? '<div class="card shcard">' + bitems.map(([k, lim]) => { const c = fcat(k), used = fspent(d, k, m), p = lim > 0 ? used / lim : 0; return '<div><div class="row"><span class="t-sub b grow">' + T(c.km, c.en) + '</span><span class="t-cap1 b num" style="color:' + (p > 1 ? "var(--wrong)" : "var(--secondary)") + '">' + money(used, base) + " / " + money(lim, base) + '</span></div><div class="fbar"><i style="width:' + Math.min(p, 1) * 100 + "%;background:" + (p > 1 ? "var(--wrong)" : p > 0.8 ? "#FF9500" : "var(--correct)") + '"></i></div></div>'; }).join("") + "</div>" : fempty(T("កំណត់ថវិកាសម្រាប់ប្រភេទចំណាយ ដើម្បីតាមដានការចាយ។", "Set budgets for spending categories to keep track."), "target"));
    const cats = FCATS.filter((c) => !c.inc).map((c) => [c, fspent(d, c.id, m)]).filter(([, v]) => v > 0).sort((a, z) => z[1] - a[1]);
    let donut = "";
    if (cats.length) { const sum = cats.reduce((s, [, v]) => s + v, 0); let acc = 0; const C = 2 * Math.PI * 50; donut = '<svg width="130" height="130" viewBox="0 0 130 130">' + cats.map(([c, v]) => { const len = (v / sum) * C, s = '<circle cx="65" cy="65" r="50" fill="none" stroke="' + c.color + '" stroke-width="22" stroke-dasharray="' + Math.max(len - 1.5, 0.5).toFixed(2) + " " + C.toFixed(2) + '" stroke-dashoffset="' + (-acc).toFixed(2) + '" transform="rotate(-90 65 65)"/>'; acc += len; return s; }).join("") + "</svg>"; }
    const spending = fhead(T("ចំណាយតាមប្រភេទ", "Spending by category")) + (cats.length ? '<div class="card row" style="padding:16px;gap:16px">' + donut + '<div class="grow stack8">' + cats.slice(0, 5).map(([c, v]) => '<div class="row" style="gap:8px"><i class="fdot" style="background:' + c.color + '"></i><span class="t-cap1 grow ell">' + T(c.km, c.en) + '</span><span class="t-cap1 b num">' + money(v, base) + "</span></div>").join("") + "</div></div>" : fempty(T("មិនទាន់មានចំណាយក្នុងខែនេះទេ។", "No spending this month yet."), "pie"));
    const recent = d.transactions.filter((t) => ym(t.date) === m).slice(0, 8);
    const txs = fhead(T("ប្រតិបត្តិការ", "Transactions"), "#/fin/all", T("មើលទាំងអស់", "See all")) + (recent.length ? '<div class="group" style="--div:66px">' + recent.map((t) => txRow(d, t)).join("") + "</div>" : fempty(T("ចុច" + NB + "«ចំណាយ» ឬ «ចំណូល» ខាងលើ ដើម្បីកត់ត្រាលើកដំបូង។", "Tap Expense or Income above to record the first one."), "note"));
    page('<div class="stack12">' + finBack("#/me", T("ហិរញ្ញវត្ថុគ្រួសារ", "Family finance"), '<a class="hbtn press" href="#/fin/reports" aria-label="' + T("របាយការណ៍", "Reports") + '">' + icon("pie") + '</a><a class="hbtn press" href="#/fin/settings" aria-label="' + T("ការកំណត់", "Settings") + '">' + icon("more") + "</a>") +
      '<div class="cols"><div class="stack22">' + hero + quick + accounts + goals + '</div><div class="stack22">' + budgets + spending + txs + "</div></div>" +
      '<p class="t-cap1 sec center">' + T("ទិន្នន័យទាំងអស់រក្សាទុកតែនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។", "All data stays only on this device.") + "</p></div>", null, true);
  }
  function finTx(kind, editId) {
    const d = FD(), ed = editId ? d.transactions.find((t) => t.id === editId) : null; if (editId && !ed) { location.hash = "#/fin"; return; }
    const k = ed ? ed.kind : kind, accs = d.accounts.filter((a) => !a.archived || (ed && (a.id === ed.account || a.id === ed.toAccount)));
    const accSel = (name, val) => '<select data-ff="' + name + '">' + accs.map((a) => '<option value="' + a.id + '"' + (a.id === val ? " selected" : "") + ">" + esc(alabel(a)) + " (" + a.currency + ")</option>").join("") + "</select>";
    const fld = (label, inner) => '<label class="shf"><span class="t-cap1 sb sec">' + label + "</span>" + inner + "</label>";
    const cats = FCATS.filter((c) => (k === "income") === !!c.inc), cur = ed?.category || cats[0].id;
    page('<div class="stack12">' + finBack("#/fin", ed ? T("កែប្រែ", "Edit") : T("កត់ត្រាថ្មី", "New entry"), '<button class="pill fsave press" data-fin="savetx" style="min-height:40px">' + T("រក្សាទុក", "Save") + "</button>") +
      (ed ? "" : seg("fkind", k, ["expense", "income", "transfer"].map((x) => [x, FKIND()[x][0]]))) +
      '<input class="famount num" data-ff="amount" inputmode="decimal" placeholder="0" value="' + (ed ? ed.amount : "") + '">' +
      '<div class="card shcard">' + fld(k === "transfer" ? T("ពីគណនី", "From account") : T("គណនី", "Account"), accSel("account", ed?.account || accs[0]?.id)) +
      (k === "transfer" ? fld(T("ទៅគណនី", "To account"), accSel("toAccount", ed?.toAccount || accs[1]?.id || accs[0]?.id)) + fld(T("ចំនួនដែលទទួលបាន (បើរូបិយប័ណ្ណខុសគ្នា)", "Amount received (if the currency is different)"), '<input data-ff="toAmount" inputmode="decimal" value="' + (ed?.toAmount ?? "") + '">') : "") +
      (k !== "transfer" ? fld(T("ប្រភេទ", "Category"), '<div class="fcats">' + cats.map((c) => '<button type="button" class="fcat' + (c.id === cur ? " on" : "") + '" data-fcat="' + c.id + '">' + ftile(c.ic, c.color) + '<span class="t-cap2">' + T(c.km, c.en) + "</span></button>").join("") + "</div>") : "") +
      fld(T("កាលបរិច្ឆេទ", "Date"), '<input type="date" data-ff="date" value="' + (ed?.date || todayISO()) + '">') +
      (d.members.length ? fld(T("សមាជិកគ្រួសារ", "Family member"), '<select data-ff="member"><option value="">—</option>' + d.members.map((x) => "<option" + (x === ed?.member ? " selected" : "") + ">" + esc(x) + "</option>").join("") + "</select>") : "") +
      fld(T("កំណត់ចំណាំ", "Note"), '<input data-ff="note" placeholder="' + T("ឧ. ទិញអង្ករ", "e.g. Rice") + '" value="' + esc(ed?.note || "") + '">') + "</div>" +
      (ed ? '<button class="btn secondary press" style="color:var(--wrong)" data-fin="deltx">' + T("លុបប្រតិបត្តិការនេះ", "Delete this transaction") + "</button>" : "") + "</div>", null);
    $app.dataset.fkind = k; $app.dataset.fedit = editId || ""; $app.dataset.fcat = cur;
  }
  function finAcct(id) {
    const d = FD(), a = id === "new" ? null : facc(d, id);
    const fld = (label, inner) => '<label class="shf"><span class="t-cap1 sb sec">' + label + "</span>" + inner + "</label>";
    page('<div class="stack12">' + finBack("#/fin", a ? T("កែគណនី", "Edit account") : T("គណនីថ្មី", "New account"), '<button class="pill fsave press" data-fin="saveacct" style="min-height:40px">' + T("រក្សាទុក", "Save") + "</button>") +
      '<div class="card shcard">' + fld(T("ឈ្មោះ", "Name"), '<input data-fa="name" placeholder="' + T("ឧ. ABA, ACLEDA, Wing", "e.g. ABA, ACLEDA, Wing") + '" value="' + esc(a ? alabel(a) : "") + '">') +
      fld(T("ប្រភេទ", "Type"), '<select data-fa="kind">' + Object.entries(FACC()).map(([v, t]) => '<option value="' + v + '"' + (a?.kind === v ? " selected" : "") + ">" + t + "</option>").join("") + "</select>") +
      fld(T("រូបិយប័ណ្ណ", "Currency"), '<select data-fa="currency"><option value="USD"' + (a?.currency === "USD" ? " selected" : "") + ">" + T("ដុល្លារ", "US dollar") + ' ($)</option><option value="KHR"' + (a?.currency === "KHR" ? " selected" : "") + ">" + T("រៀល", "Riel") + " (៛)</option></select>") +
      fld(T("សមតុល្យចាប់ផ្ដើម", "Starting balance"), '<input data-fa="opening" inputmode="decimal" value="' + (a ? a.opening : "") + '">') +
      '<p class="t-cap1 sec">' + T("សមតុល្យចាប់ផ្ដើម គឺលុយដែលមានក្នុងគណនីនេះ នៅថ្ងៃដែលអ្នកចាប់ផ្ដើមកត់ត្រា។", "The starting balance is the money in this account on the day you start recording.") + "</p></div>" +
      '<div class="card shcard"><span class="t-cap1 sb sec">' + T("ពណ៌កាត", "Card colour") + '</span><div class="row" style="gap:10px">' + FCOL.map((c, i) => '<button class="fswatch' + ((a?.color ?? 0) === i ? " on" : "") + '" data-fcol="' + i + '" style="background:' + c + '" aria-label="' + T("ពណ៌ទី " + kh(i + 1), "Colour " + (i + 1)) + '"></button>').join("") + "</div></div>" +
      (a ? '<div class="card shcard"><div class="row"><span class="grow t-body">' + T("សមតុល្យបច្ចុប្បន្ន", "Current balance") + '</span><b class="num">' + money(fbal(d, a), a.currency) + '</b></div><button class="btn secondary press" data-fin="hideacct">' + T("លាក់គណនីនេះ", "Hide this account") + '</button><p class="t-cap1 sec">' + T("គណនីដែលលាក់ នៅតែរក្សាប្រតិបត្តិការចាស់ៗរបស់វា។", "A hidden account keeps its old transactions.") + "</p></div>" : "") + "</div>", null);
    $app.dataset.facct = id; $app.dataset.fcol = String(a?.color ?? 0);
  }
  function finGoals() {
    const d = FD();
    page('<div class="stack12">' + finBack("#/fin", T("គោលដៅសន្សំ", "Savings goals"), '<a class="hbtn press" href="#/fin/goal/new" aria-label="' + T("បន្ថែមគោលដៅ", "Add goal") + '">' + icon("plus") + "</a>") +
      (d.goals.length ? d.goals.map(goalRow).join("") : '<div class="card soon">' + tileHTML("flagChecker", "var(--brand-color)", 52) + '<p class="t-headline">' + T("មិនទាន់មានគោលដៅសន្សំ", "No savings goals yet") + '</p><p class="t-sub sec">' + T("សន្សំសម្រាប់ថ្លៃសិក្សាកូន ផ្ទះ ឬម៉ូតូ។ កំណត់គោលដៅ ហើយតាមដានការសន្សំ។", "Save for school fees, a home or a motorbike. Set a goal and track" + NB + "it.") + '</p><a class="pill fsave press" href="#/fin/goal/new">' + icon("plus") + T("បន្ថែមគោលដៅ", "Add goal") + "</a></div>") + "</div>", null);
  }
  function finGoal(id) {
    const d = FD(), g = id === "new" ? null : d.goals.find((x) => x.id === id);
    const fld = (label, inner) => '<label class="shf"><span class="t-cap1 sb sec">' + label + "</span>" + inner + "</label>";
    page('<div class="stack12">' + finBack("#/fin/goals", g ? T("កែគោលដៅ", "Edit goal") : T("គោលដៅថ្មី", "New goal"), '<button class="pill fsave press" data-fin="savegoal" style="min-height:40px">' + T("រក្សាទុក", "Save") + "</button>") +
      '<div class="card shcard">' + fld(T("ឈ្មោះ", "Name"), '<input data-fg="name" placeholder="' + T("ឧ. ថ្លៃសាលា", "e.g. School fees") + '" value="' + esc(g?.name || "") + '">') +
      fld(T("រូបិយប័ណ្ណ", "Currency"), '<select data-fg="currency"><option value="USD"' + (g?.currency === "USD" ? " selected" : "") + ">" + T("ដុល្លារ", "US dollar") + ' ($)</option><option value="KHR"' + (g?.currency === "KHR" ? " selected" : "") + ">" + T("រៀល", "Riel") + " (៛)</option></select>") +
      fld(T("ចំនួនគោលដៅ", "Target amount"), '<input data-fg="target" inputmode="decimal" value="' + (g ? g.target : "") + '">') + fld(T("បានសន្សំរួច", "Already saved"), '<input data-fg="saved" inputmode="decimal" value="' + (g ? g.saved : "") + '">') + "</div>" +
      (g ? '<div class="row" style="gap:10px"><input class="grow fadd" data-fg="add" inputmode="decimal" placeholder="' + T("ចំនួន", "Amount") + '"><button class="pill fsave press" data-fin="goaladd">' + T("បន្ថែមប្រាក់សន្សំ", "Add to savings") + '</button></div><button class="btn secondary press" style="color:var(--wrong)" data-fin="delgoal">' + T("លុប", "Delete") + "</button>" : "") + "</div>", null);
    $app.dataset.fgoal = id;
  }
  function finBudgets() {
    const d = FD();
    page('<div class="stack12">' + finBack("#/fin", T("ថវិកាប្រចាំខែ", "Monthly budgets"), '<button class="pill fsave press" data-fin="savebud" style="min-height:40px">' + T("រក្សាទុក", "Save") + "</button>") +
      '<div class="group" style="--div:66px">' + FCATS.filter((c) => !c.inc).map((c) => '<label class="frow">' + ftile(c.ic, c.color) + '<span class="grow t-sub b">' + T(c.km, c.en) + '</span><input class="fbud num" data-fb="' + c.id + '" inputmode="decimal" placeholder="' + (d.base === "USD" ? "$" : "៛") + '" value="' + (d.budgets[c.id] || "") + '"></label>').join("") + "</div>" +
      '<p class="t-cap1 sec">' + T("ចំនួនក្នុងមួយខែ ជា" + (d.base === "USD" ? "ដុល្លារ" : "រៀល") + "។ ទុកទទេ បើមិនចង់កំណត់។", "Amount per month, in " + (d.base === "USD" ? "US dollars" : "riel") + ". Leave empty for no budget.") + "</p></div>", null);
  }
  function finAll() {
    const d = FD(), groups = {};
    d.transactions.forEach((t) => (groups[ym(t.date)] = groups[ym(t.date)] || []).push(t));
    page('<div class="stack12">' + finBack("#/fin", T("ប្រតិបត្តិការទាំងអស់", "All transactions")) +
      (d.transactions.length ? Object.keys(groups).sort().reverse().map((m) => '<p class="t-cap1 b sec" style="margin-top:8px">' + fmonth(m) + '</p><div class="group" style="--div:66px">' + groups[m].map((t) => txRow(d, t)).join("") + "</div>").join("")
        : '<div class="card soon">' + tileHTML("note", "var(--brand-color)", 52) + '<p class="t-headline">' + T("មិនទាន់មានប្រតិបត្តិការ", "No transactions yet") + "</p></div>") + "</div>", null);
  }
  function finReports() {
    const d = FD(), months = [5, 4, 3, 2, 1, 0].map((n) => shiftMonth(todayISO().slice(0, 7), -n));
    const rows = months.map((m) => [m, ftotal(d, "income", m), ftotal(d, "expense", m)]), mx = Math.max(1, ...rows.flatMap((r) => [r[1], r[2]]));
    const cats = FCATS.filter((c) => !c.inc).map((c) => [c, fspent(d, c.id, todayISO().slice(0, 7))]).filter(([, v]) => v > 0).sort((a, z) => z[1] - a[1]);
    page('<div class="stack12">' + finBack("#/fin", T("របាយការណ៍", "Reports")) + sectionTitle(T("ចំណូល និងចំណាយ ៦" + NB + "ខែចុងក្រោយ", "Income and spending, last 6" + NB + "months")) +
      '<div class="card" style="padding:16px"><div class="fchart">' + rows.map(([m, i, e]) => '<div class="fcol"><div class="fbars"><i style="height:' + (i / mx) * 100 + '%;background:var(--correct)"></i><i style="height:' + (e / mx) * 100 + '%;background:#556179"></i></div><span class="t-cap2 sec">' + fmonth(m).split(" ")[0] + "</span></div>").join("") + '</div><div class="row" style="gap:14px;margin-top:10px"><span class="t-cap1"><i class="fdot" style="background:var(--correct)"></i> ' + T("ចំណូល", "Income") + '</span><span class="t-cap1"><i class="fdot" style="background:#556179"></i> ' + T("ចំណាយ", "Expense") + "</span></div></div>" +
      sectionTitle(T("ចំណាយច្រើនបំផុតខែនេះ", "Top spending this month")) + '<div class="card shcard">' + (cats.length ? cats.map(([c, v]) => '<div class="row" style="gap:10px">' + ftile(c.ic, c.color) + '<span class="grow t-sub">' + T(c.km, c.en) + '</span><b class="num">' + money(v, d.base) + "</b></div>").join("") : '<p class="t-sub sec">' + T("មិនទាន់មានចំណាយក្នុងខែនេះទេ", "No spending this month yet") + "</p>") + "</div></div>", null);
  }
  function finSettings() {
    const d = FD();
    page('<div class="stack12">' + finBack("#/fin", T("ការកំណត់", "Settings")) +
      '<p class="t-cap1 b sec">' + T("រូបិយប័ណ្ណ", "Currency") + '</p><div class="card shcard">' + seg("fbase", d.base, [["USD", T("ដុល្លារ", "US dollar")], ["KHR", T("រៀល", "Riel")]]) +
      '<div class="row" style="gap:10px"><span class="grow t-body">' + T("អត្រាប្ដូរប្រាក់ ១$ =", "Exchange rate $1 =") + '</span><input class="fbud num" data-fin-rate inputmode="decimal" value="' + d.rate + '"> ៛</div></div>' +
      '<p class="t-cap1 b sec">' + T("សមាជិកគ្រួសារ", "Family members") + '</p><div class="card shcard">' + d.members.map((x, i) => '<div class="row"><span class="grow t-body">' + esc(x) + '</span><button class="life" style="color:var(--wrong)" data-fin="delmem" data-i="' + i + '" aria-label="' + T("លុប", "Delete") + '">' + icon("x") + "</button></div>").join("") +
      '<div class="row" style="gap:10px"><input class="grow fadd" data-fin-mem placeholder="' + T("បន្ថែមឈ្មោះ", "Add a name") + '"><button class="pill fsave press" data-fin="addmem">' + T("បន្ថែម", "Add") + "</button></div></div>" +
      '<p class="t-cap1 b sec">' + T("ទិន្នន័យ", "Data") + '</p><div class="group">' + '<button class="entry press" data-fin="csv">' + tileHTML("note", "#218C4D", 44) + '<span class="grow"><span class="tt">' + T("នាំចេញជា Excel (CSV)", "Export to Excel (CSV)") + '</span><span class="ss">' + T("ប្រតិបត្តិការ " + kh(d.transactions.length), d.transactions.length + " transactions") + "</span></span></button></div>" +
      '<p class="t-cap1 sec">' + T("ទិន្នន័យទាំងអស់រក្សាទុកតែនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។", "All data stays only on this device.") + "</p></div>", null);
  }
  function finRoute(p) {
    if (!p[1]) return financePage();
    if (p[1] === "new") return finTx(p[2] || "expense");
    if (p[1] === "tx") return finTx(null, p[2]);
    if (p[1] === "acct") return finAcct(p[2] || "new");
    if (p[1] === "goals") return finGoals();
    if (p[1] === "goal") return finGoal(p[2] || "new");
    if (p[1] === "budgets") return finBudgets();
    if (p[1] === "all") return finAll();
    if (p[1] === "reports") return finReports();
    if (p[1] === "settings") return finSettings();
    return financePage();
  }
  document.addEventListener("click", (e) => {
    const sg = e.target.closest('[data-seg="fkind"],[data-seg="fbase"]');
    if (sg) { e.stopPropagation(); if (sg.dataset.seg === "fkind") location.replace("#/fin/new/" + sg.dataset.val); else { const d = FD(); d.base = sg.dataset.val; fsave(d); finSettings(); } return; }
    const fc = e.target.closest("[data-fcat]"); if (fc) { $app.dataset.fcat = fc.dataset.fcat; $app.querySelectorAll("[data-fcat]").forEach((b) => b.classList.toggle("on", b === fc)); return; }
    const sw = e.target.closest("[data-fcol]"); if (sw) { $app.dataset.fcol = sw.dataset.fcol; $app.querySelectorAll("[data-fcol]").forEach((b) => b.classList.toggle("on", b === sw)); return; }
    const b = e.target.closest("[data-fin]"); if (!b) return;
    const a = b.dataset.fin, d = FD(), v = (sel) => $app.querySelector(sel)?.value ?? "";
    if (a === "mprev" || a === "mnext") { FMONTH = shiftMonth(FMONTH, a === "mprev" ? -1 : 1); financePage(); }
    if (a === "savetx") {
      const amt = parseMoney(v('[data-ff="amount"]')); if (!amt || amt <= 0) { $app.querySelector('[data-ff="amount"]').focus(); return; }
      const k = $app.dataset.fkind, id = $app.dataset.fedit || "t" + Date.now();
      const t = { id, kind: k, amount: amt, account: v('[data-ff="account"]'), date: v('[data-ff="date"]') || todayISO(), note: v('[data-ff="note"]').trim(), member: v('[data-ff="member"]') || undefined };
      if (k === "transfer") { t.toAccount = v('[data-ff="toAccount"]'); if (t.toAccount === t.account) return alert(T("សូមជ្រើសគណនីពីរខុសគ្នា។", "Choose two different accounts.")); const ta = parseMoney(v('[data-ff="toAmount"]')); if (ta) t.toAmount = ta; } else t.category = $app.dataset.fcat;
      d.transactions = d.transactions.filter((x) => x.id !== id); d.transactions.push(t); d.transactions.sort((x, z) => z.date.localeCompare(x.date)); fsave(d); location.hash = "#/fin";
    }
    if (a === "deltx" && confirm(T("លុបប្រតិបត្តិការនេះ?", "Delete this transaction?"))) { d.transactions = d.transactions.filter((x) => x.id !== $app.dataset.fedit); fsave(d); location.hash = "#/fin"; }
    if (a === "saveacct") {
      const name = v('[data-fa="name"]').trim(); if (!name) { $app.querySelector('[data-fa="name"]').focus(); return; }
      const id = $app.dataset.facct, old = facc(d, id), acc = { ...(old || { id: "a" + Date.now() }), name, kind: v('[data-fa="kind"]'), currency: v('[data-fa="currency"]'), opening: parseMoney(v('[data-fa="opening"]')) || 0, color: Number($app.dataset.fcol) };
      if (old) d.accounts = d.accounts.map((x) => (x.id === id ? acc : x)); else d.accounts.push(acc); fsave(d); location.hash = "#/fin";
    }
    if (a === "hideacct") { const x = facc(d, $app.dataset.facct); if (x) { x.archived = true; fsave(d); } location.hash = "#/fin"; }
    if (a === "savegoal") {
      const name = v('[data-fg="name"]').trim(), target = parseMoney(v('[data-fg="target"]')); if (!name || !target) return;
      const id = $app.dataset.fgoal, g = { id: id === "new" ? "g" + Date.now() : id, name, target, saved: parseMoney(v('[data-fg="saved"]')) || 0, currency: v('[data-fg="currency"]') };
      d.goals = id === "new" ? d.goals.concat([g]) : d.goals.map((x) => (x.id === id ? g : x)); fsave(d); location.hash = "#/fin/goals";
    }
    if (a === "goaladd") { const g = d.goals.find((x) => x.id === $app.dataset.fgoal), add = parseMoney(v('[data-fg="add"]')); if (g && add) { g.saved += add; fsave(d); finGoal(g.id); } }
    if (a === "delgoal" && confirm(T("លុបគោលដៅនេះ?", "Delete this goal?"))) { d.goals = d.goals.filter((x) => x.id !== $app.dataset.fgoal); fsave(d); location.hash = "#/fin/goals"; }
    if (a === "savebud") { const bu = {}; $app.querySelectorAll("[data-fb]").forEach((el) => { const n = parseMoney(el.value); if (n > 0) bu[el.dataset.fb] = n; }); d.budgets = bu; fsave(d); location.hash = "#/fin"; }
    if (a === "addmem") { const n = v("[data-fin-mem]").trim(); if (n && !d.members.includes(n)) { d.members.push(n); fsave(d); } finSettings(); }
    if (a === "delmem") { d.members.splice(Number(b.dataset.i), 1); fsave(d); finSettings(); }
    if (a === "csv") {
      const q = (s) => '"' + String(s ?? "").replace(/"/g, '""') + '"';
      const rows = ["Date,Type,Amount,Currency,Account,To account,Category,Member,Note"].concat(d.transactions.slice().sort((x, z) => x.date.localeCompare(z.date)).map((t) => { const ac = facc(d, t.account); return [t.date, t.kind, t.amount, ac?.currency, ac?.name, facc(d, t.toAccount)?.name, t.category ? fcat(t.category).en : "", t.member, t.note].map(q).join(","); }));
      const url = URL.createObjectURL(new Blob(["﻿" + rows.join("\n")], { type: "text/csv" })), l = document.createElement("a"); l.href = url; l.download = "family-finance.csv"; l.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
    }
  });
  document.addEventListener("change", (e) => { if (e.target.matches("[data-fin-rate]")) { const d = FD(), r = parseMoney(e.target.value); if (r > 0) { d.rate = r; fsave(d); } } });

  // ---------- Our family (FamilyAlbum.swift; people, moments and photos kept on this device) ----------
  const FGEN = () => [["grand", T("ជីដូនជីតា", "Grandparents"), "people"], ["parents", T("ឪពុកម្ដាយ", "Parents"), "people"], ["us", T("យើង", "Us"), "heart"], ["children", T("កូនៗ", "Children"), "person"], ["grandchildren", T("ចៅៗ", "Grandchildren"), "person"]];
  const FAM = () => store.get("family", { people: [], moments: [] });
  const famSave = (f) => store.set("family", f);
  let FAM_SEC = 0;
  const photoDB = () => new Promise((ok, no) => { const r = indexedDB.open("faithapp", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const photoPut = async (key, url) => { const db = await photoDB(); return new Promise((ok) => { const tx = db.transaction("photos", "readwrite"); tx.objectStore("photos").put(url, key); tx.oncomplete = ok; }); };
  const photoGet = async (key) => { const db = await photoDB(); return new Promise((ok) => { const r = db.transaction("photos").objectStore("photos").get(key); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
  const photoDel = async (key) => { const db = await photoDB(); db.transaction("photos", "readwrite").objectStore("photos").delete(key); };
  const shrink = (file, max) => new Promise((ok) => { const img = new Image(); img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", 0.82)); }; img.onerror = () => ok(null); img.src = URL.createObjectURL(file); });
  const fphoto = (key, cls) => key ? '<img class="' + cls + '" data-fp="' + key + '" alt="">' : '<span class="' + cls + ' fph">' + icon("person") + "</span>";
  const hydratePhotos = () => $app.querySelectorAll("img[data-fp]").forEach(async (im) => { const u = await photoGet(im.dataset.fp); if (u) im.src = u; });
  const famDate = (iso) => { if (!iso) return ""; const [y, m, d] = iso.split("-").map(Number); return T(kh(d) + " " + KMM[m - 1] + " " + kh(y), d + " " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1] + " " + y); };
  const famYears = (p) => !p.born ? "" : p.died ? T(kh(p.born.slice(0, 4)) + " – " + kh(p.died.slice(0, 4)), p.born.slice(0, 4) + " – " + p.died.slice(0, 4)) : T("កើត " + kh(p.born.slice(0, 4)), "Born " + p.born.slice(0, 4));
  function familyPage() {
    const f = FAM(), faces = f.people.filter((p) => p.photo).slice(0, 3);
    const empty = (ic, title, text, btn, href) => '<div class="card soon fam-empty"><span class="fam-eic">' + icon(ic) + '</span><p class="t-title3 b">' + title + '</p><p class="t-sub sec">' + text + '</p><a class="pill fsave press" style="min-height:44px" href="' + href + '">' + icon("plus") + btn + "</a></div>";
    let body;
    if (FAM_SEC === 0) {
      body = !f.people.length ? empty("people", T("ចាប់ផ្ដើមមែកធាងគ្រួសារ", "Start your family tree"), T("បន្ថែមខ្លួនអ្នក ប្ដីឬប្រពន្ធ កូនៗ ឪពុកម្ដាយ និងជីដូនជីតា ជាមួយរូបថត។", "Add yourself, your spouse, children, parents and grandparents, with photos."), T("បន្ថែមសមាជិកដំបូង", "Add the first person"), "#/family/person/new/us")
        : FGEN().filter(([g]) => g === "us" || f.people.some((p) => p.gen === g)).map(([g, title, ic], i) => (i ? '<div class="fam-link"><i></i><b></b><i></i></div>' : "") +
          '<div class="card fam-gen"><div class="row"><span class="fam-tag">' + icon(ic) + title + '</span><span class="grow"></span><a class="hbtn press brandc" style="background:none" href="#/family/person/new/' + g + '" aria-label="' + T("បន្ថែមក្នុង " + title, "Add to " + title) + '">' + icon("plus") + '</a></div><div class="fam-flow">' +
          f.people.filter((p) => p.gen === g).map((p) => '<a class="fam-person press" href="#/family/p/' + p.id + '">' + fphoto(p.photo, "fam-face" + (p.died ? " gone" : "")) + '<span class="t-foot b">' + esc(p.name || T("គ្មានឈ្មោះ", "No name")) + "</span>" + (p.relation ? '<span class="t-cap2 sec">' + esc(p.relation) + "</span>" : "") + (p.born ? '<span class="t-cap2 sec num">' + famYears(p) + "</span>" : "") + "</a>").join("") + "</div></div>").join("");
    } else {
      const ms = f.moments.slice().sort((a, z) => z.date.localeCompare(a.date)), years = [...new Set(ms.map((m) => m.date.slice(0, 4)))];
      body = !ms.length ? empty("map", T("ដំណើរជីវិតយើង", "Our life journey"), T("រក្សាទុកថ្ងៃសំខាន់ៗ ដូចជាថ្ងៃរៀបការ កំណើតកូន ការជ្រមុជទឹក និងការធ្វើដំណើរ ជាមួយរូបថតជាច្រើន។", "Keep your big days, like weddings, births, baptisms and trips, with lots of" + NB + "photos."), T("បន្ថែមអនុស្សាវរីយ៍ដំបូង", "Add the first moment"), "#/family/moment/new")
        : years.map((y) => '<p class="t-title2 b brandc" style="margin-top:8px">' + kh(y) + "</p>" + ms.filter((m) => m.date.startsWith(y)).map((m, i, arr) => '<div class="fam-step"><span class="fam-rail' + (i === arr.length - 1 ? " last" : "") + '"><b></b><i></i></span><a class="card fam-moment press" href="#/family/moment/' + m.id + '">' +
          (m.photos.length ? '<span class="fam-cover">' + fphoto(m.photos[0], "fam-coverimg") + (m.photos.length > 1 ? '<span class="fam-count">' + icon("camera") + kh(m.photos.length) + "</span>" : "") + "</span>" : "") +
          '<span class="fam-mtext"><span class="t-cap1 b brandc">' + famDate(m.date) + '</span><span class="t-headline">' + esc(m.title || T("គ្មានចំណងជើង", "Untitled")) + "</span>" + (m.place ? '<span class="t-cap1 sec">' + icon("map") + " " + esc(m.place) + "</span>" : "") + (m.story ? '<span class="t-sub sec clamp3">' + esc(m.story) + "</span>" : "") +
          (m.people.length ? '<span class="fam-faces">' + m.people.slice(0, 6).map((id) => fphoto(f.people.find((p) => p.id === id)?.photo, "fam-mini")).join("") + "</span>" : "") + "</span></a></div>").join("")).join("");
    }
    page('<div class="stack12">' + finBack("#/me", T("គ្រួសារយើង", "Our family"), '<a class="hbtn press" href="' + (FAM_SEC === 0 ? "#/family/person/new/us" : "#/family/moment/new") + '" aria-label="' + (FAM_SEC === 0 ? T("បន្ថែមសមាជិក", "Add a person") : T("បន្ថែមអនុស្សាវរីយ៍", "Add a moment")) + '">' + icon("plus") + "</a>") +
      '<div class="fam-hero"><div class="grow"><p class="t-title2 b">' + T("គ្រួសារយើង", "Our family") + '</p><p class="t-sub" style="opacity:.85">' + (!f.people.length && !f.moments.length ? T("មនុស្ស និងអនុស្សាវរីយ៍គ្រួសាររបស់អ្នក", "Your family and special moments") : T(kh(f.people.length) + NB + "នាក់" + NB + "· " + kh(f.moments.length) + " អនុស្សាវរីយ៍", f.people.length + (f.people.length === 1 ? " person" : " people") + NB + "· " + f.moments.length + (f.moments.length === 1 ? " moment" : " moments"))) + "</p>" +
      '<p class="t-cap1" style="opacity:.8;margin-top:4px">' + T("«ខ្ញុំ និងក្រុមគ្រួសារខ្ញុំ យើងនឹងគោរពប្រតិបត្តិដល់ព្រះយេហូវ៉ា»", "“As for me and my house, we will serve the Lord.”") + '</p><p class="t-cap2 sb" style="opacity:.7">' + T("យ៉ូស្វេ" + NB + "២៤:១៥", "Joshua" + NB + "24:15") + "</p></div>" +
      (faces.length ? '<span class="fam-faces big">' + faces.map((p) => fphoto(p.photo, "fam-hface")).join("") + "</span>" : '<span class="fam-house">' + icon("house") + "</span>") + "</div>" +
      seg("famsec", FAM_SEC, [[0, T("មែកធាងគ្រួសារ", "Family tree")], [1, T("ដំណើរជីវិតយើង", "Our life journey")]]) + '<div class="stack12 fam-body">' + body + "</div>" +
      '<p class="t-cap1 sec center">' + T("រក្សាទុកនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។", "Kept on this device only.") + "</p></div>", null);
    hydratePhotos();
  }
  function personView(id) {
    const f = FAM(), p = f.people.find((x) => x.id === id); if (!p) { location.hash = "#/family"; return; }
    const ms = f.moments.filter((m) => m.people.includes(id)).sort((a, z) => z.date.localeCompare(a.date));
    const row = (l, v) => '<div class="row"><span class="grow t-sub sec">' + l + '</span><span class="t-sub b">' + v + "</span></div>";
    page('<div class="stack12">' + finBack("#/family", "", '<a class="pill grey press" style="min-height:40px;font-size:15px" href="#/family/person/' + id + '">' + icon("pencil") + T("កែប្រែ", "Edit") + "</a>") +
      '<div class="center stack8" style="align-items:center">' + fphoto(p.photo, "fam-big" + (p.died ? " gone" : "")) + '<p class="t-title2 b">' + esc(p.name || T("គ្មានឈ្មោះ", "No name")) + "</p>" + (p.relation ? '<p class="t-sub sec">' + esc(p.relation) + "</p>" : "") + "</div>" +
      (p.born || p.died ? '<div class="card shcard">' + (p.born ? row(T("ថ្ងៃកើត", "Born"), famDate(p.born)) : "") + (p.died ? row(T("ទៅនៅជាមួយព្រះអម្ចាស់", "Passed away"), famDate(p.died)) : "") + "</div>" : "") +
      (p.note ? '<div class="card shcard"><p class="ptext2" style="font-size:17px">' + esc(p.note) + "</p></div>" : "") +
      (ms.length ? sectionTitle(T("អនុស្សាវរីយ៍", "Moments")) + '<div class="group" style="--div:16px">' + ms.map((m) => '<a class="entry press" href="#/family/moment/' + m.id + '"><span class="grow"><span class="tt">' + esc(m.title || T("គ្មានចំណងជើង", "Untitled")) + '</span><span class="ss">' + famDate(m.date) + "</span></span></a>").join("") + "</div>" : "") + "</div>", null);
    hydratePhotos();
  }
  let FAM_EDIT = null;
  function personEdit(id, gen) {
    const f = FAM(), old = f.people.find((x) => x.id === id);
    FAM_EDIT = old ? { ...old } : { id: "p" + Date.now(), name: "", relation: "", gen: gen || "us", born: "", died: "", note: "", photo: null, isNew: true };
    const e = FAM_EDIT, fld = (label, inner) => '<label class="shf"><span class="t-cap1 sb sec">' + label + "</span>" + inner + "</label>";
    page('<div class="stack12">' + finBack(old ? "#/family/p/" + id : "#/family", old ? T("កែប្រែ", "Edit") : T("សមាជិកថ្មី", "New person"), '<button class="pill fsave press" data-fam="saveperson" style="min-height:40px">' + T("រក្សាទុក", "Save") + "</button>") +
      '<label class="center" style="display:flex;flex-direction:column;align-items:center;gap:6px;cursor:pointer"><span id="famface">' + fphoto(e.photo, "fam-big") + '</span><span class="t-sub b brandc">' + T("ជ្រើសរូបថត", "Choose photo") + '</span><input type="file" accept="image/*" data-fam-photo hidden></label>' +
      '<div class="card shcard">' + fld(T("ឈ្មោះ", "Name"), '<input data-fp-f="name" value="' + esc(e.name) + '">') + fld(T("ទំនាក់ទំនង (ឧ. ម្ដាយ ប្អូនប្រុស)", "Relation (e.g. Mum, Brother)"), '<input data-fp-f="relation" value="' + esc(e.relation) + '">') +
      fld(T("ជំនាន់", "Generation"), '<select data-fp-f="gen">' + FGEN().map(([g, t]) => '<option value="' + g + '"' + (g === e.gen ? " selected" : "") + ">" + t + "</option>").join("") + "</select>") +
      fld(T("ថ្ងៃកើត", "Date of birth"), '<input type="date" data-fp-f="born" value="' + (e.born || "") + '">') + fld(T("បានទៅនៅជាមួយព្រះអម្ចាស់", "Passed away"), '<input type="date" data-fp-f="died" value="' + (e.died || "") + '">') +
      fld(T("កំណត់ចំណាំ", "Notes"), '<textarea data-fp-f="note" rows="3">' + esc(e.note) + "</textarea>") + "</div>" +
      (old ? '<button class="btn secondary press" style="color:var(--wrong)" data-fam="delperson">' + T("លុប", "Delete") + "</button>" : "") + "</div>", null);
    hydratePhotos();
  }
  function momentEdit(id) {
    const f = FAM(), old = f.moments.find((x) => x.id === id);
    FAM_EDIT = old ? { ...old, photos: old.photos.slice(), people: old.people.slice() } : { id: "m" + Date.now(), date: todayISO(), title: "", place: "", story: "", photos: [], people: [], isNew: true };
    const e = FAM_EDIT, fld = (label, inner) => '<label class="shf"><span class="t-cap1 sb sec">' + label + "</span>" + inner + "</label>";
    page('<div class="stack12">' + finBack("#/family", old ? T("កែប្រែ", "Edit") : T("អនុស្សាវរីយ៍ថ្មី", "New moment"), '<button class="pill fsave press" data-fam="savemoment" style="min-height:40px">' + T("រក្សាទុក", "Save") + "</button>") +
      '<div class="card shcard">' + fld(T("ចំណងជើង (ឧ. ថ្ងៃរៀបការ)", "Title (e.g. Our wedding)"), '<input data-fm-f="title" value="' + esc(e.title) + '">') + fld(T("កាលបរិច្ឆេទ", "Date"), '<input type="date" data-fm-f="date" value="' + e.date + '">') + fld(T("ទីកន្លែង", "Place"), '<input data-fm-f="place" value="' + esc(e.place) + '">') +
      fld(T("រឿងរ៉ាវ", "Story"), '<textarea data-fm-f="story" rows="4" placeholder="' + T("តើមានអ្វីកើតឡើង? តើព្រះបានប្រទានពរយ៉ាងដូចម្ដេច?", "What happened? How did God bless you?") + '">' + esc(e.story) + "</textarea>") + "</div>" +
      '<p class="t-cap1 b sec">' + T("រូបថត", "Photos") + '</p><div class="card shcard"><div class="fam-grid" id="famgrid"></div><label class="btn secondary press" style="cursor:pointer">' + icon("camera") + T("បន្ថែមរូបថត", "Add photos") + '<input type="file" accept="image/*" multiple data-fam-photos hidden></label><p class="t-cap1 sec">' + T("ជ្រើសបានដល់ ៣០ រូបក្នុងមួយដង។ រូបទីមួយ ជារូបក្រប។", "Pick up to 30 at a time. The first photo is the cover.") + "</p></div>" +
      (f.people.length ? '<p class="t-cap1 b sec">' + T("អ្នកដែលនៅទីនោះ", "Who was there") + '</p><div class="card fam-who">' + f.people.map((p) => '<button class="fam-chip' + (e.people.includes(p.id) ? " on" : "") + '" data-fam-who="' + p.id + '">' + fphoto(p.photo, "fam-mini") + esc(p.name || T("គ្មានឈ្មោះ", "No name")) + "</button>").join("") + "</div>" : "") +
      (old ? '<button class="btn secondary press" style="color:var(--wrong)" data-fam="delmoment">' + T("លុប", "Delete") + "</button>" : "") + "</div>", null);
    drawGrid(); hydratePhotos();
  }
  function drawGrid() {
    const g = document.getElementById("famgrid"); if (!g) return;
    g.innerHTML = FAM_EDIT.photos.map((k, i) => '<span class="fam-thumb">' + fphoto(k, "fam-timg") + '<button data-fam-rm="' + i + '" aria-label="' + T("ដករូបថតចេញ", "Remove photo") + '">' + icon("x") + "</button></span>").join("");
    hydratePhotos();
  }
  function familyRoute(p) {
    if (p[1] === "p") return personView(p[2]);
    if (p[1] === "person") return personEdit(p[2] === "new" ? null : p[2], p[3]);
    if (p[1] === "moment") return momentEdit(p[2] === "new" ? null : p[2]);
    return familyPage();
  }
  document.addEventListener("change", async (ev) => {
    const t = ev.target;
    if (t.matches("[data-fam-photo]") && t.files[0] && FAM_EDIT) { const u = await shrink(t.files[0], 600); if (!u) return; const k = "ph" + Date.now(); await photoPut(k, u); FAM_EDIT.photo = k; document.getElementById("famface").innerHTML = fphoto(k, "fam-big"); hydratePhotos(); }
    if (t.matches("[data-fam-photos]") && FAM_EDIT) { for (const file of [...t.files].slice(0, 30)) { const u = await shrink(file, 1400); if (!u) continue; const k = "ph" + Date.now() + Math.random().toString(36).slice(2, 6); await photoPut(k, u); FAM_EDIT.photos.push(k); } t.value = ""; drawGrid(); }
  });
  document.addEventListener("click", (ev) => {
    const sg = ev.target.closest('[data-seg="famsec"]'); if (sg) { ev.stopPropagation(); FAM_SEC = Number(sg.dataset.val); familyPage(); return; }
    const who = ev.target.closest("[data-fam-who]"); if (who && FAM_EDIT) { const id = who.dataset.famWho, l = FAM_EDIT.people; if (l.includes(id)) l.splice(l.indexOf(id), 1); else l.push(id); who.classList.toggle("on"); return; }
    const rm = ev.target.closest("[data-fam-rm]"); if (rm && FAM_EDIT) { FAM_EDIT.photos.splice(Number(rm.dataset.famRm), 1); drawGrid(); return; }
    const b = ev.target.closest("[data-fam]"); if (!b || !FAM_EDIT) return;
    const a = b.dataset.fam, f = FAM(), e = FAM_EDIT;
    const val = (attr, k) => $app.querySelector("[" + attr + '="' + k + '"]')?.value ?? "";
    if (a === "saveperson") { ["name", "relation", "gen", "born", "died", "note"].forEach((k) => (e[k] = val("data-fp-f", k).trim ? val("data-fp-f", k).trim() : val("data-fp-f", k))); delete e.isNew; f.people = f.people.filter((x) => x.id !== e.id).concat([e]); famSave(f); FAM_SEC = 0; location.hash = "#/family/p/" + e.id; }
    if (a === "delperson" && confirm(T("លុប " + (e.name || "") + "?", "Delete " + (e.name || "") + "?"))) { f.people = f.people.filter((x) => x.id !== e.id); f.moments.forEach((m) => (m.people = m.people.filter((x) => x !== e.id))); if (e.photo) photoDel(e.photo); famSave(f); location.hash = "#/family"; }
    if (a === "savemoment") { ["title", "date", "place", "story"].forEach((k) => (e[k] = val("data-fm-f", k).trim())); if (!e.date) e.date = todayISO(); delete e.isNew; f.moments = f.moments.filter((x) => x.id !== e.id).concat([e]); famSave(f); FAM_SEC = 1; location.hash = "#/family"; }
    if (a === "delmoment" && confirm(T("លុបអនុស្សាវរីយ៍នេះ?", "Delete this moment?"))) { f.moments = f.moments.filter((x) => x.id !== e.id); e.photos.forEach(photoDel); famSave(f); FAM_SEC = 1; location.hash = "#/family"; }
  });

  // ---------- Account (same Firebase sign-in as the iPhone app, Account.swift) ----------
  const FB_KEY = "AIzaSyCasbzsYK3atH78IoeXjXKOlqqHkASqI-Y";
  const AUTH = () => store.get("auth", null);
  const signedIn = () => { const a = AUTH(); return !!(a && a.uid && a.refreshToken); };
  const authErr = (code) => { const c = String(code || "");
    if (c.startsWith("EMAIL_EXISTS")) return T("អ៊ីមែលនេះមានគណនីរួចហើយ។ សូមចូលវិញ។", "This email already has an account. Please sign in.");
    if (c.startsWith("INVALID_LOGIN_CREDENTIALS") || c.startsWith("INVALID_PASSWORD") || c.startsWith("EMAIL_NOT_FOUND")) return T("អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវ។", "Wrong email or password.");
    if (c.startsWith("WEAK_PASSWORD")) return T("ពាក្យសម្ងាត់ខ្សោយពេក។ ប្រើយ៉ាងតិច ៨ តួ។", "Password is too weak. Use at least 8 characters.");
    if (c.startsWith("INVALID_EMAIL")) return T("អ៊ីមែលមិនត្រឹមត្រូវ។", "That email doesn’t look right.");
    if (c.startsWith("TOO_MANY_ATTEMPTS")) return T("ព្យាយាមច្រើនដងពេក។ សូមរង់ចាំបន្តិច។", "Too many tries. Please wait a little.");
    if (c.startsWith("USER_DISABLED")) return T("គណនីនេះត្រូវបានបិទ។", "This account has been turned off.");
    if (c === "offline") return T("គ្មានអ៊ីនធឺណិត។ សូមពិនិត្យការតភ្ជាប់។", "No internet. Please check your connection.");
    return T("មានបញ្ហា។ សូមព្យាយាមម្ដងទៀត។", "Something went wrong. Please try again."); };
  async function fbCall(method, body) {
    let r; try { r = await fetch("https://identitytoolkit.googleapis.com/v1/" + method + "?key=" + FB_KEY, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); } catch (e) { throw new Error("offline"); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || "error"); return j;
  }
  let AUTH_MODE = "in";
  const FB_SDK = "https://www.gstatic.com/firebasejs/11.10.0/";
  let fbAuth = null;
  async function fbAuthLib() {
    const [{ initializeApp }, A] = await Promise.all([import(FB_SDK + "firebase-app.js"), import(FB_SDK + "firebase-auth.js")]);
    if (!fbAuth) fbAuth = A.getAuth(initializeApp({ apiKey: FB_KEY, authDomain: "faith-app-ddce6.firebaseapp.com", projectId: "faith-app-ddce6" }));
    return A;
  }
  function keepGoogleUser(u) {
    store.set("auth", { uid: u.uid, email: u.email || "", refreshToken: u.refreshToken, name: u.displayName || "", provider: "google.com" });
    if (u.displayName && !S.name) { S.name = u.displayName; store.set("name", S.name); }
    document.body.classList.remove("gate"); route();
  }
  const googleErr = (code) => code === "auth/unauthorized-domain" ? T("ការចូលដោយ Google មិនទាន់បើកសម្រាប់វេបសាយនេះទេ។ សូមប្រើអ៊ីមែលសិន។", "Google sign-in isn’t turned on for this website yet. Please use email for now.")
    : code === "auth/network-request-failed" ? authErr("offline") : code === "auth/account-exists-with-different-credential" ? T("អ៊ីមែលនេះមានគណនីរួចហើយ។ សូមចូលវិញ។", "This email already has an account. Please sign in.") : authErr("");
  async function googleSignIn() {
    try {
      const A = await fbAuthLib(), prov = new A.GoogleAuthProvider(); prov.setCustomParameters({ prompt: "select_account" });
      try { keepGoogleUser((await A.signInWithPopup(fbAuth, prov)).user); }
      catch (e) { if (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment") return A.signInWithRedirect(fbAuth, prov); if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") authPage(googleErr(e.code)); }
    } catch (e) { authPage(authErr("offline")); }
  }
  if (sessionStorage.getItem("fa.gredirect") || /apiKey=|__\/auth/.test(location.href)) fbAuthLib().then((A) => A.getRedirectResult(fbAuth)).then((r) => r && r.user && keepGoogleUser(r.user)).catch(() => {});
  function authPage(msg, ok) {
    document.body.classList.add("gate");
    const up = AUTH_MODE === "up";
    $app.innerHTML = '<div class="gatebox"><div class="gatehead"><img src="/faith-app/icons/icon-180.png" alt="" onerror="this.remove()"><p class="t-title2 b">' + (up ? T("បង្កើតគណនី", "Create your account") : T("ចូលគណនី", "Sign in")) + '</p><p class="t-sub" style="opacity:.85">' + T("ចូលដោយ Gmail ឬអ៊ីមែល ដើម្បីរក្សាគណនីរបស់អ្នក។", "Sign in with Gmail or email to keep your account.") + "</p></div>" +
      '<button type="button" class="gbtn press" data-auth="google"><b>G</b>' + T("បន្តជាមួយ Google", "Continue with Google") + '</button><div class="ordiv"><i></i><span class="t-cap1 sec">' + T("ឬ", "or") + "</span><i></i></div>" +
      '<form class="card shcard" id="authform" novalidate><label class="shf"><span class="t-cap1 sb sec">' + T("អ៊ីមែល", "Email") + '</span><input type="email" name="email" autocomplete="email" required></label>' +
      '<label class="shf"><span class="t-cap1 sb sec">' + T("ពាក្យសម្ងាត់", "Password") + '</span><span class="pwrow"><input type="password" name="password" autocomplete="' + (up ? "new-password" : "current-password") + '" required><button type="button" class="life" data-auth="show" aria-label="' + T("បង្ហាញពាក្យសម្ងាត់", "Show password") + '">' + icon("lock") + "</button></span></label>" +
      (up ? '<p class="t-cap1 sec">' + T("យ៉ាងតិច ៨ តួ។ ប្រើអក្សរ លេខ និងសញ្ញា ដើម្បីឲ្យរឹងមាំ។", "At least 8 characters. Mix letters, numbers and symbols to make it strong.") + "</p>" : "") +
      (msg ? '<p class="t-sub b" style="color:' + (ok ? "var(--correct)" : "var(--wrong)") + '">' + esc(msg) + "</p>" : "") +
      '<button class="btn primary press" type="submit">' + (up ? T("បង្កើតគណនី", "Create account") : T("ចូលគណនី", "Sign in")) + "</button>" +
      (up ? "" : '<button type="button" class="linkbtn" data-auth="forgot">' + T("ភ្លេចពាក្យសម្ងាត់?", "Forgot password?") + "</button>") + "</form>" +
      '<button type="button" class="linkbtn b" data-auth="mode">' + (up ? T("មានគណនីហើយ? ចូល", "Have an account? Sign in") : T("បង្កើតគណនីថ្មី", "Create an account")) + "</button>" +
      '<div class="row" style="justify-content:center;gap:8px">' + seg("authlang", S.lang, [["km", "ខ្មែរ"], ["en", "English"]]) + "</div>" +
      '<p class="t-cap1 sec center">' + T("គណនីដូចគ្នានឹងកម្មវិធី Faith App លើ iPhone។", "The same account as the Faith App on iPhone.") + "</p>" +
      '<div class="card shcard gatefeat"><p class="t-headline">' + T("មានអ្វីខ្លះក្នុង Faith App", "What’s inside Faith App") + "</p>" +
      [["bookOpen", "#2957BD", T("ព្រះគម្ពីរខ្មែរ និងអង់គ្លេស", "The Bible in Khmer and English"), T("អាន ស្ដាប់ គូសពណ៌ និងផែនការអាន", "Read, listen, highlight and follow reading plans")],
       ["gamepad", "#E86A1A", T("សំណួរ និងហ្គេមព្រះគម្ពីរ", "Bible quizzes and games"), T("ដំណើរព្រះគម្ពីរ Faith Run និងកោះប្លុក", "Bible journey, Faith Run and Block Island")],
       ["bookPages", "#2185A8", T("រឿងព្រះគម្ពីរមានរូបភាព", "Bible stories with pictures"), T("១៥០ រឿង សម្រាប់កូនៗ និងគ្រួសារ", "150 stories for children and families")],
       ["people", "#218C4D", T("សហគមន៍ និងក្រុមព្រះវិហារ", "Community and church groups"), T("ផុស ការអធិស្ឋាន និងការជជែក", "Posts, prayer and chats")]]
        .map(([ic, c, a, b]) => '<div class="row" style="gap:12px">' + tileHTML(ic, c, 40) + '<span class="grow"><span class="t-sub b" style="display:block">' + a + '</span><span class="t-cap1 sec">' + b + "</span></span></div>").join("") + "</div></div>";
  }
  document.addEventListener("submit", async (e) => {
    if (e.target.id !== "authform") return; e.preventDefault();
    const fm = e.target, email = fm.email.value.trim(), pw = fm.password.value, btn = fm.querySelector('[type="submit"]');
    if (AUTH_MODE === "up" && pw.length < 8) return authPage(T("ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួ។", "The password needs at least 8 characters."));
    btn.disabled = true; btn.style.opacity = ".6";
    try {
      const r = await fbCall(AUTH_MODE === "up" ? "accounts:signUp" : "accounts:signInWithPassword", { email, password: pw, returnSecureToken: true });
      store.set("auth", { uid: r.localId, email: r.email, refreshToken: r.refreshToken, name: r.displayName || "" });
      if (AUTH_MODE === "up") { fbCall("accounts:sendOobCode", { requestType: "VERIFY_EMAIL", idToken: r.idToken }).catch(() => {}); if (S.name) fbCall("accounts:update", { idToken: r.idToken, displayName: S.name, returnSecureToken: false }).catch(() => {}); }
      else if (r.displayName && !S.name) { S.name = r.displayName; store.set("name", S.name); }
      document.body.classList.remove("gate"); route();
    } catch (err) { const em = email; authPage(authErr(err.message)); const f2 = document.getElementById("authform"); if (f2) f2.email.value = em; }
  });
  document.addEventListener("click", async (e) => {
    const sg = e.target.closest('[data-seg="authlang"]'); if (sg) { e.stopPropagation(); S.lang = sg.dataset.val; store.set("lang", S.lang); document.documentElement.lang = S.lang; authPage(); return; }
    const b = e.target.closest("[data-auth]"); if (!b) return;
    if (b.dataset.auth === "google") { sessionStorage.setItem("fa.gredirect", "1"); googleSignIn(); }
    if (b.dataset.auth === "mode") { AUTH_MODE = AUTH_MODE === "up" ? "in" : "up"; authPage(); }
    if (b.dataset.auth === "show") { const i = b.parentNode.querySelector("input"); i.type = i.type === "password" ? "text" : "password"; }
    if (b.dataset.auth === "forgot") { const em = document.querySelector("#authform [name=email]").value.trim(); if (!em) return authPage(T("សូមបញ្ចូលអ៊ីមែលរបស់អ្នកជាមុនសិន។", "Please type your email first."));
      try { await fbCall("accounts:sendOobCode", { requestType: "PASSWORD_RESET", email: em }); authPage(T("បានផ្ញើតំណប្ដូរពាក្យសម្ងាត់ទៅអ៊ីមែលរបស់អ្នក។", "We sent a link to reset your password to your email."), true); } catch (err) { authPage(authErr(err.message)); } }
    if (b.dataset.auth === "signout" && confirm(T("ចាកចេញពីគណនី?", "Sign out?"))) { store.set("auth", null); if (fbAuth) fbAuth.signOut().catch(() => {}); AUTH_MODE = "in"; location.hash = "#/home"; authPage(); }
  });

  // ---------- Audio sermons (AudioSermons.swift + YouTubeSermons.swift) ----------
  let AS_SEC = store.get("asSec", 0), YT_LIST = null, YT_NOW = null, AS_NOW = null;
  const audDB = () => new Promise((ok, no) => { const r = indexedDB.open("faithapp-audio", 1); r.onupgradeneeded = () => r.result.createObjectStore("files"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const audPut = async (k, blob) => { const db = await audDB(); return new Promise((ok, no) => { const tx = db.transaction("files", "readwrite"); tx.objectStore("files").put(blob, k); tx.oncomplete = ok; tx.onerror = () => no(tx.error); }); };
  const audGet = async (k) => { const db = await audDB(); return new Promise((ok) => { const r = db.transaction("files").objectStore("files").get(k); r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); }); };
  const audDel = async (k) => { const db = await audDB(); db.transaction("files", "readwrite").objectStore("files").delete(k); };
  const clock = (s) => { s = Math.max(0, Math.floor(s || 0)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return kh((h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0")); };
  const ytDate = (iso) => { const d = new Date(iso); return T(kh(d.getDate()) + " " + KMM[d.getMonth()] + " " + kh(d.getFullYear()), d.getDate() + " " + ENM[d.getMonth()] + " " + d.getFullYear()); };
  async function audioPage() {
    const sermons = store.get("audioSermons", []), ytpos = store.get("ytpos", {});
    let body = "";
    if (AS_SEC === 0) {
      if (!YT_LIST) { try { YT_LIST = (await (await fetch("/api/faith-app/sermons")).json()).videos || []; } catch (e) { YT_LIST = []; } }
      const cur = YT_NOW || null;
      body = '<div class="card yt-head"><span class="tile" style="width:44px;height:44px;border-radius:12px;background:#E62117">' + icon("play") + '</span><span class="grow"><span class="t-headline" style="display:block">' + T("New Life Church នៅលើ YouTube", "New Life Church on YouTube") + '</span><span class="t-cap1 sec">' + T("ព្រះវិហារជីវិតថ្មី ភ្នំពេញ" + NB + "· សេចក្ដីអធិប្បាយថ្មីៗ", "Phnom Penh" + NB + "· Latest sermons") + "</span></span></div>" +
        (cur ? '<div class="yt-player"><iframe src="https://www.youtube-nocookie.com/embed/' + (cur === "all" ? "videoseries?list=UUHzr_CacIUCtKbItU_MjiSA&" : cur + "?start=" + Math.floor(ytpos[cur] || 0) + "&") + 'rel=0&playsinline=1&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="YouTube"></iframe></div>' +
          (cur !== "all" ? '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="pill grey press" style="min-height:36px;font-size:14px" href="https://www.youtube.com/watch?v=' + cur + '" target="_blank" rel="noopener">' + T("មើលនៅលើ YouTube", "Watch on YouTube") + '</a><button class="pill grey press" style="min-height:36px;font-size:14px" data-as="watched" data-id="' + cur + '">' + icon("check") + T("បានមើល", "Watched") + "</button></div>" : "") : "") +
        '<button class="card entry press" data-as="all" style="width:100%;border:0;font:inherit;color:inherit;cursor:pointer">' + tileHTML("play", "#E62117", 44) + '<span class="grow" style="text-align:left;min-width:0"><span class="tt" style="display:block">' + T("សេចក្ដីអធិប្បាយទាំងអស់", "All sermons on YouTube") + '</span><span class="ss">' + T("ចុចរូបតារាង ☰ ក្នុងកម្មវិធីចាក់ ដើម្បីជ្រើសវីដេអូផ្សេង។", "Tap the list icon in the player to pick another video.").replace(/^/, "<span style=\"display:block\">") + "</span></span></span></button>" +
        sectionTitle(T("ថ្មីៗ", "Latest")) +
        (YT_LIST.length ? '<div class="yt-grid">' + YT_LIST.map((v) => '<button class="card yt-item press' + (v.id === cur ? " on" : "") + '" data-as="yt" data-id="' + v.id + '"><span class="yt-thumb"><img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" loading="lazy">' + (ytpos[v.id] === -1 ? '<span class="yt-done">' + icon("check") + T("បានមើល", "Watched") + "</span>" : "") + '</span><span class="yt-text"><span class="t-sub b clamp2">' + esc(v.title) + '</span><span class="t-cap1 sec">' + ytDate(v.published) + "</span></span></button>").join("") + "</div>"
          : '<div class="card fempty">' + icon("play") + '<p class="t-sub b">' + T("មិនអាចផ្ទុកវីដេអូបានទេ", "Couldn’t load the videos") + '</p><p class="t-cap1 sec">' + T("សូមពិនិត្យអ៊ីនធឺណិត ហើយសាកម្ដងទៀត។", "Check your internet connection and try again.") + "</p></div>") +
        '<a class="linkbtn" style="align-self:center;display:flex;align-items:center" href="https://www.youtube.com/@phnompenhnewlifechurch6485/videos" target="_blank" rel="noopener">' + T("បើកប៉ុស្តិ៍ក្នុង YouTube", "Open channel in YouTube") + "</a>";
    } else {
      const s = AS_NOW ? sermons.find((x) => x.id === AS_NOW) : null;
      body = (s ? '<div class="card asplayer"><p class="t-cap1 b brandc">' + T("កំពុងចាក់", "Now playing") + '</p><p class="t-headline">' + esc(s.title) + "</p>" + (s.preacher ? '<p class="t-cap1 sec">' + esc(s.preacher) + "</p>" : "") +
          '<audio id="asaudio" preload="metadata"></audio><input type="range" id="asseek" min="0" max="1000" value="0" aria-label="' + T("ទីតាំងចាក់", "Position") + '"><div class="row t-cap1 sec num"><span id="ascur">0:00</span><span class="grow"></span><span id="asdur"></span></div>' +
          '<div class="row" style="justify-content:center;gap:18px"><button class="asbtn" data-as="back" aria-label="' + T("ថយក្រោយ ១៥" + NB + "វិនាទី", "Back 15" + NB + "seconds") + '">−' + kh(15) + '</button><button class="asbtn big" data-as="toggle" id="astoggle" aria-label="' + T("ចាក់", "Play") + '">' + icon("play") + '</button><button class="asbtn" data-as="fwd" aria-label="' + T("ទៅមុខ ១៥" + NB + "វិនាទី", "Forward 15" + NB + "seconds") + '">+' + kh(15) + "</button></div>" +
          '<div class="row" style="justify-content:center;gap:6px"><span class="t-cap1 sec">' + T("ល្បឿន", "Speed") + "</span>" + [0.75, 1, 1.25, 1.5, 2].map((r) => '<button class="pill grey' + ((store.get("asRate", 1) === r) ? " on" : "") + '" data-as="rate" data-r="' + r + '">' + kh(r) + "×</button>").join("") + "</div></div>" : "") +
        '<label class="btn secondary press" style="cursor:pointer">' + icon("plus") + T("បន្ថែមពី Files", "Add from Files") + '<input type="file" accept="audio/*" multiple data-as-add hidden></label><p class="t-cap1 sec" id="asmsg"></p>' +
        (sermons.length ? '<div class="group" style="--div:72px">' + sermons.slice().sort((a, z) => (z.added || 0) - (a.added || 0)).map((x) => { const pos = store.get("aspos", {})[x.id]; return '<div class="entry" style="gap:10px"><button class="row grow press" style="gap:12px;background:none;border:0;padding:0;text-align:left;font:inherit;color:inherit;min-width:0" data-as="play" data-id="' + x.id + '">' + tileHTML(x.id === AS_NOW ? "speaker" : "headphones", "var(--teal)", 44) + '<span class="grow" style="min-width:0"><span class="tt" style="display:block">' + esc(x.title) + '</span><span class="ss">' + esc([x.preacher, pos === -1 ? T("បានស្ដាប់", "Listened") : pos > 0 ? T("បន្តស្ដាប់", "Continue listening") + " " + clock(pos) : ""].filter(Boolean).join(" · ")) + '</span></span></button><button class="life" data-as="edit" data-id="' + x.id + '" aria-label="' + T("កែ", "Edit") + '">' + icon("pencil") + '</button><button class="life" style="color:var(--wrong)" data-as="del" data-id="' + x.id + '" aria-label="' + T("លុប", "Delete") + '">' + icon("x") + "</button></div>"; }).join("") + "</div>"
          : '<div class="card soon">' + tileHTML("headphones", "var(--teal)", 52) + '<p class="t-headline">' + T("មិនទាន់មានសេចក្ដីអធិប្បាយជាសំឡេងនៅឡើយទេ", "No audio sermons yet") + '</p><p class="t-sub sec">' + T("ស្ដាប់ឯកសារសំឡេងរបស់អ្នក", "Listen to your sermon recordings") + "</p></div>") +
        '<p class="t-cap1 sec center">' + T("រក្សាទុកនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។", "Kept on this device only.") + "</p>";
    }
    page('<div class="stack12">' + finBack("#/learn/3", T("សេចក្ដីអធិប្បាយជាសំឡេង", "Audio sermons")) + seg("assec", AS_SEC, [[0, "YouTube"], [1, T("សំឡេងរបស់ខ្ញុំ", "My audio")]]) + body + "</div>", null);
    if (AS_SEC === 1 && AS_NOW) wireAudio();
  }
  async function wireAudio() {
    const a = document.getElementById("asaudio"), blob = await audGet(AS_NOW); if (!a || !blob) return;
    const id = AS_NOW, posAll = store.get("aspos", {}), seek = document.getElementById("asseek");
    a.src = URL.createObjectURL(blob); a.playbackRate = store.get("asRate", 1);
    a.addEventListener("loadedmetadata", () => { document.getElementById("asdur").textContent = clock(a.duration); if (posAll[id] > 0) a.currentTime = posAll[id]; a.play().catch(() => {}); }, { once: true });
    const setIcon = () => { const b = document.getElementById("astoggle"); if (b) b.innerHTML = icon(a.paused ? "play" : "pause"); };
    a.addEventListener("play", setIcon); a.addEventListener("pause", setIcon);
    let last = 0;
    a.addEventListener("timeupdate", () => { const c = document.getElementById("ascur"); if (!c) { a.pause(); return; } c.textContent = clock(a.currentTime); if (a.duration) seek.value = Math.round((a.currentTime / a.duration) * 1000);
      if (Date.now() - last > 3000) { last = Date.now(); const p = store.get("aspos", {}); p[id] = a.currentTime; store.set("aspos", p); } });
    a.addEventListener("ended", () => { const p = store.get("aspos", {}); p[id] = -1; store.set("aspos", p); });
    seek.addEventListener("input", () => { if (a.duration) a.currentTime = (seek.value / 1000) * a.duration; });
  }
  document.addEventListener("change", async (e) => {
    if (!e.target.matches("[data-as-add]")) return;
    const files = [...e.target.files], list = store.get("audioSermons", []), msg = document.getElementById("asmsg"); let added = 0;
    if (msg) msg.textContent = T("កំពុងបន្ថែម…", "Adding…");
    for (const f of files) { if (!f.type.startsWith("audio/") && !/\.(mp3|m4a|aac|wav|ogg)$/i.test(f.name)) continue; const id = "au" + Date.now() + Math.random().toString(36).slice(2, 6);
      try { await audPut(id, f); list.push({ id, title: f.name.replace(/\.[^.]+$/, ""), preacher: "", added: Date.now() }); added++; } catch (err) {} }
    store.set("audioSermons", list); audioPage().then(() => { const m = document.getElementById("asmsg"); if (m) m.textContent = added === files.length ? (added === 1 ? T("បានបន្ថែមសេចក្ដីអធិប្បាយ ១", "Added 1" + NB + "sermon") : T("បានបន្ថែមសេចក្ដីអធិប្បាយ " + kh(added), "Added " + added + NB + "sermons")) : T("បានបន្ថែម " + kh(added) + "។ ឯកសារខ្លះមិនមែនជាសំឡេងដែលអាចចាក់បានទេ។", "Added " + added + ". Some files aren’t playable audio."); });
  });
  document.addEventListener("click", async (e) => {
    const sg = e.target.closest('[data-seg="assec"]'); if (sg) { e.stopPropagation(); AS_SEC = Number(sg.dataset.val); store.set("asSec", AS_SEC); audioPage(); return; }
    const b = e.target.closest("[data-as]"); if (!b) return;
    const a = b.dataset.as, au = document.getElementById("asaudio");
    if (a === "yt") { YT_NOW = b.dataset.id; await audioPage(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (a === "all") { YT_NOW = "all"; await audioPage(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (a === "watched") { const p = store.get("ytpos", {}); p[b.dataset.id] = -1; store.set("ytpos", p); audioPage(); }
    if (a === "play") { AS_NOW = b.dataset.id; await audioPage(); window.scrollTo({ top: 0, behavior: "smooth" }); }
    if (a === "toggle" && au) { if (au.paused) au.play(); else au.pause(); }
    if (a === "back" && au) au.currentTime = Math.max(0, au.currentTime - 15);
    if (a === "fwd" && au) au.currentTime = Math.min(au.duration || 0, au.currentTime + 15);
    if (a === "rate") { const r = Number(b.dataset.r); store.set("asRate", r); if (au) au.playbackRate = r; b.parentNode.querySelectorAll("[data-r]").forEach((x) => x.classList.toggle("on", x === b)); }
    if (a === "edit") { const l = store.get("audioSermons", []), s = l.find((x) => x.id === b.dataset.id); if (!s) return; const t = prompt(T("ចំណងជើង", "Title"), s.title); if (t === null) return; const p = prompt(T("អ្នកអធិប្បាយ", "Preacher"), s.preacher || ""); s.title = t.trim() || s.title; if (p !== null) s.preacher = p.trim(); store.set("audioSermons", l); audioPage(); }
    if (a === "del" && confirm(T("លុបសេចក្ដីអធិប្បាយនេះ?", "Delete this sermon?") + "\n" + T("ឯកសារសំឡេងនឹងត្រូវលុបចេញពីកម្មវិធីនេះ។", "The audio file will be removed from this app."))) { const id = b.dataset.id; store.set("audioSermons", store.get("audioSermons", []).filter((x) => x.id !== id)); audDel(id); if (AS_NOW === id) AS_NOW = null; audioPage(); }
  });

  // ---------- Sermon PDFs and notes (SermonPDFs.swift; files and notes kept on this device) ----------
  const NKIND = () => [["note", T("កំណត់ចំណាំ", "Note"), "#667385", "note", T("សរសេរកំណត់ចំណាំ…", "Write a note…")], ["point", T("ចំណុចសំខាន់", "Main point"), "#2957BD", "star", T("ចំណុចសំខាន់របស់សេចក្ដីអធិប្បាយ…", "A main point of the sermon…")],
    ["verse", T("ខគម្ពីរ", "Scripture"), "#8C5933", "bookClosed", T("ខគម្ពីរ ឧ. អេភេសូរ" + NB + "២:៨…", "A verse, e.g. Ephesians" + NB + "2:8…")], ["question", T("សំណួរ", "Question"), "#6B409E", "qCircle", T("សំណួរដែលអ្នកមាន…", "A question you have…")],
    ["apply", T("អនុវត្ត", "Apply"), "#218C66", "walk", T("តើខ្ញុំនឹងអនុវត្តយ៉ាងដូចម្ដេច…", "How I will live this out…")], ["prayer", T("អធិស្ឋាន", "Prayer"), "#B34D40", "heart", T("សេចក្ដីអធិស្ឋាន…", "A prayer…")]];
  const nkind = (k) => NKIND().find((x) => x[0] === k) || NKIND()[0];
  const PDFS = () => store.get("sermonPdfs", []);
  let PDF_URL = null, PDF_KIND = "note";
  function pdfsPage(q) {
    const list = PDFS(), qq = (q || "").trim().toLowerCase();
    const shown = list.filter((s) => !qq || [s.title, s.preacher, ...(s.notes || []).map((n) => n.text)].join(" ").toLowerCase().includes(qq)).sort((a, z) => (z.opened || z.added) - (a.opened || a.added));
    page('<div class="stack12">' + finBack("#/learn/3", T("សេចក្ដីអធិប្បាយ PDF", "Sermon PDFs")) +
      '<label class="btn secondary press" style="cursor:pointer">' + icon("plus") + T("បន្ថែមពី Files", "Add from Files") + '<input type="file" accept="application/pdf,.pdf" multiple data-pdf-add hidden></label><p class="t-cap1 sec" id="pdfmsg"></p>' +
      (list.length ? '<input class="fadd" data-pdf-q placeholder="' + T("ស្វែងរកចំណងជើង អ្នកអធិប្បាយ ឬកំណត់ចំណាំ", "Search title, preacher or notes") + '" value="' + esc(q || "") + '">' +
        '<div class="group" style="--div:72px">' + shown.map((s) => '<a class="entry press" href="#/pdf/' + s.id + '">' + tileHTML("note", "var(--navy, #173066)", 44) + '<span class="grow" style="min-width:0"><span class="tt" style="display:block">' + esc(s.title) + '</span><span class="ss">' + esc([s.preacher, (s.notes || []).length ? T("កំណត់ចំណាំ " + kh(s.notes.length), "Notes " + s.notes.length) : ""].filter(Boolean).join(" · ")) + '</span></span><span class="chev">' + icon("chev") + "</span></a>").join("") + "</div>"
        : '<div class="card soon">' + tileHTML("note", "#173066", 52) + '<p class="t-headline">' + T("មិនទាន់មាន PDF នៅឡើយទេ", "No sermon PDFs yet") + '</p><p class="t-sub sec">' + T("អាន PDF ហើយកត់ចំណាំ", "Read your PDFs and take notes") + "</p></div>") +
      '<p class="t-cap1 sec center">' + T("ឯកសារ PDF និងកំណត់ចំណាំនៅលើឧបករណ៍នេះប៉ុណ្ណោះ។", "PDFs and notes stay on this device only.") + "</p></div>", null);
  }
  async function pdfReader(id, pg) {
    const list = PDFS(), s = list.find((x) => x.id === id); if (!s) { location.hash = "#/pdfs"; return; }
    s.opened = Date.now(); store.set("sermonPdfs", list);
    const notes = (s.notes || []).slice().sort((a, z) => a.page - z.page || a.date - z.date), p = Number(pg) || 1;
    page('<div class="stack12">' + finBack("#/pdfs", esc(s.title), '<button class="hbtn press" data-pdf="edit" aria-label="' + T("កែចំណងជើង", "Edit title") + '">' + icon("pencil") + "</button>") +
      '<div class="pdfwrap"><div class="pdfview"><iframe id="pdfframe" title="PDF"></iframe></div><div class="stack12 pdfside">' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><a class="pill grey press" style="min-height:36px;font-size:14px" id="pdfopen" target="_blank" rel="noopener">' + icon("bookOpen") + T("បើកពេញអេក្រង់", "Open full screen") + '</a><span class="grow"></span><label class="t-cap1 sec row" style="gap:6px">' + T("ទៅទំព័រ", "Go to page") + '<input class="fbud num" style="width:70px" data-pdf-page inputmode="numeric" value="' + p + '"></label></div>' +
      '<div class="card shcard"><span class="t-cap1 sb sec">' + T("កត់ចំណាំ", "Take notes") + ' · ' + T("ទំព័រ " + kh(p), "Page " + p) + '</span><div class="nkinds">' + NKIND().map(([k, t, c, ic]) => '<button class="nkind' + (k === PDF_KIND ? " on" : "") + '" style="--c:' + c + '" data-nkind="' + k + '">' + icon(ic) + t + "</button>").join("") + "</div>" +
      '<textarea class="fadd" rows="3" data-pdf-note placeholder="' + nkind(PDF_KIND)[4] + '"></textarea><button class="btn primary press" data-pdf="save">' + T("រក្សាទុក", "Save note") + "</button></div>" +
      sectionTitle(T("កំណត់ចំណាំ " + kh(notes.length), "Notes " + notes.length), notes.length ? '<button class="st-link" style="background:none;border:0;cursor:pointer;font:inherit;font-weight:600" data-pdf="share">' + T("ចែករំលែក", "Share") + "</button>" : "") +
      (notes.length ? notes.map((n) => { const k = nkind(n.kind); return '<div class="card pnote" style="--c:' + k[2] + '"><div class="row" style="gap:8px"><span class="t-cap1 b" style="color:' + k[2] + '">' + icon(k[3]) + " " + k[1] + '</span><button class="t-cap1 sec linkbtn" style="min-height:0" data-pdf="go" data-p="' + n.page + '">' + T("ទំព័រ " + kh(n.page), "Page " + n.page) + '</button><span class="grow"></span><button class="life" style="color:var(--wrong)" data-pdf="del" data-n="' + n.id + '" aria-label="' + T("លុប", "Delete") + '">' + icon("x") + '</button></div><p class="t-sub" style="white-space:pre-wrap;line-height:1.6">' + esc(n.text) + "</p></div>"; }).join("")
        : '<p class="t-sub sec">' + T("មិនទាន់មានកំណត់ចំណាំនៅឡើយទេ។", "No notes yet.") + "</p>") +
      '<button class="btn secondary press" style="color:var(--wrong)" data-pdf="delpdf">' + T("លុប PDF នេះ?", "Delete this PDF?").replace("?", "") + "</button></div></div></div>", null, true);
    $app.dataset.pdf = id; $app.dataset.pdfp = p;
    const blob = await audGet(id); if (!blob) return;
    if (PDF_URL) URL.revokeObjectURL(PDF_URL); PDF_URL = URL.createObjectURL(new Blob([blob], { type: "application/pdf" }));
    const fr = document.getElementById("pdfframe"); if (fr) fr.src = PDF_URL + "#page=" + p; const op = document.getElementById("pdfopen"); if (op) op.href = PDF_URL + "#page=" + p;
  }
  document.addEventListener("change", async (e) => {
    if (e.target.matches("[data-pdf-page]")) { const n = Math.max(1, parseInt(String(e.target.value).replace(/[០-៩]/g, (x) => "០១២៣៤៥៦៧៨៩".indexOf(x))) || 1); location.replace("#/pdf/" + $app.dataset.pdf + "/" + n); return; }
    if (!e.target.matches("[data-pdf-add]")) return;
    const files = [...e.target.files], list = PDFS(); let added = 0; const msg = document.getElementById("pdfmsg"); if (msg) msg.textContent = T("កំពុងបន្ថែម…", "Adding…");
    for (const f of files) { if (f.type !== "application/pdf" && !/\.pdf$/i.test(f.name)) continue; const id = "pdf" + Date.now() + Math.random().toString(36).slice(2, 6);
      try { await audPut(id, f); list.push({ id, title: f.name.replace(/\.pdf$/i, ""), preacher: "", added: Date.now(), notes: [] }); added++; } catch (err) {} }
    store.set("sermonPdfs", list); pdfsPage(); const m = document.getElementById("pdfmsg");
    if (m) m.textContent = added === files.length ? (added === 1 ? T("បានបន្ថែម PDF ១", "Added 1 PDF") : T("បានបន្ថែម PDF " + kh(added), "Added " + added + " PDFs")) : T("បានបន្ថែម " + kh(added) + "។ ឯកសារខ្លះមិនមែនជា PDF ទេ។", "Added " + added + ". Some files aren’t PDFs.");
  });
  document.addEventListener("input", (e) => { if (e.target.matches("[data-pdf-q]")) { const v = e.target.value, pos = e.target.selectionStart; pdfsPage(v); const i = document.querySelector("[data-pdf-q]"); i.focus(); i.setSelectionRange(pos, pos); } });
  document.addEventListener("click", (e) => {
    const nk = e.target.closest("[data-nkind]"); if (nk) { PDF_KIND = nk.dataset.nkind; document.querySelectorAll("[data-nkind]").forEach((b) => b.classList.toggle("on", b === nk)); const ta = document.querySelector("[data-pdf-note]"); if (ta) ta.placeholder = nkind(PDF_KIND)[4]; return; }
    const b = e.target.closest("[data-pdf]"); if (!b) return;
    const a = b.dataset.pdf, id = $app.dataset.pdf, list = PDFS(), s = list.find((x) => x.id === id); if (!s) return;
    if (a === "save") { const t = document.querySelector("[data-pdf-note]").value.trim(); if (!t) return; s.notes = s.notes || []; s.notes.push({ id: "n" + Date.now(), page: Number($app.dataset.pdfp) || 1, text: t, kind: PDF_KIND, date: Date.now() }); store.set("sermonPdfs", list); pdfReader(id, $app.dataset.pdfp); }
    if (a === "del" && confirm(T("លុប", "Delete") + "?")) { s.notes = s.notes.filter((n) => n.id !== b.dataset.n); store.set("sermonPdfs", list); pdfReader(id, $app.dataset.pdfp); }
    if (a === "go") location.replace("#/pdf/" + id + "/" + b.dataset.p);
    if (a === "edit") { const t = prompt(T("ចំណងជើង", "Title"), s.title); if (t === null) return; const p = prompt(T("អ្នកអធិប្បាយ", "Preacher"), s.preacher || ""); s.title = t.trim() || s.title; if (p !== null) s.preacher = p.trim(); store.set("sermonPdfs", list); pdfReader(id, $app.dataset.pdfp); }
    if (a === "share") { const txt = s.title + "\n\n" + s.notes.slice().sort((x, z) => x.page - z.page).map((n) => nkind(n.kind)[1] + " · " + T("ទំព័រ " + kh(n.page), "Page " + n.page) + "\n" + n.text).join("\n\n"); if (navigator.share) navigator.share({ title: s.title, text: txt }).catch(() => {}); else navigator.clipboard.writeText(txt).then(() => alert(T("បានចម្លង", "Copied"))); }
    if (a === "delpdf" && confirm(T("លុប PDF នេះ?", "Delete this PDF?") + "\n" + T("ឯកសារ និងកំណត់ចំណាំរបស់វានឹងត្រូវលុបចេញពីកម្មវិធីនេះ។", "The file and its notes will be removed from this app."))) { store.set("sermonPdfs", list.filter((x) => x.id !== id)); audDel(id); location.hash = "#/pdfs"; }
  });

  // ---------- Grade 1 maths (MathOne.swift: 19 chapters, new questions every time) ----------
  const MCH = [[1,"ទំហំ","Size","⇲","#F2736680"],[2,"ទីតាំង","Position","✥","#F29933"],[3,"ចំនួន ១ ដល់ ៥","Numbers 1 to 5","5","#E6BF26"],[4,"ចំនួន ០ ដល់ ១០","Numbers 0 to 10","10","#80BF40"],[5,"ការប្រៀបធៀបចំនួន","Comparing numbers",">","#33B380"],
    [6,"វិធីបូក និងវិធីដក","Adding and taking away","±","#26A6BF"],[7,"បូក ដក លេខ ១ខ្ទង់","Add and subtract to 10","+","#3380E6"],[8,"ចំណែក","Halves and quarters","◐","#6666E6"],[9,"ធរណីមាត្រ","Shapes","▲","#9959D9"],[10,"ចំនួន ១០ ដល់ ២០","Numbers 10 to 20","20","#D959B3"],
    [11,"បូក ដក ដល់ ២០","Add and subtract to 20","±","#F2668C"],[12,"ប្រវែង","Length","📏","#F2804D"],[13,"ទម្ងន់","Weight","⚖","#BF8C4D"],[14,"ចំណុះ","Capacity","💧","#4099F2"],[15,"ពេលវេលា","Time","🕒","#4D73D9"],
    [16,"ក្រាបរូបភាព","Picture graphs","▥","#40B366"],[17,"ខ្ទង់ដប់ និងខ្ទង់រាយ","Tens and ones","▦","#8C73D9"],[18,"រូបិយវត្ថុ","Money","៛","#33994D"],[19,"លំនាំគំរូ","Patterns","▩","#E67399"]].map(([id, km, en, ic, color]) => ({ id, km, en, ic, color: color.slice(0, 7) }));
  const THINGS = ["🐟", "🐦", "⭐", "❤️", "🍃", "🥕", "🐞", "🎈", "🚗", "🐢", "🐱", "☀️"], ANIMALS = ["🐇", "🐢", "🐱", "🐶", "🐦", "🐟", "🐞", "🐜"];
  const PAT = ["#E64040", "#3380E6", "#F2B819", "#33B34D", "#9959D9", "#F28033"], PATS = ["circle", "square", "tri", "circle", "square", "tri"];
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), rpick = (l) => l[Math.floor(Math.random() * l.length)], shuf = (l) => l.map((x) => [Math.random(), x]).sort((a, z) => a[0] - z[0]).map((x) => x[1]);
  const m1Stars = () => store.get("m1Stars", {});
  function numChoices(ans, lo, hi) { const set = new Set([ans]); while (set.size < 3) { const d = rint(-3, 3); set.add(ans + d >= lo && ans + d <= hi ? ans + d : rint(lo, hi)); } const l = shuf([...set]); return [l.map((x) => ({ t: kh(x) })), l.indexOf(ans)]; }
  const vGroup = (s, n) => '<div class="mv-group">' + (n ? Array.from({ length: n }, () => "<span>" + s + "</span>").join("") : '<span class="mv-empty"></span>') + "</div>";
  const vText = (s) => '<div class="mv-text">' + s + "</div>";
  const patItem = (k, size) => { const c = PAT[k], s = PATS[k], z = size || 40; return '<svg width="' + z + '" height="' + z + '" viewBox="0 0 40 40">' + (s === "circle" ? '<circle cx="20" cy="20" r="16" fill="' + c + '"/>' : s === "square" ? '<rect x="5" y="5" width="30" height="30" rx="5" fill="' + c + '"/>' : '<path d="M20 4 37 35H3z" fill="' + c + '"/>') + "</svg>"; };
  function mathMake(ch) {
    if (ch === 1) { const sym = rpick(ANIMALS), kind = rint(0, 2);
      if (kind === 0) { const bigFirst = Math.random() < 0.5, askBig = Math.random() < 0.5; return { p: askBig ? T("តើមួយណាធំជាង?", "Which is bigger?") : T("តើមួយណាតូចជាង?", "Which is smaller?"), c: [{ v: '<span class="mv-one" style="font-size:' + (bigFirst ? 96 : 48) + 'px">' + sym + "</span>" }, { v: '<span class="mv-one" style="font-size:' + (bigFirst ? 48 : 96) + 'px">' + sym + "</span>" }], a: askBig === bigFirst ? 0 : 1 }; }
      if (kind === 1) { const x = rint(1, 8); let y = rint(1, 8); while (x === y) y = rint(1, 8); const more = Math.random() < 0.5; return { p: more ? T("តើក្រុមណាច្រើនជាង?", "Which has more?") : T("តើក្រុមណាតិចជាង?", "Which has fewer?"), c: [{ v: vGroup(sym, x) }, { v: vGroup(sym, y) }], a: more === x > y ? 0 : 1 }; }
      const n = Math.random() < 0.5 ? 0 : rint(1, 6); return { p: T("ក្នុងប្រអប់ មាន ឬ គ្មាន?", "Is there something in the box?"), v: '<div class="mv-box">' + vGroup(sym, n) + "</div>", c: [{ t: T("មាន", "Yes, some") }, { t: T("គ្មាន", "None") }], a: n > 0 ? 0 : 1 }; }
    if (ch === 2) { const rel = rint(0, 4), names = [T("លើ", "On top"), T("ក្រោម", "Under"), T("ឆ្វេង", "Left"), T("ស្ដាំ", "Right"), T("ក្នុង", "Inside")], set = new Set([rel]); while (set.size < 3) set.add(rint(0, 4)); const l = shuf([...set]);
      const pos = [["50%", "4%"], ["50%", "78%"], ["8%", "50%"], ["92%", "50%"], ["50%", "52%"]][rel];
      return { p: T("តើឆ្មានៅឯណានៃប្រអប់?", "Where is the cat?"), v: '<div class="mv-pos"><span class="mv-crate"></span><span class="mv-cat" style="left:' + pos[0] + ";top:" + pos[1] + '">🐱</span></div>', c: l.map((x) => ({ t: names[x] })), a: l.indexOf(rel) }; }
    if (ch === 3 || ch === 4) { const sym = rpick(THINGS), lo = ch === 3 ? 1 : 0, hi = ch === 3 ? 5 : 10, n = rint(lo, hi), [c, a] = numChoices(n, lo, hi); return { p: T("រាប់ ហើយជ្រើសលេខ", "Count and choose the number"), v: vGroup(sym, n), c, a }; }
    if (ch === 5) { const x = rint(0, 10), y = rint(0, 10); return { p: T("ជ្រើសសញ្ញាត្រឹមត្រូវ", "Choose the right sign"), v: vText(kh(x) + "  ?  " + kh(y)), c: [{ t: ">" }, { t: "<" }, { t: "=" }], a: x > y ? 0 : x < y ? 1 : 2 }; }
    if (ch === 6) { const sym = rpick(THINGS), plus = Math.random() < 0.5, a = rint(1, 6), b = plus ? rint(1, 10 - a) : rint(1, a), [c, i] = numChoices(plus ? a + b : a - b, 0, 10);
      return { p: plus ? T("បូកបញ្ចូលគ្នា ទាំងអស់ប៉ុន្មាន?", "Put together. How many?") : T("ដកចេញ នៅសល់ប៉ុន្មាន?", "Take away. How many are left?"), v: plus ? '<div class="mv-sum">' + vGroup(sym, a) + '<b>+</b>' + vGroup(sym, b) + "</div>" : '<div class="mv-group">' + Array.from({ length: a }, (_, k) => '<span class="' + (k >= a - b ? "gone" : "") + '">' + sym + "</span>").join("") + "</div>", c, a: i }; }
    if (ch === 7 || ch === 11) { const mx = ch === 7 ? 10 : 20, plus = Math.random() < 0.5, a = rint(ch === 7 ? 0 : 5, mx - 1), b = plus ? rint(0, mx - a) : rint(0, a), [c, i] = numChoices(plus ? a + b : a - b, 0, mx); return { p: T("គណនា", "Work it out"), v: vText(kh(a) + " " + (plus ? "+" : "−") + " " + kh(b) + " = ?"), c, a: i }; }
    if (ch === 8) { const parts = Math.random() < 0.5 ? 2 : 4, whole = rint(0, 3) === 0, shaded = whole ? parts : 1, circ = Math.random() < 0.5;
      let svg = '<svg width="150" height="150" viewBox="0 0 100 100">';
      if (circ) { for (let k = 0; k < parts; k++) { const a0 = (k / parts) * 2 * Math.PI - Math.PI / 2, a1 = ((k + 1) / parts) * 2 * Math.PI - Math.PI / 2; svg += '<path d="M50 50 L' + (50 + 44 * Math.cos(a0)) + " " + (50 + 44 * Math.sin(a0)) + " A44 44 0 " + (parts === 1 ? 1 : 0) + " 1 " + (50 + 44 * Math.cos(a1)) + " " + (50 + 44 * Math.sin(a1)) + 'Z" fill="' + (k < shaded ? "#F2B819" : "#fff") + '" stroke="#333" stroke-width="2"/>'; } }
      else { const cells = parts === 2 ? [[6, 6, 44, 88], [50, 6, 44, 88]] : [[6, 6, 44, 44], [50, 6, 44, 44], [6, 50, 44, 44], [50, 50, 44, 44]]; cells.forEach(([x, y, w, h], k) => (svg += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + (k < shaded ? "#F2B819" : "#fff") + '" stroke="#333" stroke-width="2"/>')); }
      return { p: T("ផ្នែកដែលមានពណ៌ ជាប៉ុន្មាន?", "How much is coloured?"), v: svg + "</svg>", c: [{ t: T("មួយភាគពីរ (១/២)", "One half (1/2)") }, { t: T("មួយភាគបួន (១/៤)", "One quarter (1/4)") }, { t: T("ទាំងមូល", "The whole") }], a: whole ? 2 : parts === 2 ? 0 : 1 }; }
    if (ch === 9) { const k = rint(0, 3), names = [T("រង្វង់", "Circle"), T("ការ៉េ", "Square"), T("ត្រីកោណ", "Triangle"), T("ចតុកោណកែង", "Rectangle")], set = new Set([k]); while (set.size < 3) set.add(rint(0, 3)); const l = shuf([...set]);
      const shp = ['<circle cx="60" cy="50" r="40"/>', '<rect x="20" y="10" width="80" height="80"/>', '<path d="M60 8 106 92H14z"/>', '<rect x="6" y="25" width="108" height="50"/>'][k];
      return { p: T("នេះជារាងអ្វី?", "What shape is this?"), v: '<svg width="160" height="134" viewBox="0 0 120 100"><g fill="' + rpick(PAT) + '">' + shp + "</g></svg>", c: l.map((x) => ({ t: names[x] })), a: l.indexOf(k) }; }
    const tens = (t, o) => '<div class="mv-tens">' + Array.from({ length: t }, () => '<span class="mv-bundle">' + "<i></i>".repeat(10) + "</span>").join("") + '<span class="mv-ones">' + "<i></i>".repeat(o) + "</span></div>";
    if (ch === 10) { const n = rint(10, 20), [c, a] = numChoices(n, 10, 20); return { p: T("មួយបាច់មាន ១០។ ទាំងអស់ប៉ុន្មាន?", "A bundle is 10. How many in all?"), v: tens(Math.floor(n / 10), n % 10), c, a }; }
    if (ch === 12) { const col = rpick(["#E64040", "#F28033", "#3380E6", "#33B34D", "#9959D9"]); const a = 0.3 + Math.random() * 0.7; let b = 0.3 + Math.random() * 0.7; while (Math.abs(a - b) < 0.2) b = 0.3 + Math.random() * 0.7; const long = Math.random() < 0.5;
      const bar = (x) => '<span class="mv-bar" style="width:' + Math.round(x * 100) + "%;background:" + col + '"></span>'; return { p: long ? T("តើមួយណាវែងជាង?", "Which is longer?") : T("តើមួយណាខ្លីជាង?", "Which is shorter?"), c: [{ v: bar(a), wide: 1 }, { v: bar(b), wide: 1 }], a: long === a > b ? 0 : 1 }; }
    if (ch === 13) { const pair = shuf(ANIMALS).slice(0, 2), heavy = rint(0, 1);
      return { p: T("តើមួយណាធ្ងន់ជាង?", "Which is heavier?"), v: '<div class="mv-scale" style="--tilt:' + (heavy === 0 ? -10 : 10) + 'deg"><div class="mv-beam"><span>' + pair[0] + "</span><span>" + pair[1] + '</span></div><i></i></div>', c: [{ v: '<span class="mv-one" style="font-size:56px">' + pair[0] + "</span>" }, { v: '<span class="mv-one" style="font-size:56px">' + pair[1] + "</span>" }], a: heavy }; }
    if (ch === 14) { const a = 0.2 + Math.random() * 0.75; let b = 0.2 + Math.random() * 0.75; while (Math.abs(a - b) < 0.2) b = 0.2 + Math.random() * 0.75; const more = Math.random() < 0.5;
      const jar = (x, c) => '<span class="mv-jar"><i style="height:' + Math.round(x * 100) + "%;background:" + c + '"></i></span>'; return { p: more ? T("តើកែវណាមានទឹកច្រើនជាង?", "Which has more water?") : T("តើកែវណាមានទឹកតិចជាង?", "Which has less water?"), c: [{ v: jar(a, "#3380E6") }, { v: jar(b, "#26A6BF") }], a: more === a > b ? 0 : 1 }; }
    if (ch === 15) { const h = rint(1, 12), half = Math.random() < 0.5, lab = (h, hf) => (hf ? T("ម៉ោង " + kh(h) + " កន្លះ", "Half past " + h) : T("ម៉ោង " + kh(h), h + " o’clock"));
      const opts = [[h, half]]; while (opts.length < 3) { const o = [rint(1, 12), Math.random() < 0.5]; if (!opts.some((x) => x[0] === o[0] && x[1] === o[1])) opts.push(o); } const l = shuf(opts);
      const ha = ((h % 12) + (half ? 0.5 : 0)) * 30, ma = half ? 180 : 0;
      let face = '<svg width="160" height="160" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#333" stroke-width="3"/>'; for (let k = 1; k <= 12; k++) { const an = (k * 30 - 90) * Math.PI / 180; face += '<text x="' + (50 + 36 * Math.cos(an)) + '" y="' + (50 + 36 * Math.sin(an) + 4) + '" font-size="10" font-weight="700" text-anchor="middle" fill="#333">' + kh(k) + "</text>"; }
      face += '<line x1="50" y1="50" x2="' + (50 + 22 * Math.sin(ha * Math.PI / 180)) + '" y2="' + (50 - 22 * Math.cos(ha * Math.PI / 180)) + '" stroke="#E64040" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="' + (50 + 33 * Math.sin(ma * Math.PI / 180)) + '" y2="' + (50 - 33 * Math.cos(ma * Math.PI / 180)) + '" stroke="#333" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3"/></svg>';
      return { p: T("ម៉ោងប៉ុន្មាន?", "What time is it?"), v: face, c: l.map((o) => ({ t: lab(o[0], o[1]) })), a: l.indexOf(opts[0]) }; }
    if (ch === 16) { const counts = [rint(1, 6), rint(1, 6), rint(1, 6)], k = rint(0, 2), names = [T("ត្រី", "fish"), T("បក្សី", "birds"), T("ឆ្មា", "cats")], [c, a] = numChoices(counts[k], 1, 6);
      return { p: T("តើមាន" + names[k] + "ប៉ុន្មាន?", "How many " + names[k] + "?"), v: '<div class="mv-graph">' + ["🐟", "🐦", "🐱"].map((s, r) => "<div>" + s.repeat(counts[r]) + "</div>").join("") + "</div>", c, a }; }
    if (ch === 17) { const n = rint(11, 99), [c, a] = numChoices(n, 10, 99); return { p: T("ដប់ និងរាយ ទាំងអស់ប៉ុន្មាន?", "Tens and ones. What number?"), v: tens(Math.floor(n / 10), n % 10), c, a }; }
    if (ch === 18) { const notes = Array.from({ length: rint(2, 3) }, () => rpick([100, 200, 500, 1000])), total = notes.reduce((s, x) => s + x, 0), set = new Set([total]); while (set.size < 3) set.add(Math.max(100, total + rpick([-500, -200, -100, 100, 200, 500]))); const l = shuf([...set]);
      return { p: T("សរុបប៉ុន្មានរៀល?", "How many riel in all?"), v: '<div class="mv-money">' + notes.map((x, i) => '<span class="riel r' + x + '" style="transform:rotate(' + (i * 6 - 6) + 'deg)"><b>' + kh(x) + "</b> " + T("រៀល", "riel") + "</span>").join("") + "</div>", c: l.map((x) => ({ t: T(kh(x) + " រៀល", x + " riel") })), a: l.indexOf(total) }; }
    const kinds = rpick([[0, 1], [0, 1, 2], [0, 0, 1], [0, 1, 1]]), pal = shuf([0, 1, 2, 3, 4, 5]).slice(0, Math.max(...kinds) + 1), seq = []; for (let k = 0; k < 7; k++) seq.push(pal[kinds[k % kinds.length]]); const ans = seq.pop(), set = new Set([ans]); while (set.size < 3) set.add(rint(0, 5)); const l = shuf([...set]);
    return { p: T("អ្វីបន្ទាប់?", "What comes next?"), v: '<div class="mv-pattern">' + seq.map((k) => patItem(k)).join("") + '<span class="mv-q">?</span></div>', c: l.map((k) => ({ v: patItem(k, 64) })), a: l.indexOf(ans) };
  }
  function mathMap() {
    const st = m1Stars(), done = MCH.filter((c) => st[c.id] > 0).length, next = MCH.find((c) => !(st[c.id] > 0));
    page('<div class="kidpage stack12">' + finBack("#/learn/2", "") + '<div class="center"><p class="t-title1" style="font-weight:900">១ ២ ៣ + −</p><p class="t-title2 b">' + T("គណិតវិទ្យា ថ្នាក់ទី ១", "Maths Grade 1") + '</p><span class="t-cap1 sb" style="background:rgba(255,255,255,.7);border-radius:999px;padding:4px 10px">' + T("បានរៀន " + kh(done) + " / " + kh(MCH.length) + NB + "មេរៀន", done + " of " + MCH.length + NB + "lessons done") + "</span></div>" +
      '<div class="m1grid">' + MCH.map((c) => { const s = st[c.id] || 0, isNext = next && c.id === next.id; return '<a class="m1tile press' + (isNext ? " next" : "") + '" style="--c:' + c.color + (s || isNext ? ";border-color:" + c.color : "") + '" href="#/maths/' + c.id + '">' + (isNext ? '<span class="m1next">' + T("បន្ទាប់", "Next") + "</span>" : "") + '<span class="row"><span class="m1ic">' + c.ic + '</span><span class="grow"></span><b style="color:' + c.color + '">' + kh(c.id) + '</b></span><span class="t-sub b">' + T(c.km, c.en) + '</span><span class="m1stars">' + [0, 1, 2].map((i) => '<i class="' + (i < s ? "on" : "") + '">★</i>').join("") + "</span></a>"; }).join("") + "</div></div>", null);
  }
  let MQS = null;
  function mathPlay(id) {
    const c = MCH.find((x) => x.id === Number(id)); if (!c) { location.hash = "#/maths"; return; }
    if (!MQS || MQS.ch !== c.id || MQS.done) MQS = { ch: c.id, i: 0, score: 0, q: mathMake(c.id), wrong: [], solved: false, done: false };
    drawMath(c);
  }
  function drawMath(c) {
    const s = MQS, total = 10;
    if (s.done) { const stars = s.score >= 16 ? 3 : s.score >= 10 ? 2 : 1, nx = MCH.find((x) => x.id === c.id + 1);
      page('<div class="kidpage stack12" style="--kc:' + c.color + '">' + finBack("#/maths", T("ជំពូក " + kh(c.id), "Chapter " + c.id)) + '<div class="card center" style="padding:28px 16px;display:flex;flex-direction:column;gap:12px;align-items:center"><div class="m1big">' + [0, 1, 2].map((i) => '<i class="' + (i < stars ? "on" : "") + '">★</i>').join("") + '</div><p class="t-title1 b">' + T("ពូកែណាស់!", "Great job!") + '</p><p class="t-headline sec">' + T(c.km, c.en) + "</p>" +
        (nx ? '<a class="btn primary press" href="#/maths/' + nx.id + '">' + T("មេរៀនបន្ទាប់៖ " + nx.km, "Next lesson: " + nx.en) + "</a>" : "") + '<button class="btn secondary press" data-m1="again">' + T("លេងម្ដងទៀត", "Play again") + '</button><a class="btn secondary press" href="#/maths">' + T("មេរៀនទាំងអស់", "All lessons") + "</a></div></div>", null); return; }
    const q = s.q, isVis = q.c.some((x) => x.v);
    page('<div class="kidpage stack12" style="--kc:' + c.color + '">' + finBack("#/maths", T("ជំពូក " + kh(c.id), "Chapter " + c.id)) + '<div class="m1card"><div class="row"><span class="t-sub b sec">' + T("សំណួរ " + kh(s.i + 1) + " / " + kh(total), "Question " + (s.i + 1) + " of " + total) + '</span><span class="grow"></span><span class="t-sub b">★ ' + kh(s.score) + '</span></div><p class="t-title2 b center">' + q.p + "</p>" + (q.v ? '<div class="mv">' + q.v + "</div>" : "") +
      '<div class="m1choices' + (isVis ? " vis" : "") + (q.c.some((x) => x.wide) ? " wide" : "") + '">' + q.c.map((x, i) => '<button class="m1c press' + (s.wrong.includes(i) ? " no" : "") + (s.solved && i === q.a ? " yes" : "") + '" data-m1="pick" data-i="' + i + '">' + (x.v || '<span>' + x.t + "</span>") + "</button>").join("") + "</div></div></div>", null);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-m1]"); if (!b || !MQS) return;
    const c = MCH.find((x) => x.id === MQS.ch);
    if (b.dataset.m1 === "again") { MQS = null; mathPlay(c.id); return; }
    if (b.dataset.m1 !== "pick" || MQS.solved) return;
    const i = Number(b.dataset.i);
    if (i === MQS.q.a) { MQS.solved = true; MQS.score += MQS.wrong.length ? 1 : 2; drawMath(c);
      setTimeout(() => { if (!MQS || MQS.ch !== c.id || !location.hash.startsWith("#/maths/")) return; if (MQS.i + 1 >= 10) { MQS.done = true; const st = m1Stars(), stars = MQS.score >= 16 ? 3 : MQS.score >= 10 ? 2 : 1; st[c.id] = Math.max(stars, st[c.id] || 0); store.set("m1Stars", st); } else { MQS.i++; MQS.q = mathMake(c.id); MQS.wrong = []; MQS.solved = false; } drawMath(c); }, 1200);
    } else if (!MQS.wrong.includes(i)) { MQS.wrong.push(i); drawMath(c); }
  });

  // ---------- Community (Community.swift: same Firestore feed as the iPhone app) ----------
  const FS_BASE = "projects/faith-app-ddce6/databases/(default)/documents";
  async function idToken() {
    const a = AUTH(); if (!a) throw new Error("signed-out");
    if (a.idToken && a.exp > Date.now() + 60000) return a.idToken;
    const r = await fetch("https://securetoken.googleapis.com/v1/token?key=" + FB_KEY, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.refreshToken) });
    const j = await r.json(); if (!r.ok) { const m = j.error?.message || "token"; if (/TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(m)) { store.set("auth", null); authPage(T("សូមចូលម្ដងទៀត រួចព្យាយាមម្ដងទៀត។", "Please sign in again, then try again.")); } throw new Error(m); }
    a.idToken = j.id_token; a.refreshToken = j.refresh_token || a.refreshToken; a.exp = Date.now() + Number(j.expires_in || 3600) * 1000; store.set("auth", a); return a.idToken;
  }
  async function fsReq(path, method, body) {
    const r = await fetch("https://firestore.googleapis.com/v1/" + FS_BASE + path, { method: method || "GET", headers: { Authorization: "Bearer " + (await idToken()), "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || "firestore " + r.status); return j;
  }
  const fv = (v) => !v ? undefined : "stringValue" in v ? v.stringValue : "integerValue" in v ? Number(v.integerValue) : "booleanValue" in v ? v.booleanValue : "timestampValue" in v ? v.timestampValue : "bytesValue" in v ? v.bytesValue : "doubleValue" in v ? v.doubleValue : "arrayValue" in v ? (v.arrayValue.values || []).map(fv) : "mapValue" in v ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, fv(x)])) : null;
  const fdoc = (d) => { const o = { id: d.name.split("/").pop() }; Object.entries(d.fields || {}).forEach(([k, v]) => (o[k] = fv(v))); return o; };
  const myUid = () => (AUTH() || {}).uid;
  let MY_NAME = null, FEED = [], PROFILES = {}, MINE = {};
  async function myName() {
    if (MY_NAME) return MY_NAME;
    try { const d = fdoc(await fsReq("/profiles/" + myUid())); if (d.name) return (MY_NAME = d.name); } catch (e) {}
    const a = AUTH() || {}; return (MY_NAME = S.name || a.name || (a.email || "").split("@")[0] || T("សមាជិក", "Member"));
  }
  const PKIND = () => ({ life: [T("ជីវិតរស់នៅ", "Life"), "#C8961E", "star"], church: [T("ក្រុមជំនុំ", "Church"), "var(--brand-color)", "house"], prayer: [T("សំណូមពរអធិស្ឋាន", "Prayer"), "var(--wrong)", "heart"], testimony: [T("ទីបន្ទាល់", "Testimony"), "var(--teal)", "qBubble"], verse: [T("ខគម្ពីរ", "Verse"), "var(--navy)", "bookClosed"], event: [T("កម្មវិធី", "Event"), "var(--correct)", "calendar"], poll: [T("ការស្ទង់មតិ", "Poll"), "#E67833", "pie"] });
  const REACT = () => [["like", T("ចូលចិត្ត", "Like"), "#2957BD"], ["love", T("ស្រឡាញ់", "Love"), "#DB364A"], ["care", T("យកចិត្តទុកដាក់", "Care"), "#8557C7"], ["haha", T("សើច", "Haha"), "#BD7300"], ["wow", T("អស្ចារ្យ", "Wow"), "#1A8C9E"], ["sad", T("ព្រួយ", "Sad"), "#596B94"], ["pray", T("អធិស្ឋាន", "Pray"), "#CC660D"], ["amen", T("អាម៉ែន", "Amen"), "#244085"]];
  const rinfo = (k) => { k = k === "support" ? "care" : k === "joy" ? "haha" : k; return REACT().find((x) => x[0] === k) || REACT()[7]; };
  function rbadge(k, size) {
    const [kk, , c] = rinfo(k), z = size || 20; let art;
    if (kk === "like") art = '<path d="M7 11v8H5v-8zM9 19h7.5a2 2 0 0 0 2-1.6l1-5A2 2 0 0 0 17.5 10H14l.6-3.2A1.5 1.5 0 0 0 12 5.5L9 11z" fill="#fff"/>';
    else if (kk === "love") art = '<path d="M12 18.5s-6-3.7-6-8A3.4 3.4 0 0 1 12 8.6a3.4 3.4 0 0 1 6 1.9c0 4.3-6 8-6 8z" fill="#fff"/>';
    else if (kk === "pray") art = '<path d="M11.4 5.5 9 12l-1.5 3.5L9 19h2.4zM12.6 5.5 15 12l1.5 3.5L15 19h-2.4z" fill="#fff"/>';
    else if (kk === "amen") art = '<path d="M11 5h2v4h3.5v2H13v8h-2v-8H7.5V9H11z" fill="#fff"/>';
    else { const mouth = kk === "haha" ? '<path d="M8.6 12.6h6.8a3.4 3.4 0 0 1-6.8 0z" fill="' + c + '"/>' : kk === "wow" ? '<ellipse cx="12" cy="14.3" rx="1.6" ry="2" fill="' + c + '"/>' : kk === "sad" ? '<path d="M9.3 15.6a3.2 3.2 0 0 1 5.4 0" stroke="' + c + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>' : '<path d="M9.2 13.2a3.3 3.3 0 0 0 5.6 0" stroke="' + c + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
      const eyes = kk === "haha" ? '<path d="M8.6 10.2l1.4-.8M15.4 10.2l-1.4-.8" stroke="' + c + '" stroke-width="1.3" stroke-linecap="round"/>' : '<circle cx="9.8" cy="10" r="1" fill="' + c + '"/><circle cx="14.2" cy="10" r="1" fill="' + c + '"/>';
      art = '<circle cx="12" cy="12" r="7" fill="#fff"/>' + eyes + mouth; }
    return '<svg class="rb" width="' + z + '" height="' + z + '" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="' + c + '"/>' + art + "</svg>";
  }
  const ago = (iso) => { const s = (Date.now() - new Date(iso).getTime()) / 1000; if (s < 60) return T("ឥឡូវនេះ", "Just now"); if (s < 3600) return T(kh(Math.floor(s / 60)) + " នាទីមុន", Math.floor(s / 60) + " min"); if (s < 86400) return T(kh(Math.floor(s / 3600)) + " ម៉ោងមុន", Math.floor(s / 3600) + " h"); if (s < 7 * 86400) return T(kh(Math.floor(s / 86400)) + " ថ្ងៃមុន", Math.floor(s / 86400) + " d"); return ytDate(iso); };
  const cavatar = (uid, name, size) => { const p = PROFILES[uid]; const z = size || 40; return p && p.photo ? '<img class="cav" style="width:' + z + "px;height:" + z + 'px" src="data:image/jpeg;base64,' + p.photo + '" alt="">' : '<span class="cav" style="width:' + z + "px;height:" + z + "px;font-size:" + Math.round(z * 0.42) + 'px">' + esc((name || "?").trim().charAt(0).toUpperCase()) + "</span>"; };
  async function loadProfiles(uids) {
    const need = [...new Set(uids)].filter((u) => u && !(u in PROFILES)); if (!need.length) return;
    need.forEach((u) => (PROFILES[u] = null));
    try { const r = await fsReq(":batchGet", "POST", { documents: need.map((u) => FS_BASE + "/profiles/" + u), mask: { fieldPaths: ["name", "photo", "church"] } }); r.forEach((x) => { if (x.found) { const d = fdoc(x.found); PROFILES[d.id] = d; } }); } catch (e) {}
  }
  async function markMine(list) {
    if (!list.length) return; const me = myUid();
    const names = list.map((p) => FS_BASE + "/posts/" + p.id + "/likes/" + me).concat(list.filter((p) => p.kind === "prayer").map((p) => FS_BASE + "/posts/" + p.id + "/prayers/" + me)).concat(list.filter((p) => p.pollOptions).map((p) => FS_BASE + "/posts/" + p.id + "/votes/" + me)).concat(list.filter((p) => p.eventAt).map((p) => FS_BASE + "/posts/" + p.id + "/rsvp/" + me));
    try { const r = await fsReq(":batchGet", "POST", { documents: names }); r.forEach((x) => { if (!x.found) return; const n = x.found.name, pid = n.split("/posts/")[1].split("/")[0]; MINE[pid] = MINE[pid] || {}; if (n.includes("/likes/")) MINE[pid].r = fv(x.found.fields?.r) || "amen"; else if (n.includes("/votes/")) MINE[pid].vote = fv(x.found.fields?.o); else if (n.includes("/rsvp/")) MINE[pid].rsvp = fv(x.found.fields?.s); else MINE[pid].prayed = true; }); } catch (e) {}
  }
  function postCard(p, full) {
    const k = PKIND()[p.kind] || PKIND().life, mine = MINE[p.id] || {}, me = myUid(), photos = [p.photo].concat(p.morePhotos || []).filter(Boolean);
    const shownComments = p.author === me ? p.comments || 0 : Math.max(0, (p.comments || 0) - (p.hiddenComments || []).length);
    return '<article class="card cpost" data-post="' + p.id + '"><div class="row" style="gap:10px"><a href="#/person/' + p.author + '" aria-label="' + esc((PROFILES[p.author] || {}).name || p.name || "") + '">' + cavatar(p.author, p.name) + '</a><span class="grow" style="min-width:0"><a class="t-sub b ell" style="color:inherit" href="#/person/' + p.author + '">' + esc((PROFILES[p.author] || {}).name || p.name || T("សមាជិក", "Member")) + '</a><span class="t-cap1 sec">' + ago(p.created) + (p.edited ? T(NB + "· បានកែ", NB + "· edited") : "") + "</span></span>" +
      '<span class="ckind" style="color:' + k[1] + '">' + icon(k[2]) + k[0] + "</span>" + (p.author === me ? '<button class="life" data-c="delpost" data-id="' + p.id + '" aria-label="' + T("លុប", "Delete") + '">' + icon("more") + "</button>" : "") + "</div>" +
      (p.text ? '<p class="ctext' + (!full && p.text.length > 400 ? " clamp6" : "") + '">' + esc(p.text) + "</p>" : "") +
      (p.answered ? '<p class="t-cap1 b" style="color:var(--correct)">' + icon("checkCircle") + " " + T("ព្រះបានឆ្លើយតប", "Answered prayer") + "</p>" : "") +
      (p.shared ? '<div class="cshared t-cap1 sec">' + icon("share") + " " + T("បានចែករំលែកផុសមួយ", "shared a post") + "</div>" : "") +
      pollHTML(p) + eventHTML(p) + (photos.length ? '<div class="cphotos n' + Math.min(photos.length, 4) + '">' + photos.slice(0, 4).map((b) => '<img src="data:image/jpeg;base64,' + b + '" alt="' + esc(p.photoAlt || "") + '" loading="lazy">').join("") + "</div>" : "") +
      '<div class="row t-cap1 sec" style="gap:8px">' + (p.likes ? '<span class="row" style="gap:4px">' + rbadge(mine.r || "amen", 18) + kh(p.likes) + "</span>" : "") + '<span class="grow"></span>' + (p.kind === "prayer" && p.prayed ? "<span>" + T("បានអធិស្ឋាន " + kh(p.prayed), p.prayed + " prayed") + "</span>" : "") + (shownComments ? '<a href="#/post/' + p.id + '">' + T("មតិ " + kh(shownComments), shownComments + (shownComments === 1 ? " comment" : " comments")) + "</a>" : "") + "</div>" +
      '<div class="cacts"><button class="cact' + (mine.r ? " on" : "") + '" style="' + (mine.r ? "color:" + rinfo(mine.r)[2] : "") + '" data-c="react" data-id="' + p.id + '">' + (mine.r ? rbadge(mine.r, 20) + rinfo(mine.r)[1] : icon("cross") + T("អាម៉ែន", "Amen")) + "</button>" +
      (p.commentsOff ? "" : '<a class="cact" href="#/post/' + p.id + '">' + icon("qBubble") + T("មតិ", "Comment") + "</a>") +
      (p.kind === "prayer" ? '<button class="cact' + (mine.prayed ? " on" : "") + '" data-c="pray" data-id="' + p.id + '">' + icon("heart") + (mine.prayed ? T("បានអធិស្ឋាន", "Prayed") : T("ខ្ញុំបានអធិស្ឋាន", "I prayed")) + "</button>" : "") + "</div>" +
      '<div class="cpicker" hidden>' + REACT().map(([kk, t]) => '<button data-c="pick" data-id="' + p.id + '" data-r="' + kk + '" title="' + t + '" aria-label="' + t + '">' + rbadge(kk, 36) + "</button>").join("") + "</div></article>";
  }

  function pollHTML(p) {
    if (!p.pollOptions || p.pollOptions.length < 2) return ""; const mine = (MINE[p.id] || {}).vote, votes = p.pollOptions.map((_, i) => Math.max(0, p["votes" + i] || 0)), total = votes.reduce((a, b) => a + b, 0), ended = p.pollEnds && new Date(p.pollEnds) < new Date();
    return '<div class="cpoll">' + p.pollOptions.map((o, i) => { const pc = total ? Math.round((votes[i] / total) * 100) : 0; return '<button class="cpopt' + (mine === i ? " on" : "") + '" ' + (ended ? "disabled" : "") + ' data-c="vote" data-id="' + p.id + '" data-o="' + i + '"><i style="width:' + pc + '%"></i><span class="grow">' + (mine === i ? icon("checkCircle") + " " : "") + esc(o) + '</span><b>' + kh(pc) + "%</b></button>"; }).join("") +
      '<span class="t-cap1 sec">' + T("សំឡេង " + kh(total), total + (total === 1 ? " vote" : " votes")) + (ended ? NB + "· " + T("បានបញ្ចប់", "Ended") : "") + "</span></div>";
  }
  function eventHTML(p) {
    if (!p.eventAt) return ""; const d = new Date(p.eventAt), mine = (MINE[p.id] || {}).rsvp, past = d.getTime() + 3 * 3600000 < Date.now();
    const when = T(kh(d.getDate()) + " " + KMM[d.getMonth()] + " " + kh(d.getFullYear()) + " ម៉ោង " + kh(d.getHours() + ":" + String(d.getMinutes()).padStart(2, "0")), d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
    return '<div class="cevent"><span class="t-cap1 b" style="color:var(--correct)">' + icon("calendar") + " " + T("កម្មវិធីក្រុមជំនុំ", "Church event") + '</span><span class="t-headline">' + when + "</span>" + (p.place ? '<a class="t-sub brandc" target="_blank" rel="noopener" href="https://www.google.com/maps/search/' + encodeURIComponent(p.place) + '">' + icon("map") + " " + esc(p.place) + "</a>" : "") + (p.link && /^https?:\/\//.test(p.link) ? '<a class="t-sub brandc ell" target="_blank" rel="noopener" href="' + esc(p.link) + '">' + esc(p.link) + "</a>" : "") +
      '<span class="t-cap1 sec">' + T("ទៅ " + kh(p.going || 0) + NB + "នាក់", (p.going || 0) + " going") + NB + "· " + T("ប្រហែល " + kh(p.maybe || 0) + NB + "នាក់", (p.maybe || 0) + " maybe") + "</span>" +
      (past ? '<span class="t-cap1 sec">' + T("កម្មវិធីនេះបានកន្លងផុតហើយ", "This event has ended") + "</span>" : '<div class="row" style="gap:6px">' + [["going", T("ទៅ", "Going")], ["maybe", T("ប្រហែល", "Maybe")], ["no", T("មិនអាចទៅ", "Can’t go")]].map(([k, t]) => '<button class="pill grey' + (mine === k ? " on" : "") + '" style="min-height:34px;font-size:14px" data-c="rsvp" data-id="' + p.id + '" data-s="' + k + '">' + t + "</button>").join("") + "</div>") + "</div>";
  }
  async function personPage(uid, edit) {
    if (uid === "me") uid = myUid();
    page('<div class="stack12">' + finBack("#/community", T("ប្រវត្តិរូប", "Profile")) + '<div id="person"><div class="card fempty"><p class="t-sub sec">' + T("កំពុងផ្ទុក…", "Loading…") + "</p></div></div></div>", null);
    let prof = {}; try { prof = fdoc(await fsReq("/profiles/" + uid)); PROFILES[uid] = prof; } catch (e) {}
    const isMe = uid === myUid(), box = document.getElementById("person"); if (!box) return;
    if (edit && isMe) {
      const f = (k, label, max, rows) => '<label class="shf"><span class="t-cap1 sb sec">' + label + "</span>" + (rows ? '<textarea data-pf="' + k + '" maxlength="' + max + '" rows="' + rows + '">' + esc(prof[k] || "") + "</textarea>" : '<input data-pf="' + k + '" maxlength="' + max + '" value="' + esc(prof[k] || (k === "name" ? MY_NAME || "" : "")) + '">') + "</label>";
      box.innerHTML = '<div class="stack12"><div class="card shcard">' + f("name", T("ឈ្មោះ", "Name"), 60) + f("church", T("ព្រះវិហារ", "Church"), 80) + f("city", T("ទីក្រុង", "City"), 60) + f("ministry", T("ព័ន្ធកិច្ច", "Ministry"), 80) + f("verse", T("ខគម្ពីរដែលខ្ញុំស្រឡាញ់", "Favourite verse"), 200, 2) + f("bio", T("អំពីខ្ញុំ", "About me"), 300, 3) +
        '<p class="t-cap1 sec">' + T("អ្នកដទៃនឹងឃើញឈ្មោះនេះ។", "Others will see this name.") + '</p></div><button class="btn primary press" data-c="saveprof">' + T("រក្សាទុក", "Save") + '</button><p class="t-sub b" id="pmsg" style="color:var(--wrong)"></p></div>';
      return;
    }
    let posts = []; try { const r = await fsReq(":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "posts" }], where: { fieldFilter: { field: { fieldPath: "author" }, op: "EQUAL", value: { stringValue: uid } } }, limit: 60 } }); posts = r.filter((x) => x.document).map((x) => fdoc(x.document)).sort((a, z) => String(z.created).localeCompare(String(a.created))).slice(0, 20); await markMine(posts); } catch (e) {}
    posts.forEach((p) => { if (!FEED.some((q) => q.id === p.id)) FEED.push(p); });
    const row = (ic, v) => v ? '<span class="t-sub row" style="gap:8px">' + icon(ic) + esc(v) + "</span>" : "";
    box.innerHTML = '<div class="stack12"><div class="card pcard">' + cavatar(uid, prof.name || "", 88) + '<p class="t-title2 b">' + esc(prof.name || T("សមាជិក", "Member")) + "</p>" + row("house", prof.church) + row("map", prof.city) + row("people", prof.ministry) + (prof.verse ? '<p class="t-sub brandc" style="font-style:italic">' + esc(prof.verse) + "</p>" : "") + (prof.bio ? '<p class="t-sub" style="white-space:pre-wrap">' + esc(prof.bio) + "</p>" : "") +
      (isMe ? '<a class="pill grey press" style="min-height:36px;font-size:14px" href="#/person/me/edit">' + icon("pencil") + T("កែប្រវត្តិរូប", "Edit profile") + "</a>" : '<a class="pill fsave press" style="min-height:40px" href="#/chat/' + uid + '">' + icon("qBubble") + T("ផ្ញើសារ", "Message") + "</a>") + "</div>" + sectionTitle(T("ផុស", "Posts")) + (posts.length ? posts.map((p) => postCard(p)).join("") : '<p class="t-sub sec">' + T("មិនទាន់មានផុសនៅឡើយទេ", "No posts yet") + "</p>") + "</div>";
  }
  async function communityPage() {
    page('<div class="stack12">' + header(T("សហគមន៍", "Community"), T("ផុស ការអធិស្ឋាន និងព្រះវិហារ", "Posts, prayer and churches")) +
      '<a class="card ccompose press" href="#/post/new">' + '<span id="cme"></span><span class="grow t-sub sec">' + T("តើមានអ្វីថ្មីក្នុងជីវិត ឬក្រុមជំនុំរបស់អ្នក?", "What’s new in your life or church?") + '</span><span class="tile" style="width:36px;height:36px;border-radius:10px;background:var(--correct)">' + icon("camera") + "</span></a>" +
      '<div id="feed" class="stack12">' + (FEED.length ? "" : '<div class="card fempty"><p class="t-sub sec">' + T("កំពុងផ្ទុក…", "Loading…") + "</p></div>") + "</div>" +
      '<div class="group" style="--div:72px">' + entryRow("#/chats", "qBubble", "var(--brand-color)", T("ការជជែក", "Chats"), T("សារឯកជនជាមួយសមាជិក", "Private messages with members")) + entryRow("#/cgroups", "people", "var(--teal)", T("ក្រុមព្រះវិហារ", "Church groups"), T("ក្រុមកោសិកា ក្រុមយុវជន និងក្រុមសិក្សាព្រះគម្ពីរ", "Cell, youth and Bible study groups")) + entryRow("#/churches", "map", "var(--brand-solid)", T("រកព្រះវិហារ", "Find a church"), T("ព្រះវិហារនៅទូទាំងកម្ពុជា នៅលើផែនទី", "Churches across Cambodia on the map")) + "</div></div>", "community");
    const draw = () => { const f = document.getElementById("feed"); if (f) f.innerHTML = FEED.length ? FEED.map((p) => postCard(p)).join("") + '<button class="btn secondary press" data-c="more">' + T("មើលបន្ថែម", "See more") + "</button>" : '<div class="card fempty"><p class="t-sub sec">' + T("មិនទាន់មានផុសនៅឡើយទេ", "No posts yet") + "</p></div>"; const me = document.getElementById("cme"); if (me) me.innerHTML = cavatar(myUid(), MY_NAME || "", 40); };
    if (FEED.length) draw();
    try { const r = await fsReq(":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "posts" }], orderBy: [{ field: { fieldPath: "created" }, direction: "DESCENDING" }], limit: 20 } });
      FEED = r.filter((x) => x.document).map((x) => fdoc(x.document)); await Promise.all([markMine(FEED), loadProfiles(FEED.map((p) => p.author).concat([myUid()])), myName()]); draw();
    } catch (e) { const f = document.getElementById("feed"); if (f) f.innerHTML = '<div class="card fempty"><p class="t-sub b">' + T("មិនអាចផ្ទុកផុសបានទេ", "Couldn’t load posts") + '</p><p class="t-cap1 sec">' + T("សូមពិនិត្យអ៊ីនធឺណិត ហើយសាកម្ដងទៀត។", "Check your internet connection and try again.") + "</p></div>"; }
  }
  async function postPage(id) {
    if (id === "new") return composePage();
    page('<div class="stack12">' + finBack("#/community", T("ផុស", "Post")) + '<div id="onepost"><div class="card fempty"><p class="t-sub sec">' + T("កំពុងផ្ទុក…", "Loading…") + "</p></div></div></div>", null);
    try {
      const p = fdoc(await fsReq("/posts/" + id)); const cr = await fsReq("/posts/" + id + ":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "comments" }], orderBy: [{ field: { fieldPath: "created" }, direction: "DESCENDING" }], limit: 300 } });
      const cs = cr.filter((x) => x.document).map((x) => fdoc(x.document)).reverse().filter((c) => !(p.hiddenComments || []).includes(c.id) || c.author === myUid() || p.author === myUid());
      await Promise.all([markMine([p]), loadProfiles([p.author, myUid()].concat(cs.map((c) => c.author))), myName()]);
      const i = FEED.findIndex((x) => x.id === id); if (i >= 0) FEED[i] = p;
      const top = cs.filter((c) => !c.parent), kids = (cid) => cs.filter((c) => c.parent === cid);
      const one = (c, reply) => '<div class="ccom' + (reply ? " reply" : "") + '">' + cavatar(c.author, c.name, reply ? 28 : 34) + '<div class="grow" style="min-width:0"><div class="cbub"><span class="t-cap1 b">' + esc((PROFILES[c.author] || {}).name || c.name) + '</span><span class="t-sub" style="white-space:pre-wrap">' + esc(c.text || (c.hasPhoto ? T("រូបថត", "Photo") : "")) + '</span></div><span class="t-cap2 sec">' + ago(c.created) + (c.edited ? T(NB + "· បានកែ", NB + "· edited") : "") + ((c.likedBy || []).length ? NB + "· " + rbadge("amen", 14) + " " + kh(c.likedBy.length) : "") + "</span></div></div>";
      document.getElementById("onepost").innerHTML = '<div class="stack12">' + postCard(p, true) + '<div class="card shcard">' + (cs.length ? top.map((c) => one(c) + kids(c.id).map((r) => one(r, true)).join("")).join("") : '<p class="t-sub sec">' + T("មិនទាន់មានមតិនៅឡើយទេ", "No comments yet") + "</p>") +
        (p.commentsOff ? '<p class="t-cap1 sec">' + T("ការសរសេរមតិត្រូវបានបិទ", "Commenting is turned off") + "</p>" : '<div class="row" style="gap:8px;align-items:flex-end">' + cavatar(myUid(), MY_NAME, 34) + '<textarea class="fadd grow" rows="1" data-c-text placeholder="' + T("សរសេរមតិ…", "Write a comment…") + '"></textarea><button class="pill fsave press" style="min-height:40px" data-c="comment" data-id="' + id + '">' + T("ផ្ញើ", "Send") + "</button></div>") + "</div></div>";
    } catch (e) { const o = document.getElementById("onepost"); if (o) o.innerHTML = '<div class="card fempty"><p class="t-sub b">' + T("មិនអាចបើកផុសនេះបានទេ", "Couldn’t open this post") + "</p></div>"; }
  }
  let CKIND = "life", CPHOTO = null;
  function composePage() {
    const ph = { life: T("តើមានអ្វីថ្មីក្នុងជីវិត ឬក្រុមជំនុំរបស់អ្នក?", "What’s new in your life or church?"), church: T("តើមានអ្វីថ្មីក្នុងជីវិត ឬក្រុមជំនុំរបស់អ្នក?", "What’s new in your life or church?"), prayer: T("តើយើងអាចអធិស្ឋានសម្រាប់អ្វី?", "What can we pray for?"), testimony: T("ចែករំលែកអ្វីដែលព្រះបានធ្វើ…", "Share what God has done…"), verse: T("សរសេរខគម្ពីរ និងសេចក្ដីយោង ដូចជា យ៉ូហាន" + NB + "៣:១៦", "Type a verse and its reference, like John" + NB + "3:16") };
    page('<div class="stack12">' + finBack("#/community", T("ផុសថ្មី", "New post"), '<button class="pill fsave press" style="min-height:40px" data-c="post">' + T("ផុស", "Post") + "</button>") +
      '<div class="row" style="gap:10px">' + cavatar(myUid(), MY_NAME || "", 44) + '<span class="grow"><span class="t-sub b" style="display:block">' + esc(MY_NAME || "") + '</span><span class="t-cap1 sec">' + T("អ្នកទាំងអស់ដែលបានចូលគណនី អាចមើលឃើញ", "Everyone signed in can see it") + "</span></span></div>" +
      '<div class="nkinds">' + ["life", "church", "prayer", "testimony", "verse"].map((k) => '<button class="nkind' + (k === CKIND ? " on" : "") + '" style="--c:' + PKIND()[k][1] + '" data-ckind="' + k + '">' + icon(PKIND()[k][2]) + PKIND()[k][0] + "</button>").join("") + "</div>" +
      '<textarea class="ccomposer" data-c-post maxlength="3000" placeholder="' + ph[CKIND] + '"></textarea><div id="cphoto"></div>' +
      '<label class="btn secondary press" style="cursor:pointer">' + icon("camera") + T("បន្ថែមរូបថត", "Add photos") + '<input type="file" accept="image/*" data-c-photo hidden></label>' +
      '<p class="t-cap1 sec">' + T("សូមនិយាយដោយសេចក្ដីស្រឡាញ់" + NB + "· ", "Please speak with love" + NB + "· ") + T("គោលការណ៍សហគមន៍", "Community guidelines") + '</p><p class="t-sub b" id="cmsg" style="color:var(--wrong)"></p></div>', null);
    myName().then(() => {});
  }
  const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(20)), (b) => "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[b % 62]).join("");
  document.addEventListener("change", async (e) => {
    if (!e.target.matches("[data-c-photo]") || !e.target.files[0]) return;
    let max = 1280, url = await shrink(e.target.files[0], max); while (url && url.length * 0.75 > 650000 && max > 400) { max -= 240; url = await shrink(e.target.files[0], max); }
    CPHOTO = url ? url.split(",")[1] : null; document.getElementById("cphoto").innerHTML = CPHOTO ? '<div class="fam-thumb" style="max-width:220px"><img class="fam-timg" src="' + url + '" alt=""><button data-c="rmphoto" aria-label="' + T("ដករូបថតចេញ", "Remove photo") + '">' + icon("x") + "</button></div>" : "";
  });
  document.addEventListener("click", async (e) => {
    const ck = e.target.closest("[data-ckind]"); if (ck) { CKIND = ck.dataset.ckind; const t = document.querySelector("[data-c-post]").value; composePage(); document.querySelector("[data-c-post]").value = t; return; }
    const b = e.target.closest("[data-c]"); if (!b) return;
    const a = b.dataset.c, id = b.dataset.id, me = myUid();
    const upd = (pid) => { const p = FEED.find((x) => x.id === pid); const card = document.querySelector('[data-post="' + pid + '"]'); if (p && card) card.outerHTML = postCard(p, !!document.getElementById("onepost")); };
    if (a === "vote") { const o = Number(b.dataset.o), m = (MINE[id] = MINE[id] || {}), old = m.vote, next = old === o ? undefined : o, p = FEED.find((x) => x.id === id); if (!p) return;
      const t = []; if (old !== undefined) { t.push({ fieldPath: "votes" + old, increment: { integerValue: "-1" } }); p["votes" + old] = Math.max(0, (p["votes" + old] || 0) - 1); } if (next !== undefined) { t.push({ fieldPath: "votes" + next, increment: { integerValue: "1" } }); p["votes" + next] = (p["votes" + next] || 0) + 1; } m.vote = next; upd(id);
      const doc = FS_BASE + "/posts/" + id + "/votes/" + me; try { await fsReq(":commit", "POST", { writes: [next !== undefined ? { update: { name: doc, fields: { o: { integerValue: String(next) }, at: { timestampValue: new Date().toISOString() } } } } : { delete: doc }, { transform: { document: FS_BASE + "/posts/" + id, fieldTransforms: t } }] }); } catch (err) { alert(T("មិនបានសម្រេច", "Something went wrong")); communityPage(); } }
    if (a === "rsvp") { const k = b.dataset.s, m = (MINE[id] = MINE[id] || {}), old = m.rsvp, next = old === k ? undefined : k, p = FEED.find((x) => x.id === id); if (!p) return;
      let dg = 0, dm = 0; if (old === "going") dg--; if (old === "maybe") dm--; if (next === "going") dg++; if (next === "maybe") dm++; p.going = Math.max(0, (p.going || 0) + dg); p.maybe = Math.max(0, (p.maybe || 0) + dm); m.rsvp = next; upd(id);
      const t = []; if (dg) t.push({ fieldPath: "going", increment: { integerValue: String(dg) } }); if (dm) t.push({ fieldPath: "maybe", increment: { integerValue: String(dm) } });
      const doc = FS_BASE + "/posts/" + id + "/rsvp/" + me, writes = [next ? { update: { name: doc, fields: { s: { stringValue: next }, at: { timestampValue: new Date().toISOString() } } } } : { delete: doc }]; if (t.length) writes.push({ transform: { document: FS_BASE + "/posts/" + id, fieldTransforms: t } });
      try { await fsReq(":commit", "POST", { writes }); } catch (err) { alert(T("មិនបានសម្រេច", "Something went wrong")); communityPage(); } }
    if (a === "saveprof") { const val = (k) => (document.querySelector('[data-pf="' + k + '"]') || {}).value?.trim() || "", name = val("name"), msg = document.getElementById("pmsg"); if (!name) { msg.textContent = T("សូមបញ្ចូលឈ្មោះ", "Please enter a name"); return; }
      const keys = ["name", "church", "city", "ministry", "verse", "bio"], fields = {}; keys.forEach((k) => { const v = val(k); if (v || k === "name") fields[k] = { stringValue: v }; });
      b.disabled = true; try { await fsReq("/profiles/" + me + "?" + keys.map((k) => "updateMask.fieldPaths=" + k).join("&"), "PATCH", { fields }); MY_NAME = name; delete PROFILES[me]; location.hash = "#/person/" + me; } catch (err) { b.disabled = false; msg.textContent = T("មិនបានសម្រេច", "Something went wrong"); } }
    if (a === "rmphoto") { CPHOTO = null; document.getElementById("cphoto").innerHTML = ""; }
    if (a === "react") { const card = b.closest(".cpost"), pk = card.querySelector(".cpicker"); if ((MINE[id] || {}).r) return setReaction(id, null); pk.hidden = !pk.hidden; }
    if (a === "pick") { b.closest(".cpicker").hidden = true; setReaction(id, b.dataset.r); }
    if (a === "pray") { const m = (MINE[id] = MINE[id] || {}), on = !m.prayed, p = FEED.find((x) => x.id === id); m.prayed = on; if (p) p.prayed = Math.max(0, (p.prayed || 0) + (on ? 1 : -1)); upd(id);
      try { const doc = FS_BASE + "/posts/" + id + "/prayers/" + me; await fsReq(":commit", "POST", { writes: [on ? { update: { name: doc, fields: { at: { timestampValue: new Date().toISOString() } } }, currentDocument: { exists: false } } : { delete: doc, currentDocument: { exists: true } }, { transform: { document: FS_BASE + "/posts/" + id, fieldTransforms: [{ fieldPath: "prayed", increment: { integerValue: on ? "1" : "-1" } }] } }] }); }
      catch (err) { m.prayed = !on; if (p) p.prayed = Math.max(0, (p.prayed || 0) + (on ? -1 : 1)); upd(id); } }
    if (a === "comment") { const ta = document.querySelector("[data-c-text]"), t = ta.value.trim(); if (!t) return; b.disabled = true;
      try { await fsReq(":commit", "POST", { writes: [{ update: { name: FS_BASE + "/posts/" + id + "/comments/" + newId(), fields: { author: { stringValue: me }, name: { stringValue: await myName() }, text: { stringValue: t.slice(0, 1000) } } }, updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }, { transform: { document: FS_BASE + "/posts/" + id, fieldTransforms: [{ fieldPath: "comments", increment: { integerValue: "1" } }] } }] }); postPage(id); }
      catch (err) { b.disabled = false; alert(T("មានបញ្ហា។ សូមព្យាយាមម្ដងទៀត។", "Something went wrong. Please try again.")); } }
    if (a === "post") { const t = document.querySelector("[data-c-post]").value.trim(), msg = document.getElementById("cmsg"); if (!t && !CPHOTO) { msg.textContent = T("សូមសរសេរអ្វីមួយ ឬបន្ថែមរូបថត", "Write something or add a photo"); return; }
      b.disabled = true; b.textContent = T("កំពុងផុស", "Posting");
      const f = { author: { stringValue: me }, name: { stringValue: await myName() }, text: { stringValue: t.slice(0, 3000) }, kind: { stringValue: CKIND }, likes: { integerValue: "0" }, comments: { integerValue: "0" } }; if (CPHOTO) f.photo = { bytesValue: CPHOTO };
      try { await fsReq(":commit", "POST", { writes: [{ update: { name: FS_BASE + "/posts/" + newId(), fields: f }, updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] }); CPHOTO = null; CKIND = "life"; location.hash = "#/community"; }
      catch (err) { b.disabled = false; b.textContent = T("ផុស", "Post"); msg.textContent = T("មិនអាចផុសបានទេ។ សូមព្យាយាមម្ដងទៀត។", "Couldn’t post. Please try again."); } }
    if (a === "delpost" && confirm(T("លុបផុសនេះ?", "Delete this post?"))) { try { await fsReq("/posts/" + id, "DELETE"); FEED = FEED.filter((x) => x.id !== id); location.hash = "#/community"; communityPage(); } catch (err) { alert(T("មានបញ្ហា។ សូមព្យាយាមម្ដងទៀត។", "Something went wrong. Please try again.")); } }
    if (a === "more") { const last = FEED[FEED.length - 1]; if (!last) return; b.disabled = true;
      try { const r = await fsReq(":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "posts" }], orderBy: [{ field: { fieldPath: "created" }, direction: "DESCENDING" }], startAt: { values: [{ timestampValue: last.created }], before: false }, limit: 20 } });
        const more = r.filter((x) => x.document).map((x) => fdoc(x.document)).filter((p) => !FEED.some((q) => q.id === p.id)); await Promise.all([markMine(more), loadProfiles(more.map((p) => p.author))]); FEED = FEED.concat(more); b.outerHTML = more.map((p) => postCard(p)).join("") + (more.length ? '<button class="btn secondary press" data-c="more">' + T("មើលបន្ថែម", "See more") + "</button>" : ""); } catch (err) { b.disabled = false; } }
    async function setReaction(pid, kind) {
      const m = (MINE[pid] = MINE[pid] || {}), was = m.r || null, p = FEED.find((x) => x.id === pid); if (was === kind) return;
      const delta = (kind ? 1 : 0) - (was ? 1 : 0); m.r = kind || undefined; if (p) p.likes = Math.max(0, (p.likes || 0) + delta); upd(pid);
      const doc = FS_BASE + "/posts/" + pid + "/likes/" + me, writes = [kind ? { update: { name: doc, fields: { at: { timestampValue: new Date().toISOString() }, r: { stringValue: kind } } }, currentDocument: { exists: !!was } } : { delete: doc, currentDocument: { exists: true } }];
      if (delta) writes.push({ transform: { document: FS_BASE + "/posts/" + pid, fieldTransforms: [{ fieldPath: "likes", increment: { integerValue: String(delta) } }] } });
      try { await fsReq(":commit", "POST", { writes }); } catch (err) { m.r = was || undefined; if (p) p.likes = Math.max(0, (p.likes || 0) - delta); upd(pid); }
    }
  });

  // ---------- Faith Run (RunnerGame.swift as a 2D web game: 3 lanes, jump, slide, answer gates) ----------
  const RZ = () => [[T("វាលរហោស្ថាន", "Wilderness"), "#5FA6EE", "#FADDAA", "#D2A266", "#BBA38A", "#AE957C"], [T("ក្រុងយេរូសាឡិម", "Jerusalem"), "#7DBCF4", "#F4E8D2", "#CDB892", "#CBBBA2", "#BDAA8F"],
    [T("ភ្នំដើមអូលីវ", "Mount of Olives"), "#E9785A", "#F8CF94", "#7FA65C", "#B49878", "#A78A6A"], [T("យប់ផ្កាយ", "Starry night"), "#081038", "#3A3478", "#34423A", "#6A6478", "#5E586C"]];
  let RUN = null;
  async function runnerIntro() {
    const best = stats.bestRunner || 0, bestM = stats.bestRunnerM || 0;
    page('<div class="stack12">' + finBack("#/games", T("រត់ប្រណាំងជំនឿ", "Faith Run")) +
      '<div class="runhero"><p class="t-title2 b">' + T("រត់ប្រណាំងជំនឿ", "Faith Run") + '</p><p class="t-sub" style="opacity:.9">' + T("រត់ លោត ឱនរអិល ហើយរត់ចូលទ្វារចម្លើយត្រូវ", "Run, jump and slide through the right answer gate") + '</p><p class="t-cap1" style="opacity:.8">' + T("ចូរយើងរត់ក្នុងការប្រណាំង ដែលនៅមុខយើង" + NB + "· ហេព្រើរ" + NB + "១២:១", "Let us run the race set before us" + NB + "· Hebrews" + NB + "12:1") + "</p></div>" +
      '<div class="card stats3" style="color:var(--label)"><div><b>' + icon("trophy") + kh(best) + "</b><span>" + T("ពិន្ទុខ្ពស់បំផុត", "High score") + "</span></div><i></i><div><b>" + icon("run") + kh(bestM) + "</b><span>" + T("ម៉ែត្រឆ្ងាយបំផុត", "Best distance (m)") + "</span></div><i></i><div><b>" + icon("scroll") + kh(stats.runScrolls || 0) + "</b><span>" + T("ក្រាំងដែលបានទទួល", "Scrolls earned") + "</span></div></div>" +
      '<button class="btn primary press" data-run="start">' + icon("play") + T("ចាប់ផ្ដើមរត់", "Start run") + "</button>" +
      '<div class="card shcard"><p class="t-headline">' + T("របៀបលេង", "How to play") + "</p>" +
      [["walk", T("ប្ដូរផ្លូវ ដើម្បីគេចជញ្ជាំង និងរទេះ", "Change lanes to dodge walls and carts"), T("← → ឬអូសឆ្វេង/ស្ដាំ", "← → or swipe left/right")], ["stairs", T("លោតរំលងថ្ម និងក្អម", "Jump over rocks and jars"), T("↑ ឬអូសឡើង", "↑ or swipe up")], ["chevDown", T("ឱនរអិលក្រោមធ្នឹម", "Slide under beams"), T("↓ ឬអូសចុះ", "↓ or swipe down")], ["flagChecker", T("រត់ចូលទ្វារដែលមានចម្លើយត្រឹមត្រូវ ពិន្ទុនឹងគុណឡើង", "Run through the gate with the right answer to raise your multiplier"), ""]]
        .map(([ic, a, b]) => '<div class="row" style="gap:12px">' + tileHTML(ic, "#E86A1A", 36) + '<span class="grow"><span class="t-sub b" style="display:block">' + a + '</span><span class="t-cap1 sec">' + b + "</span></span></div>").join("") +
      '<p class="t-cap1 sec">' + T("រត់កាត់វាលរហោស្ថាន ក្រុងយេរូសាឡិម ភ្នំដើមអូលីវ និងយប់ផ្កាយ។", "Run through the wilderness, Jerusalem, the Mount of Olives and the starry night.") + "</p></div></div>", null);
  }
  async function runnerStart() {
    const qs = (await data("questions")).filter((q) => { const a = S.lang === "en" ? q.a_en : q.answer, w = S.lang === "en" ? q.w_en : q.wrong; return a && w && w.length >= 2 && a.length <= 22 && w.every((x) => x.length <= 22); });
    document.body.classList.add("no-tabs");
    $app.innerHTML = '<div class="runwrap"><canvas id="runcv"></canvas><div class="runhud"><button class="hbtn" data-run="pause" aria-label="' + T("ផ្អាក", "Pause") + '">' + icon("pause") + '</button><span class="runpill" id="runlives"></span><span class="grow"></span><span class="runpill" id="runmult"></span><span class="runpill" id="runscore"></span></div><div class="runq" id="runq" hidden></div><div class="runover" id="runover" hidden></div></div>';
    const cv = document.getElementById("runcv"), g = cv.getContext("2d");
    RUN = { t0: performance.now(), last: performance.now(), dist: 0, speed: 14, lane: 1, laneX: 1, jump: 0, slide: 0, lives: 3, mult: 1, scrolls: 0, score: 0, obs: [], nextObs: 30, nextGate: 120, gate: null, qs, paused: false, over: false, hitFlash: 0, missed: [], rightGates: 0 };
    const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); };
    fit(); window.addEventListener("resize", fit);
    const key = (e) => { if (!RUN || RUN.over) return; const k = e.key; if (k === "ArrowLeft") RUN.lane = Math.max(0, RUN.lane - 1); else if (k === "ArrowRight") RUN.lane = Math.min(2, RUN.lane + 1); else if ((k === "ArrowUp" || k === " ") && RUN.jump <= 0 && RUN.slide <= 0) RUN.jump = 0.7; else if (k === "ArrowDown" && RUN.jump <= 0) RUN.slide = 0.7; else if (k === "Escape" || k === "p") RUN.paused = !RUN.paused; else return; e.preventDefault(); };
    document.addEventListener("keydown", key);
    let sx = 0, sy = 0; cv.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    cv.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; if (Math.abs(dx) > Math.abs(dy)) key({ key: dx < 0 ? "ArrowLeft" : "ArrowRight", preventDefault() {} }); else key({ key: dy < 0 ? "ArrowUp" : "ArrowDown", preventDefault() {} }); }, { passive: true });
    const run = RUN;
    if (location.hostname === "localhost") window.__runTest = (sec) => { for (let i = 0; i < sec * 20; i++) if (!run.over) runStep(run, 0.05); };
    const loop = (now) => {
      if (RUN !== run || !document.getElementById("runcv")) { document.removeEventListener("keydown", key); window.removeEventListener("resize", fit); return; }
      const dt = Math.max(0, Math.min(0.05, (now - run.last) / 1000)); run.last = now;
      if (!run.paused && !run.over) runStep(run, dt);
      runDraw(g, cv.clientWidth, cv.clientHeight, run, now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  function runStep(r, dt) {
    r.speed = Math.min(34, 14 + r.dist / 120); r.dist += r.speed * dt; r.laneX += (r.lane - r.laneX) * Math.min(1, dt * 14);
    if (r.jump > 0) r.jump -= dt; if (r.slide > 0) r.slide -= dt; if (r.hitFlash > 0) r.hitFlash -= dt;
    r.score += r.speed * dt * r.mult * 0.5;
    if (r.dist > r.nextObs && !r.gate) { const kinds = ["wall", "cart", "rock", "jar", "beam", "scroll", "scroll"], k = rpick(kinds), lane = rint(0, 2);
      if (k === "scroll") for (let i = 0; i < 5; i++) r.obs.push({ k, lane, z: r.dist + 60 + i * 4 }); else { r.obs.push({ k, lane, z: r.dist + 60 }); if (Math.random() < 0.35) r.obs.push({ k: "scroll", lane: (lane + rint(1, 2)) % 3, z: r.dist + 60 }); }
      r.nextObs = r.dist + Math.max(9, 22 - r.dist / 200) + Math.random() * 10; }
    if (r.dist > r.nextGate && !r.gate && r.qs.length) { const q = rpick(r.qs), a = S.lang === "en" ? q.a_en : q.answer, w = shuf((S.lang === "en" ? q.w_en : q.wrong).slice()).slice(0, 2), opts = shuf([a].concat(w));
      r.gate = { z: r.dist + 110, opts, right: opts.indexOf(a), q }; const box = document.getElementById("runq"); box.hidden = false; box.innerHTML = '<span class="t-cap1 b" style="opacity:.8">' + T("ឆ្លើយត្រូវ ដើម្បីបន្តរត់", "Answer correctly to keep running") + '</span><span class="runqt">' + esc(S.lang === "en" && q.q_en ? q.q_en : q.question) + '</span><span class="runopts">' + opts.map((o, i) => '<b style="background:' + ["#2957BD", "#8C5933", "#218C66"][i] + '">' + esc(o) + "</b>").join("") + "</span>"; }
    for (const o of r.obs) { if (o.done || o.z - r.dist > 1.2 || o.z - r.dist < -1) continue; if (o.lane !== Math.round(r.laneX)) continue; o.done = true;
      if (o.k === "scroll") { r.scrolls++; r.score += 10 * r.mult; continue; }
      if ((o.k === "rock" || o.k === "jar") && r.jump > 0.12) continue; if (o.k === "beam" && r.slide > 0.05) continue; runHit(r); }
    r.obs = r.obs.filter((o) => o.z > r.dist - 5);
    if (r.gate && r.gate.z - r.dist < 0.5) { const lane = Math.round(r.laneX), ok = lane === r.gate.right; if (ok) { r.mult++; r.rightGates++; r.score += 100 * r.mult; } else { r.missed.push({ q: r.gate.q, a: r.gate.opts[r.gate.right] }); runHit(r); }
      document.getElementById("runq").hidden = true; r.gate = null; r.nextGate = r.dist + 160; r.nextObs = r.dist + 20; }
    const L = document.getElementById("runlives"), M = document.getElementById("runmult"), Sc = document.getElementById("runscore");
    if (L) { L.textContent = "♥".repeat(r.lives) + "♡".repeat(Math.max(0, 3 - r.lives)); M.textContent = "x" + kh(r.mult); Sc.textContent = kh(Math.floor(r.score)) + " · " + T(kh(Math.floor(r.dist)) + " ម", Math.floor(r.dist) + " m"); }
  }
  function runHit(r) { r.lives--; r.hitFlash = 0.4; r.mult = Math.max(1, r.mult - 1); if (r.lives <= 0) endRun(r); }
  function endRun(r) {
    r.over = true; const sc = Math.floor(r.score), m = Math.floor(r.dist), newBest = sc > (stats.bestRunner || 0);
    stats.bestRunner = Math.max(stats.bestRunner || 0, sc); stats.bestRunnerM = Math.max(stats.bestRunnerM || 0, m); stats.runScrolls = (stats.runScrolls || 0) + r.scrolls; saveStats();
    const o = document.getElementById("runover"); o.hidden = false; document.getElementById("runq").hidden = true;
    o.innerHTML = '<div class="card shcard" style="max-width:420px;width:100%"><p class="t-title2 b center">' + (newBest ? T("ពិន្ទុខ្ពស់ថ្មី", "New high score") : T("ចប់ការរត់", "Run over")) + '</p><div class="stats3" style="color:var(--label)"><div><b>' + kh(sc) + "</b><span>" + T("ពិន្ទុ", "Points") + "</span></div><i></i><div><b>" + kh(m) + "</b><span>" + T("ម៉ែត្រ", "Metres") + "</span></div><i></i><div><b>" + kh(r.scrolls) + "</b><span>" + T("ក្រាំង", "Scrolls") + "</span></div></div>" +
      (r.missed.length ? '<p class="t-cap1 b sec">' + T("សំណួរដែលខុស", "Questions you missed") + "</p>" + r.missed.slice(-3).map((x) => '<p class="t-cap1">' + esc(S.lang === "en" && x.q.q_en ? x.q.q_en : x.q.question) + '<br><b style="color:var(--correct)">' + T("ចម្លើយ៖ ", "Answer: ") + esc(x.a) + "</b></p>").join("") : "") +
      '<button class="btn primary press" data-run="start">' + T("លេងម្ដងទៀត", "Play again") + '</button><a class="btn secondary press" href="#/runner">' + T("បិទ", "Close") + "</a></div>";
  }
  function runDraw(g, W, H, r, now) {
    const zi = ((Math.floor(Math.max(0, r.dist) / 600) % 4) + 4) % 4, Z = RZ()[zi], hy = H * 0.38, night = zi === 3;
    let sk = g.createLinearGradient(0, 0, 0, hy); sk.addColorStop(0, Z[1]); sk.addColorStop(1, Z[2]); g.fillStyle = sk; g.fillRect(0, 0, W, hy);
    if (night) { g.fillStyle = "#fff"; for (let i = 0; i < 40; i++) { const x = (i * 97.3) % W, y = (i * 53.7) % (hy * 0.9); g.globalAlpha = 0.5 + 0.5 * Math.sin(now / 500 + i); g.fillRect(x, y, 2, 2); } g.globalAlpha = 1; }
    else { g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(W * 0.8, hy * 0.35, 26, 0, 7); g.fill(); }
    g.fillStyle = Z[3]; g.fillRect(0, hy, W, H - hy);
    const proj = (lane, dz) => { const s = 1 / (1 + dz / 18), cx = W / 2, rw = W * 0.9; return { x: cx + (lane - 1) * (rw / 3) * s, y: hy + (H - hy) * s * 0.95, s }; };
    const near = proj(1, -2), far = proj(1, 400), roadW = (s) => W * 0.9 * s;
    g.fillStyle = Z[4]; g.beginPath(); g.moveTo(W / 2 - roadW(near.s) / 2, H); g.lineTo(W / 2 + roadW(near.s) / 2, H); g.lineTo(W / 2 + 2, hy); g.lineTo(W / 2 - 2, hy); g.fill();
    for (let i = 0; i < 40; i++) { const z0 = Math.floor(r.dist / 6) * 6 + i * 6 - r.dist; if (i % 2) continue; const a = proj(1, z0), b = proj(1, z0 + 6); g.fillStyle = Z[5]; g.beginPath(); g.moveTo(W / 2 - roadW(a.s) / 2, a.y); g.lineTo(W / 2 + roadW(a.s) / 2, a.y); g.lineTo(W / 2 + roadW(b.s) / 2, b.y); g.lineTo(W / 2 - roadW(b.s) / 2, b.y); g.fill(); }
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; [-0.5, 0.5].forEach((o) => { g.beginPath(); g.moveTo(W / 2 + o * roadW(near.s) / 3, H); g.lineTo(W / 2, hy); g.stroke(); });
    const items = r.obs.filter((o) => !o.done || o.k !== "scroll").map((o) => ({ ...o, dz: o.z - r.dist })).filter((o) => o.dz > -2 && o.dz < 140).sort((a, b) => b.dz - a.dz);
    const drawGate = () => { if (!r.gate) return; const dz = r.gate.z - r.dist; if (dz > 140) return; r.gate.opts.forEach((t, i) => { const p = proj(i, dz), lw = (W * 0.9 / 3) * p.s, w = lw * 0.94, sh = lw * 0.62, top = p.y - lw * 1.35;
      g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(p.x - w / 2 + lw * 0.04, top + sh, lw * 0.05, p.y - top - sh); g.fillRect(p.x + w / 2 - lw * 0.09, top + sh, lw * 0.05, p.y - top - sh);
      g.fillStyle = ["#2957BD", "#8C5933", "#218C66"][i]; g.beginPath(); g.roundRect ? g.roundRect(p.x - w / 2, top, w, sh, lw * 0.08) : g.rect(p.x - w / 2, top, w, sh); g.fill();
      const fs = Math.max(8, Math.min(lw * 0.15, 30)); g.fillStyle = "#fff"; g.font = "700 " + fs + "px KohSantepheap, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      const words = t.length > 11 ? [t.slice(0, Math.ceil(t.length / 2)), t.slice(Math.ceil(t.length / 2))] : [t]; words.forEach((wd, k) => g.fillText(wd, p.x, top + sh / 2 + (k - (words.length - 1) / 2) * fs * 1.25, w * 0.92)); }); };
    let gateDrawn = false;
    for (const o of items) { if (r.gate && !gateDrawn && o.dz < r.gate.z - r.dist) { drawGate(); gateDrawn = true; } const p = proj(o.lane, o.dz), u = (W * 0.9 / 3) * p.s * 0.7;
      if (o.k === "scroll") { g.fillStyle = "#F2D38A"; g.fillRect(p.x - u * 0.25, p.y - u * 0.9, u * 0.5, u * 0.35); g.fillStyle = "#B8862E"; g.fillRect(p.x - u * 0.3, p.y - u * 0.92, u * 0.08, u * 0.4); g.fillRect(p.x + u * 0.22, p.y - u * 0.92, u * 0.08, u * 0.4); }
      else if (o.k === "wall") { g.fillStyle = "#A68A6A"; g.fillRect(p.x - u / 2, p.y - u * 1.1, u, u * 1.1); g.strokeStyle = "#7E6448"; g.lineWidth = 2 * p.s; for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(p.x - u / 2, p.y - u * 0.275 * j); g.lineTo(p.x + u / 2, p.y - u * 0.275 * j); g.stroke(); } }
      else if (o.k === "cart") { g.fillStyle = "#8C5933"; g.fillRect(p.x - u / 2, p.y - u * 0.8, u, u * 0.5); g.fillStyle = "#3A2A1A"; g.beginPath(); g.arc(p.x - u * 0.28, p.y - u * 0.18, u * 0.16, 0, 7); g.arc(p.x + u * 0.28, p.y - u * 0.18, u * 0.16, 0, 7); g.fill(); }
      else if (o.k === "rock") { g.fillStyle = "#8A8A8A"; g.beginPath(); g.ellipse(p.x, p.y - u * 0.18, u * 0.4, u * 0.22, 0, 0, 7); g.fill(); }
      else if (o.k === "jar") { g.fillStyle = "#C0663A"; g.beginPath(); g.ellipse(p.x, p.y - u * 0.25, u * 0.22, u * 0.28, 0, 0, 7); g.fill(); g.fillRect(p.x - u * 0.08, p.y - u * 0.6, u * 0.16, u * 0.14); }
      else if (o.k === "beam") { g.fillStyle = "#6B4426"; g.fillRect(p.x - u * 0.55, p.y - u * 1.05, u * 1.1, u * 0.2); g.fillRect(p.x - u * 0.55, p.y - u * 1.05, u * 0.1, u * 1.05); g.fillRect(p.x + u * 0.45, p.y - u * 1.05, u * 0.1, u * 1.05); } }
    if (!gateDrawn) drawGate();
    const pl = proj(r.laneX, 0), u = (W * 0.9 / 3) * pl.s * 0.55, jy = r.jump > 0 ? Math.sin((1 - r.jump / 0.7) * Math.PI) * u * 1.3 : 0, sl = r.slide > 0, legs = Math.sin(now / 70) * u * 0.18;
    g.save(); g.translate(pl.x, pl.y - jy); if (r.hitFlash > 0 && Math.floor(now / 60) % 2) g.globalAlpha = 0.4;
    g.fillStyle = "rgba(0,0,0,.2)"; g.beginPath(); g.ellipse(0, jy, u * 0.4, u * 0.1, 0, 0, 7); g.fill();
    if (sl) { g.fillStyle = "#2E6CC8"; g.fillRect(-u * 0.5, -u * 0.4, u, u * 0.35); g.fillStyle = "#F1EBDD"; g.beginPath(); g.arc(u * 0.55, -u * 0.3, u * 0.17, 0, 7); g.fill(); }
    else { g.strokeStyle = "#7A5236"; g.lineWidth = u * 0.12; g.lineCap = "round"; g.beginPath(); g.moveTo(-u * 0.1, -u * 0.35); g.lineTo(-u * 0.1 + legs, 0); g.moveTo(u * 0.1, -u * 0.35); g.lineTo(u * 0.1 - legs, 0); g.stroke();
      g.fillStyle = "#2E6CC8"; g.beginPath(); g.moveTo(-u * 0.3, -u * 0.3); g.lineTo(u * 0.3, -u * 0.3); g.lineTo(u * 0.22, -u * 1.05); g.lineTo(-u * 0.22, -u * 1.05); g.fill(); g.fillStyle = "#E8B23A"; g.fillRect(-u * 0.26, -u * 0.62, u * 0.52, u * 0.08);
      g.fillStyle = "#C48A5E"; g.beginPath(); g.arc(0, -u * 1.22, u * 0.19, 0, 7); g.fill(); g.fillStyle = "#F1EBDD"; g.beginPath(); g.arc(0, -u * 1.27, u * 0.2, Math.PI, 0); g.fill(); g.fillRect(-u * 0.2, -u * 1.28, u * 0.08, u * 0.3); }
    g.restore();
    g.fillStyle = "rgba(0,0,0,.35)"; g.font = "600 13px KohSantepheap, system-ui, sans-serif"; g.textAlign = "left"; g.fillText(Z[0], 12, H - 14);
    if (r.paused && !r.over) { g.fillStyle = "rgba(0,0,0,.45)"; g.fillRect(0, 0, W, H); g.fillStyle = "#fff"; g.font = "700 28px KohSantepheap, system-ui, sans-serif"; g.textAlign = "center"; g.fillText(T("ផ្អាក", "Paused"), W / 2, H / 2); }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-run]"); if (!b) return;
    if (b.dataset.run === "start") { if (location.hash !== "#/runner/play") location.hash = "#/runner/play"; else runnerStart(); }
    if (b.dataset.run === "pause" && RUN) RUN.paused = !RUN.paused;
  });

  // ---------- Block Island (BlockLevels.swift + BlockBible.swift as a 2D block platform game) ----------
  const BI_THEME = [["#5C9EF5", "#DDEFFF", "#6FAF4E", "#8B5E3C", "#5E9460", 0], ["#6AAEF0", "#E8F4FF", "#7DB35A", "#8B6A45", "#3F7FB8", 1], ["#8FB8E8", "#F2F2F0", "#9AA3AD", "#6B7280", "#4A6E8F", 0], ["#F2A66B", "#FCE3C2", "#B8A17E", "#8C7558", "#5E8FA8", 2],
    ["#8FD1F5", "#FFFFFF", "#F2F2F2", "#C9D6E3", "#6FB3E6", 2], ["#7CC0F0", "#E6F6FF", "#73B84C", "#80593A", "#4A86B8", 0], ["#3B4A5C", "#7A8795", "#5E8C45", "#5C4532", "#3C5F7A", 0], ["#F5B56B", "#FFE9C7", "#E3C27A", "#B89255", "#C9A35F", 0],
    ["#6EB4E8", "#E2F2FF", "#D9C08A", "#A8895A", "#2F6FB0", 1], ["#D98A5E", "#F7D3B0", "#A6855F", "#7A5E40", "#8A6E4E", 2], ["#78B9EB", "#E4F4FF", "#86B85E", "#7A5A3A", "#3A84B8", 1], ["#E8A56B", "#FBE0C0", "#C9A574", "#9C7A50", "#8A6E4E", 2],
    ["#E9B37A", "#FBE6C8", "#CDAE7A", "#A07D50", "#8A6E4E", 0], ["#79BDEB", "#E9F7FF", "#D8C28E", "#A88B5E", "#3B8CC4", 1], ["#4A5A6E", "#8E9AA8", "#8A7A62", "#5E5040", "#2E4F6E", 1], ["#86C2EE", "#F1F8FF", "#D9C9A6", "#B09A72", "#5E8FA8", 0]];
  const BI_ITEM = { scroll: ["#F2D38A", T("ក្រាំង", "scrolls")], animal: ["#C98A4E", T("សត្វ", "animals")], manna: ["#FFF6DE", T("នំម៉ាណា", "manna")], stone: ["#9AA0A6", T("ថ្ម", "stones")], fish: ["#5EA8D9", T("ត្រី", "fish")] };
  let BI = null, BI_LEVELS = null;
  const biStars = () => store.get("biStars", {});
  const mulberry = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  async function blockHub() {
    BI_LEVELS = BI_LEVELS || (await data("block_levels"));
    const st = biStars(), earned = Object.values(st).reduce((s, x) => s + x, 0), next = BI_LEVELS.find((l) => !st[l.id]);
    page('<div class="stack12">' + finBack("#/games", T("កោះប្លុក", "Block Island")) + '<div class="bihero"><p class="t-title2 b">' + T("កោះប្លុក", "Block Island") + '</p><p class="t-sub" style="opacity:.9">' + T("ដំណើរផ្សងព្រេងព្រះគម្ពីរ" + NB + "· សម្រាប់គ្រប់វ័យ", "Bible adventures" + NB + "· For all ages") + '</p><span class="t-cap1 sb" style="background:rgba(255,255,255,.2);border-radius:999px;padding:4px 10px;align-self:flex-start">★ ' + T("ផ្កាយ " + kh(earned) + " ក្នុង " + kh(BI_LEVELS.length * 3), earned + " of " + BI_LEVELS.length * 3 + NB + "stars") + "</span></div>" +
      sectionTitle(T("ជ្រើសកម្រិត", "Choose a level")) + '<div class="m1grid">' + BI_LEVELS.map((l, i) => { const s = st[l.id] || 0, open = i === 0 || st[BI_LEVELS[i - 1].id] || s, isNext = next && next.id === l.id, c = BI_THEME[l.id][0];
        return '<a class="m1tile press' + (isNext ? " next" : "") + (open ? "" : " locked") + '" style="--c:' + c + (s || isNext ? ";border-color:" + c : "") + '" href="' + (open ? "#/block/" + l.id : "#/block") + '">' + (isNext ? '<span class="m1next">' + T("ថ្មី", "New") + "</span>" : "") + '<span class="row"><span class="m1ic">' + (open ? kh(i + 1) : icon("lock")) + '</span><span class="grow"></span></span><span class="t-sub b">' + esc(T(l.km, l.en)) + '</span><span class="m1stars">' + [0, 1, 2].map((k) => '<i class="' + (k < s ? "on" : "") + '">★</i>').join("") + "</span></a>"; }).join("") + "</div></div>", null);
  }
  async function blockStory(id) {
    BI_LEVELS = BI_LEVELS || (await data("block_levels")); const l = BI_LEVELS.find((x) => x.id === Number(id)); if (!l) { location.hash = "#/block"; return; }
    page('<div class="stack12">' + finBack("#/block", T("កម្រិត " + kh(l.id + 1), "Level " + (l.id + 1))) + '<div class="card shcard" style="border-top:6px solid ' + BI_THEME[l.id][0] + '"><p class="t-title2 b">' + esc(T(l.km, l.en)) + '</p><p class="ptext2" style="font-size:18px">' + esc(T(l.storyKm, l.storyEn)) + '</p><p class="t-headline brandc">' + icon("flagChecker") + " " + esc(T(l.taskKm, l.taskEn)) + "</p></div>" +
      '<a class="btn primary press" href="#/block/' + l.id + '/play">' + icon("play") + T("ចាប់ផ្ដើម", "Start") + '</a><p class="t-cap1 sec center">' + T("← → ដើរ" + NB + "· ↑ ឬ Space លោត" + NB + "· លើទូរស័ព្ទ ប្រើប៊ូតុងលើអេក្រង់", "← → walk" + NB + "· ↑ or Space jump" + NB + "· On a phone, use the buttons on screen") + "</p></div>", null);
  }
  function biBuild(l) {
    const rnd = mulberry(1000 + l.id * 7919), th = BI_THEME[l.id], climb = th[5] === 2, water = th[5] === 1, q = l.quest[0], arg = l.quest[1] || "";
    const W = q === "laps" ? 46 : climb ? 70 : 110, H = 18, tiles = Array.from({ length: H }, () => new Array(W).fill(0)), items = [];
    let gy = 12, x = 0;
    const col = (xx, top) => { for (let y = top; y < H; y++) tiles[y][xx] = y === top ? 1 : 2; };
    while (x < W) {
      if (q === "laps" || x < 6 || x > W - 8) { col(x, gy); x++; continue; }
      const r = rnd();
      if (climb && r < 0.5) { gy = Math.max(4, gy - 1); const len = 2 + Math.floor(rnd() * 3); for (let k = 0; k < len && x < W - 8; k++) col(x++, gy); continue; }
      if (r < 0.22) { const gap = 2 + Math.floor(rnd() * 2); x += gap; for (let k = 0; k < 4 && x < W; k++) col(x++, gy); continue; }
      if (r < 0.4) { const py = gy - 2 - Math.floor(rnd() * 2), len = 3 + Math.floor(rnd() * 3); for (let k = 0; k < len && x + k < W; k++) tiles[py][x + k] = 3; for (let k = 0; k < len && x < W - 8; k++) col(x++, gy); continue; }
      if (!climb && r < 0.55) gy = Math.min(14, Math.max(8, gy + (rnd() < 0.5 ? -1 : 1)));
      col(x++, gy);
    }
    const need = q === "collect" ? Number((l.taskEn.match(/\d+/) || [3])[0]) : 0, kind = q === "collect" ? arg.replace(".", "") : null;
    if (need) { const spots = []; for (let xx = 8; xx < W - 10; xx++) { for (let y = 2; y < H; y++) if (tiles[y][xx]) { if (y > 2) spots.push([xx, y - 1]); break; } } for (let k = 0; k < need; k++) { const s = spots[Math.floor((k + 0.5) * spots.length / need)]; items.push({ x: s[0], y: s[1], got: false }); } }
    let fy = 0; for (let y = 0; y < H; y++) if (tiles[y][W - 4]) { fy = y; break; }
    return { W, H, tiles, items, kind, need, goal: { x: W - 4, y: fy - 1 }, water, timed: q === "timed" ? Number(arg) : 0, laps: q === "laps" ? Number(arg) : 0, start: { x: 2.5, y: tiles.findIndex((row) => row[2] > 0) } };
  }
  async function blockPlay(id) {
    BI_LEVELS = BI_LEVELS || (await data("block_levels")); const l = BI_LEVELS.find((x) => x.id === Number(id)); if (!l) { location.hash = "#/block"; return; }
    document.body.classList.add("no-tabs");
    $app.innerHTML = '<div class="runwrap"><canvas id="bicv"></canvas><div class="runhud"><a class="hbtn" href="#/block/' + l.id + '" aria-label="' + T("បិទ", "Close") + '">' + icon("x") + '</a><span class="runpill" id="bitask"></span><span class="grow"></span><span class="runpill" id="bitime"></span></div>' +
      '<div class="bipad"><button data-bi="L" aria-label="' + T("ឆ្វេង", "Left") + '">◀</button><button data-bi="R" aria-label="' + T("ស្ដាំ", "Right") + '">▶</button><span class="grow"></span><button data-bi="J" class="bij" aria-label="' + T("លោត", "Jump") + '">▲</button></div><div class="runover" id="biover" hidden></div></div>';
    const cv = document.getElementById("bicv"), g = cv.getContext("2d"), lv = biBuild(l), th = BI_THEME[l.id];
    const st = { x: lv.start.x, y: lv.start.y, vx: 0, vy: 0, on: false, face: 1, coy: 0, keys: {}, t: 0, done: false, lap: 0, side: 0, check: { ...lv.start }, last: performance.now() };
    BI = st;
    const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = r.width * d; cv.height = r.height * d; g.setTransform(d, 0, 0, d, 0, 0); }; fit(); addEventListener("resize", fit);
    const kd = (e, v) => { const m = { ArrowLeft: "L", ArrowRight: "R", ArrowUp: "J", " ": "J", a: "L", d: "R", w: "J" }[e.key]; if (m) { st.keys[m] = v; e.preventDefault(); } };
    const down = (e) => kd(e, true), up = (e) => kd(e, false); addEventListener("keydown", down); addEventListener("keyup", up);
    document.querySelectorAll("[data-bi]").forEach((b) => { const k = b.dataset.bi; const on = (e) => { e.preventDefault(); st.keys[k] = true; }, off = (e) => { e.preventDefault(); st.keys[k] = false; }; b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off); });
    const solid = (tx, ty) => tx < 0 || (ty >= 0 && ty < lv.H && tx < lv.W && lv.tiles[ty][tx] > 0);
    const task = () => { const el = document.getElementById("bitask"); if (!el) return; el.textContent = lv.need ? kh(lv.items.filter((i) => i.got).length) + " / " + kh(lv.need) + " " + BI_ITEM[lv.kind][1] : lv.laps ? T("ជុំ " + kh(st.lap) + " / " + kh(lv.laps), "Lap " + st.lap + " / " + lv.laps) : T(l.km, l.en); };
    task();
    const physics = (dt) => {
      const acc = 45, maxv = 5.6, ax = (st.keys.R ? 1 : 0) - (st.keys.L ? 1 : 0); if (ax) st.face = ax;
      st.vx += ax * acc * dt; if (!ax) st.vx *= Math.pow(0.0005, dt); st.vx = Math.max(-maxv, Math.min(maxv, st.vx));
      st.coy = st.on ? 0.1 : st.coy - dt; if (st.keys.J && st.coy > 0) { st.vy = -15.5; st.coy = 0; st.keys.J = false; } st.vy = Math.min(20, st.vy + 34 * dt);
      const hw = 0.3, hh = 0.9;
      st.x += st.vx * dt; for (const yy of [st.y - hh + 0.05, st.y - 0.05]) { if (st.vx > 0 && solid(Math.floor(st.x + hw), Math.floor(yy))) { st.x = Math.floor(st.x + hw) - hw - 0.001; st.vx = 0; } if (st.vx < 0 && solid(Math.floor(st.x - hw), Math.floor(yy))) { st.x = Math.floor(st.x - hw) + 1 + hw + 0.001; st.vx = 0; } }
      st.y += st.vy * dt; st.on = false;
      if (st.vy >= 0 && (solid(Math.floor(st.x - hw + 0.02), Math.floor(st.y)) || solid(Math.floor(st.x + hw - 0.02), Math.floor(st.y)))) { st.y = Math.floor(st.y); st.vy = 0; st.on = true; if (Math.floor(st.x) % 12 === 0) st.check = { x: Math.floor(st.x) + 0.5, y: st.y }; }
      if (st.vy < 0 && (solid(Math.floor(st.x - hw + 0.02), Math.floor(st.y - hh)) || solid(Math.floor(st.x + hw - 0.02), Math.floor(st.y - hh)))) { st.y = Math.floor(st.y - hh) + 1 + hh; st.vy = 0; }
      if (st.y > lv.H + 1) { st.x = st.check.x; st.y = st.check.y - 0.5; st.vx = st.vy = 0; }
      st.x = Math.min(lv.W - 0.5, st.x);
      for (const it of lv.items) if (!it.got && Math.abs(it.x + 0.5 - st.x) < 0.7 && Math.abs(it.y + 0.5 - (st.y - 0.5)) < 0.9) { it.got = true; task(); }
      if (lv.laps) { if (st.side !== 1 && st.x > lv.W - 5) { st.side = 1; st.lap++; task(); } else if (st.side !== -1 && st.x < 4 && st.lap > 0) { st.side = -1; } }
      const ready = (!lv.need || lv.items.every((i) => i.got)) && (!lv.laps || st.lap >= lv.laps);
      if (ready && Math.abs(st.x - (lv.goal.x + 0.5)) < 1 && st.y <= lv.goal.y + 1.5) finish(true);
      if (lv.timed && st.t > lv.timed) finish(false);
    };
    const finish = (ok) => {
      if (st.done) return; st.done = true; const par = lv.timed ? lv.timed * 0.6 : lv.W * 0.32 + lv.need * 3 + lv.laps * 9, stars = !ok ? 0 : st.t <= par ? 3 : st.t <= par * 1.6 ? 2 : 1;
      if (ok) { const s = biStars(); s[l.id] = Math.max(s[l.id] || 0, stars); store.set("biStars", s); }
      const nx = BI_LEVELS.find((x) => x.id === l.id + 1), o = document.getElementById("biover"); o.hidden = false;
      o.innerHTML = '<div class="card shcard" style="max-width:440px;width:100%;text-align:center;align-items:center">' + (ok ? '<div class="m1big">' + [0, 1, 2].map((k) => '<i class="' + (k < stars ? "on" : "") + '">★</i>').join("") + '</div><p class="t-title2 b">' + esc(T(l.goalKm, l.goalEn)) + '</p><p class="t-cap1 sec">' + clock(st.t) + '</p><p class="ptext2" style="font-size:16px;white-space:pre-line">' + esc(T(l.verseKm, l.verseEn)) + "</p>" : '<p class="t-title2 b">' + T("អស់ពេលហើយ", "Time’s up") + '</p><p class="t-sub sec">' + esc(T(l.taskKm, l.taskEn)) + "</p>") +
        '<button class="btn ' + (ok ? "secondary" : "primary") + ' press" data-bi-again="' + l.id + '">' + T("លេងម្ដងទៀត", "Play again") + "</button>" + (ok && nx ? '<a class="btn primary press" href="#/block/' + nx.id + '">' + T("កម្រិតបន្ទាប់", "Next level") + "</a>" : "") + '<a class="btn secondary press" href="#/block">' + T("ជ្រើសកម្រិត", "Choose a level") + "</a></div>";
    };
    const draw = () => {
      const Wc = cv.clientWidth, Hc = cv.clientHeight, ts = Math.max(24, Math.min(48, Hc / 13)), camX = Math.max(0, Math.min(lv.W * ts - Wc, st.x * ts - Wc * 0.4)), camY = Math.max(0, Math.min(lv.H * ts - Hc, (st.y - 6) * ts));
      const sk = g.createLinearGradient(0, 0, 0, Hc); sk.addColorStop(0, th[0]); sk.addColorStop(1, th[1]); g.fillStyle = sk; g.fillRect(0, 0, Wc, Hc);
      if (l.id === 4) { ["#E64040", "#F28033", "#F2C619", "#33B34D", "#3380E6", "#7A4DC9"].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.arc(Wc * 0.6 - camX * 0.1, Hc * 0.9, Hc * 0.6 - i * 8, Math.PI, 0); g.stroke(); }); }
      g.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 6; i++) { const cx = ((i * 260 - camX * 0.3) % (Wc + 300) + Wc + 300) % (Wc + 300) - 150, cy = 40 + (i * 53) % 120; g.fillRect(cx, cy, 90, 22); g.fillRect(cx + 20, cy - 14, 50, 16); }
      if (lv.water) { g.fillStyle = th[4]; g.fillRect(0, 15.6 * ts - camY, Wc, Hc); }
      const x0 = Math.floor(camX / ts), x1 = Math.ceil((camX + Wc) / ts);
      for (let y = 0; y < lv.H; y++) for (let xx = x0; xx <= x1 && xx < lv.W; xx++) { const t = lv.tiles[y][xx]; if (!t) continue; const px = xx * ts - camX, py = y * ts - camY;
        g.fillStyle = t === 1 ? th[2] : t === 3 ? th[2] : th[3]; g.fillRect(px, py, ts + 0.5, ts + 0.5); if (t === 1 || t === 3) { g.fillStyle = th[3]; g.fillRect(px, py + ts * 0.32, ts + 0.5, ts * 0.68 + 0.5); g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(px, py, ts, ts * 0.1); } g.strokeStyle = "rgba(0,0,0,.08)"; g.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1); }
      for (const it of lv.items) { if (it.got) continue; const px = it.x * ts - camX + ts * 0.2, py = it.y * ts - camY + ts * 0.25 + Math.sin(st.t * 4 + it.x) * 3; g.fillStyle = BI_ITEM[lv.kind][0]; g.fillRect(px, py, ts * 0.6, ts * 0.5); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 2; g.strokeRect(px, py, ts * 0.6, ts * 0.5); }
      const gx = lv.goal.x * ts - camX, gyy = (lv.goal.y + 1) * ts - camY, ready = (!lv.need || lv.items.every((i) => i.got)) && (!lv.laps || st.lap >= lv.laps);
      g.fillStyle = "#6B4426"; g.fillRect(gx + ts * 0.45, gyy - ts * 2.6, ts * 0.1, ts * 2.6); g.fillStyle = ready ? "#F2B819" : "#B0B0B0"; g.beginPath(); g.moveTo(gx + ts * 0.55, gyy - ts * 2.6); g.lineTo(gx + ts * 1.4, gyy - ts * 2.25); g.lineTo(gx + ts * 0.55, gyy - ts * 1.9); g.fill();
      if (lv.laps) { g.fillStyle = "#B89A6A"; g.fillRect((lv.W / 2 - 4) * ts - camX, 6 * ts - camY, 8 * ts, 6 * ts); g.fillStyle = "#8C7350"; for (let k = 0; k < 8; k += 2) g.fillRect((lv.W / 2 - 4 + k) * ts - camX, 5.4 * ts - camY, ts, ts * 0.6); }
      const px = st.x * ts - camX, py = st.y * ts - camY, u = ts, step = st.on && Math.abs(st.vx) > 0.5 ? Math.sin(st.t * 18) * u * 0.12 : 0;
      g.fillStyle = "#7A5236"; g.fillRect(px - u * 0.2 + step, py - u * 0.32, u * 0.14, u * 0.32); g.fillRect(px + u * 0.06 - step, py - u * 0.32, u * 0.14, u * 0.32);
      g.fillStyle = "#2E6CC8"; g.fillRect(px - u * 0.28, py - u * 0.85, u * 0.56, u * 0.56); g.fillStyle = "#E8B23A"; g.fillRect(px - u * 0.28, py - u * 0.55, u * 0.56, u * 0.07);
      g.fillStyle = "#C48A5E"; g.fillRect(px - u * 0.2, py - u * 1.2, u * 0.4, u * 0.36); g.fillStyle = "#3A2A1A"; g.fillRect(px - u * 0.22, py - u * 1.26, u * 0.44, u * 0.12); g.fillRect(px + st.face * u * 0.06 - u * 0.03, py - u * 1.06, u * 0.06, u * 0.06);
      const tm = document.getElementById("bitime"); if (tm) tm.textContent = lv.timed ? clock(Math.max(0, lv.timed - st.t)) : clock(st.t);
    };
    const loop = (now) => { if (BI !== st || !document.getElementById("bicv")) { removeEventListener("keydown", down); removeEventListener("keyup", up); removeEventListener("resize", fit); return; } const dt = Math.max(0, Math.min(0.04, (now - st.last) / 1000)); st.last = now; if (!st.done) { st.t += dt; physics(dt); } draw(); requestAnimationFrame(loop); };
    if (location.hostname === "localhost") window.__biTest = (fn) => fn(st, lv, physics);
    requestAnimationFrame(loop);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-bi-again]"); if (b) blockPlay(b.dataset.biAgain); });

  // ---------- Chats (Chat.swift + ChatStore.swift: private 1:1 chats, same Firestore as the iPhone app) ----------
  const chatId = (a, b) => [a, b].sort().join("_");
  let CHAT_POLL = null;
  async function chatsPage() {
    clearInterval(CHAT_POLL);
    page('<div class="stack12">' + finBack("#/community", T("ការជជែក", "Chats")) + '<div id="chats"><div class="card fempty"><p class="t-sub sec">' + T("កំពុងផ្ទុក…", "Loading…") + "</p></div></div>" +
      '<p class="t-cap1 sec center">' + T("ចុចរូប ឬឈ្មោះមនុស្សក្នុងសហគមន៍ ដើម្បីផ្ញើសារ។", "Tap a person’s photo or name in Community to send a message.") + "</p></div>", null);
    const me = myUid(); let list = [];
    try { const r = await fsReq(":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "chats" }], where: { fieldFilter: { field: { fieldPath: "members" }, op: "ARRAY_CONTAINS", value: { stringValue: me } } }, limit: 200 } });
      list = r.filter((x) => x.document).map((x) => fdoc(x.document)).filter((c) => c.lastBy);
      try { const g = await fsReq(":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "groupChats" }], where: { fieldFilter: { field: { fieldPath: "members" }, op: "ARRAY_CONTAINS", value: { stringValue: me } } }, limit: 100 } }); list = list.concat(g.filter((x) => x.document).map((x) => ({ ...fdoc(x.document), group: true }))); } catch (e) {}
      list.sort((a, z) => String(z.updated || "").localeCompare(String(a.updated || "")));
      await loadProfiles(list.map((c) => (c.members || []).find((m) => m !== me) || me));
    } catch (e) { const b = document.getElementById("chats"); if (b) b.innerHTML = '<div class="card fempty"><p class="t-sub b">' + T("មិនអាចផ្ទុកការជជែកបានទេ", "Couldn’t load chats") + '</p><p class="t-cap1 sec">' + T("សូមពិនិត្យអ៊ីនធឺណិត ហើយសាកម្ដងទៀត។", "Check your internet connection and try again.") + "</p></div>"; return; }
    const box = document.getElementById("chats"); if (!box) return;
    box.innerHTML = list.length ? '<div class="group" style="--div:72px">' + list.map((c) => { if (c.group) { const unread = c.lastBy && c.lastBy !== me && (!(c.seen || {})[me] || (c.seen || {})[me] < c.updated);
        return '<a class="entry press" href="#/group/' + c.id + '"><span class="cav" style="width:48px;height:48px">' + icon("people") + '</span><span class="grow" style="min-width:0"><span class="tt" style="display:block">' + esc(c.name || T("ក្រុម", "Group")) + '</span><span class="ss ell" style="' + (unread ? "color:var(--label);font-weight:700" : "") + '">' + (c.lastBy ? (c.lastBy === me ? T("អ្នក៖ ", "You: ") : esc(((c.names || {})[c.lastBy] || "") + ": ")) : "") + esc(c.last || T("សមាជិក " + kh((c.members || []).length), (c.members || []).length + " members")) + '</span></span><span class="t-cap2 sec">' + (c.updated ? ago(c.updated) : "") + "</span>" + (unread ? '<span class="udot"></span>' : "") + "</a>"; }
      const other = (c.members || []).find((m) => m !== me) || me, name = other === me ? T("សារដែលបានរក្សាទុក", "Saved Messages") : (PROFILES[other] || {}).name || (c.names || {})[other] || T("សមាជិក", "Member"), unread = c.lastBy !== me && (!(c.seen || {})[me] || (c.seen || {})[me] < c.updated);
      return '<a class="entry press" href="#/chat/' + other + '">' + cavatar(other, name, 48) + '<span class="grow" style="min-width:0"><span class="tt' + (unread ? "" : "") + '" style="display:block">' + esc(name) + '</span><span class="ss ell" style="' + (unread ? "color:var(--label);font-weight:700" : "") + '">' + (c.lastBy === me ? T("អ្នក៖ ", "You: ") : "") + esc(c.last || "") + '</span></span><span class="t-cap2 sec">' + (c.updated ? ago(c.updated) : "") + "</span>" + (unread ? '<span class="udot"></span>' : "") + "</a>"; }).join("") + "</div>"
      : '<div class="card soon">' + tileHTML("qBubble", "var(--brand-color)", 52) + '<p class="t-headline">' + T("មិនទាន់មានការជជែកនៅឡើយទេ", "No chats yet") + "</p></div>";
  }
  async function chatPage(other, gid) {
    clearInterval(CHAT_POLL);
    const me = myUid(), cid = gid || chatId(me, other), path = (gid ? "/groupChats/" : "/chats/") + cid; await myName();
    let grp = null; if (gid) { try { grp = fdoc(await fsReq(path)); } catch (e) { page('<div class="stack12">' + finBack("#/chats", T("ក្រុម", "Group")) + '<div class="card fempty"><p class="t-sub b">' + T("មិនអាចបើកក្រុមនេះបានទេ", "Couldn’t open this group") + "</p></div></div>", null); return; } } else await loadProfiles([other, me]);
    const name = gid ? grp.name || T("ក្រុម", "Group") : other === me ? T("សារដែលបានរក្សាទុក", "Saved Messages") : (PROFILES[other] || {}).name || T("សមាជិក", "Member");
    page('<div class="chatwrap">' + finBack("#/chats", esc(name), gid ? '<span class="t-cap1 sec">' + T("សមាជិក " + kh((grp.members || []).length), (grp.members || []).length + " members") + "</span>" : '<a href="#/person/' + other + '" aria-label="' + T("ប្រវត្តិរូប", "Profile") + '">' + cavatar(other, name, 40) + "</a>") + '<div id="msgs" class="msgs" aria-live="polite"><p class="t-sub sec center">' + T("កំពុងផ្ទុកសារ", "Loading messages") + '</p></div>' +
      '<div class="chatbar"><textarea class="fadd grow" rows="1" maxlength="2000" data-chat-text placeholder="' + T("សរសេរសារ…", "Write a message…") + '"></textarea><button class="pill fsave press" style="min-height:44px" data-chat-send="' + (gid ? "g:" + gid : other) + '">' + T("ផ្ញើ", "Send") + "</button></div></div>", null);
    let lastKey = "";
    const load = async (seen) => {
      try { const r = await fsReq(path + ":runQuery", "POST", { structuredQuery: { select: { fields: ["author", "text", "created", "photo", "replyText", "verse", "edited", "hasVoice"].map((f) => ({ fieldPath: f })) }, from: [{ collectionId: "messages" }], orderBy: [{ field: { fieldPath: "created" }, direction: "DESCENDING" }], limit: 60 } });
        const ms = r.filter((x) => x.document).map((x) => fdoc(x.document)).reverse(), key = ms.map((m) => m.id).join(); const box = document.getElementById("msgs"); if (!box) { clearInterval(CHAT_POLL); return; }
        if (key !== lastKey) { lastKey = key; let day = "";
          box.innerHTML = ms.length ? ms.map((m) => { const d = (m.created || "").slice(0, 10), sep = d && d !== day ? '<p class="t-cap2 sec center msgday">' + ytDate(m.created) + "</p>" : ""; day = d || day; return sep + '<div class="msg ' + (m.author === me ? "me" : "them") + '">' + (gid && m.author !== me ? '<span class="t-cap2 b" style="color:var(--brand-color)">' + esc((grp.names || {})[m.author] || T("សមាជិក", "Member")) + "</span>" : "") + (m.photo ? '<img src="data:image/jpeg;base64,' + m.photo + '" alt="' + T("រូបថត", "Photo") + '">' : "") + (m.replyText ? '<span class="mreply">' + esc(m.replyText) + "</span>" : "") + (m.text ? '<span class="mtext">' + esc(m.text) + "</span>" : m.hasVoice ? '<span class="mtext">' + icon("speaker") + " " + T("សារជាសំឡេង (បើកក្នុង iPhone)", "Voice message (open on iPhone)") + "</span>" : "") + '<span class="mtime">' + (m.created ? new Date(m.created).toLocaleTimeString(S.lang === "km" ? "km-KH" : "en-GB", { hour: "2-digit", minute: "2-digit" }) : "") + (m.edited ? T(" · បានកែ", " · edited") : "") + "</span></div>"; }).join("")
            : '<p class="t-sub sec center">' + T("ផ្ញើសារដំបូង", "Send the first message") + "</p>"; box.scrollTop = box.scrollHeight; }
        if (seen && ms.length && ms[ms.length - 1].author !== me) fsReq(":commit", "POST", { writes: [{ transform: { document: FS_BASE + path, fieldTransforms: [{ fieldPath: "seen.`" + me + "`", setToServerValue: "REQUEST_TIME" }] }, currentDocument: { exists: true } }] }).catch(() => {});
      } catch (e) { const box = document.getElementById("msgs"); if (box && !lastKey) box.innerHTML = '<p class="t-sub sec center">' + T("ផ្ញើសារដំបូង", "Send the first message") + "</p>"; }
    };
    await load(true); CHAT_POLL = setInterval(() => { if (!document.getElementById("msgs")) return clearInterval(CHAT_POLL); if (!document.hidden) load(true); }, 6000);
    $app.dataset.chatLoad = "1"; window.__chatReload = () => load(true);
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-chat-send]"); if (!b) return;
    const ta = document.querySelector("[data-chat-text]"), text = ta.value.trim(); if (!text) return;
    const meG = myUid(); if (b.dataset.chatSend.startsWith("g:")) { const gid = b.dataset.chatSend.slice(2); b.disabled = true;
      try { await fsReq(":commit", "POST", { writes: [
          { update: { name: FS_BASE + "/groupChats/" + gid, fields: { last: { stringValue: text.slice(0, 140) }, lastBy: { stringValue: meG } } }, updateMask: { fieldPaths: ["last", "lastBy"] }, updateTransforms: [{ fieldPath: "updated", setToServerValue: "REQUEST_TIME" }, { fieldPath: "seen.`" + meG + "`", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: true } },
          { update: { name: FS_BASE + "/groupChats/" + gid + "/messages/" + newId(), fields: { author: { stringValue: meG }, text: { stringValue: text } } }, updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] });
        ta.value = ""; if (window.__chatReload) window.__chatReload(); } catch (err) { alert(T("មិនអាចផ្ញើបានទេ។ សូមព្យាយាមម្ដងទៀត។", "Couldn’t send. Please try again.")); }
      b.disabled = false; ta.focus(); return; }
    const me = meG, other = b.dataset.chatSend, cid = chatId(me, other), names = { [me]: { stringValue: await myName() } }; if (other !== me) names[other] = { stringValue: (PROFILES[other] || {}).name || "" };
    b.disabled = true;
    try { await fsReq(":commit", "POST", { writes: [
        { update: { name: FS_BASE + "/chats/" + cid, fields: { members: { arrayValue: { values: [me, other].sort().map((x) => ({ stringValue: x })) } }, names: { mapValue: { fields: names } }, last: { stringValue: text.slice(0, 140) }, lastBy: { stringValue: me } } }, updateMask: { fieldPaths: ["members", "names", "last", "lastBy", "lastExpires"] }, updateTransforms: [{ fieldPath: "updated", setToServerValue: "REQUEST_TIME" }, { fieldPath: "seen.`" + me + "`", setToServerValue: "REQUEST_TIME" }] },
        { update: { name: FS_BASE + "/chats/" + cid + "/messages/" + newId(), fields: { author: { stringValue: me }, text: { stringValue: text } } }, updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] });
      ta.value = ""; if (window.__chatReload) window.__chatReload();
    } catch (err) { alert(T("មិនអាចផ្ញើបានទេ។ សូមព្យាយាមម្ដងទៀត។", "Couldn’t send. Please try again.")); }
    b.disabled = false; ta.focus();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && e.target.matches("[data-chat-text]")) { e.preventDefault(); const b = document.querySelector("[data-chat-send]"); if (b) b.click(); } });

  // ---------- Church groups (CommunityGroups.swift: communities with channels, same Firestore as the iPhone app) ----------
  let CG_MINE = {};
  async function cgroupsPage() {
    page('<div class="stack12">' + finBack("#/community", T("ក្រុមព្រះវិហារ", "Church groups")) + '<div id="cgs"><div class="card fempty"><p class="t-sub sec">' + T("កំពុងផ្ទុក…", "Loading…") + "</p></div></div></div>", null);
    const me = myUid(); let list = [];
    try { const r = await fsReq(":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "communities" }], where: { fieldFilter: { field: { fieldPath: "visibility" }, op: "IN", value: { arrayValue: { values: [{ stringValue: "public" }, { stringValue: "private" }] } } } }, limit: 100 } });
      list = r.filter((x) => x.document).map((x) => fdoc(x.document));
      if (list.length) { const m = await fsReq(":batchGet", "POST", { documents: list.map((g) => FS_BASE + "/communities/" + g.id + "/members/" + me) }); m.forEach((x) => { if (x.found) { const cid = x.found.name.split("/communities/")[1].split("/")[0]; CG_MINE[cid] = fdoc(x.found); } }); }
    } catch (e) { const b = document.getElementById("cgs"); if (b) b.innerHTML = '<div class="card fempty"><p class="t-sub b">' + T("មិនអាចផ្ទុកក្រុមបានទេ", "Couldn’t load groups") + '</p><p class="t-cap1 sec">' + T("សូមពិនិត្យអ៊ីនធឺណិត ហើយសាកម្ដងទៀត។", "Check your internet connection and try again.") + "</p></div>"; return; }
    const row = (g) => { const m = CG_MINE[g.id]; return '<a class="entry press" href="#/cgroup/' + g.id + '">' + (g.photo ? '<img class="cav" style="width:48px;height:48px;border-radius:14px" src="data:image/jpeg;base64,' + g.photo + '" alt="">' : '<span class="cav" style="width:48px;height:48px;border-radius:14px">' + icon("people") + "</span>") + '<span class="grow" style="min-width:0"><span class="tt" style="display:block">' + esc(g.name) + '</span><span class="ss ell">' + T("សមាជិក " + kh(g.members || 0), (g.members || 0) + " members") + (g.visibility === "private" ? NB + "· " + T("ឯកជន", "Private") : "") + (m && m.status === "pending" ? NB + "· " + T("កំពុងរង់ចាំ", "Requested") : "") + "</span></span>" + icon("chev", "chev") + "</a>"; };
    const mine = list.filter((g) => CG_MINE[g.id] && CG_MINE[g.id].status === "member"), others = list.filter((g) => !(CG_MINE[g.id] && CG_MINE[g.id].status === "member"));
    const b = document.getElementById("cgs"); if (!b) return;
    b.innerHTML = '<div class="stack12">' + (mine.length ? sectionTitle(T("ក្រុមរបស់ខ្ញុំ", "Your groups")) + '<div class="group" style="--div:72px">' + mine.map(row).join("") + "</div>" : "") + sectionTitle(T("ក្រុមដែលអ្នកអាចចូលរួម", "Groups you can join")) + (others.length ? '<div class="group" style="--div:72px">' + others.map(row).join("") + "</div>" : '<p class="t-sub sec">' + T("មិនទាន់មានក្រុមនៅឡើយទេ", "No groups yet") + "</p>") +
      '<p class="t-cap1 sec">' + T("បង្កើតក្រុមថ្មី ឬចូលដោយលេខកូដ នៅក្នុងកម្មវិធី iPhone។", "To start a new group or join with a code, use the iPhone app.") + "</p></div>";
  }
  async function cgroupPage(cid, chid) {
    page('<div class="stack12">' + finBack(chid ? "#/cgroup/" + cid : "#/cgroups", T("ក្រុម", "Group")) + '<div id="cg"><div class="card fempty"><p class="t-sub sec">' + T("កំពុងផ្ទុក…", "Loading…") + "</p></div></div></div>", null, true);
    const me = myUid(), box = () => document.getElementById("cg");
    let g, chans = [], m = null;
    try { g = fdoc(await fsReq("/communities/" + cid)); } catch (e) { if (box()) box().innerHTML = '<div class="card fempty"><p class="t-sub b">' + T("មិនអាចបើកក្រុមនេះបានទេ", "Couldn’t open this group") + "</p></div>"; return; }
    try { m = fdoc(await fsReq("/communities/" + cid + "/members/" + me)); } catch (e) { m = null; }
    CG_MINE[cid] = m; const member = m && m.status === "member";
    try { const r = await fsReq("/communities/" + cid + ":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "channels" }], limit: 30 } }); chans = r.filter((x) => x.document).map((x) => fdoc(x.document)); } catch (e) {}
    const ch = chans.find((c) => c.id === chid) || (chid ? null : null);
    let head = '<div class="card shcard"><div class="row" style="gap:12px">' + (g.photo ? '<img class="cav" style="width:56px;height:56px;border-radius:16px" src="data:image/jpeg;base64,' + g.photo + '" alt="">' : '<span class="cav" style="width:56px;height:56px;border-radius:16px">' + icon("people") + "</span>") + '<span class="grow"><span class="t-title3 b" style="display:block">' + esc(g.name) + '</span><span class="t-cap1 sec">' + T("សមាជិក " + kh(g.members || 0), (g.members || 0) + " members") + (g.visibility === "private" ? NB + "· " + T("ឯកជន", "Private") : "") + "</span></span></div>" +
      (g.about ? '<p class="t-sub" style="white-space:pre-wrap">' + esc(g.about) + "</p>" : "") +
      (member ? '<button class="pill grey press" style="min-height:36px;font-size:14px;align-self:flex-start" data-cg="leave" data-id="' + cid + '">' + T("ចាកចេញពីក្រុម", "Leave group") + "</button>" : m && m.status === "pending" ? '<p class="t-cap1 b sec">' + T("បានស្នើសុំចូលរួម។ សូមរង់ចាំអ្នកដឹកនាំក្រុម។", "Request sent. Please wait for a group leader.") + "</p>" :
        (g.rules ? '<details><summary class="t-sub b">' + T("វិន័យក្រុម", "Group rules") + '</summary><p class="t-sub" style="white-space:pre-wrap">' + esc(g.rules) + "</p></details>" : "") + '<button class="btn primary press" data-cg="join" data-id="' + cid + '" data-vis="' + g.visibility + '">' + (g.rules ? T("ខ្ញុំយល់ព្រម ហើយចូលរួម", "I agree and join") : T("ចូលរួម", "Join")) + "</button>") + "</div>";
    if (!chid) { if (box()) box().innerHTML = '<div class="stack12">' + head + sectionTitle(T("បណ្ដាញ", "Channels")) + (chans.length && (member || g.visibility === "public") ? '<div class="group" style="--div:72px">' + chans.map((c) => entryRow("#/cgroup/" + cid + "/" + c.id, "qBubble", "var(--brand-color)", "# " + c.name, c.posting === "leaders" ? T("តែអ្នកដឹកនាំផុសបាន", "Only leaders post") : T("អ្នកទាំងអស់អាចផុស", "Everyone can post"))).join("") + "</div>" : '<p class="t-sub sec">' + T("ចូលរួមក្រុម ដើម្បីមើលការផុស។", "Join the group to see its posts.") + "</p>") + "</div>"; return; }
    let posts = []; try { const r = await fsReq("/communities/" + cid + "/channels/" + chid + ":runQuery", "POST", { structuredQuery: { from: [{ collectionId: "posts" }], orderBy: [{ field: { fieldPath: "created" }, direction: "DESCENDING" }], limit: 30 } }); posts = r.filter((x) => x.document).map((x) => fdoc(x.document)); await loadProfiles(posts.map((p) => p.author)); } catch (e) {}
    const pinned = posts.filter((p) => p.pinned), rest = posts.filter((p) => !p.pinned);
    const card = (p) => { const photos = [p.photo].concat(p.morePhotos || []).filter(Boolean); return '<article class="card cpost"><div class="row" style="gap:10px"><a href="#/person/' + p.author + '">' + cavatar(p.author, p.name) + '</a><span class="grow" style="min-width:0"><a class="t-sub b ell" style="color:inherit" href="#/person/' + p.author + '">' + esc((PROFILES[p.author] || {}).name || p.name || "") + '</a><span class="t-cap1 sec">' + (p.created ? ago(p.created) : "") + (p.edited ? T(NB + "· បានកែ", NB + "· edited") : "") + "</span></span>" + (p.pinned ? '<span class="ckind" style="color:var(--brand-color)">' + icon("bookmark") + T("ខ្ទាស់", "Pinned") + "</span>" : "") + "</div>" + (p.text ? '<p class="ctext">' + esc(p.text) + "</p>" : "") + (photos.length ? '<div class="cphotos n' + Math.min(photos.length, 4) + '">' + photos.slice(0, 4).map((b) => '<img src="data:image/jpeg;base64,' + b + '" alt="" loading="lazy">').join("") + "</div>" : "") + '<span class="t-cap1 sec">' + (p.likes ? rbadge("amen", 16) + " " + kh(p.likes) + NB + NB : "") + (p.comments ? T("មតិ " + kh(p.comments), p.comments + " comments") : "") + "</span></article>"; };
    if (box()) box().innerHTML = '<div class="stack12">' + head + sectionTitle("# " + esc(ch ? ch.name : "")) +
      (member && ch && (ch.posting !== "leaders" || ["owner", "admin", "mod"].includes(m.role)) ? '<div class="card shcard"><textarea class="fadd" rows="3" maxlength="3000" data-cg-text placeholder="' + T("សរសេរអ្វីមួយទៅក្រុម…", "Write something to the group…") + '"></textarea><button class="pill fsave press" style="min-height:40px;align-self:flex-end" data-cg="post" data-id="' + cid + '" data-ch="' + chid + '">' + T("ផុស", "Post") + "</button></div>" : "") +
      (posts.length ? pinned.concat(rest).map(card).join("") : '<p class="t-sub sec">' + T("មិនទាន់មានផុសនៅឡើយទេ", "No posts yet") + "</p>") + "</div>";
  }
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-cg]"); if (!b) return;
    const a = b.dataset.cg, cid = b.dataset.id, me = myUid(), doc = FS_BASE + "/communities/" + cid + "/members/" + me; b.disabled = true;
    try {
      if (a === "join") { const pub = b.dataset.vis === "public", fields = { role: { stringValue: "member" }, status: { stringValue: pub ? "member" : "pending" }, name: { stringValue: (await myName()).slice(0, 60) }, joined: { timestampValue: new Date().toISOString() } };
        const writes = [{ update: { name: doc, fields }, currentDocument: { exists: false } }]; if (pub) writes.push({ transform: { document: FS_BASE + "/communities/" + cid, fieldTransforms: [{ fieldPath: "members", increment: { integerValue: "1" } }] } });
        await fsReq(":commit", "POST", { writes }); cgroupPage(cid); }
      if (a === "leave" && confirm(T("ចាកចេញពីក្រុមនេះ?", "Leave this group?"))) { await fsReq(":commit", "POST", { writes: [{ delete: doc }, { transform: { document: FS_BASE + "/communities/" + cid, fieldTransforms: [{ fieldPath: "members", increment: { integerValue: "-1" } }] } }] }); location.hash = "#/cgroups"; }
      if (a === "post") { const ta = document.querySelector("[data-cg-text]"), t = ta.value.trim(); if (!t) { b.disabled = false; return; }
        await fsReq(":commit", "POST", { writes: [{ update: { name: FS_BASE + "/communities/" + cid + "/channels/" + b.dataset.ch + "/posts/" + newId(), fields: { author: { stringValue: me }, name: { stringValue: (await myName()).slice(0, 60) }, text: { stringValue: t }, likes: { integerValue: "0" }, comments: { integerValue: "0" } } }, updateTransforms: [{ fieldPath: "created", setToServerValue: "REQUEST_TIME" }], currentDocument: { exists: false } }] }); cgroupPage(cid, b.dataset.ch); }
    } catch (err) { alert(T("មិនបានសម្រេច", "Something went wrong")); }
    b.disabled = false;
  });

  // ---------- Save / restore web data (this device only; photos and audio files stay out) ----------
  document.addEventListener("click", (e) => {
    if (!e.target.closest('[data-data="save"]')) return;
    const out = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("fa.") && k !== "fa.auth") out[k] = localStorage.getItem(k); }
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "Faith App web", saved: new Date().toISOString(), data: out })], { type: "application/json" })), a = document.createElement("a");
    a.href = url; a.download = "faith-app-" + new Date().toISOString().slice(0, 10) + ".json"; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  });
  document.addEventListener("change", async (e) => {
    if (!e.target.matches("[data-data-load]") || !e.target.files[0]) return;
    try { const j = JSON.parse(await e.target.files[0].text()); if (!j || j.app !== "Faith App web" || typeof j.data !== "object") throw new Error("bad");
      if (!confirm(T("ទិន្នន័យនៅលើឧបករណ៍នេះនឹងត្រូវជំនួស។ បន្ត?", "The data on this device will be replaced. Continue?"))) return;
      Object.keys(localStorage).filter((k) => k.startsWith("fa.") && k !== "fa.auth").forEach((k) => localStorage.removeItem(k));
      Object.entries(j.data).forEach(([k, v]) => { if (k.startsWith("fa.") && k !== "fa.auth" && typeof v === "string") localStorage.setItem(k, v); });
      alert(T("បានស្ដារ។", "Restored.")); location.reload();
    } catch (err) { alert(T("ឯកសារនេះមិនមែនជាការរក្សាទុករបស់ Faith App ទេ។", "This file is not a Faith App save.")); }
    e.target.value = "";
  });

  // ---------- Me ----------
  function me() {
    const answered = stats.answered, acc = answered ? Math.round(stats.correct / answered * 100) : 0;
    const segRow = (label, key, options) => '<div class="setrow"><span class="grow t-body">' + esc(label) + "</span>" + seg("set-" + key, S[key], options) + "</div>";
    const cell = (iconName, value, label) => "<div>" + icon(iconName) + "<b>" + value + '</b><span class="t-cap2 sec">' + esc(label) + "</span></div>";
    page('<div class="stack">' + header(T("ខ្ញុំ", "Me"), T("ប្រវត្តិរូប គ្រួសារ និងការកំណត់", "Profile, family and settings")) +
        '<div class="cols"><div>' + '<div class="acct"><div class="row" style="gap:14px;align-items:center"><button class="ava press" data-act="name" aria-label="' + T("ប្ដូររូបប្រវត្តិរូប", "Change profile picture") + '"><span class="ph2">' + avatarImg(80) + '</span><span class="cam">' + icon("camera") + "</span></button>" +
        '<div class="grow" style="display:flex;flex-direction:column;gap:4px"><span class="t-cap1 sb" style="opacity:.75">' + greeting() + '</span><span class="t-title3 b one">' + esc(S.name.trim() || T("បញ្ចូលឈ្មោះរបស់អ្នក", "Add your name")) + "</span>" +
        '<span class="row" style="gap:6px;flex-wrap:wrap"><span class="lvl">' + icon("star") + T("កម្រិត " + kh(1), "Level 1") + '</span><span class="t-cap1 sb" style="opacity:.85">' + T("សមិទ្ធផល " + kh(0) + " នៃ " + kh(26), "0 of 26" + NB + "badges") + "</span></span>" +
        '<span class="wbar"><i style="width:' + Math.min(100, stats.answered) + '%"></i></span><span><button class="editp press" data-act="name">' + icon("pencil") + T("កែប្រវត្តិរូប", "Edit profile") + "</button></span></div></div>" +
        '<div class="stats3"><div><b>' + icon("flame") + kh(quizStreak()) + "</b><span>" + T("ថ្ងៃលេងជាប់គ្នា", "Quiz streak") + "</span></div><i></i><div><b>" + icon("checkCircle") + khCount(stats.correct) + "</b><span>" + T("ចម្លើយត្រូវ", "Correct") +
        "</span></div><i></i><div><b>" + icon("bookOpen") + kh((stats.readStories || []).length) + "</b><span>" + T("រឿងបានអាន", "Stories") + "</span></div></div></div>" +
      '</div><div><div class="group" style="--div:72px">' + entryRow("#/family", "house", "var(--brand-color)", T("គ្រួសារយើង", "Our family"), T("មែកធាងគ្រួសារ និងដំណើរជីវិតយើង", "Family tree and our life journey")) +
        entryRow("#/fin", "pie", "var(--brand-solid)", T("ហិរញ្ញវត្ថុគ្រួសារ", "Family finance"), T("គណនី ថវិកា និងគោលដៅ", "Accounts, budgets and goals")) +
        entryRow("#/person/me", "person", "var(--navy)", T("ប្រវត្តិរូបសហគមន៍", "Community profile"), T("ឈ្មោះ ព្រះវិហារ និងខគម្ពីរ ដែលអ្នកដទៃឃើញ", "Name, church and verse others see")) +
        '<button class="entry press" data-auth="signout">' + tileHTML("person", "#8E8E93", 44) + '<span class="grow" style="text-align:left"><span class="tt" style="display:block">' + T("ចាកចេញ", "Sign out") + '</span><span class="ss" style="display:block">' + esc((AUTH() || {}).email || "") + "</span></span></button>" +
        entryRow("#/notepad", "note", "var(--navy)", T("សៀវភៅកត់ត្រា", "Notepad"), T("គំនិត សេចក្ដីអធិស្ឋាន បញ្ជី និងគំរូ", "Thoughts, prayers, lists and templates")) +
        '<button class="entry press" data-data="save">' + tileHTML("bookmark", "#218C4D", 44) + '<span class="grow" style="text-align:left"><span class="tt" style="display:block">' + T("រក្សាទុកទិន្នន័យជាឯកសារ", "Save my data to a file") + '</span><span class="ss" style="display:block">' + T("ពិន្ទុ កំណត់ចំណាំ ផែនការ និងការកំណត់នៅលើវេបសាយនេះ", "Scores, notes, plans and settings on this website") + "</span></span></button>" +
        '<label class="entry press" style="cursor:pointer">' + tileHTML("ccw", "#4073D9", 44) + '<span class="grow" style="text-align:left"><span class="tt" style="display:block">' + T("ស្ដារពីឯកសារ", "Restore from a file") + '</span><span class="ss" style="display:block">' + T("ជំនួសទិន្នន័យនៅលើឧបករណ៍នេះ", "Replaces the data on this device") + '</span></span><input type="file" accept="application/json,.json" data-data-load hidden></label>' + "</div></div></div>" +
      '<div class="stack12">' + sectionTitle(T("សកម្មភាពរបស់ខ្ញុំ", "My activity")) + '<div class="card"><div class="statgrid">' +
        cell("qCircle", khCount(answered), T("សំណួរបានឆ្លើយ", "Answered")) + cell("target", kh(acc) + "%", T("ភាពត្រឹមត្រូវ", "Accuracy")) + cell("flame", kh(stats.bestStreak), T("ថ្ងៃជាប់គ្នាល្អបំផុត", "Best streak")) +
        '</div><div class="statgrid" style="border-top:1px solid var(--separator)">' + cell("seal", khCount(stats.mastered.length), T("សំណួរដែលចេះ", "Questions known")) + cell("stack", khCount(stats.quizzes), T("ការប្រកួតបានលេង", "Quizzes played")) +
        cell("bookOpen", kh(bibleStreak()), T("ថ្ងៃអានជាប់គ្នា", "Reading streak")) + "</div></div></div>" +
      '<div class="stack12">' + sectionTitle(T("ការកំណត់", "Settings")) + '<div class="group" style="--div:16px">' +
        segRow(T("ភាសា", "Language"), "lang", [["km", "ខ្មែរ"], ["en", "English"]]) +
        segRow(T("សំណួរក្នុងមួយជុំ", "Questions in a round"), "roundLength", [[10, kh(10)], [15, kh(15)], [20, kh(20)]]) +
        segRow(T("ពេលវេលាសម្រាប់សំណួរ", "Time per question"), "timer", [[0, T("បិទ", "Off")], [10, kh(10)], [20, kh(20)], [30, kh(30)]]) +
        segRow(T("គោលដៅប្រចាំថ្ងៃ", "Daily goal"), "dailyGoal", [[5, kh(5)], [10, kh(10)], [20, kh(20)]]) +
        segRow(T("ទំហំអក្សរព្រះគម្ពីរ", "Bible text size"), "size", [[17, "A"], [20, "A+"], [23, "A++"]]) + "</div>" +
        '<div class="card note">' + T("នៅលើ iPhone៖ បើក faithin.co/faith-app ក្នុង Safari ចុចប៊ូតុងចែករំលែក រួចជ្រើស «បន្ថែមទៅអេក្រង់ដើម»។", "On iPhone: open faithin.co/faith-app in Safari, tap Share, then “Add to Home Screen”.") + "</div>" +
        '<div class="card note">' + T("ប្រភព៖ ព្រះគម្ពីរខ្មែរ ១៩៥៤ © 1954, 1962 Bible Society in Cambodia (តាមរយៈសេវាព្រះគម្ពីររបស់ faithin.co)។ Berean Standard Bible — សាធារណៈ។", "Sources: Khmer Old Version 1954 © 1954, 1962 Bible Society in Cambodia (through faithin.co’s Bible service). Berean Standard Bible, public domain.") + "</div>" +
      "</div></div>", "me");
  }
  function iphoneOnly(what) {
    const m = { family: ["house", T("គ្រួសារយើង", "Our family")], finance: ["pie", T("ហិរញ្ញវត្ថុគ្រួសារ", "Family finance")], notepad: ["note", T("សៀវភៅកត់ត្រា", "Notepad")], games: ["gamepad", T("ហ្គេមព្រះគម្ពីរ", "Bible games")],
      stories: ["bookPages", T("រឿងព្រះគម្ពីរ", "Bible stories")], words: ["globe", T("ពាក្យក្នុងព្រះគម្ពីរ", "Bible words")], team: ["people", T("លេងជាក្រុម", "Team play")], search: ["search", T("ស្វែងរក", "Search")], goal: ["target", T("គោលដៅប្រចាំថ្ងៃ", "Daily goal")] }[what] || ["info", ""];
    page('<div class="stack">' + header(m[1], "Faith App", '<button class="hbtn press" data-act="back" aria-label="' + T("ថយក្រោយ", "Back") + '">' + icon("chevLeft") + "</button>") +
      soon(m[0], "var(--brand-color)", T("ឆាប់ៗនេះនៅលើវេប", "Coming to the web soon"), T("ផ្នែកនេះមាននៅក្នុងកម្មវិធី iPhone ហើយនឹងមកលើវេបសាយបន្តិចម្ដងៗ។", "This part is in the iPhone app and comes to the website step by step.")) + "</div>", null);
  }

  // ---------- Taps ----------
  document.addEventListener("click", (e) => {
    const sg = e.target.closest("[data-seg]");
    if (sg) {
      const name = sg.dataset.seg, raw = sg.dataset.val, val = /^\d+$/.test(raw) ? Number(raw) : raw;
      if (name === "bible") { location.hash = "#/bible/" + val; return; }
      if (name === "learn") { location.hash = "#/learn/" + val; return; }
      if (name === "pick") { location.hash = "#/bible/pick/" + val; return; }
      if (name === "storyfilter") { STORY_UI.filter = val; sg.parentNode.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === sg)); drawStoryList(); return; }
      if (name.startsWith("set-")) {
        const key = name.slice(4); S[key] = val; store.set(key, val);
        if (key === "lang") document.documentElement.lang = S.lang;
        keepScroll = true; route(); return;
      }
    }
    const ans = e.target.closest("[data-answer]");
    if (ans && !ans.disabled && Q) { const it = Q.items[Q.i]; answer(it.choices[Number(ans.dataset.answer)]); return; }
    const mk = e.target.closest("[data-mark]");
    if (mk) { toggleSaved(Number(mk.dataset.mark)); drawReview(); return; }
    const say = e.target.closest("[data-say]");
    if (say && WORD && "speechSynthesis" in window) { const kind = say.dataset.say, u = new SpeechSynthesisUtterance(kind === "ko" ? WORD.ko : kind === "km" ? WORD.km : WORD.en); u.lang = kind === "ko" ? "ko-KR" : kind === "km" ? "km-KH" : "en-US"; speechSynthesis.cancel(); speechSynthesis.speak(u); return; }
    const act = e.target.closest("[data-act]");
    if (!act) return;
    const a = act.dataset.act;
    if (a === "votd") { act.classList.toggle("open"); return; }
    if (a === "sharev") { e.stopPropagation(); const card = act.closest(".votd"); const text = card.querySelector(".txt").textContent + " — " + card.querySelector(".ref").textContent; if (navigator.share) navigator.share({ text }).catch(() => {}); return; }
    if (a === "next") next();
    else if (a === "again") startQuiz(Q.kind, Q.arg);
    else if (a === "practise") startQuiz("review", Q.missedIDs);
    else if (a === "showall") { Q.showAll = true; drawReview(); }
    else if (a === "quit") { if (confirm(T("ចាកចេញពីជុំនេះ?\nពិន្ទុនៃជុំនេះនឹងមិនត្រូវបានរក្សាទុកទេ។", "Quit this round?\nYour score for this round won’t be saved."))) { stopTimer(); Q = null; history.length > 1 ? history.back() : (location.hash = "#/learn/0"); } }
    else if (a === "save") { toggleSaved(Q.items[Q.i].q.id); const s = stats.saved.includes(Q.items[Q.i].q.id); act.querySelector(".mark").classList.toggle("on", s); act.querySelector(".mark").innerHTML = icon(s ? "bookmark" : "bookmarkLine"); }
    else if (a === "fifty" && Q && !Q.fifty) { Q.fifty = true; const it = Q.items[Q.i]; it.removed = shuffle(it.choices.filter((c) => c !== qAnswer(it.q))).slice(0, 2); showQuestion(true); }
    else if (a === "time" && Q && !Q.time) { Q.time = true; Q.left += 10; Q.limit = Math.max(Q.limit, Q.left); act.disabled = true; act.innerHTML = icon("check") + T("+១០" + NB + "វិនាទី", "+10 sec"); }
    else if (a === "snip") act.classList.toggle("open");
    else if (a === "share") { const text = T("សំណួរព្រះគម្ពីរ " + kh(Q.score) + "/" + kh(Q.items.length), "Bible Quiz " + Q.score + "/" + Q.items.length) + " · Faith App · faithin.co/faith-app"; if (navigator.share) navigator.share({ text }).catch(() => {}); else if (navigator.clipboard) navigator.clipboard.writeText(text); }
    else if (a === "saveword" && WORD) { const list = store.get("words", []); if (!list.includes(WORD.en)) { list.push(WORD.en); store.set("words", list); } act.classList.add("saved"); act.innerHTML = icon("check") + T("បានរក្សាទុក", "Saved"); }
    else if (a === "version") { const order = ["khov+bsb", "khov", "bsb"]; S.version = order[(order.indexOf(S.version) + 1) % order.length]; store.set("version", S.version); keepScroll = true; route(); }
    else if (a === "size") { const sizes = [17, 20, 23, 27]; S.size = sizes[(sizes.indexOf(S.size) + 1) % sizes.length]; store.set("size", S.size); const r = document.getElementById("reader"); if (r) r.style.setProperty("--rs", S.size + "px"); }
    else if (a === "listen") alert(T("ការស្ដាប់ព្រះគម្ពីរ មាននៅក្នុងកម្មវិធី iPhone។", "Listening is in the iPhone app."));
    else if (a === "name") { const n = prompt(T("ឈ្មោះរបស់អ្នក", "Your name"), S.name || ""); if (n !== null) { S.name = n.trim().slice(0, 40); store.set("name", S.name); keepScroll = true; route(); } }
    else if (a === "back") history.back();
    else if (a === "retry") route();
  });
  function toggleSaved(id) { stats.saved = stats.saved.includes(id) ? stats.saved.filter((x) => x !== id) : stats.saved.concat(id); saveStats(); }

  // ---------- Pages by address ----------
  const TITLES = () => ({ home: T("ទំព័រដើម", "Home"), bible: T("ព្រះគម្ពីរ", "Bible"), stories: T("រឿងព្រះគម្ពីរ", "Bible stories"), story: T("រឿងព្រះគម្ពីរ", "Bible stories"), community: T("សហគមន៍", "Community"), post: T("សហគមន៍", "Community"), learn: T("សិក្សា", "Learn"), me: T("ខ្ញុំ", "Me"),
    quiz: T("សំណួរ", "Quiz"), plan: T("ផែនការអាន", "Reading plans"), games: T("ហ្គេមព្រះគម្ពីរ", "Bible games"), journey: T("ហ្គេមព្រះគម្ពីរ", "Bible games"), words: T("ពាក្យក្នុងព្រះគម្ពីរ", "Bible words"), word: T("ពាក្យក្នុងព្រះគម្ពីរ", "Bible words"), search: T("ស្វែងរក", "Search"), goal: T("គោលដៅប្រចាំថ្ងៃ", "Daily goal"),
    notepad: T("សៀវភៅកត់ត្រា", "Notepad"), churches: T("រកព្រះវិហារ", "Find a church"), sermons: T("ជំនួយការអធិប្បាយ", "Sermon Helper"), fin: T("ហិរញ្ញវត្ថុគ្រួសារ", "Family finance"), family: T("គ្រួសារយើង", "Our family"), audio: T("សេចក្ដីអធិប្បាយជាសំឡេង", "Audio sermons"), pdfs: T("សេចក្ដីអធិប្បាយ PDF", "Sermon PDFs"), maths: T("គណិតវិទ្យា ថ្នាក់ទី ១", "Maths Grade 1"), chats: T("ការជជែក", "Chats"), chat: T("ការជជែក", "Chats"), group: T("ការជជែក", "Chats"), cgroups: T("ក្រុមព្រះវិហារ", "Church groups"), cgroup: T("ក្រុមព្រះវិហារ", "Church groups"), person: T("ប្រវត្តិរូប", "Profile"), runner: T("រត់ប្រណាំងជំនឿ", "Faith Run"), block: T("កោះប្លុក", "Block Island"), sermon: T("ជំនួយការអធិប្បាយ", "Sermon Helper"), preach: T("ជំនួយការអធិប្បាយ", "Sermon Helper"), pdf: T("សេចក្ដីអធិប្បាយ PDF", "Sermon PDFs"), note: T("សៀវភៅកត់ត្រា", "Notepad"), notes: T("កំណត់ចំណាំ", "Notes"), kept: T("ខគម្ពីរដែលបានរក្សាទុក", "Saved verses"), collections: T("បណ្ដុំខគម្ពីរ", "Collections"), collection: T("បណ្ដុំខគម្ពីរ", "Collections"), memory: T("ខចងចាំ", "Memory verses"), memoryreview: T("ខចងចាំ", "Memory verses"), letters: T("អក្សរខ្មែរ", "Khmer letters"), lessons: T("មេរៀនព្រះគម្ពីរ", "Bible lessons"), lesson: T("មេរៀនព្រះគម្ពីរ", "Bible lessons"), history: T("ប្រវត្តិសាស្ត្រពិភពលោក", "World history"), era: T("ប្រវត្តិសាស្ត្រពិភពលោក", "World history"), hlesson: T("ប្រវត្តិសាស្ត្រពិភពលោក", "World history"), team: T("លេងជាក្រុម", "Team play"), balloons: T("ប៉េងប៉ោងព្រះគម្ពីរ", "Bible balloons"), practice: T("ហាត់ភាសា", "Language practice"), arcade: T("ហ្គេមព្រះគម្ពីរ", "Bible games"), mywords: T("ពាក្យរបស់ខ្ញុំ", "My words"), wordquiz: T("សំណួរពាក្យ", "Word quiz"), versepic: T("រូបខគម្ពីរ", "Verse picture") });
  function setTitle() { const k = (location.hash || "#/home").replace(/^#\/?/, "").split("/")[0] || "home", t = TITLES()[k]; document.title = signedIn() ? (t ? t + " · Faith App" : "Faith App") : T("ចូលគណនី", "Sign in") + " · Faith App"; document.documentElement.lang = S.lang; }
  function routeError() { page('<p class="loading">' + T("មិនអាចបើកបានទេ។ សូមពិនិត្យអ៊ីនធឺណិត។", "Could not open. Please check the internet.") + '<br><br><button class="btn secondary" style="width:auto;display:inline-flex;padding:10px 18px" data-act="retry">' + T("ព្យាយាមម្ដងទៀត", "Try again") + "</button></p>", "home"); }
  const go = () => route().catch((e) => { console.error(e); routeError(); });
  async function route() {
    setTitle();
    if (!signedIn()) return authPage();
    document.body.classList.remove("gate");
    const p = (location.hash || "#/home").replace(/^#\/?/, "").split("/");
    if (p[0] !== "quiz") stopTimer();
    if (p[0] !== "chat" && p[0] !== "group") clearInterval(CHAT_POLL);
    if (!(p[0] === "runner" && p[1] === "play")) RUN = null;
    if (!(p[0] === "block" && p[2] === "play")) BI = null;
    aStop();
    stopScenes();
    closeSheet();
    if (p[0] !== "story") READING = null;
    try {
      if (!BOOKS.length) BOOKS = await data("books");
      switch (p[0]) {
        case "bible":
          if (p[1] === "read") return reader(p[2], p[3]);
          if (p[1] === "pick") return picker(p[2], p[3]);
          return bible(p[1]);
        case "community": return communityPage();
        case "post": return postPage(p[1]);
        case "person": return personPage(p[1], p[2] === "edit");
        case "chats": return chatsPage();
        case "cgroups": return cgroupsPage();
        case "cgroup": return cgroupPage(p[1], p[2]);
        case "chat": return chatPage(p[1]);
        case "group": return chatPage(null, p[1]);
        case "learn":
          if (p[1] === "books") return quizBooks(p[2]);
          if (p[1] === "stories") return storyLibrary();
          if (p[1] === "games") return gamesHub();
          if (p[1] === "words") return wordsList();
          return learn(p[1]);
        case "quiz": return startQuiz(p[1] || "quick", p[2]);
        case "stories": return storyLibrary();
        case "plan": return planDetail(p[1]);
        case "games": return gamesHub();
        case "journey": return journeyMap();
        case "arcade": return arcadeIntro(p[1]);
        case "words": return wordsList();
        case "word": return wordDetail(p[1]);
        case "mywords": return myWordsPage();
        case "wordquiz": return wordQuiz(p[1]);
        case "story": return storyReader(p[1], p[2]);
        case "me": return me();
        case "versepic": return versePicDetail();
        case "iphone": return iphoneOnly(p[1]);
        case "search": return searchPage();
        case "kept": return keptPage("kept");
        case "letters": return lettersPage();
        case "collections": return collectionsPage();
        case "collection": return collectionPage(p[1]);
        case "memory": return memoryPage();
        case "memoryreview": return memoryReview();
        case "lessons": return lessonsPage();
        case "lesson": return lessonPage(p[1]);
        case "history": return historyPage();
        case "era": return eraPage(p[1]);
        case "hlesson": return historyLesson(p[1]);
        case "notes": return keptPage("notes");
        case "notepad": return notepadList();
        case "note": return noteEditor(p[1]);
        case "goal": return goalPage();
        case "team": return teamSetup();
        case "balloons": return balloonIntro();
        case "practice": return practicePage();
        case "churches": return churchesPage();
        case "sermons": return sermonsPage();
        case "fin": return finRoute(p);
        case "family": return familyRoute(p);
        case "audio": return audioPage();
        case "pdfs": return pdfsPage();
        case "block": return p[2] === "play" ? blockPlay(p[1]) : p[1] ? blockStory(p[1]) : blockHub();
        case "runner": return p[1] === "play" ? runnerStart() : runnerIntro();
        case "maths": return p[1] ? mathPlay(p[1]) : mathMap();
        case "pdf": return pdfReader(p[1], p[2]);
        case "sermon": return sermonEdit(p[1]);
        case "preach": return preachPage(p[1]);
        default: return home();
      }
    } catch (e) {
      console.error(e);
      routeError();
    }
  }
  document.documentElement.lang = S.lang;
  window.addEventListener("hashchange", go);
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("/faith-app-sw.js", { scope: "/" }).catch(() => {}));
  const netNote = () => { let n = document.getElementById("offline"); if (navigator.onLine) { if (n) n.remove(); return; } if (!n) { n = document.createElement("div"); n.id = "offline"; n.setAttribute("role", "status"); document.body.appendChild(n); } n.textContent = T("គ្មានអ៊ីនធឺណិត។ ផ្នែកខ្លះត្រូវការអ៊ីនធឺណិត។", "You’re offline. Some parts need the internet."); };
  window.addEventListener("online", netNote); window.addEventListener("offline", netNote); netNote();
  go();
})();
