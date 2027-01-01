// Puts ForgeGUI pictures on the glass and the menus when they are there (see tools/ui-kit.mjs). Without them the page keeps its own drawn look.
const PANEL = { 'menu-panel': '#sheet', 'menu-button': '.go', 'menu-button-on': '.go.main,.go:hover,.go:focus-visible', 'hud-objective': '#left', 'hud-alert': '#right', 'say-panel': '#pick button' };
const PAD = { surge: 'surge', jump: 'leap', dash: 'dash', attack: 'hit', crouch: 'hide', torch: 'torch' };
/** The style sheet for the pictures we have. book: { name: { file, size, slice } } */
export function rules(book, base = 'assets/ui/') {
  const css = [], pic = (n) => `url(${base}${book[n].file})`;
  for (const [n, where] of Object.entries(PANEL)) if (book[n]?.slice) css.push(`${where}{border:12px solid transparent;border-image:${pic(n)} ${book[n].slice} fill/12px stretch;background:none}`);
  for (const [act, n] of Object.entries(PAD)) if (book[`power-${n}`]) css.push(`#pad [data-act="${act}"]{background:#23252acc ${pic(`power-${n}`)} center/68% no-repeat;color:transparent}`); // the word stays for screen readers
  for (const n of ['objective', 'rescue', 'hunter', 'door', 'hideout', 'radio']) if (book[`mark-${n}`]) css.push(`#mark[data-kind="${n}"]::before{width:2em;height:2em;border:0;transform:none;background:${pic(`mark-${n}`)} center/contain no-repeat}`);
  if (book['hud-energy']) css.push(`#cells{padding:8px 10px;background:${pic('hud-energy')} center/100% 100% no-repeat}`);
  if (book.emblem) css.push(`#title h1::before,#load h1::before{content:"";display:block;width:.9em;height:.9em;background:${pic('emblem')} left center/contain no-repeat;transform:rotate(2deg)}`);
  const back = ['loading-street', 'loading-suit'].filter((n) => book[n]); if (back.length) css.push(`#load{background:linear-gradient(90deg,#07080ce0,#07080c40),${pic(back[0])} center/cover}`); return css.join('\n');
}
export async function dress() { try { const book = await (await fetch('assets/ui/ui.json')).json(), css = rules(book); if (css) { const s = document.createElement('style'); s.id = 'forge'; s.textContent = css; document.head.append(s); } return Object.keys(book); } catch { return []; } }
