import { useState, useEffect } from "react";

// ===== DEPARTMENTS =====
const DEPARTMENTS = [
  { id: "pediatrics", name: "小児科",     color: "#44BBA4" },
  { id: "internal",   name: "内科",       color: "#2E86AB" },
  { id: "gynecology", name: "婦人科",     color: "#A23B72" },
  { id: "placenta",   name: "プラセンタ", color: "#C9963A" },
];

// ===== TIME SLOT GENERATORS =====
function genTimes(startH, startM, endH, endM, stepMin) {
  const times = [];
  let h = startH, m = startM;
  while (h * 60 + m <= endH * 60 + endM) {
    times.push(`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`);
    m += stepMin;
    if (m >= 60) { h += Math.floor(m / 60); m = m % 60; }
  }
  return times;
}

// 小児科・内科: 9:00-11:30 / 15:00-17:15, 15分毎
const TIMES_15 = [
  ...genTimes(9,0,11,30,15),
  ...genTimes(15,0,17,15,15),
];
// 婦人科・プラセンタ: 8:30-11:30 / 14:30-17:00, 30分毎
const TIMES_30 = [
  ...genTimes(8,30,11,30,30),
  ...genTimes(14,30,17,0,30),
];

function getTimesForDept(deptId) {
  return (deptId === "pediatrics" || deptId === "internal") ? TIMES_15 : TIMES_30;
}

function generateInitialSlots() {
  const s = {};
  DEPARTMENTS.forEach(d => {
    s[d.id] = {};
    getTimesForDept(d.id).forEach(t => { s[d.id][t] = 3; });
  });
  return s;
}

// 日本の祝日を計算する関数
function getJapaneseHolidays(year) {
  const holidays = new Set();
  const add = (m, d) => holidays.add(`${year}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`);

  // 固定祝日
  add(1,1);   // 元日
  add(2,11);  // 建国記念の日
  add(2,23);  // 天皇誕生日
  add(4,29);  // 昭和の日
  add(5,3);   // 憲法記念日
  add(5,4);   // みどりの日
  add(5,5);   // こどもの日
  add(8,11);  // 山の日
  add(11,3);  // 文化の日
  add(11,23); // 勤労感謝の日

  // 成人の日: 1月第2月曜
  add(1, getNthWeekday(year, 1, 1, 2));
  // 海の日: 7月第3月曜
  add(7, getNthWeekday(year, 7, 1, 3));
  // 敬老の日: 9月第3月曜
  add(9, getNthWeekday(year, 9, 1, 3));
  // スポーツの日: 10月第2月曜
  add(10, getNthWeekday(year, 10, 1, 2));

  // 春分の日（近似）
  const shunbun = Math.floor(20.8431 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  add(3, shunbun);
  // 秋分の日（近似）
  const shubun = Math.floor(23.2488 + 0.242194 * (year - 1980) - Math.floor((year - 1980) / 4));
  add(9, shubun);

  // 振替休日: 祝日が日曜なら翌月曜
  const arr = [...holidays].map(s => new Date(s));
  arr.forEach(d => {
    if (d.getDay() === 0) {
      const next = new Date(d); next.setDate(d.getDate() + 1);
      holidays.add(fmtDate(next));
    }
  });

  return holidays;
}

function getNthWeekday(year, month, weekday, nth) {
  // weekday: 0=日,1=月...
  let count = 0;
  for (let d = 1; d <= 31; d++) {
    const dt = new Date(year, month - 1, d);
    if (dt.getMonth() !== month - 1) break;
    if (dt.getDay() === weekday) { count++; if (count === nth) return d; }
  }
  return 1;
}

function generateInitialHolidays() {
  const set = new Set();
  const today = new Date();
  // 今年と来年の祝日を取得
  const thisYear = today.getFullYear();
  const holidays2 = new Set([...getJapaneseHolidays(thisYear), ...getJapaneseHolidays(thisYear + 1)]);

  // 365日分: 毎週水曜(3)・日曜(0)・第1第3土曜(6) ＋ 祝日
  for (let i = 0; i < 365; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const dow = d.getDay();
    const ds = fmtDate(d);
    // 第N土曜を判定
    const isNthSat = dow === 6 && [1, 3].includes(Math.ceil(d.getDate() / 7));
    if (dow === 0 || dow === 3 || isNthSat || holidays2.has(ds)) set.add(ds);
  }
  return set;
}

function fmtDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
const TODAY = fmtDate(new Date());

function getDaysInMonth(y,m){ return new Date(y,m+1,0).getDate(); }
function getFirstDay(y,m){ return new Date(y,m,1).getDay(); }
function genId(){ return "R"+Math.random().toString(36).substr(2,6).toUpperCase(); }

// ===== CSS =====
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&family=Playfair+Display:ital,wght@0,600;1,400&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#F5F2EE; --white:#fff; --ink:#1C1C2E; --ink2:#5A5A7A; --line:#E5E0D8;
  --red:#C8553D; --red-bg:#FDF0ED;
  --teal:#1E7F6E; --teal-bg:#E4F3F0;
  --gold:#B8822A; --gold-bg:#FBF4E4;
  --r:10px; --sh:0 2px 16px rgba(28,28,46,.07); --sh2:0 8px 40px rgba(28,28,46,.14);
}
body{font-family:'Noto Sans JP',sans-serif;background:var(--bg);color:var(--ink);min-height:100vh;font-size:17px}
.app{min-height:100vh;display:flex;flex-direction:column}

