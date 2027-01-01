/** The little scene at each stop of the roadmap. They play when the ball arrives (see .scene in globals.css). */
const Tick = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10.5 8.2 15 16 5.5" /></svg>;

const Talk = () => (
  <div className="scene talk">
    <p className="say you">Enquiries get lost in our chats.</p>
    <p className="say us">How do they reach you today?</p>
    <p className="say you">WhatsApp, mostly.</p>
  </div>
);

const Paper = () => (
  <div className="scene paper">
    <div className="sheet">
      <b>Proposal</b>
      {["Scope", "Dates", "Price"].map((r, i) => <p key={r}><span>{r}</span><i style={{ width: `${[78, 52, 34][i]}%` }} /></p>)}
      <svg viewBox="0 0 160 50" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round"><path pathLength="1" d="M6 36C18 4 34 2 30 24S14 46 26 38 46 14 52 22 44 42 56 34 70 18 76 26 74 40 88 32 104 20 112 28 124 34 154 20" /></svg>
    </div>
  </div>
);

const Build = () => (
  <div className="scene build">
    <div className="site"><i /><i /><i /><i /><i /></div>
    <div className="rounds">{["Changes, round 1", "Changes, round 2"].map((r) => <span key={r}><Tick />{r}</span>)}</div>
  </div>
);

const Keys = () => (
  <div className="scene keys">
    <svg className="key" viewBox="0 0 220 100" aria-hidden="true"><path fillRule="evenodd" d="M50 6a44 44 0 1 0 41 60h53l12-12 12 12 12-12 12 12h10l12-16-12-16H91A44 44 0 0 0 50 6Zm-14 30a14 14 0 1 1 0 28 14 14 0 0 1 0-28Z" /></svg>
    <ul>{["Files", "Accounts", "Guide"].map((r) => <li key={r}><Tick />{r}</li>)}</ul>
  </div>
);

export const SCENES = [Talk, Paper, Build, Keys];