.hdr{background:var(--ink);color:#fff;height:60px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;position:sticky;top:0;z-index:200}
.hdr-logo{font-family:'Playfair Display',serif;font-size:22px;display:flex;align-items:center;gap:10px}
.hdr-logo small{font-family:'Noto Sans JP',sans-serif;font-size:12px;font-weight:300;opacity:.4;letter-spacing:.15em;text-transform:uppercase}
.nav{display:flex;gap:2px;background:rgba(255,255,255,.1);border-radius:8px;padding:4px}
.nav-btn{padding:8px 20px;border:none;border-radius:6px;background:transparent;color:rgba(255,255,255,.5);font-family:inherit;font-size:16px;cursor:pointer;transition:.2s}
.nav-btn.on{background:var(--red);color:#fff;font-weight:500}

.main{flex:1;padding:28px 24px;max-width:1080px;margin:0 auto;width:100%}
.pg-ttl{font-family:'Playfair Display',serif;font-size:26px;margin-bottom:6px}
.pg-sub{font-size:16px;color:var(--ink2);margin-bottom:24px}

.card{background:var(--white);border-radius:var(--r);box-shadow:var(--sh);overflow:hidden;margin-bottom:20px}
.card-hd{padding:16px 22px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between}
.card-ttl{font-family:'Playfair Display',serif;font-size:16px}
.card-bd{padding:22px}

.btn{display:inline-flex;align-items:center;gap:5px;padding:12px 22px;border-radius:8px;border:none;font-family:inherit;font-size:16px;font-weight:500;cursor:pointer;transition:.18s}
.btn-p{background:var(--red);color:#fff}.btn-p:hover{background:#ae432d}
.btn-t{background:var(--teal);color:#fff}.btn-t:hover{background:#186558}
.btn-g{background:transparent;color:var(--ink2);border:1.5px solid var(--line)}.btn-g:hover{background:var(--line)}
.btn-d{background:#E53E3E;color:#fff}.btn-d:hover{background:#c53030}
.btn-k{background:var(--ink);color:#fff}.btn-k:hover{background:#2d2d4e}
.btn-sm{padding:6px 14px;font-size:14px}
.btn:disabled{opacity:.38;cursor:not-allowed}

.fg{margin-bottom:18px}
.fl{display:block;font-size:13px;font-weight:700;color:var(--ink2);margin-bottom:6px;letter-spacing:.07em;text-transform:uppercase}
.fc{width:100%;padding:12px 15px;border:1.5px solid var(--line);border-radius:8px;font-family:inherit;font-size:16px;color:var(--ink);background:#fff;outline:none;transition:.15s}
.fc:focus{border-color:var(--red)}
select.fc{appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%235A5A7A' stroke-width='1.5' fill='none'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:34px}

/* STEPS */
.steps{display:flex;align-items:center;margin-bottom:28px}
.step{display:flex;flex-direction:column;align-items:center;gap:5px;flex:1}
.step-c{width:38px;height:38px;border-radius:50%;background:var(--line);color:var(--ink2);display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700;z-index:1;transition:.2s}
.step.act .step-c{background:var(--red);color:#fff}
.step.done .step-c{background:var(--teal);color:#fff}
.step-lbl{font-size:13px;color:var(--ink2);font-weight:500}
.step.act .step-lbl{color:var(--red);font-weight:700}
.step-bar{flex:1;height:2px;background:var(--line);margin-bottom:18px;transition:.3s}
.step-bar.done{background:var(--teal)}

/* DEPT */
.dept-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
.dept-card{border:2px solid var(--line);border-radius:var(--r);padding:18px 20px;cursor:pointer;transition:.18s;display:flex;align-items:center;gap:14px}
.dept-card:hover{border-color:var(--red);background:var(--red-bg)}
.dept-card.sel{border-color:var(--red);background:var(--red-bg)}
.dot{width:13px;height:13px;border-radius:50%;flex-shrink:0}

/* CALENDAR */
.cal-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:14px}
.cal-mo{font-family:'Playfair Display',serif;font-size:20px}
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.cdn{text-align:center;font-size:14px;font-weight:700;color:var(--ink2);padding:6px 0;letter-spacing:.05em}
.cdn:first-child{color:#d14}.cdn:last-child{color:#44c}
.cd{aspect-ratio:1;display:flex;align-items:center;justify-content:center;border-radius:7px;font-size:16px;cursor:pointer;transition:.14s;border:2px solid transparent}
.cd:hover:not(.hol):not(.past):not(.om){background:var(--red-bg);border-color:var(--red)}
.cd.sel{background:var(--red);color:#fff;border-color:var(--red);font-weight:700}
.cd.tod:not(.sel){border-color:var(--gold);color:var(--gold);font-weight:700}
.cd.hol{color:#ccc;cursor:default;text-decoration:line-through}
.cd.hol-mark{background:var(--red-bg);color:var(--red);border-color:var(--red);font-weight:700}
.cd.sun:not(.hol):not(.sel):not(.hol-mark){color:#d14}
.cd.sat:not(.hol):not(.sel):not(.hol-mark){color:#44c}
.cd.om{opacity:.22;cursor:default}
.cd.past{opacity:.35;cursor:default}

/* TIME SLOTS */
.ts-section{margin-bottom:20px}
.ts-label{font-size:13px;font-weight:700;color:var(--ink2);letter-spacing:.08em;text-transform:uppercase;margin-bottom:8px;padding-left:2px;display:flex;align-items:center;gap:6px}
.ts-label::after{content:'';flex:1;height:1px;background:var(--line)}
.ts-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.ts{border:2px solid var(--line);border-radius:8px;padding:12px 6px;text-align:center;cursor:pointer;transition:.15s}
.ts:hover:not(.full){border-color:var(--teal);background:var(--teal-bg)}
.ts.sel{border-color:var(--teal);background:var(--teal);color:#fff}
.ts.full{opacity:.4;cursor:default;background:#f4f4f4}
.ts-time{font-size:17px;font-weight:700}
.ts-rem{font-size:13px;margin-top:3px}
.ts.sel .ts-rem{opacity:.75}

/* CONFIRM */
.cbox{background:var(--ink);color:#fff;border-radius:var(--r);padding:20px 22px;margin-bottom:20px}
.cr{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:16px}
.cr:last-child{border-bottom:none}
.cl{opacity:.5;font-size:13px;text-transform:uppercase;letter-spacing:.06em}

/* SUCCESS */
.suc-icon{font-size:60px;text-align:center;margin-bottom:12px;animation:pop .4s}
@keyframes pop{0%{transform:scale(.5);opacity:0}80%{transform:scale(1.1)}100%{transform:scale(1);opacity:1}}
.suc-id{font-family:'Playfair Display',serif;font-size:34px;color:var(--teal);text-align:center;margin:6px 0}

/* ADMIN */
.atabs{display:flex;gap:6px;margin-bottom:22px;flex-wrap:wrap}
.atab{padding:9px 18px;border-radius:8px;border:1.5px solid var(--line);background:#fff;font-family:inherit;font-size:15px;color:var(--ink2);cursor:pointer;transition:.18s}
.atab.on{background:var(--ink);color:#fff;border-color:var(--ink);font-weight:500}
.admin2{display:grid;grid-template-columns:240px 1fr;gap:20px;align-items:start}

.twrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:15px}
th{text-align:left;padding:10px 12px;font-size:12px;font-weight:700;color:var(--ink2);text-transform:uppercase;letter-spacing:.07em;border-bottom:2px solid var(--line)}
td{padding:13px 12px;border-bottom:1px solid var(--line)}
tr:last-child td{border-bottom:none}
tr:hover td{background:#fafafa}

.badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:100px;font-size:13px;font-weight:600;border:1.5px solid}
.frow{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;align-items:center}

/* SLOT EDITOR */
.slot-dept-item{border:2px solid var(--line);border-radius:var(--r);padding:14px 16px;cursor:pointer;display:flex;align-items:center;gap:10px;margin-bottom:8px;transition:.18s}
.slot-dept-item:hover{border-color:var(--red);background:var(--red-bg)}
.slot-dept-item.sel{border-color:var(--red);background:var(--red-bg)}
.slot-row{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#fafafa;border-radius:8px;margin-bottom:6px}
.slot-time{font-size:15px;font-weight:600;width:58px}
.slot-ctrl{display:flex;align-items:center;gap:8px}
.slot-val{width:38px;text-align:center;font-size:17px;font-weight:700}
.slot-sec{font-size:12px;font-weight:700;color:var(--ink2);letter-spacing:.1em;text-transform:uppercase;padding:8px 0 4px 2px}

.toast{position:fixed;bottom:28px;right:28px;background:var(--ink);color:#fff;padding:12px 20px;border-radius:9px;font-size:13px;box-shadow:var(--sh2);z-index:999;animation:slu .3s}
@keyframes slu{from{transform:translateY(14px);opacity:0}to{transform:translateY(0);opacity:1}}

@media(max-width:680px){
  .main{padding:16px}
  .dept-grid{grid-template-columns:1fr}
  .ts-grid{grid-template-columns:repeat(3,1fr)}
  .admin2{grid-template-columns:1fr}
  .hdr{padding:0 14px}
}
`;

function Toast({msg, onClose}) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return <div className="toast">✓ {msg}</div>;
}

// ===== PATIENT VIEW =====
function PatientView({reservations, setReservations, slots, holidays}) {
  const [step, setStep] = useState(1);
  const [dept, setDept] = useState(null);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [cardNo, setCardNo] = useState("");
  const [memo, setMemo] = useState("");
  const [bid, setBid] = useState(null);
  const [dupError, setDupError] = useState(null);
  const [cy, setCy] = useState(new Date().getFullYear());
  const [cm, setCm] = useState(new Date().getMonth());

  const dInfo = DEPARTMENTS.find(d => d.id === dept);

  const getRemain = (d, t) => {
    const cap = slots[dept]?.[t] ?? 3;
    const booked = reservations.filter(r => r.dept === dept && r.date === d && r.time === t && r.status !== "cancelled").length;
    return Math.max(0, cap - booked);
  };

  // 同一診療科・同一人物（電話番号 or 診察券番号）の重複チェック
  const checkDuplicate = () => {
    return reservations.find(r => {
      if (r.dept !== dept) return false;
      if (r.status === "cancelled") return false;
      const samePhone = phone && r.phone === phone;
      const sameCard  = cardNo && r.cardNo === cardNo;
      return samePhone || sameCard;
    });
  };

  const handleBook = () => {
    const dup = checkDuplicate();
    if (dup) {
      setDupError(`${dInfo?.name}にはすでに予約があります（${dup.date} ${dup.time}）。キャンセルしてから再予約してください。`);
      return;
    }
    const id = genId();
    setReservations(p => [{ id, dept, date, time, name, phone, cardNo, memo, status: "confirmed", createdAt: new Date().toISOString() }, ...p]);
    setBid(id); setStep(5);
  };

  const reset = () => { setStep(1); setDept(null); setDate(null); setTime(null); setName(""); setPhone(""); setCardNo(""); setMemo(""); setBid(null); setDupError(null); };

  // Calendar
  const buildCal = () => {
    const days = getDaysInMonth(cy, cm);
    const first = getFirstDay(cy, cm);
    const cells = [];
    for (let i = 0; i < first; i++) {
      const pd = getDaysInMonth(cy, cm - 1 < 0 ? 11 : cm - 1);
      cells.push({ date: fmtDate(new Date(cy, cm-1, pd-first+i+1)), day: pd-first+i+1, cur: false });
    }
    for (let i = 1; i <= days; i++) cells.push({ date: fmtDate(new Date(cy, cm, i)), day: i, cur: true });
    while (cells.length % 7 !== 0) { const i = cells.length-first-days+1; cells.push({ date: fmtDate(new Date(cy, cm+1, i)), day: i, cur: false }); }
    return cells;
  };

  const renderCal = () => {
    const cells = buildCal();
    return (
      <div>
        <div className="cal-hdr">
          <button className="btn btn-g btn-sm" onClick={() => { if(cm===0){setCy(y=>y-1);setCm(11)}else setCm(m=>m-1); }}>‹</button>
          <div className="cal-mo">{cy}年 {cm+1}月</div>
          <button className="btn btn-g btn-sm" onClick={() => { if(cm===11){setCy(y=>y+1);setCm(0)}else setCm(m=>m+1); }}>›</button>
        </div>
        <div className="cal-grid">
          {["日","月","火","水","木","金","土"].map(d => <div key={d} className="cdn">{d}</div>)}
          {cells.map((c, i) => {
            const dow = i % 7;
            const isHol = holidays.has(c.date);
            const isPast = c.date < TODAY;
            let cls = "cd";
            if (!c.cur) cls += " om";
            else if (isHol) cls += " hol";
            else if (isPast) cls += " past";
            if (dow === 0) cls += " sun"; if (dow === 6) cls += " sat";
            if (c.date === TODAY && !isHol && !isPast) cls += " tod";
            if (c.date === date) cls += " sel";
            return <div key={i} className={cls} onClick={() => !isHol && !isPast && c.cur && setDate(c.date)}>{c.day}</div>;
          })}
        </div>
      </div>
    );
  };

  const renderTimes = () => {
    const times = getTimesForDept(dept);
    const am = times.filter(t => parseInt(t) < 12);
    const pm = times.filter(t => parseInt(t) >= 12);
    const group = (label, list) => (
      <div className="ts-section">
        <div className="ts-label">{label}</div>
        <div className="ts-grid">
          {list.map(t => {
            const rem = getRemain(date, t);
            const full = rem === 0;
            return (
              <div key={t} className={`ts${full?" full":""}${time===t?" sel":""}`} onClick={() => !full && setTime(t)}>
                <div className="ts-time">{t}</div>
                <div className="ts-rem" style={{color: full?"#aaa": time===t?"rgba(255,255,255,.75)": rem<=1?"var(--red)":"var(--ink2)"}}>
                  {full ? "満員" : `残${rem}枠`}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
    return <>{group("午前",am)}{group("午後",pm)}</>;
  };

  const StepBar = () => (
    <div className="steps">
      {[["診療科","1"],["日付","2"],["時間","3"],["情報","4"]].map(([lbl,num],i) => {
        const s = i+1;
        return <>
          <div key={s} className={`step${step===s?" act":step>s?" done":""}`}>
            <div className="step-c">{step>s?"✓":num}</div>
            <div className="step-lbl">{lbl}</div>
          </div>
          {i<3 && <div className={`step-bar${step>s?" done":""}`} />}
        </>;
      })}
    </div>
  );

  if (step === 5) return (
    <div style={{maxWidth:460,margin:"0 auto"}}>
      <div className="suc-icon">🎉</div>
      <div style={{textAlign:"center",fontSize:12,color:"var(--ink2)",marginBottom:4}}>予約番号</div>
      <div className="suc-id">{bid}</div>
      <div style={{textAlign:"center",fontSize:12,color:"var(--ink2)",marginBottom:24}}>こちらの番号をお控えください</div>
      <div className="cbox">
        <div className="cr"><span className="cl">診療科</span><span>{dInfo?.name}</span></div>
        <div className="cr"><span className="cl">日付</span><span>{date}</span></div>
        <div className="cr"><span className="cl">時間</span><span>{time}</span></div>
        <div className="cr"><span className="cl">お名前</span><span>{name}</span></div>
        <div className="cr"><span className="cl">電話番号</span><span>{phone}</span></div>
        {cardNo && <div className="cr"><span className="cl">診察券番号</span><span>{cardNo}</span></div>}
        {memo && <div className="cr"><span className="cl">備考</span><span style={{maxWidth:200,textAlign:"right",fontSize:12}}>{memo}</span></div>}
      </div>
      <button className="btn btn-k" style={{width:"100%"}} onClick={reset}>新しい予約をする</button>
    </div>
  );

  return (
    <div style={{maxWidth:580,margin:"0 auto"}}>
      <div className="pg-ttl">ご予約</div>
      <div className="pg-sub">ご希望の診療科・日時をお選びください</div>
      <StepBar />

      {step===1 && (
        <div className="card">
          <div className="card-hd"><div className="card-ttl">診療科を選ぶ</div></div>
          <div className="card-bd">
            <div className="dept-grid">
              {DEPARTMENTS.map(d => (
                <div key={d.id} className={`dept-card${dept===d.id?" sel":""}`} onClick={() => setDept(d.id)}>
                  <div className="dot" style={{background:d.color}}/>
                  <div>
                    <div style={{fontSize:17,fontWeight:500}}>{d.name}</div>
                    <div style={{fontSize:13,color:"var(--ink2)",marginTop:2}}>
                      {(d.id==="pediatrics"||d.id==="internal")
                        ?"9:00〜11:30 / 15:00〜17:15（15分毎）"
                        :"8:30〜11:30 / 14:30〜17:00（30分毎）"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{marginTop:22,textAlign:"right"}}>
              <button className="btn btn-p" disabled={!dept} onClick={() => setStep(2)}>次へ →</button>
            </div>
          </div>
        </div>
      )}

      {step===2 && (
        <div className="card">
          <div className="card-hd">
            <div className="card-ttl">日付を選ぶ</div>
            <div style={{fontSize:13,color:"var(--ink2)"}}>{dInfo?.name}</div>
          </div>
          <div className="card-bd">
            {renderCal()}
            <div style={{marginTop:22,display:"flex",justifyContent:"space-between"}}>
              <button className="btn btn-g" onClick={() => setStep(1)}>← 戻る</button>
              <button className="btn btn-p" disabled={!date} onClick={() => setStep(3)}>次へ →</button>
            </div>
          </div>
        </div>
      )}

      {step===3 && (
        <div className="card">
          <div className="card-hd">
            <div className="card-ttl">時間帯を選ぶ</div>
            <div style={{fontSize:13,color:"var(--ink2)"}}>{date}</div>
          </div>
          <div className="card-bd">
            {renderTimes()}
            <div style={{marginTop:22,display:"flex",justifyContent:"space-between"}}>
              <button className="btn btn-g" onClick={() => setStep(2)}>← 戻る</button>
              <button className="btn btn-p" disabled={!time} onClick={() => setStep(4)}>次へ →</button>
            </div>
          </div>
        </div>
      )}

      {step===4 && (
        <div className="card">
          <div className="card-hd"><div className="card-ttl">お客様情報の入力</div></div>
          <div className="card-bd">
            <div className="fg">
              <label className="fl">お名前 *</label>
              <input className="fc" placeholder="山田 太郎" value={name} onChange={e=>setName(e.target.value)}/>
            </div>
            <div className="fg">
              <label className="fl">電話番号 *</label>
              <input className="fc" placeholder="090-0000-0000" value={phone} onChange={e=>{setPhone(e.target.value);setDupError(null);}}/>
            </div>
            <div className="fg">
              <label className="fl">診察券番号（お持ちの方）</label>
              <input className="fc" placeholder="例：12345" value={cardNo} onChange={e=>{setCardNo(e.target.value);setDupError(null);}}/>
              <div style={{fontSize:13,color:"var(--ink2)",marginTop:5}}>※ 初めての方は空欄で構いません</div>
            </div>
            <div className="fg">
              <label className="fl">症状・備考（任意）</label>
              <textarea className="fc" rows={3} placeholder="気になる症状などをご記入ください" value={memo} onChange={e=>setMemo(e.target.value)} style={{resize:"vertical"}}/>
            </div>
            {dupError && (
              <div style={{background:"#fff0f0",border:"1.5px solid #e05555",borderRadius:8,padding:"12px 16px",marginBottom:16,fontSize:14,color:"#c53030",lineHeight:1.6}}>
                ⚠️ {dupError}
              </div>
            )}
            <div className="cbox" style={{marginBottom:0}}>
              <div className="cr"><span className="cl">診療科</span><span>{dInfo?.name}</span></div>
              <div className="cr"><span className="cl">日付</span><span>{date}</span></div>
              <div className="cr"><span className="cl">時間</span><span>{time}</span></div>
            </div>
            <div style={{marginTop:22,display:"flex",justifyContent:"space-between"}}>
              <button className="btn btn-g" onClick={() => setStep(3)}>← 戻る</button>
              <button className="btn btn-t" disabled={!name||!phone} onClick={handleBook}>予約を確定する ✓</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== PDF TAB =====
function PdfTab({ reservations }) {
  const [pdfDept, setPdfDept] = useState(DEPARTMENTS[0].id);
  const [pdfDate, setPdfDate] = useState(TODAY);

  const targets = reservations
    .filter(r => r.dept === pdfDept && r.date === pdfDate && r.status !== "cancelled")
    .sort((a, b) => a.time.localeCompare(b.time));

  const dInfo = DEPARTMENTS.find(d => d.id === pdfDept);

  const handlePrint = () => {
    const rows = targets.map((r, i) => `
      <tr>
        <td>${i+1}</td>
        <td>${r.time}</td>
        <td>${r.name}</td>
        <td>${r.cardNo || "—"}</td>
        <td>${r.phone}</td>
        <td>${r.memo || ""}</td>
        <td style="text-align:center">${r.visited ? "✓" : ""}</td>
      </tr>`).join("");

    const html = `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8">
    <title>${pdfDate} ${dInfo?.name} 予約一覧</title>
    <style>
      body { font-family: 'Noto Sans JP', 'Meiryo', sans-serif; padding: 24px; font-size: 13px; color: #1c1c2e; }
      h1 { font-size: 18px; margin-bottom: 4px; }
      .sub { font-size: 12px; color: #666; margin-bottom: 20px; }
      table { width: 100%; border-collapse: collapse; }
      th { background: #1c1c2e; color: #fff; padding: 8px 10px; text-align: left; font-size: 12px; }
      td { padding: 8px 10px; border-bottom: 1px solid #e5e0d8; font-size: 13px; }
      tr:nth-child(even) td { background: #fafafa; }
      .footer { margin-top: 20px; font-size: 11px; color: #aaa; }
      @media print { body { padding: 0; } }
    </style></head><body>
    <h1>📋 ${dInfo?.name}　予約患者一覧</h1>
    <div class="sub">診療日：${pdfDate}　／　出力日時：${new Date().toLocaleString("ja-JP")}</div>
    <table>
      <thead><tr><th>#</th><th>時間</th><th>お名前</th><th>診察券番号</th><th>電話番号</th><th>備考</th><th>受診</th></tr></thead>
      <tbody>${rows.length ? rows : '<tr><td colspan="7" style="text-align:center;padding:20px;color:#aaa">予約がありません</td></tr>'}</tbody>
    </table>
    <div class="footer">総予約数：${targets.length}名　／　受診済：${targets.filter(r=>r.visited).length}名</div>
    <script>window.onload=()=>{window.print();}<\/script>
    </body></html>`;

    const w = window.open("", "_blank");
    w.document.write(html);
    w.document.close();
  };

  return (
    <div className="card">
      <div className="card-hd"><div className="card-ttl">日別 予約患者一覧 PDF出力</div></div>
      <div className="card-bd">
        <div style={{display:"flex",gap:14,marginBottom:24,flexWrap:"wrap",alignItems:"flex-end"}}>
          <div>
            <div className="fl" style={{marginBottom:6}}>診療日</div>
            <input type="date" className="fc" style={{width:"auto"}} value={pdfDate} onChange={e=>setPdfDate(e.target.value)}/>
          </div>
          <div>
            <div className="fl" style={{marginBottom:6}}>診療科</div>
            <select className="fc" style={{width:"auto"}} value={pdfDept} onChange={e=>setPdfDept(e.target.value)}>
              {DEPARTMENTS.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <button className="btn btn-p" onClick={handlePrint} style={{marginBottom:1}}>
            🖨 印刷 / PDF保存
          </button>
        </div>

        {/* プレビュー */}
        <div style={{border:"1.5px solid var(--line)",borderRadius:10,overflow:"hidden"}}>
          <div style={{background:"var(--ink)",color:"#fff",padding:"12px 18px"}}>
            <div style={{fontWeight:700,fontSize:16}}>{dInfo?.name}　予約患者一覧</div>
            <div style={{fontSize:12,opacity:.6,marginTop:2}}>診療日：{pdfDate}　／　{targets.length}名</div>
          </div>
          <div className="twrap">
            <table>
              <thead><tr>
                <th style={{width:36}}>#</th>
                <th>時間</th>
                <th>お名前</th>
                <th>診察券番号</th>
                <th>電話番号</th>
                <th>備考</th>
                <th style={{textAlign:"center"}}>受診</th>
              </tr></thead>
              <tbody>
                {targets.length===0 && <tr><td colSpan={7} style={{textAlign:"center",color:"var(--ink2)",padding:28}}>この日の予約はありません</td></tr>}
                {targets.map((r,i) => (
                  <tr key={r.id} style={{background:r.visited?"#f4fbf4":""}}>
                    <td style={{color:"var(--ink2)",fontSize:12}}>{i+1}</td>
                    <td style={{fontWeight:700}}>{r.time}</td>
                    <td>{r.name}</td>
                    <td style={{fontSize:13}}>{r.cardNo||"—"}</td>
                    <td style={{fontSize:13}}>{r.phone}</td>
                    <td style={{fontSize:12,color:"var(--ink2)"}}>{r.memo||""}</td>
                    <td style={{textAlign:"center",fontSize:18}}>{r.visited?"✅":""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {targets.length > 0 && (
            <div style={{padding:"10px 18px",background:"#fafafa",fontSize:13,color:"var(--ink2)",borderTop:"1px solid var(--line)",display:"flex",gap:20}}>
              <span>総予約数：<strong>{targets.length}</strong>名</span>
              <span>受診済：<strong style={{color:"#2d7a2d"}}>{targets.filter(r=>r.visited).length}</strong>名</span>
              <span>未受診：<strong style={{color:"var(--red)"}}>{targets.filter(r=>!r.visited).length}</strong>名</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== ADMIN VIEW =====
function AdminView({reservations, setReservations, slots, setSlots, holidays, setHolidays}) {
  const [tab, setTab] = useState("list");
  const [fd, setFd] = useState("all");
  const [fdate, setFdate] = useState("");
  const [fst, setFst] = useState("all");
  const [toast, setToast] = useState(null);
  const [editDept, setEditDept] = useState(null);
  const [cy, setCy] = useState(new Date().getFullYear());
  const [cm, setCm] = useState(new Date().getMonth());

  const show = (msg) => setToast(msg);
  const cancelR = (id) => { setReservations(p => p.map(r => r.id===id ? {...r,status:"cancelled"} : r)); show("キャンセルしました"); };
  const restoreR = (id) => { setReservations(p => p.map(r => r.id===id ? {...r,status:"confirmed"} : r)); show("予約を復元しました"); };
  const toggleVisited = (id) => {
    setReservations(p => p.map(r => r.id===id ? {...r, visited: !r.visited} : r));
  };

  const filtered = reservations.filter(r => {
    if (fd !== "all" && r.dept !== fd) return false;
    if (fdate && r.date !== fdate) return false;
    if (fst !== "all" && r.status !== fst) return false;
    return true;
  });

  const dColor = id => DEPARTMENTS.find(d=>d.id===id)?.color || "#888";
  const dName  = id => DEPARTMENTS.find(d=>d.id===id)?.name  || id;

  const statusBadge = (r) => {
    if (r.status === "cancelled") return <span className="badge" style={{background:"#fff0f0",color:"#c53030",borderColor:"#e05555"}}>キャンセル</span>;
    if (r.visited) return <span className="badge" style={{background:"#eaf4ea",color:"#2d7a2d",borderColor:"#4caf50"}}>受診済</span>;
    return <span className="badge" style={{background:"var(--teal-bg)",color:"var(--teal)",borderColor:"var(--teal)"}}>確定</span>;
  };

  const deptBadge = id => { const c=dColor(id); return <span className="badge" style={{background:c+"22",color:c,borderColor:c}}>{dName(id)}</span>; };

  const changeSlot = (dept, time, delta) => {
    setSlots(p => ({ ...p, [dept]: { ...p[dept], [time]: Math.max(0, (p[dept]?.[time]??3) + delta) } }));
  };

  const renderSlotEditor = () => {
    if (!editDept) return <div style={{color:"var(--ink2)",fontSize:14,padding:"24px 0"}}>左の診療科を選択してください</div>;
    const times = getTimesForDept(editDept);
    const am = times.filter(t => parseInt(t) < 12);
    const pm = times.filter(t => parseInt(t) >= 12);
    const group = (label, list) => (
      <>
        <div className="slot-sec">{label}</div>
        {list.map(t => (
          <div key={t} className="slot-row">
            <div className="slot-time">{t}</div>
            <div className="slot-ctrl">
              <button className="btn btn-g btn-sm" onClick={() => changeSlot(editDept,t,-1)}>−</button>
              <div className="slot-val">{slots[editDept]?.[t]??3}</div>
              <button className="btn btn-g btn-sm" onClick={() => changeSlot(editDept,t,+1)}>＋</button>
              <span style={{fontSize:12,color:"var(--ink2)"}}>枠</span>
            </div>
          </div>
        ))}
      </>
    );
    return (
      <div>
        {group("午前",am)}
        {group("午後",pm)}
        <div style={{marginTop:16}}>
          <button className="btn btn-t" onClick={()=>show("設定を保存しました")}>保存する</button>
        </div>
      </div>
    );
  };

  const renderHolCal = () => {
    const days = getDaysInMonth(cy,cm); const first = getFirstDay(cy,cm);
    const cells = [];
    for (let i=0;i<first;i++) { const pd=getDaysInMonth(cy,cm-1<0?11:cm-1); cells.push({date:fmtDate(new Date(cy,cm-1,pd-first+i+1)),day:pd-first+i+1,cur:false}); }
    for (let i=1;i<=days;i++) cells.push({date:fmtDate(new Date(cy,cm,i)),day:i,cur:true});
    while (cells.length%7!==0) { const i=cells.length-first-days+1; cells.push({date:fmtDate(new Date(cy,cm+1,i)),day:i,cur:false}); }
    const toggle = ds => setHolidays(p => { const n=new Set(p); n.has(ds)?n.delete(ds):n.add(ds); return n; });
    return (
      <div>
        <div className="cal-hdr">
          <button className="btn btn-g btn-sm" onClick={()=>{if(cm===0){setCy(y=>y-1);setCm(11)}else setCm(m=>m-1)}}>‹</button>
          <div className="cal-mo">{cy}年 {cm+1}月</div>
          <button className="btn btn-g btn-sm" onClick={()=>{if(cm===11){setCy(y=>y+1);setCm(0)}else setCm(m=>m+1)}}>›</button>
        </div>
        <div className="cal-grid">
          {["日","月","火","水","木","金","土"].map(d=><div key={d} className="cdn">{d}</div>)}
          {cells.map((c,i) => {
            const dow=i%7; const isH=holidays.has(c.date);
            let cls="cd";
            if(!c.cur) cls+=" om";
            if(isH) cls+=" hol-mark";
            if(dow===0&&!isH) cls+=" sun"; if(dow===6&&!isH) cls+=" sat";
            if(c.date===TODAY) cls+=" tod";
            return <div key={i} className={cls} onClick={()=>c.cur&&toggle(c.date)}>{c.day}</div>;
          })}
        </div>
        <div style={{marginTop:12,display:"flex",gap:16,fontSize:12,color:"var(--ink2)",alignItems:"center"}}>
          <span><span style={{display:"inline-block",width:10,height:10,borderRadius:"50%",background:"var(--red)",marginRight:5,verticalAlign:"middle"}}/>休診日</span>
          <span style={{fontSize:11}}>※ 日付をクリックして切り替え</span>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="pg-ttl">スタッフ管理画面</div>
      <div className="pg-sub">予約の確認・管理・設定を行います</div>
      <div className="atabs">
        {[["list","📋 予約一覧"],["pdf","🖨 日別PDF出力"],["slots","⏱ 予約枠設定"],["holidays","📅 休診日設定"]].map(([k,l]) => (
          <button key={k} className={`atab${tab===k?" on":""}`} onClick={()=>setTab(k)}>{l}</button>
        ))}
      </div>

      {tab==="list" && (
        <div className="card">
          <div className="card-hd">
            <div className="card-ttl">予約一覧</div>
            <div style={{fontSize:13,color:"var(--ink2)"}}>{filtered.length}件</div>
          </div>
          <div className="card-bd" style={{paddingTop:14}}>
            <div className="frow">
              <select className="fc" style={{width:"auto"}} value={fd} onChange={e=>setFd(e.target.value)}>
                <option value="all">全診療科</option>
                {DEPARTMENTS.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input type="date" className="fc" style={{width:"auto"}} value={fdate} onChange={e=>setFdate(e.target.value)}/>
              <select className="fc" style={{width:"auto"}} value={fst} onChange={e=>setFst(e.target.value)}>
                <option value="all">全ステータス</option>
                <option value="confirmed">確定のみ</option>
                <option value="cancelled">キャンセルのみ</option>
              </select>
              {(fd!=="all"||fdate||fst!=="all") && <button className="btn btn-g btn-sm" onClick={()=>{setFd("all");setFdate("");setFst("all")}}>クリア</button>}
            </div>
            <div className="twrap">
              <table>
                <thead><tr>
                  <th>受診</th><th>予約番号</th><th>診療科</th><th>日時</th><th>お名前</th><th>電話番号</th><th>診察券番号</th><th>備考</th><th>状態</th><th>操作</th>
                </tr></thead>
                <tbody>
                  {filtered.length===0 && <tr><td colSpan={10} style={{textAlign:"center",color:"var(--ink2)",padding:32}}>予約がありません</td></tr>}
                  {filtered.map(r => (
                    <tr key={r.id} style={{opacity:r.status==="cancelled"?0.5:1, background:r.visited?"#f4fbf4":""}}>
                      <td>
                        {r.status!=="cancelled" && (
                          <input type="checkbox" checked={!!r.visited} onChange={()=>toggleVisited(r.id)}
                            style={{width:20,height:20,cursor:"pointer",accentColor:"#2d7a2d"}}
                            title="受診済みにする"/>
                        )}
                      </td>
                      <td style={{fontFamily:"monospace",fontWeight:700,fontSize:12}}>{r.id}</td>
                      <td>{deptBadge(r.dept)}</td>
                      <td style={{whiteSpace:"nowrap",fontSize:13}}>{r.date}<br/><strong>{r.time}</strong></td>
                      <td>{r.name}</td>
                      <td style={{fontSize:12}}>{r.phone}</td>
                      <td style={{fontSize:12}}>{r.cardNo||"—"}</td>
                      <td style={{fontSize:11,color:"var(--ink2)",maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.memo||"—"}</td>
                      <td>{statusBadge(r)}</td>
                      <td>{r.status==="confirmed"
                        ? <button className="btn btn-d btn-sm" onClick={()=>cancelR(r.id)}>キャンセル</button>
                        : r.status==="cancelled" ? <button className="btn btn-g btn-sm" onClick={()=>restoreR(r.id)}>復元</button> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab==="pdf" && (
        <PdfTab reservations={reservations} />
      )}

      {tab==="slots" && (
        <div className="admin2">
          <div className="card">
            <div className="card-hd"><div className="card-ttl">診療科</div></div>
            <div className="card-bd" style={{padding:12}}>
              {DEPARTMENTS.map(d => (
                <div key={d.id} className={`slot-dept-item${editDept===d.id?" sel":""}`} onClick={()=>setEditDept(d.id)}>
                  <div className="dot" style={{background:d.color}}/>
                  <div>
                    <div style={{fontSize:16,fontWeight:500}}>{d.name}</div>
                    <div style={{fontSize:13,color:"var(--ink2)"}}>{(d.id==="pediatrics"||d.id==="internal")?"15分毎":"30分毎"}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-hd">
              <div className="card-ttl">予約枠数の設定</div>
              {editDept && <div style={{fontSize:13,color:"var(--ink2)"}}>{dName(editDept)}</div>}
            </div>
            <div className="card-bd">{renderSlotEditor()}</div>
          </div>
        </div>
      )}

      {tab==="holidays" && (
        <div className="card" style={{maxWidth:460}}>
          <div className="card-hd"><div className="card-ttl">休診日の設定</div></div>
          <div className="card-bd">
            <p style={{fontSize:13,color:"var(--ink2)",marginBottom:18}}>毎週水曜・日曜、第1・第3土曜、および日本の祝日は休診日として自動設定されています。カレンダーをクリックして追加・解除できます。</p>
            {renderHolCal()}
            <div style={{marginTop:16}}>
              <button className="btn btn-t" onClick={()=>show("休診日設定を保存しました")}>保存する</button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast msg={toast} onClose={()=>setToast(null)}/>}
    </div>
  );
}

// ===== STORAGE HELPERS =====
const LS_KEYS = {
  reservations: "clinic_reservations",
  slots:        "clinic_slots",
  holidays:     "clinic_holidays",
};

function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    if (v === null) return fallback;
    const parsed = JSON.parse(v);
    // holidaysはSetに変換
    if (key === LS_KEYS.holidays) return new Set(parsed);
    return parsed;
  } catch { return fallback; }
}

function lsSet(key, value) {
  try {
    // SetはArrayに変換して保存
    const data = value instanceof Set ? [...value] : value;
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) { console.warn("localStorage保存エラー:", e); }
}

// ===== SUPABASE設定（将来の接続先） =====
// Supabaseを使う場合は以下のコメントを外して設定してください:
//
// import { createClient } from '@supabase/supabase-js'
// const SUPABASE_URL = "https://xxxxxxxx.supabase.co"
// const SUPABASE_ANON_KEY = "your-anon-key"
// const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
//
// 使用例（予約一覧の取得）:
// const { data } = await supabase.from('reservations').select('*')
//
// 使用例（予約の追加）:
// await supabase.from('reservations').insert([newReservation])
//
// ※ Supabaseの設定手順はREADMEを参照してください

// ===== ROOT =====
export default function App() {
  const [view, setView] = useState("patient");
  const [ready, setReady] = useState(false);

  // localStorage から初期値を読み込む
  const [reservations, setReservations] = useState([]);
  const [slots, setSlots] = useState(generateInitialSlots);
  const [holidays, setHolidays] = useState(() => generateInitialHolidays());

  // 起動時にlocalStorageからロード
  useEffect(() => {
    const savedR = lsGet(LS_KEYS.reservations, null);
    if (savedR) setReservations(savedR);

    const savedS = lsGet(LS_KEYS.slots, null);
    if (savedS) setSlots(savedS);

    const savedH = lsGet(LS_KEYS.holidays, null);
    if (savedH) setHolidays(savedH);

    setReady(true);
  }, []);

  // 変更があるたびにlocalStorageへ自動保存
  useEffect(() => { if (ready) lsSet(LS_KEYS.reservations, reservations); }, [reservations, ready]);
  useEffect(() => { if (ready) lsSet(LS_KEYS.slots, slots); }, [slots, ready]);
  useEffect(() => { if (ready) lsSet(LS_KEYS.holidays, holidays); }, [holidays, ready]);

  if (!ready) return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"Noto Sans JP, sans-serif",color:"#5A5A7A"}}>
      読み込み中...
    </div>
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <header className="hdr">
          <div className="hdr-logo">
            ☤ Clinic
            <small>Reservation</small>
          </div>
          <div className="nav">
            <button className={`nav-btn${view==="patient"?" on":""}`} onClick={()=>setView("patient")}>患者予約</button>
            <button className={`nav-btn${view==="admin"?" on":""}`} onClick={()=>setView("admin")}>スタッフ管理</button>
          </div>
        </header>
        <main className="main">
          {view==="patient"
            ? <PatientView reservations={reservations} setReservations={setReservations} slots={slots} holidays={holidays}/>
            : <AdminView reservations={reservations} setReservations={setReservations} slots={slots} setSlots={setSlots} holidays={holidays} setHolidays={setHolidays}/>
          }
        </main>
      </div>
    </>
  );
}
