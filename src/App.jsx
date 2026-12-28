import DatabaseSync from "./DatabaseSync.jsx";
import { useEffect, useRef, useState } from "react";
import "./App.css";

/**
 * Luqadaha / Translations
 * Qoraallada English iyo Af-Soomaaliga ee interface-ka.
 */

const profileKeys = ["xogAppliances","xogPrice","xogDisplayName","xogMeterLogs","xogMessages","xogMonthlyBills","xogBudget","xogHousehold","xogCurrency"];
function profileKey(key) {
  const profile = localStorage.getItem("xogActiveProfile");
  return profile ? "xogProfile:" + encodeURIComponent(profile) + ":" + key : key;
}
const profileStorage = {
  getItem: key => localStorage.getItem(profileKey(key)),
  setItem: (key, value) => localStorage.setItem(profileKey(key), value),
  removeItem: key => localStorage.removeItem(profileKey(key))
};
function openLocalProfile(username) {
  const previous = localStorage.getItem("xogActiveProfile");
  if (!previous && !localStorage.getItem("xogLegacyMigrated")) {
    for (const key of profileKeys) {
      const value = localStorage.getItem(key);
      if (value !== null) localStorage.setItem("xogProfile:" + encodeURIComponent(username) + ":" + key, value);
    }
    localStorage.setItem("xogLegacyMigrated", "yes");
  }
  localStorage.setItem("xogActiveProfile", username);
}

const translations = {
  en: {
    dashboard: "Dashboard",
    appliances: "Appliances",
    calculation: "Calculation",
    reports: "Reports",
    ai: "AI Assistant",
    settings: "Settings",
    logout: "Logout",
    welcome: "Welcome back",
    subtitle: "Track your electricity use and manage your energy costs.",
    add: "Add Appliance",
    daily: "Daily usage",
    monthly: "Monthly usage",
    bill: "Monthly bill",
    devices: "Total appliances",
    search: "Search appliance...",
    name: "Appliance name",
    watts: "Power (Watts)",
    hours: "Hours per day",
    quantity: "Quantity",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    noAppliances: "No appliances added yet.",
    previous: "Previous meter reading",
    current: "Current meter reading",
    rate: "Price per kWh",
    used: "Electricity used",
    totalCost: "Total cost",
    previousPhoto: "Previous meter photo",
    currentPhoto: "Current meter photo",
    upload: "Click here to upload or take a photo",
    reading: "Enter meter reading",
    saveReading: "Save reading",
    reportsTitle: "Electricity reports",
    aiTitle: "Your Electricity Assistant",
    aiDescription: "Ask me anything about electricity and household energy.",
    ask: "Write your question...",
    send: "Send",
    settingsTitle: "System settings",
    displayName: "Display name",
    language: "Language",
    price: "Electricity price",
    saveSettings: "Save settings",
    login: "Sign in",
    signup: "Sign up",
    username: "Username or email",
    password: "Password",
    confirmPassword: "Confirm password",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    createAccount: "Create account",
    loginText: "Manage your household electricity with XOG-OGAAL.",
    emptyReports: "Add appliances to view your reports.",
    topAppliance: "Highest energy user",
    tips: "Energy saving tips",
    logoutConfirm: "Are you sure you want to log out?"
  },

  so: {
    dashboard: "Bogga Hore",
    appliances: "Qalabka Guriga",
    calculation: "Xisaabinta",
    reports: "Warbixinnada",
    ai: "Kaaliyaha AI",
    settings: "Dejinta",
    logout: "Ka Bax",
    welcome: "Soo dhawoow",
    subtitle: "La soco isticmaalka korontada iyo kharashkaaga.",
    add: "Ku dar Qalab",
    daily: "Isticmaalka Maalintii",
    monthly: "Isticmaalka Bishii",
    bill: "Biilka Bishii",
    devices: "Wadarta Qalabka",
    search: "Raadi qalab...",
    name: "Magaca qalabka",
    watts: "Awoodda (Watt)",
    hours: "Saacadaha maalintii",
    quantity: "Tirada",
    save: "Kaydi",
    cancel: "Ka noqo",
    delete: "Tirtir",
    noAppliances: "Weli qalab lama darin.",
    previous: "Akhriskii hore ee mitirka",
    current: "Akhriska hadda ee mitirka",
    rate: "Qiimaha halkii kWh",
    used: "Korontada la isticmaalay",
    totalCost: "Wadarta kharashka",
    previousPhoto: "Sawirka akhriskii hore",
    currentPhoto: "Sawirka akhriska hadda",
    upload: "Halkan guji si aad sawir u geliso ama u qaaddo",
    reading: "Geli tirada mitirka",
    saveReading: "Kaydi akhriska",
    reportsTitle: "Warbixinnada Korontada",
    aiTitle: "Kaaliyahaaga Korontada",
    aiDescription: "I weydii su'aal kasta oo ku saabsan korontada iyo tamarta guriga.",
    ask: "Halkan ku qor su'aashaada...",
    send: "Dir",
    settingsTitle: "Dejinta System-ka",
    displayName: "Magaca muuqanaya",
    language: "Luqadda",
    price: "Qiimaha korontada",
    saveSettings: "Kaydi Dejinta",
    login: "Gal System-ka",
    signup: "Isdiiwaangeli",
    username: "Magaca ama iimaylka",
    password: "Furaha sirta ah",
    confirmPassword: "Xaqiiji furaha sirta ah",
    noAccount: "Akoon ma lihid?",
    haveAccount: "Akoon ma leedahay?",
    createAccount: "Samee Akoon",
    loginText: "Maamul isticmaalka korontada gurigaaga adigoo adeegsanaya XOG-OGAAL.",
    emptyReports: "Ku dar qalabka guriga si aad u aragto warbixinnada.",
    topAppliance: "Qalabka korontada ugu badan isticmaala",
    tips: "Talooyin kaydinta korontada",
    logoutConfirm: "Ma hubtaa inaad ka baxayso system-ka?"
  }
};

/**
 * Qalabka tusaalaha ah
 * Liiska qalabka lagu dooran karo foomka.
 */
const starterAppliances = [
  { name: "Fan / Marawaxad", watts: 75 },
  { name: "TV", watts: 100 },
  { name: "Refrigerator / Talaagad", watts: 250 },
  { name: "Light / Laydh", watts: 12 },
  { name: "Air Conditioner / AC", watts: 1500 },
  { name: "Washing Machine / Qasaalad", watts: 500 },
  { name: "Iron / Kaawiyad", watts: 1000 },
  { name: "Water Pump / Bambo", watts: 750 }
];

/**
 * Xisaabinta tamarta
 * Xisaabi isticmaalka maalinlaha iyo billaha, oo ay ku jirto standby.
 */
const dailyKwh = appliance => {
  const standbyHours = Math.max(0, 24 - appliance.hours);
  const standbyWatts = Number(appliance.standby) || 0;
  const wattsHours = appliance.watts * appliance.hours + standbyWatts * standbyHours;
  return (wattsHours * appliance.quantity) / 1000;
};
const monthlyKwh = a => dailyKwh(a) * (a.days || 30);
const currencySymbol = () => ({ USD: "$", SOS: "Sh", EUR: "€", GBP: "£" }[profileStorage.getItem("xogCurrency")] || "$");
const categories = [
  ["cooling","Cooling & fans","Qaboojiye & Marawaxad"],
  ["lighting","Lighting","Iftiimin"], ["kitchen","Kitchen","Jikada"],
  ["electronics","Electronics","Elektaroonig"], ["laundry","Laundry","Dhaqid"],
  ["other","Other","Kale"]
];
const localLabel = (language, en, so) => language === "so" ? so : en;
const categoryLabel = (id, language) => {
  const c = categories.find(x => x[0] === id) || categories[5];
  return c[language === "so" ? 2 : 1];
};


/**
 * App — maamulka guud
 * Waxay isku xirtaa bogagga, xogta iyo dejinta.
 */
function App() {
  // Gelitaanka iyo diiwaangelinta
  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("xogLoggedIn") === "yes"
  );

  const [authMode, setAuthMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Bogga, luqadda iyo dejinta muuqaalka
  const [page, setPage] = useState("Dashboard");
  const [language, setLanguage] = useState(
    localStorage.getItem("xogLanguage") || "en"
  );

  const [price, setPrice] = useState(
    profileStorage.getItem("xogPrice") || "0.50"
  );

  const [displayName, setDisplayName] = useState(
    (profileStorage.getItem("xogDisplayName") || "").includes("@") ? "" : (profileStorage.getItem("xogDisplayName") || "")
  );

  // Qalabka la kaydiyey iyo qalabka hadda shaqaynaya
  const [allAppliances, setAppliances] = useState(() =>
    JSON.parse(profileStorage.getItem("xogAppliances") || "[]")
  );

  const appliances = allAppliances.filter(a => a.active !== false);
  const [theme, setTheme] = useState(() => localStorage.getItem("xogTheme") || "light");
  const [budget, setBudget] = useState(() => profileStorage.getItem("xogBudget") || "120");
  const [household, setHousehold] = useState(() => profileStorage.getItem("xogHousehold") || "home");
  const [currency, setCurrency] = useState(() => profileStorage.getItem("xogCurrency") || "USD");
  const [editing, setEditing] = useState(null);
  const [reportTab, setReportTab] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [signupName, setSignupName] = useState("");
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("xogTheme", theme);
  }, [theme]);
  const [showAdd, setShowAdd] = useState(false);
  function openEditor(item = null) {
    setEditing(item);
    setShowAdd(true);
  }

  function closeEditor() {
    setShowAdd(false);
    setEditing(null);
  }

  // Akhrisyada mitirka iyo sawirradooda
  const [previousReading, setPreviousReading] = useState("");
  const [currentReading, setCurrentReading] = useState("");
  const [previousPhoto, setPreviousPhoto] = useState("");
  const [currentPhoto, setCurrentPhoto] = useState("");

  // Taariikhda mitirka iyo wada sheekaysiga
  const [meterLogs, setMeterLogs] = useState(() =>
    JSON.parse(profileStorage.getItem("xogMeterLogs") || "[]")
  );

  const [question, setQuestion] = useState("");
  const [aiOnline, setAiOnline] = useState(false);
  const [aiAvailable, setAiAvailable] = useState(false);
  const [chatPending, setChatPending] = useState(false);
  useEffect(() => {
    fetch("/api/status").then(r => r.json())
      .then(data => setAiAvailable(data.available === true)).catch(() => setAiAvailable(false));
  }, []);

  // Nadiifi sawirrada marka laga baxo bogga Calculation
  const [lastPage, setLastPage] = useState(page);
  if (page !== lastPage) {
    setLastPage(page);
    if (page !== "Calculation") {
      setPreviousPhoto("");
      setCurrentPhoto("");
    }
  }

  const [messages, setMessages] = useState(() =>
    JSON.parse(profileStorage.getItem("xogMessages") || "[]")
  );

  // Qoraallada luqadda la doortay
  const t = translations[language] || translations.en;
  const publicName = displayName.includes("@") ? "" : displayName.trim();

  // Ku kaydi xogta browser-ka marka ay isbeddesho
  useEffect(() => {
    profileStorage.setItem("xogAppliances", JSON.stringify(allAppliances));
  }, [allAppliances]);

  useEffect(() => {
    localStorage.setItem("xogLanguage", language);
  }, [language]);

  useEffect(() => {
    profileStorage.setItem("xogPrice", price);
  }, [price]);

  useEffect(() => {
    profileStorage.setItem("xogMeterLogs", JSON.stringify(meterLogs));
  }, [meterLogs]);

  useEffect(() => {
    profileStorage.setItem("xogMessages", JSON.stringify(messages));
  }, [messages]);

  // Wadarta isticmaalka iyo kharashka
  const monthlyUsage = appliances.reduce((sum, a) => sum + monthlyKwh(a), 0);
  const monthlyBill = monthlyUsage * Number(price);

  const usedKwh = Math.max(
    0,
    Number(currentReading || 0) - Number(previousReading || 0)
  );

  const meterCost = usedKwh * Number(price);

  // Gelitaanka iyo ka bixitaanka
  function handleLogin(e) {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      alert(language === "so" ? "Fadlan buuxi xogta." : "Please fill in your details.");
      return;
    }

    if (authMode === "signup" && password !== confirmPassword) {
      alert(language === "so" ? "Furayaasha sirta ah isma laha." : "Passwords do not match.");
      return;
    }


    const profile = username.trim().toLowerCase();
    openLocalProfile(profile);
    localStorage.setItem("xogUser", profile);
    if (authMode === "signup" && signupName.trim()) {
      profileStorage.setItem("xogDisplayName", signupName.trim());
    } else if (!profileStorage.getItem("xogDisplayName") && !profile.includes("@")) {
      profileStorage.setItem("xogDisplayName", username.trim());
    }
    localStorage.setItem("xogLoggedIn", "yes");
    window.location.reload();
  }

  function logout() {
    if (window.confirm(t.logoutConfirm)) {
      localStorage.removeItem("xogLoggedIn");
      setLoggedIn(false);
      setPage("Dashboard");
    }
  }

  // Kaydinta akhriska iyo gelinta sawirrada
  function saveMeterReading() {
    if (
      previousReading === "" ||
      currentReading === "" ||
      Number(currentReading) < Number(previousReading)
    ) {
      alert(language === "so"
        ? "Fadlan hubi akhrisyada mitirka."
        : "Please check the meter readings.");
      return;
    }

    const log = {
      id: Date.now(),
      previous: Number(previousReading),
      current: Number(currentReading),
      used: usedKwh,
      cost: meterCost,
      date: new Date().toLocaleDateString()
    };

    setMeterLogs([log, ...meterLogs]);
    alert(language === "so" ? "Akhriska waa la kaydiyey." : "Reading saved.");
  }

  function uploadPhoto(file, setter) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => setter(reader.result);
    reader.readAsDataURL(file);
  }

  // Xogta tusaalaha ah iyo soo dejinta CSV
  function loadSample() {
    setAppliances([
      { id: 1, name: "Fan / Marawaxad", watts: 75, hours: 7, quantity: 2 },
      { id: 2, name: "TV", watts: 100, hours: 5, quantity: 1 },
      { id: 3, name: "Refrigerator / Talaagad", watts: 250, hours: 12, quantity: 1 },
      { id: 4, name: "LED Light / Laydh", watts: 12, hours: 6, quantity: 4 }
    ]);
  }

  function exportCSV() {
    const rows = [
      ["Appliance", "Watts", "Hours", "Quantity", "Daily kWh", "Monthly Cost"],
      ...appliances.map(item => [
        item.name,
        item.watts,
        item.hours,
        item.quantity,
        (dailyKwh(item)).toFixed(2),
        (dailyKwh(item) * (item.days || 30) * Number(price)).toFixed(2)
      ])
    ];

    const csv = rows.map(row => row.join(",")).join("\n");
    const file = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "xog-ogaal-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }


  // Only electricity information is included in the optional online context.
  const chatData = {
    appliances: appliances.map(({ name, watts, hours, quantity, days, standby }) =>
      ({ name, watts, hours, quantity, days, standby })),
    price: Number(price), currency, monthlyUsage, monthlyBill,
    lastReading: meterLogs[0] ? {
      current: meterLogs[0].current, previous: meterLogs[0].previous,
      used: Number(meterLogs[0].used), cost: Number(meterLogs[0].cost), date: meterLogs[0].date
    } : null
  };
  function getAIAnswer(text) {
    return localElectricityReply(text, messages, chatData, language).text;
  }
  async function sendMessage(e) {
    e.preventDefault();
    const text = question.trim();
    if (!text || chatPending) return;
    const user = { id: Date.now(), role: "user", text };
    const history = [...messages, user];
    setMessages(history);
    setQuestion("");
    setChatPending(true);
    let answer;
    if (aiOnline && aiAvailable && isElectricityTopic(text, chatData)) {
      try {
        const response = await fetch("/api/electricity-chat", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: history.slice(-12), context: chatData, language })
        });
        if (!response.ok) throw new Error("AI unavailable");
        const result = await response.json();
        if (!result.text) throw new Error("Empty answer");
        const priorLanguage = [...messages].reverse().find(m => m.replyLanguage)?.replyLanguage;
        answer = { text: result.text, replyLanguage: /soomaali|somali/i.test(text) ? "so"
          : /speak english|in english/i.test(text) ? "en" : (priorLanguage || language) };
      } catch {
        answer = localElectricityReply(text, messages, chatData, language);
        answer.text = (language === "so" ? "AI-ga internetka lama helin. Talo gudaha ah: " :
          "Online AI is unavailable. Local guidance: ") + answer.text;
      }
    } else {
      answer = localElectricityReply(text, messages, chatData, language);
    }
    setMessages(old => [...old, { id: Date.now(), role: "assistant", ...answer }]);
    setChatPending(false);
  }
  const chatProps = { language, messages, question, setQuestion, sendMessage,
    pending: chatPending, online: aiOnline, setOnline: setAiOnline, available: aiAvailable };

  // Bogga gelitaanka
  if (!loggedIn) {
    return (
      <div className="login-screen">
        <div className="login-decoration"></div>

        <div className="login-card">
          <div className="brand-logo">⚡</div>
          <h1>XOG-OGAAL</h1>
          <p className="login-subtitle">Smart Electricity Cost</p>

          <div className="auth-tabs">
            <button
              className={authMode === "login" ? "active" : ""}
              onClick={() => setAuthMode("login")}
            >
              {t.login}
            </button>

            <button
              className={authMode === "signup" ? "active" : ""}
              onClick={() => setAuthMode("signup")}
            >
              {t.signup}
            </button>
          </div>

          <form onSubmit={handleLogin}>
            {authMode === "signup" && <><label>{language === "so" ? "Magacaaga" : "Your name"}</label>
              <input value={signupName} onChange={e=>setSignupName(e.target.value)} required /></>}
            <label>{t.username}</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder={t.username}
              required
            />

            <label>{t.password}</label>
            <div className="password-field"><input type={showPassword ? "text" : "password"}
              value={password} onChange={e=>setPassword(e.target.value)} placeholder={t.password} required />
              <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={()=>setShowPassword(!showPassword)}>{showPassword ? "◉" : "◎"}</button></div>

            {authMode === "signup" && (
              <>
                <label>{t.confirmPassword}</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder={t.confirmPassword}
                  required
                />
              </>
            )}

            <button className="primary-button login-button">
              {authMode === "login" ? t.login : t.createAccount}
            </button>
          </form>

          <p className="login-note">{t.loginText}</p>

          <div className="login-language">
            <button onClick={()=>setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? "☀" : "☾"}</button>
            <button onClick={() => setLanguage("en")}>EN</button>
            <button onClick={() => setLanguage("so")}>SO</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    // Qaabka guud ee app-ka
    <div className="app-shell">

      {/* Liiska bogagga */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">⚡</div>
          <div>
            <h2>XOG-OGAAL</h2>
            <span>{language === "so" ? "Xisaabinta Korontada" : "Smart Electricity Cost"}</span>
          </div>
        </div>

        <nav>
          {[
            ["Dashboard", "▦", t.dashboard],
            ["Appliances", "ϟ", t.appliances],
            ["Calculation", "▤", t.calculation],
            ["Reports", "▥", t.reports],
            ["AI Assistant", "✦", t.ai],
            ["Settings", "⚙", t.settings]
          ].map(item => (
            <button
              key={item[0]}
              className={page === item[0] ? "nav-item active" : "nav-item"}
              onClick={() => { if(item[0] === "Reports") setReportTab(0); setPage(item[0]); }}
            >
              <span>{item[1]}</span>
              {item[2]}
            </button>
          ))}
        </nav>

        <button className="sidebar-logout" onClick={logout}>
          ↪ {t.logout}
        </button>
      </aside>

      <main className="main-area">

        {/* Cinwaanka, muuqaalka iyo luqadda */}
        <header className="topbar">
          <h2>{({ Dashboard: t.dashboard, Appliances: t.appliances, Calculation: t.calculation, Reports: t.reports, "AI Assistant": t.ai, Settings: t.settings })[page]}</h2>

          <div className="topbar-actions">
            <button className="theme-toggle" title={theme === "dark" ? "White Mode" : "Dark Mode"}
              aria-label={theme === "dark" ? "White Mode" : "Dark Mode"} onClick={()=>setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? "☀" : "☾"} <span>{theme === "dark" ? "White Mode" : "Dark Mode"}</span></button>
            <span className="price-badge">{currencySymbol()}{price}/kWh</span>

            <button
              className={language === "en" ? "language-active" : ""}
              onClick={() => setLanguage("en")}
            >
              EN
            </button>

            <button
              className={language === "so" ? "language-active" : ""}
              onClick={() => setLanguage("so")}
            >
              SO
            </button>

            <div className="user-avatar">
              {(publicName || "M").charAt(0).toUpperCase()}
            </div>

            <button className="logout-button" onClick={logout}>
              {t.logout}
            </button>
          </div>
        </header>

        {/* Bogga hore */}
        {page === "Dashboard" && <EnergyDashboard language={language}
          name={publicName} appliances={appliances} all={allAppliances} household={household} price={price} budget={budget} meterLogs={meterLogs} messages={messages}
          go={(p,tab=0)=>{setReportTab(tab);setPage(p);}} onAdd={()=>openEditor()} />}
        {/* Maamulka qalabka */}
        {page === "Appliances" && <ApplianceManager language={language} all={allAppliances} price={price}
          onEdit={openEditor} onAdd={()=>openEditor()} onChange={setAppliances} exportCSV={exportCSV} />}
        {/* Xisaabinta mitirka iyo qalabka */}
        {page === "Calculation" && (
          <div className="page-content">
            <div className="page-heading">
              <div>
                <span className="eyebrow">{language === "so" ? "XARUNTA AKHRISKA MITIRKA" : "METER READING CENTER"}</span>
                <h2>{t.calculation}</h2>
                <p>{language === "so"
                  ? "Soo geli labada sawir ee mitirka, kadibna xaqiiji akhrisyada."
                  : "Upload both meter photos and confirm the readings."}</p>
              </div>
            </div>

            <div className="calculation-grid">

              <section className="panel meter-form">
                <div className="panel-heading">
                  <div>
                    <span className="eyebrow">{language === "so" ? "XISAABINTA GACANTA" : "MANUAL CALCULATION"}</span>
                    <h3>{language === "so" ? "Xisaabinta mitirka korontada" : "Electricity meter calculation"}</h3>
                  </div>
                  <span className="panel-icon">◉</span>
                </div>

                <label>{t.previous} (kWh)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={previousReading}
                  onChange={e => setPreviousReading(e.target.value)}
                  placeholder="1250"
                />

                <label>{t.current} (kWh)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={currentReading}
                  onChange={e => setCurrentReading(e.target.value)}
                  placeholder="1375"
                />

                <label>{t.rate} ({currencySymbol()})</label>
                <input type="number" value={price} readOnly/>

                <div className="meter-result">
                  <div>
                    <span>{t.used}</span>
                    <strong>{usedKwh.toFixed(2)} kWh</strong>
                  </div>

                  <div>
                    <span>{t.totalCost}</span>
                    <strong>{currencySymbol()}{meterCost.toFixed(2)}</strong>
                  </div>

                  <p>
                    {Number(currentReading || 0)} − {Number(previousReading || 0)}
                    {" = "}{usedKwh.toFixed(2)} kWh
                  </p>

                  <button className="primary-button" onClick={saveMeterReading}>
                    {t.saveReading}
                  </button>
                </div>
              </section>

              <PhotoCalculation language={language} price={price} setPrice={setPrice}
                previousPhoto={previousPhoto} currentPhoto={currentPhoto} uploadPhoto={uploadPhoto}
                setPreviousPhoto={setPreviousPhoto} setCurrentPhoto={setCurrentPhoto} setMeterLogs={setMeterLogs} />
            </div>

            {/* Xisaabinta saacadaha waxay isla markiiba muujisaa kWh iyo kharashka. */}
            <EnergyCalculator language={language} price={price} appliances={appliances}
              onAdd={(item, rate) => {
                setPrice(String(rate));
                setAppliances(old => [...old, item]);
              }} />


            {meterLogs.length > 0 && (
              <section className="panel history-panel">
                <h3>{language === "so" ? "Taariikhda Akhrisyada" : "Reading History"}</h3>

                {meterLogs.slice(0, 5).map(log => (
                  <div className="history-row" key={log.id}>
                    <span>{log.date}</span>
                    <span>{log.previous} → {log.current} kWh</span>
                    <strong>{log.used.toFixed(2)} kWh · {currencySymbol()}{log.cost.toFixed(2)}</strong>
                  </div>
                ))}
              </section>
            )}
          </div>
        )}

        {/* Warbixinnada */}
        {page === "Reports" && (
          <ReportCenter key={reportTab} initialTab={reportTab} language={language} appliances={appliances} price={price}
            meterLogs={meterLogs} setMeterLogs={setMeterLogs} messages={messages}
            question={question} setQuestion={setQuestion} sendMessage={sendMessage}
            exportCSV={exportCSV} getAIAnswer={getAIAnswer} setMessages={setMessages} chatProps={chatProps} />
        )}

        {/* Kaaliyaha korontada */}

        {page === "AI Assistant" && <div className="page-content">
          <div className="page-heading"><div><h2>{t.ai}</h2>
            <p>{language === "so" ? "Wada sheekaysiga korontada gurigaaga." : "Your household electricity conversation."}</p>
          </div></div>
          <ElectricityChat {...chatProps} />
        </div>}

        {/* Dejinta koontada */}
        {page === "Settings" && <AccountSettings language={language} name={displayName} setName={setDisplayName}
          price={price} setPrice={setPrice} setLanguage={setLanguage} budget={budget} setBudget={setBudget}
          household={household} setHousehold={setHousehold} currency={currency} setCurrency={setCurrency}
          theme={theme} setTheme={setTheme} exportCSV={exportCSV} loadSample={loadSample}
          clearData={()=>{ if(window.confirm(language === "so" ? "Ma tirtiraysaa xogta?" : "Clear all usage data?")) {
            setAppliances([]); setMeterLogs([]); setMessages([]); profileStorage.removeItem("xogMonthlyBills");
          } }} />}
        {page === "Settings" && <DatabaseSync language={language} appliances={allAppliances}
          meterLogs={meterLogs} setAppliances={setAppliances} setMeterLogs={setMeterLogs} />}
        <footer className="footer">
          <span>© 2026 XOG-OGAAL</span>
          <span>{language === "so" ? "Maamulka Kharashka Korontada" : "Smart Electricity Cost Management"}</span>
        </footer>
      </main>

      {/* Foomka ku darista ama wax ka beddelka qalabka */}
      {showAdd && <DeviceEditor language={language} initial={editing} price={price} onClose={closeEditor}
        onSave={item=>{setAppliances(old=>editing ? old.map(a=>a.id===editing.id ? item : a) : [...old,item]);closeEditor();}} />}

    </div>
  );
}

/**
 * Empty — xog la'aan
 * Farriin la tuso marka liisku madhan yahay.
 */
function Empty({ text }) {
  return (
    <div className="empty-state">
      <span>▤</span>
      <p>{text}</p>
    </div>
  );
}

/**
 * PhotoUpload — sawirka mitirka
 * Doorashada iyo muuqaalka sawirka.
 */
function PhotoUpload({ title, image, onFile, language }) {
  const L = (en, so) => localLabel(language, en, so);
  return <label className="meter-dropzone">
    {image ? <img src={image} alt={title} /> : <svg viewBox="0 0 32 32" width="36" height="36"
      fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 10h6l3-4h6l3 4h6v17H4z" strokeLinejoin="round" />
      <circle cx="16" cy="18" r="5" />
    </svg>}
    <strong>{image ? L("Change photo", "Beddel sawirka") : L("Upload meter photo", "Soo geli sawirka mitirka")}</strong>
    {!image && <small>{L("Click to choose a photo from your device.", "Guji si aad sawir uga doorato qalabkaaga.")}</small>}
    <input type="file" accept="image/*" aria-label={title} onChange={e => {
      const file = e.target.files?.[0];
      if (file) onFile(file);
      e.target.value = "";
    }} />
  </label>;
}


/**
 * EnergyCalculator — xisaabiyaha qalabka
 * Xisaabi kWh iyo kharashka qalab keli ah.
 */
function EnergyCalculator({ language, price, appliances, onAdd }) {
  const L = (en, so) => language === "so" ? so : en;
  const [selected, setSelected] = useState("custom");
  const [name, setName] = useState("");
  const [power, setPower] = useState("1400");
  const [hours, setHours] = useState("");
  const [count, setCount] = useState("1");
  const [days, setDays] = useState("30");
  const [rate, setRate] = useState(String(price));

  // Marka qalab la doorto, soo buuxi xogtiisa. Saacadaha waa la beddeli karaa.
  function selectAppliance(id) {
    setSelected(id);
    const item = appliances.find(a => String(a.id) === id);
    if (!item) {
      setName("");
      setHours("");
      return;
    }
    setName(item.name);
    setPower(String(item.watts));
    setHours(String(item.hours));
    setCount(String(item.quantity));
    setDays(String(item.days || 30));
  }

  // Xisaabtu waxay cusboonaanaysaa mar kasta oo input-ku is beddelo.
  const valid = power !== "" && hours !== "" && count !== "" && days !== "" && rate !== "" &&
    Number.isFinite(Number(power)) && Number(power) > 0 &&
    Number(hours) >= 0 && Number(hours) <= 24 &&
    Number.isInteger(Number(count)) && Number(count) > 0 &&
    Number.isInteger(Number(days)) && Number(days) >= 1 && Number(days) <= 31 &&
    Number.isFinite(Number(rate)) && Number(rate) >= 0;
  const daily = valid ? Number(power) * Number(hours) * Number(count) / 1000 : 0;
  const monthly = daily * Number(days || 0);
  const money = value => currencySymbol() + value.toFixed(2);
  const result = value => valid ? value : "—";

  function field(label, value, setter, min, max, step = "any") {
    return (
      <label>
        {label}
        <input type="number" value={value} min={min} max={max} step={step}
          onChange={e => setter(e.target.value)} />
      </label>
    );
  }

  function addToList() {
    if (!valid || !name.trim()) return;
    onAdd({
      id: Date.now(),
      name: name.trim(),
      watts: Number(power),
      hours: Number(hours),
      quantity: Number(count),
      days: Number(days)
    }, Number(rate));
    setName("");
    setSelected("custom");
  }

  return (
    <section className="panel energy-calculator" aria-label={L("Automatic calculator", "Xisaabiyaha tooska ah")}>
      <div className="panel-heading">
        <div>
          <h3>{L("Automatic appliance calculator", "Xisaabiyaha Qalabka ee Tooska ah")}</h3>
          <p>{L(
            "Enter hours and the results update automatically.",
            "Geli saacadaha, natiijaduna si toos ah ayay isu beddelaysaa."
          )}</p>
        </div>
      </div>
      <div className="calculator-layout">
        <div className="calculator-fields">
          <label className="wide-field">
            {L("Choose a saved appliance", "Dooro qalab kaydsan")}
            <select value={selected} onChange={e => selectAppliance(e.target.value)}>
              <option value="custom">{L("Enter a new appliance", "Geli qalab cusub")}</option>
              {appliances.map(item => (
                <option key={item.id} value={String(item.id)}>{item.name}</option>
              ))}
            </select>
          </label>
          <label className="wide-field">
            {L("Appliance name", "Magaca Qalabka")}
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder={L("Air Conditioner", "Qaboojiye")} />
          </label>
          {field("Watts (W)", power, setPower, 1)}
          {field(L("Hours / Day", "Saacad / Maalin"), hours, setHours, 0, 24)}
          {field(L("Quantity", "Tirada"), count, setCount, 1, undefined, 1)}
          {field(L("Days / Month", "Maalmaha Bishii"), days, setDays, 1, 31, 1)}
          {field(L("Price per kWh", "Qiimaha halkii kWh"), rate, setRate, 0)}
        </div>
        <div className="calculator-results" aria-live="polite">
          <div className="result-grid">
            <Metric label={L("Daily kWh", "kWh Maalinle")} value={result(daily.toFixed(2) + " kWh")} />
            <Metric label={L("Daily cost", "Kharash Maalinle")} value={result(money(daily * Number(rate)))} />
            <Metric label={L("Monthly kWh", "kWh Bishii")} value={result(monthly.toFixed(2) + " kWh")} />
            <Metric label={L("Monthly cost", "Kharash Bishii")} value={result(money(monthly * Number(rate)))} />
          </div>
          <p>
            {valid
              ? Number(power) + " W × " + Number(hours) + " h × " + Number(count) +
                " ÷ 1000 = " + daily.toFixed(2) + " kWh"
              : L("Enter watts, hours, quantity, days and price.", "Geli Watts, saacadaha, tirada, maalmaha iyo qiimaha.")}
          </p>
          <div className="result-footer">
            <strong>{L("Yearly estimate", "Qiyaasta Sanadka")}: {result(money(monthly * Number(rate) * 12))}</strong>
            <button className="primary-button" disabled={!valid || !name.trim()} onClick={addToList}>
              + {L("Add to list", "Ku dar Liiska")}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Metric — natiijo kooban
 * Muuji magaca cabbirka iyo qiimihiisa.
 */
function Metric({ label, value }) {
  return <div className="energy-metric"><span>{label}</span><strong>{value}</strong></div>;
}

/**
 * ReportCenter — warbixinnada
 * La-talin, taariikh, falanqayn iyo qorshaha kaydinta.
 */
function ReportCenter({ initialTab = 0, language, appliances, price, meterLogs, setMeterLogs,
  exportCSV, getAIAnswer, setMessages, chatProps }) {
  const L = (en, so) => language === "so" ? so : en;
  const [tab, setTab] = useState(initialTab);
  const [monthly, setMonthly] = useState(() => {
    try { return JSON.parse(profileStorage.getItem("xogMonthlyBills") || "[]"); }
    catch { return []; }
  });
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [actual, setActual] = useState("");
  const [cost, setCost] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [prev, setPrev] = useState("");
  const [curr, setCurr] = useState("");
  const [meterNote, setMeterNote] = useState("");
  const [target, setTarget] = useState(15);
  const [plan, setPlan] = useState([]);
  const [notice, setNotice] = useState("");
  const rate = Number(price) || 0;
  const rows = appliances.map(a => ({ ...a, daily: dailyKwh(a),
    monthly: monthlyKwh(a) })).sort((a, b) => b.monthly - a.monthly);
  const total = rows.reduce((s, r) => s + r.monthly, 0);
  const bill = total * rate;
  const money = n => currencySymbol() + Number(n || 0).toFixed(2);
  const tabs = [L("Advice & AI Assistant","La-talin & Kaaliyaha AI"),
    L("Usage History","Taariikhda Isticmaalka"), L("Analysis","Falanqayn"),
    L("Saving Tips","Talooyinka Kaydinta")];
  useEffect(() => { profileStorage.setItem("xogMonthlyBills", JSON.stringify(monthly)); }, [monthly]);
  // Kaydi biilka dhabta ah ee bisha
  function saveMonth(e) {
    e.preventDefault();
    if (!month || actual === "" || Number(actual) < 0) return;
    const row = { month, actual: Number(actual), cost: cost === "" ? Number(actual) * rate : Number(cost),
      estimated: total, estimatedCost: bill, note };
    setMonthly(old => [...old.filter(x => x.month !== month), row].sort((a, b) => a.month.localeCompare(b.month)));
    setActual(""); setCost(""); setNote("");
  }
  // Hubi oo kaydi akhriska mitirka
  function saveLog(e) {
    e.preventDefault();
    if (prev === "" || curr === "" || Number(curr) < Number(prev)) {
      setNotice(L("Current reading must be at least the previous reading.", "Akhriska hadda waa inuu ka weyn yahay ama la mid yahay kii hore."));
      return;
    }
    const used = Number(curr) - Number(prev);
    setMeterLogs(old => [{ id: Date.now(), date, previous: Number(prev), current: Number(curr),
      used, cost: used * rate, note: meterNote }, ...old]);
    setPrev(""); setCurr(""); setMeterNote(""); setNotice("");
  }
  // Talooyinka kaydinta iyo wadarta qorshaha
  const suggestions = rows.map(r => ({ id: r.id, name: r.name, saving: r.monthly * rate * 0.15 }));
  const planSaving = suggestions.filter(s => plan.includes(s.id)).reduce((s, r) => s+r.saving, 0);
  const maxChart = Math.max(1, ...monthly.map(r => Math.max(r.actual, r.estimated)));
  return <div className="page-content report-center">
    <div className="report-tabs" role="tablist">
      {tabs.map((label, i) => <button key={label} role="tab" aria-selected={tab === i}
        className={tab === i ? "selected" : ""} onClick={() => setTab(i)}>
        {["✦","◷","▥","♧"][i]} &nbsp;{label}</button>)}
    </div>
    {/* La-talinta iyo wada sheekaysiga */}
    {tab === 0 && <>
      <section className="panel advice-panel">
        <div className="panel-heading"><div><h3>{L("Usage advice & explanation","La-talinta & Sharaxaadda Isticmaalkaaga")}</h3>
          <p>{L("Understand your largest costs and how to reduce them.","Faham kharashkaaga ugu badan iyo sida aad biilka u dhimi karto.")}</p></div>
          <button className="primary-button" onClick={() => setMessages(old => [...old, {
            id: Date.now(), role: "assistant", text: getAIAnswer(L("How can I reduce my bill?", "Sideen biilka u dhimi karaa?"))
              + " " + getAIAnswer(L("Which appliance uses most power?", "Qalabkee koronto badan isticmaala?"))
          }])}>{L("Generate advice","Samee La-talin AI")}</button></div>
        <div className="advice-grid">
          <article><strong>1. {L("Your electricity use","Sida Aad U Isticmaasho Korontada")}</strong>
            <p>{L("Estimated monthly usage","Isticmaalka bishii ee qiyaasta ah")} <b>{total.toFixed(1)} kWh</b> · <b>{money(bill)}</b></p></article>
          <article><strong>2. {L("Highest cost appliance","Qalabka Ugu Lacagta Badan")}</strong>
            <p>{rows[0] ? rows[0].name + " · " + money(rows[0].monthly * rate) : L("Add appliances first.","Marka hore qalab ku dar.")}</p></article>
          <article><strong>3. {L("Quick saving tip","Talo Degdeg ah oo Biilka Dhimeysa")}</strong>
            <p>{L("Reducing appliance use by 15% could save ","Haddii aad isticmaalka qalabka yarayso 15%, waxaad kaydsan kartaa ")}<b>{money(bill * .15)}</b>.</p></article>
        </div>
      </section>
      <ElectricityChat {...chatProps} />
    </>}
    {/* Taariikhda biilasha iyo akhrisyada mitirka */}
    {tab === 1 && <>
      <section className="panel">
        <div className="panel-heading"><div><h3>{L("Monthly kWh comparison (Estimate vs Actual)","Isbarbardhigga kWh Bil ilaa Bil (Qiyaas vs Dhab ah)")}</h3>
          <p>{L("Current estimate","Qiyaasta hadda jirta")}: {total.toFixed(1)} kWh · {money(bill)}/mo</p></div></div>
        {monthly.length ? <div className="month-chart">{monthly.map(r => <div className="month-column" key={r.month}>
          <div className="month-bars" title={r.month + ": " + r.estimated + " / " + r.actual + " kWh"}>
            <i style={{height: (r.estimated/maxChart*100)+"%"}}></i><i style={{height: (r.actual/maxChart*100)+"%"}}></i></div>
          <small>{r.month}</small></div>)}</div> :
          <div className="empty-state">{L("Save your first month to see the comparison chart.","Kaydi bishaada ugu horreysa si aad u aragto garaafka isbarbardhigga.")}</div>}
        {monthly.length > 0 && <p className="chart-legend">{L("Blue: estimate · Cyan: actual","Buluug: qiyaas · Cirqo: dhab ah")}</p>}
      </section>
      <div className="report-split">
        <section className="panel"><h3>{L("Record actual monthly bill","Diiwaangeli Biilka Dhabta ah ee Bisha")}</h3>
          <form onSubmit={saveMonth} className="report-form">
            <label>{L("Month","Bisha")}<input type="month" required value={month} onChange={e => setMonth(e.target.value)} /></label>
            <label>{L("Actual kWh","kWh Dhabta ah")}<input type="number" min="0" step="any" required value={actual} onChange={e => setActual(e.target.value)} /></label>
            <label>{L("Actual cost","Kharashka Dhabta ah")}<input type="number" min="0" step="any" value={cost} onChange={e => setCost(e.target.value)} placeholder={L("Calculated automatically","Toos loo xisaabinayo")} /></label>
            <label>{L("Note","Xusuusin")}<input value={note} onChange={e => setNote(e.target.value)} /></label>
            <button className="primary-button">{L("Save month","Kaydi Bisha")}</button>
          </form>
          {monthly.map(r => <div className="history-row" key={r.month}><span>{r.month} · {r.actual} kWh</span><strong>{money(r.cost)}</strong></div>)}
        </section>
        <section className="panel"><h3>{L("Meter reading records","Diiwaanka Akhriska Mitirka")}</h3>
          <form onSubmit={saveLog} className="report-form">
            <label>{L("Date","Taariikhda")}<input type="date" required value={date} onChange={e => setDate(e.target.value)} /></label>
            <label>{L("Previous meter","Mitirkii Hore")}<input type="number" min="0" step="any" required value={prev} onChange={e => setPrev(e.target.value)} /></label>
            <label>{L("Current meter","Mitirka Hadda")}<input type="number" min="0" step="any" required value={curr} onChange={e => setCurr(e.target.value)} /></label>
            <label>{L("Note","Xusuusin")}<input value={meterNote} onChange={e => setMeterNote(e.target.value)} /></label>
            <button className="primary-button">{L("Record","Diiwaangeli")}</button>
          </form>
          {notice && <p role="alert">{notice}</p>}
          {meterLogs.map(r => <div className="history-row" key={r.id}><span>{r.date} · {r.used.toFixed(2)} kWh</span><strong>{money(r.cost)}</strong></div>)}
        </section>
      </div>
    </>}
    {/* Falanqaynta iyo garaafyada */}
    {tab === 2 && <>
      <div className="analysis-stats">
        <Metric label={L("Highest cost appliance","Qaybta 1-aad (Ugu qaalisan)")} value={rows[0]?.name || "—"} />
        <Metric label={L("Estimated standby cost","Kharashka Standby")} value={money(rows.reduce((s, r) => s+(Number(r.standby)||0)*Math.max(0,24-r.hours)*r.quantity/1000*(r.days||30)*rate,0))} />
        <Metric label={L("Monthly kWh","Wadarta kWh Bishii")} value={total.toFixed(2)+" kWh"} />
      </div>
      <div className="report-split">
        <section className="panel"><h3>{L("Highest monthly appliance usage","Liiska Qalabka Ugu Isticmaalka Badan (Bishii)")}</h3>
          {rows.length ? rows.map(r => <div className="report-bar" key={r.id}><div className="report-label"><strong>{r.name}</strong><span>{r.monthly.toFixed(1)} kWh · {money(r.monthly*rate)}</span></div>
            <div className="bar-track"><div className="bar-fill" style={{width:(total ? r.monthly/total*100 : 0)+"%"}} /></div></div>) :
            <Empty text={L("Add appliances to analyze usage.","Ku dar qalab si loo falanqeeyo isticmaalka.")}/>}
        </section>
        <section className="panel"><h3>{L("Cost distribution","Qaybsiga Kharashka Nooc Ahaan")}</h3>
          <div className="cost-donut" style={{background: total ? "conic-gradient(" + rows.map((r,i) => {
            const start = rows.slice(0,i).reduce((s, x) => s+x.monthly,0)/total*100;
            return ["#008fca","#175bd5","#12bed2","#739be7","#0d376b"][i%5] + " " + start + "% " + (start+r.monthly/total*100) + "%";
          }).join(",") + ")" : "#dce8f2"}}><span>{money(bill)}</span></div>
          {rows.map(r => <div className="report-label" key={r.id}><strong>{r.name}</strong><span>{money(r.monthly*rate)}</span></div>)}
        </section>
      </div>
      <section className="panel"><div className="panel-heading"><div><h3>{L("12-month cost forecast","Saadaasha Kharashka 12-ka Bilood")}</h3>
        <p>{L("Projection assumes current usage and price stay constant.","Saadaashu waxay ku salaysan tahay isticmaalka iyo qiimaha hadda oo joogto ah.")}</p></div>
        <button className="secondary-button" onClick={exportCSV}>{L("Export CSV","Soo dejiso CSV")}</button></div>
        <div className="month-chart">{Array.from({length:12},(_,i) => <div className="month-column" key={i}>
          <div className="month-bars" title={money(bill)}><i style={{height: bill > 0 ? "85%" : "0%"}}></i></div><small>{i+1}</small></div>)}</div>
      </section>
    </>}
    {/* Qorshaha kaydinta */}
    {tab === 3 && <>
      <section className="saving-banner"><div><h3>{L("Bill saving calculator","Xisaabiyaha Kaydinta Biilka")}</h3>
        <p>{L("Move the slider to see potential savings.","Jiid barta si aad u aragto lacagta kuu baaqan karta.")}</p>
        <label className="range-label"><input type="range" min="0" max="50" value={target} onChange={e => setTarget(Number(e.target.value))}/>-{target}%</label></div>
        <div className="saving-values"><Metric label={L("Monthly savings","Keydka Bishii")} value={money(bill*target/100)} />
          <Metric label={L("Yearly savings","Keydka Sanadkii")} value={money(bill*target/100*12)} /></div>
      </section>
      <div className="report-split">
        <section className="panel"><h3>{L("Tips for your appliances","Talooyin Gaar u ah Qalabkaaga")}</h3>
          {suggestions.length ? suggestions.map(s => <div className="saving-tip" key={s.id}><div>
            <strong>{L("Reduce usage of ","Qorshee isticmaalka ")}{s.name}</strong>
            <p>{L("Try reducing running time by 15% where practical.","Yaree saacadaha shaqada 15% haddii ay suurtagal tahay.")}</p>
            <b>{L("Estimated saving","Qiyaas keyd")}: {money(s.saving)}/mo</b></div>
            <button className="secondary-button" onClick={() => setPlan(old => old.includes(s.id) ? old.filter(id => id !== s.id) : [...old,s.id])}>
              {plan.includes(s.id) ? L("Remove","Ka saar") : L("Add to plan","Ku dar Qorshaha")}</button>
          </div>) : <Empty text={L("Add appliances to get suggestions.","Ku dar qalab si aad u hesho talooyin.")}/>}
        </section>
        <section className="panel"><h3>{L("Savings plan","Qorshaha Kaydinta")}</h3>
          <Metric label={L("Monthly estimated savings","Qiyaasta keydka bishii")} value={money(planSaving)} />
          {suggestions.filter(s => plan.includes(s.id)).map(s => <div className="history-row" key={s.id}><span>{s.name}</span><strong>{money(s.saving)}</strong></div>)}
          {!plan.length && <p>{L("Add tips to track your plan.","Ku dar talooyin si aad ula socoto yoolkaaga kaydinta.")}</p>}
        </section>
      </div>
    </>}
  </div>;
}


/**
 * EnergyDashboard — bogga hore
 * Muuji wadarta isticmaalka, biilka iyo garaafyada.
 */
function EnergyDashboard({ language, name, appliances, all, household, price, budget, meterLogs, messages, go, onAdd }) {
  const L = (en, so) => localLabel(language,en,so);
  const daily = appliances.reduce((s, a) => s+dailyKwh(a),0);
  const monthly = appliances.reduce((s, a) => s+monthlyKwh(a),0);
  const bill = monthly * Number(price);
  const money = n => currencySymbol()+Number(n).toFixed(2);
  const sorted = [...appliances].sort((a, b) => monthlyKwh(b)-monthlyKwh(a));
  const top = sorted[0];
  const last = meterLogs[0];
  const bills = (() => { try { return JSON.parse(profileStorage.getItem("xogMonthlyBills") || "[]"); } catch { return []; } })();
  const stats = [
    [L("Daily usage","Isticmaalka maalinlaha"), daily.toFixed(2)+" kWh","ϟ"],
    [L("Monthly usage","Isticmaalka bishii"),monthly.toFixed(1)+" kWh","∿"],
    [L("Daily cost","Kharashka maalinlaha"),money(daily*Number(price)),"$"],
    [L("Monthly bill (est.)","Biilka bishii (qiy.)"),money(bill),"▤"],
    [L("Yearly cost","Kharashka sanadkii"),money(bill*12),"▥"],
    [L("Active appliances","Qalabka shaqeeya"),appliances.reduce((s, a)=>s+Number(a.quantity),0)+" / "+all.reduce((s, a)=>s+Number(a.quantity),0),"♧"],
    [L("Highest usage","Ugu isticmaal badan"),top ? Math.round(monthlyKwh(top)/Math.max(monthly,0.0001)*100)+"% · "+top.name : "—","♨"],
    [L("Price / kWh","Qiimaha kWh"),money(price)+"/kWh","◴"],
    [bill > Number(budget) ? L("Over budget","Dhaaftay miisaaniyadda") : L("Budget remaining","Miisaaniyadda hartay"),money(Math.abs(bill-Number(budget))),"↗"],
    [L("Latest reading","Akhriskii u dambeeyay"),last ? last.current+" kWh" : "—","▣"]
  ];
  const max = Math.max(1,...sorted.map(a => monthlyKwh(a)*Number(price)));
  return <div className="page-content energy-dashboard">
    <section className="dash-hero">
      <div><h1>{L("Welcome","Ku soo dhawoow")}{name ? ", "+name : ""}</h1>
        <p>{new Date().toLocaleDateString(language === "so" ? "so-SO" : "en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}
          {" · "}{household === "office" ? L("Office","Xafiis") : household === "business" ? L("Business","Ganacsi") : L("Home / Household","Guri / Qoys")} · {L("Track usage and plan costs.","Ogow isticmaalkaaga, qorshee kharashaadka.")}</p></div>
      <div className="hero-actions"><button onClick={() => go("Calculation")}>▣ {L("Meter photo","Sawirka Mitirka")}</button>
        <button onClick={() => go("AI Assistant")}>✦ {L("AI advice","La-taliyaha AI")}</button>
        <button className="hero-add" onClick={onAdd}>+ {L("Add appliance","Ku dar Qalab")}</button></div>
    </section>
    <div className="dash-stats">{stats.map(([label,value,icon],i) => <article className="dash-stat" key={label}>
      <span className={"dash-icon icon-"+i}>{icon}</span><div><small>{label}</small><strong>{value}</strong></div>
    </article>)}</div>
    <section className="panel dash-advice"><span className="dash-icon icon-1">✦</span><div>
      <strong>{L("Quick usage advice","Talo kooban oo ku saabsan isticmaalkaaga")}</strong>
      <p>{top ? L("Your highest cost appliance is ","Qalabka kuugu kharashka badan waa ")+top.name+" · "+money(monthlyKwh(top)*Number(price)) :
        L("Add appliances to get personalized advice.","Ku dar qalab si aad u hesho talo kuu gaar ah.")}</p></div>
      <button className="primary-button" onClick={() => go("AI Assistant")}>{L("Open AI advisor","Fur La-taliyaha AI")} ↗</button></section>
    <section className="panel latest-meter">
      <div className="chart-heading">
        <h3>{L("Latest meter calculation", "Xisaabtii ugu dambeysay ee mitirka")}</h3>
        <button onClick={() => go("Calculation")}>{L("Open calculation", "Fur xisaabinta")} ↗</button>
      </div>
      {last ? <div className="meter-summary">
        <Metric label={L("Previous reading", "Akhriskii hore")} value={last.previous + " kWh"} />
        <Metric label={L("Current reading", "Akhriska hadda")} value={last.current + " kWh"} />
        <Metric label={L("Usage difference", "Farqiga la isticmaalay")} value={Number(last.used).toFixed(2) + " kWh"} />
        <Metric label={L("Total cost", "Qiimaha guud")} value={money(last.cost)} />
      </div> : <p>{L("Upload the two meter photos in Calculation to see the result here.",
        "Labada sawir ee mitirka geli Xisaabinta si natiijadu halkan uga muuqato.")}</p>}
    </section>
    <section className="panel latest-meter">
      <div className="chart-heading">
        <h3>{L("Recent electricity conversation", "Wada sheekaysigii korontada ee ugu dambeeyey")}</h3>
        <button onClick={() => go("AI Assistant")}>{L("Open chat", "Fur wada sheekaysiga")} ↗</button>
      </div>
      {messages.length ? <p>{messages[messages.length - 1].text.slice(0, 240)}
        {messages[messages.length - 1].text.length > 240 ? "…" : ""}</p> :
        <p>{L("Your electricity conversations will appear here.", "Wada sheekaysigaaga korontada ayaa halkan ka muuqan doona.")}</p>}
    </section>
    <div className="dash-charts">
      <section className="panel"><div className="chart-heading"><h3>{L("Daily kWh by type","kWh maalinlaha nooc ahaan")}</h3><button onClick={() => go("Appliances")}>{L("View","Arag")} ↗</button></div>
        <div className="dash-bars">{categories.map(([id,en,so]) => {
          const n = appliances.filter(a => (a.category || "other") === id).reduce((s, a) => s+dailyKwh(a),0);
          return n > 0 && <div className="dash-bar-col" key={id}><i style={{height:Math.max(3,n/Math.max(1,daily)*100)+"%"}} title={n.toFixed(2)+" kWh"}/><small>{language === "so" ? so : en}</small></div>;
        })}</div>
      </section>
      <section className="panel"><div className="chart-heading"><h3>{L("Monthly comparison","Isbarbardhigga bilaha")}</h3></div>
        {bills.length ? <div className="dash-bars">{bills.slice(-6).map(b => <div className="dash-bar-col" key={b.month}>
          <i style={{height:b.actual/Math.max(1,...bills.map(x=>x.actual))*100+"%"}}/><small>{b.month}</small></div>)}</div> :
          <div className="dash-empty">{L("No data yet","Wali xog ma jirto")}<button onClick={() => go("Reports",1)}>{L("Save monthly data","Kaydi Xogta Bishaan")}</button></div>}
      </section>
      <section className="panel"><div className="chart-heading"><h3>{L("Highest cost appliances","Qalabka ugu kharashka badan")}</h3></div>
        <div className="dash-bars">{sorted.slice(0,5).map(a => <div className="dash-bar-col" key={a.id}>
          <i style={{height:monthlyKwh(a)*Number(price)/max*100+"%"}} title={money(monthlyKwh(a)*Number(price))}/><small>{a.name}</small></div>)}</div>
      </section>
      <section className="panel"><div className="chart-heading"><h3>{L("Top users","Isticmaalayaasha ugu weyn")}</h3><button onClick={() => go("Reports",0)}>{L("Advice","La-talin")} ↗</button></div>
        {sorted.slice(0,5).map((a, i) => <div className="top-user" key={a.id}><strong>{i+1}. {a.name}</strong>
          <span>{money(monthlyKwh(a)*Number(price))}</span><div className="bar-track"><div className="bar-fill" style={{width:(monthly ? monthlyKwh(a)/monthly*100 : 0)+"%"}}/></div>
          <small>{monthlyKwh(a).toFixed(1)} kWh · {monthly ? Math.round(monthlyKwh(a)/monthly*100) : 0}%</small></div>)}
      </section>
    </div>
  </div>;
}

/**
 * ApplianceManager — liiska qalabka
 * Raadi, kala saar oo maamul qalabka.
 */
function ApplianceManager({ language, all, price, onEdit, onAdd, onChange, exportCSV }) {
  const L = (en,so) => localLabel(language,en,so);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("cost");
  const active = all.filter(a => a.active !== false);
  const daily = active.reduce((s, a) => s+dailyKwh(a),0);
  const monthly = active.reduce((s, a) => s+monthlyKwh(a),0);
  const list = all.filter(a => a.name.toLowerCase().includes(query.toLowerCase()) &&
    (category === "all" || (a.category || "other") === category)).sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : monthlyKwh(b)-monthlyKwh(a));
  const money = n => currencySymbol()+Number(n).toFixed(2);
  function update(id, patch) { onChange(old => old.map(a => a.id === id ? {...a,...patch} : a)); }
  return <div className="page-content appliance-manager">
    {/* Raadinta, kala saarista iyo ku darista qalabka */}
    <section className="panel appliance-toolbar">
      <input aria-label={L("Search","Raadi")} placeholder={L("Search appliances...","Raadi qalab ama qol...")} value={query} onChange={e=>setQuery(e.target.value)}/>
      <select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{L("All categories","Dhammaan Noocyada")}</option>
        {categories.map(c=><option key={c[0]} value={c[0]}>{categoryLabel(c[0],language)}</option>)}</select>
      <select value={sort} onChange={e=>setSort(e.target.value)}><option value="cost">{L("Highest cost","Kharashka ugu sarreeya")}</option>
        <option value="name">{L("Name","Magaca")}</option></select>
      <button className="secondary-button" onClick={exportCSV}>↓ {L("Export CSV","Soo deji CSV")}</button>
      <button className="primary-button" onClick={onAdd}>+ {L("Add appliance","Ku dar Qalab")}</button>
    </section>
    <div className="appliance-stats">{[
      [L("Total power","Tirada soo baxday"),active.reduce((s, a)=>s+a.watts*a.quantity,0).toLocaleString()+" W"],
      [L("Daily usage","Isticmaalka maalinlaha"),daily.toFixed(2)+" kWh"],
      [L("Monthly usage","Isticmaalka bishii"),monthly.toFixed(1)+" kWh"],
      [L("Estimated bill","Biilka bishii (qiy.)"),money(monthly*Number(price))]
    ].map(([l,v])=><article className="panel" key={l}><small>{l}</small><strong>{v}</strong></article>)}</div>
    {/* Jadwalka qalabka iyo ficillada */}
    <section className="panel table-panel"><div className="table-scroll"><table>
      <thead><tr>{[L("Appliance","Qalabka"),"Watts",L("Hours/day","Saacad/Maalin"),L("Qty","Tiro"),"kWh "+L("daily","Maalinle"),
        "kWh "+L("monthly","Bishii"),L("Monthly cost","Kharash Bishii"),L("Actions","Ficillo")].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{list.length ? list.map(a=><tr key={a.id}><td><strong>{a.name}</strong><small className="device-sub">{categoryLabel(a.category,language)} · {a.room || "—"}</small></td>
        <td>{a.watts} W</td><td>{a.hours} h</td><td>{a.quantity}</td><td>{dailyKwh(a).toFixed(2)}</td><td>{monthlyKwh(a).toFixed(1)}</td>
        <td className="cost-text">{money(monthlyKwh(a)*Number(price))}</td><td><div className="device-actions">
          <button title={L("Toggle active","Beddel shaqada")} className={a.active === false ? "" : "device-on"} onClick={()=>update(a.id,{active:a.active === false})}>⏻</button>
          <button title={L("Edit","Wax ka beddel")} onClick={()=>onEdit(a)}>✎</button>
          <button title={L("Duplicate","Nuqul")} onClick={()=>onChange(old=>[...old,{...a,id:Date.now()}])}>▣</button>
          <button title={L("Delete","Tirtir")} className="device-delete" onClick={()=>{if(window.confirm(L("Delete appliance?","Ma tirtiraysaa qalabka?"))) onChange(old=>old.filter(x=>x.id!==a.id));}}>×</button>
        </div></td></tr>) : <tr><td colSpan="8" className="empty-table">{L("No appliances found.","Qalab lama helin.")}</td></tr>}</tbody>
    </table></div></section>
  </div>;
}

/**
 * DeviceEditor — foomka qalabka
 * Ku dar ama wax ka beddel xogta qalabka.
 */
function DeviceEditor({ language, initial, price, onSave, onClose }) {
  const L = (en,so) => localLabel(language,en,so);
  const [a, setA] = useState(() => ({name:"",category:"cooling",room:"Living Room",watts:100,hours:4,quantity:1,days:30,standby:0,active:true,note:"",...initial}));
  const change = (key,v) => setA(old=>({...old,[key]:v}));
  const field = (key,label,type="text",min,max,step="any") => <label>{label}<input type={type} required={key!=="note" && key!=="room"}
    min={min} max={max} step={type==="number" ? step : undefined} value={a[key] ?? ""} onChange={e=>change(key,e.target.value)}/></label>;
  const daily = dailyKwh(a) || 0;
  const money = n => currencySymbol()+Number(n).toFixed(2);
  // U beddel tirooyinka nooca number ka hor kaydinta
  function submit(e) { e.preventDefault(); if(!a.name.trim()) return;
    onSave({...a,id:initial?.id || Date.now(),name:a.name.trim(),watts:Number(a.watts),hours:Number(a.hours),
      quantity:Number(a.quantity),days:Number(a.days),standby:Number(a.standby)}); }
  return <div className="modal-backdrop" onClick={onClose}><div className="add-modal device-editor" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
    <div className="panel-heading"><h2>{initial ? L("Edit appliance","Wax ka beddel Qalabka") : L("Add new appliance","Ku dar Qalab Cusub")}</h2>
      <button className="close-button" onClick={onClose}>×</button></div>
    <form onSubmit={submit}><label>{L("Quick template (optional)","Dooro tusaale degdeg ah (ikhtiyaari)")}
      <select defaultValue="" onChange={e=>{const s=starterAppliances.find(x=>x.name===e.target.value); if(s) setA(old=>({...old,name:s.name,watts:s.watts}));}}>
        <option value="">{L("Choose a common appliance","Dooro qalab caadi ah")}</option>
        {starterAppliances.map(s=><option key={s.name} value={s.name}>{s.name}</option>)}</select></label>
      {field("name",L("Appliance name *","Magaca Qalabka *"))}
      <div className="editor-grid"><label>{L("Category","Nooca")}<select value={a.category} onChange={e=>change("category",e.target.value)}>
        {categories.map(c=><option key={c[0]} value={c[0]}>{categoryLabel(c[0],language)}</option>)}</select></label>
        {field("room",L("Room / area","Qolka / Goobta"))}
        {field("watts",L("Power (Watts) *","Awoodda (Watts) *"),"number",1,undefined)}
        {field("hours",L("Hours per day *","Saacadaha Maalintii *"),"number",0,24)}
        {field("quantity",L("Quantity","Tirada (Quantity)"),"number",1,undefined,1)}
        {field("days",L("Days per month","Maalmaha Bishii"),"number",1,31,1)}
        {field("standby",L("Standby watts (optional)","Standby Watts (ikhtiyaari)"),"number",0,undefined)}
        <label className="check-label"><input type="checkbox" checked={a.active !== false} onChange={e=>change("active",e.target.checked)}/> {L("Include in calculations","Ku dar xisaabta hadda (Active)")}</label>
      </div>
      {field("note",L("Note","Xusuusin"))}
      <div className="editor-results">{[[L("Daily kWh","kWh Maalinle"),daily.toFixed(2)+" kWh"],
        [L("Daily cost","Kharash Maalinle"),money(daily*Number(price))],
        [L("Monthly kWh","kWh Bishii"),(daily*Number(a.days)).toFixed(1)+" kWh"],
        [L("Monthly cost","Kharash Bishii"),money(daily*Number(a.days)*Number(price))]].map(([l,v])=>
        <div key={l}><small>{l}</small><strong>{v}</strong></div>)}</div>
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>{L("Cancel","Jooji")}</button>
        <button className="primary-button">{L("Save appliance","Ku dar Qalabka")}</button></div>
    </form>
  </div></div>;
}

/**
 * AccountSettings — dejinta
 * Maamul qiimaha, miisaaniyadda, luqadda iyo muuqaalka.
 */
function AccountSettings({ language, name, setName, price, setPrice, setLanguage, budget, setBudget,
  household, setHousehold, currency, setCurrency, theme, setTheme, exportCSV, loadSample, clearData }) {
  const L = (en,so) => localLabel(language,en,so);
  const [saved, setSaved] = useState(false);
  return <div className="page-content account-settings">
    <section className="panel"><h3>{L("Electricity price & account settings","Qiimaha Korontada & Dejinta Koontada")}</h3>
      <p>{L("Update your electricity rate and household preferences.","Beddel qiimaha kWh iyo dejinta gurigaaga.")}</p>
      <form onSubmit={e=>{e.preventDefault(); profileStorage.setItem("xogDisplayName",name.includes("@") ? "" : name);
        profileStorage.setItem("xogBudget",String(budget)); profileStorage.setItem("xogHousehold",household);
        profileStorage.setItem("xogCurrency",currency); setSaved(true);}}>
        <div className="settings-fields">
          <label>{L("Your name","Magacaaga")}<input value={name} onChange={e=>{setName(e.target.value);setSaved(false);}}/></label>
          <label>{L("Household type","Nooca Isticmaalka")}<select value={household} onChange={e=>setHousehold(e.target.value)}>
            <option value="home">{L("Home / Family","Guri / Qoys")}</option><option value="office">{L("Office","Xafiis")}</option>
            <option value="business">{L("Business","Ganacsi")}</option></select></label>
          <label>{L("Electricity price (per kWh)","Qiimaha Korontada (per kWh)")}<input type="number" min="0" step="any" required value={price} onChange={e=>setPrice(e.target.value)}/></label>
          <label>{L("Currency","Lacagta (Currency)")}<select value={currency} onChange={e=>{setCurrency(e.target.value);profileStorage.setItem("xogCurrency",e.target.value);}}>
            {["USD","SOS","EUR","GBP"].map(c=><option key={c}>{c}</option>)}</select></label>
          <label>{L("Monthly budget","Miisaaniyadda Bishii")}<input type="number" min="0" step="any" required value={budget} onChange={e=>setBudget(e.target.value)}/></label>
          <label>{L("Language","Luqadda")}<select value={language} onChange={e=>setLanguage(e.target.value)}>
            <option value="en">English</option><option value="so">Af-Soomaali</option></select></label>
          <label>{L("Appearance","Muuqaalka")}<select value={theme} onChange={e=>setTheme(e.target.value)}>
            <option value="light">{L("White mode","White Mode")}</option><option value="dark">{L("Dark mode","Dark Mode")}</option></select></label>
        </div>
        <div className="settings-save">{saved && <span>{L("Saved","Waa la kaydiyey")}</span>}
          <button className="primary-button">▣ {L("Save settings","Kaydi Dejinta")}</button></div>
      </form>
    </section>
    <section className="panel"><h3>{L("Reports & data","Warbixino & Xogta")}</h3>
      <div className="data-actions"><button className="secondary-button" onClick={exportCSV}>↓ {L("Export CSV","Soo deji CSV")}</button>
        <button className="secondary-button" onClick={()=>window.print()}>▤ {L("Print report","Daabac Warbixin")}</button>
        <button className="secondary-button" onClick={loadSample}>{L("Load sample","Soo rar Tusaale")}</button>
        <button className="danger-button" onClick={clearData}>{L("Clear data","Tirtir Xogta")}</button></div>
    </section>
  </div>;
}

/**
 * Akhrinta sawirrada mitirka
 * Akhri tirooyinka sawirka, kadib xisaabi farqiga iyo kharashka.
 */
// PaddleOCR runs in the browser. Models are loaded on first use.
const paddleReaders = new Map();
const paddleQueues = new Map();

function paddleDeadline(promise, milliseconds) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("OCR timed out")), milliseconds);
    })
  ]).finally(() => clearTimeout(timer));
}

function loadPaddleReader(slot) {
  if (!paddleReaders.has(slot)) {
    const reader = (async () => {
      const { PaddleOCR } = await paddleDeadline(import("@paddleocr/paddleocr-js"), 45000);
      const create = worker => PaddleOCR.create({
        lang: "en", ocrVersion: "PP-OCRv5", worker,
        ortOptions: { backend: "wasm", numThreads: 1 }
      });
      try {
        return await paddleDeadline(create(true), 60000);
      } catch {
        return await paddleDeadline(create(false), 60000);
      }
    })()
      .catch(error => { paddleReaders.delete(slot); throw error; });
    paddleReaders.set(slot, reader);
  }
  return paddleReaders.get(slot);
}

function meterCanvas(image, rect) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const r = rect || { x: 0, y: 0, width: 1, height: 1 };
      const x = Math.floor(r.x * img.naturalWidth), y = Math.floor(r.y * img.naturalHeight);
      const w = Math.max(1, Math.min(img.naturalWidth - x, Math.round(r.width * img.naturalWidth)));
      const h = Math.max(1, Math.min(img.naturalHeight - y, Math.round(r.height * img.naturalHeight)));
      const scale = Math.min(rect ? 4 : 1, 2000 / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("Canvas unavailable")); return; }
      ctx.fillStyle = "white"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, x, y, w, h, 0, 0, canvas.width, canvas.height);
      resolve(canvas);
    };
    img.onerror = () => reject(new Error("Image unavailable"));
    img.src = image;
  });
}

function readMeterDigits(image, slot, isCurrent = () => true) {
  const job = (paddleQueues.get(slot) || Promise.resolve()).catch(() => {}).then(async () => {
    if (!isCurrent()) return null;
    const reader = await loadPaddleReader(slot);
    if (!isCurrent()) return null;
    const regions = [
      null,
      { x: 0.08, y: 0.18, width: 0.84, height: 0.57 },
      { x: 0.15, y: 0.30, width: 0.70, height: 0.30 }
    ];
    const votes = new Map();
    for (let pass = 0; pass < regions.length; pass++) {
      if (!isCurrent()) return null;
      const canvas = await meterCanvas(image, regions[pass]);
      let result;
      try {
        [result] = await paddleDeadline(reader.predict(canvas), 45000);
      } catch (error) {
        paddleReaders.delete(slot);
        Promise.resolve(reader.dispose()).catch(() => {});
        throw error;
      }
      const seen = new Set();
      for (const item of result?.items || []) {
        const raw = String(item.text || "").trim();
        // Extract numeric readings next to labels such as "000500 kWh".
        // Ignore digits embedded in identifiers such as "DE01".
        const numericParts = raw.match(/(?<![\p{L}\d])\d{3,9}(?:[.,]\d{1,3})?(?![\p{L}\d])/gu) || [];
        if (/^[\d\s.,]+$/.test(raw)) {
          const joined = raw.replace(/\s/g, "").replace(",", ".");
          if (/^\d{1,9}(?:\.\d{1,3})?$/.test(joined)) numericParts.push(joined);
        }
        const score = Number(item.score);
        if (!Number.isFinite(score)) continue;
        const points = (item.poly || []).map(p => Array.isArray(p) ? p : [p.x, p.y])
          .filter(p => p.every(Number.isFinite));
        const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
        const area = points.length ? (Math.max(...xs) - Math.min(...xs)) *
          (Math.max(...ys) - Math.min(...ys)) / (canvas.width * canvas.height) : 0;
        for (const part of numericParts) {
          const value = part.replace(",", ".");
          if (seen.has(value)) continue;
          seen.add(value);
          const vote = votes.get(value) || { value, count: 0, score: 0, size: 0 };
          vote.count++;
          vote.score += score;
          vote.size += Math.min(0.2, Math.sqrt(Math.max(0, area)));
          votes.set(value, vote);
        }
      }
      // Show a clear reading immediately. Extra crops are used only when needed.
      const early = [...votes.values()].sort((a, b) =>
        (b.score / b.count + b.size / b.count) - (a.score / a.count + a.size / a.count));
      const first = early[0], runnerUp = early[1];
      if (first && first.score / first.count >= 0.95 &&
          (!runnerUp || (first.score + first.size) / first.count -
            (runnerUp.score + runnerUp.size) / runnerUp.count >= 0.12)) {
        return { value: String(Number(first.value)), confidence: first.score / first.count };
      }
      if (first && first.count >= 2 && first.score / first.count >= 0.85 &&
          (!runnerUp || first.count > runnerUp.count)) {
        return { value: String(Number(first.value)), confidence: first.score / first.count };
      }
    }
    const ranked = [...votes.values()].map(v => ({
      ...v, rank: v.score / v.count + v.count * 0.12 + v.size / v.count
    })).sort((a,b) => b.rank - a.rank);
    const best = ranked[0], second = ranked[1];
    if (!best || best.score / best.count < 0.65 ||
        (best.count === 1 && best.score < 0.88) ||
        (second && best.rank - second.rank < 0.07)) return null;
    return { value: String(Number(best.value)), confidence: best.score / best.count };
  });
  paddleQueues.set(slot, job);
  return job;
}

function MeterPhotoReader({ title, image, upload, value, setValue, language, slot }) {
  const L = (en, so) => language === "so" ? so : en;
  const [outcome, setOutcome] = useState({ image: null, attempt: 0, slot: null, status: "" });
  const [attempt, setAttempt] = useState(0);
  const requestId = useRef(0);

  const isCurrent =
    outcome.image === image && outcome.attempt === attempt && outcome.slot === slot;
  const status = !image ? "" : isCurrent ? outcome.status : "reading";

  useEffect(() => {
    if (!image) return;

    const id = ++requestId.current;
    let cancelled = false;
    const isActive = () => !cancelled && id === requestId.current;
    const finish = (status) => setOutcome({ image, attempt, slot, status });

    setValue("");
    readMeterDigits(image, slot, isActive)
      .then(result => {
        if (!isActive()) return;
        if (result) {
          setValue(result.value);
          finish("found");
        } else {
          finish("uncertain");
        }
      })
      .catch(() => {
        if (isActive()) finish("error");
      });

    return () => { cancelled = true; };
  }, [image, setValue, attempt, slot]);

  const editValue = (e) => {
    requestId.current++;
    setOutcome({ image, attempt, slot, status: "" });
    setValue(e.target.value);
  };

  return <div className="photo-upload">
    <h4>{title}</h4>
    <PhotoUpload title={L("Select image", "Dooro sawir")} image={image}
      language={language} onFile={upload} />
    {image && <div>
      <p role="status">
        {status === "reading" && L("Reading image…", "Sawirka ayaa la akhrinayaa…")}
        {status === "found" && L("Reading found. Check it against the photo.", "Akhris waa la helay. Sawirka la barbar dhig.")}
        {status === "uncertain" && L("Could not identify one clear reading. Use a clearer photo or enter the reading.", "Akhris cad lama helin. Soo geli sawir ka cad ama geli tirada.")}
        {status === "error" && L("OCR could not start. Check your internet connection and retry.", "Akhristuhu ma bilaaban. Hubi internetka oo mar kale isku day.")}
      </p>
      {(status === "error" || status === "uncertain") &&
        <button type="button" className="secondary-button" onClick={() => setAttempt(n => n + 1)}>
          {L("Retry reading", "Mar kale akhri")}
        </button>}
    </div>}
    <label>{L("Reading (kWh)", "Akhriska (kWh)")}
      <input type="number" min="0" step="any" placeholder="0.0" value={value}
        onChange={editValue} />
    </label>
  </div>;
}

function PhotoCalculation({ language, price, setPrice, previousPhoto, currentPhoto, uploadPhoto,
  setPreviousPhoto, setCurrentPhoto, setMeterLogs }) {
  const L = (en, so) => localLabel(language, en, so);
  const [prev, setPrev] = useState("");
  const [curr, setCurr] = useState("");
  const [notice, setNotice] = useState("");
  const valid = Boolean(previousPhoto && currentPhoto) && prev !== "" && curr !== "" &&
    Number.isFinite(Number(prev)) && Number.isFinite(Number(curr)) &&
    Number(prev) >= 0 && Number(curr) >= Number(prev) && price !== "" &&
    Number.isFinite(Number(price)) && Number(price) >= 0;
  const used = valid ? Number(curr) - Number(prev) : 0;

  // Xisaabtu isla markiiba way muuqataa. Kaydi marka qofku xaqiijiyo tirooyinka.
  function save() {
    if (!valid) return;
    const entry = { id: Date.now(), previous: Number(prev), current: Number(curr),
      used, cost: used * Number(price), date: new Date().toISOString().slice(0, 10), source: "photo" };
    setMeterLogs(old => [entry, ...old]);
    setPrev(""); setCurr(""); setPreviousPhoto(""); setCurrentPhoto("");
    setNotice(L("Reading saved to the dashboard.", "Akhriska waxaa lagu kaydiyey Dashboard-ka."));
  }

  return <section className="panel photo-panel">
    <div className="panel-heading">
      <div><h3>{L("Meter photo calculation", "Xisaabi Sawirka Saacadda Laydhka")}</h3>
        <p>{L("Upload both photos to read the digits automatically.",
          "Soo geli labada sawir si tirooyinka si toos ah loo akhriyo.")}</p></div>
      <label className="rate-input">{L("Price/kWh", "Qiime/kWh")}
        <input type="number" min="0" step="any" value={price} onChange={e => setPrice(e.target.value)} />
      </label>
    </div>
    <div className="photo-grid">
      <MeterPhotoReader slot="previous" title={L("1. Previous photo", "1. Sawirkii Hore")} image={previousPhoto}
        upload={file => uploadPhoto(file, setPreviousPhoto)} value={prev} setValue={setPrev} language={language} />
      <MeterPhotoReader slot="current" title={L("2. Current photo", "2. Sawirka Cusub")} image={currentPhoto}
        upload={file => uploadPhoto(file, setCurrentPhoto)} value={curr} setValue={setCurr} language={language} />
    </div>
    {prev !== "" && curr !== "" && !valid &&
      <p role="alert">{L("Check the readings and price. Current must be at least previous.",
        "Hubi akhrisyada iyo qiimaha. Akhriska hadda waa inuu la mid yahay ama ka weyn yahay kii hore.")}</p>}
    <div className="photo-total" aria-live="polite">
      <Metric label={L("Usage difference", "Farqiga La Isticmaalay")} value={valid ? used.toFixed(2) + " kWh" : "—"} />
      <Metric label={L("Total cost", "Qiimaha Guud")} value={valid ? currencySymbol() + (used * Number(price)).toFixed(2) : "—"} />
      <button className="primary-button" disabled={!valid} onClick={save}>{L("Confirm and save", "Xaqiiji oo kaydi")}</button>
    </div>
    {valid && <p className="meter-saved-note">{L("Check both readings against the photos, then confirm and save to the dashboard.",
      "Labada akhris la barbar dhig sawirrada, kadib xaqiiji oo ku kaydi Dashboard-ka.")}</p>}
    {notice && <p role="status">{notice}</p>}
  </section>;
}

export default App;

function ElectricityChat({ language, messages, question, setQuestion, sendMessage,
  pending, online, setOnline, available }) {
  const L = (en, so) => localLabel(language, en, so);
  const bottom = useRef(null);
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "nearest" });
  }, [messages, pending]);
  const prompts = language === "so"
    ? ["Qalabkee ayaa koronto ugu badan isticmaala?", "Sideen biilkayga u dhimi karaa 20%?",
       "Akhriskii ugu dambeeyey muxuu ahaa?", "Haddii aan AC-ga laba saac yareeyo maxaan kaydsanayaa?"]
    : ["Which appliance uses the most electricity?", "How can I reduce my bill by 20%?",
       "What was my latest meter reading?", "What if I use my AC two hours less?"];
  return <section className="chat-panel electricity-chat">
    <div className="chat-header">
      <div className="ai-avatar">✦</div>
      <div><strong>{L("Electricity assistant", "Kaaliyaha Korontada")}</strong>
        <span>{L("Ask about your usage, meters and bills.", "Weydii isticmaalka, mitirka iyo biilkaaga.")}</span></div>
    </div>
    <div className="chat-mode">
      {available ? <label><input type="checkbox" checked={online} onChange={e => setOnline(e.target.checked)} />
        {L("Use online AI (sends electricity data and chat to the configured AI provider)",
          "Adeegso AI internetka (wuxuu xogta korontada iyo wada sheekaysiga u diraa adeegga AI)")}</label>
        : <span>{L("Local electricity guidance", "Talooyinka korontada ee gudaha")}</span>}
    </div>
    <div className="chat-messages" role="log" aria-live="polite">
      {!messages.length && <div className="chat-welcome">
        <strong>{L("How can I help with your electricity?", "Sideen kaaga caawin karaa korontada?")}</strong>
        <p>{L("Choose a question or write your own below.", "Dooro su’aal ama hoos ku qor su’aashaada.")}</p>
        <div className="chat-prompts">{prompts.map(p => <button type="button" key={p}
          onClick={() => setQuestion(p)}>{p}</button>)}</div>
      </div>}
      {messages.map(m => <div key={m.id} className={m.role === "user" ? "user-message" : "assistant-message"}>
        {m.role === "assistant" && <span className="message-avatar">✦</span>}
        <p>{m.text}</p>
      </div>)}
      {pending && <p>{L("Thinking…", "Waa la diyaarinayaa…")}</p>}
      <div ref={bottom} />
    </div>
    <form className="chat-input-row" onSubmit={sendMessage}>
      <input value={question} onChange={e => setQuestion(e.target.value)}
        placeholder={L("Ask about electricity…", "Weydii su’aal koronto…")} aria-label={L("Your question", "Su’aashaada")} />
      <button className="primary-button" disabled={!question.trim() || pending}>{L("Send", "Dir")} ➤</button>
    </form>
  </section>;
}

// Local guidance remains available when an online AI provider is not enabled.
function isElectricityTopic(text, data) {
  const q = text.toLowerCase().trim();
  return /koronto|laydh|mitir|saacad|biil|kwh|watt|qalab|qaboojiye|tamarta|electric|meter|energy|bill|power|appliance|voltage|amp|\bac\b|refrigerator|solar/.test(q) ||
    (data.appliances || []).some(a => a.name && q.includes(a.name.toLowerCase())) ||
    /^(haddii|hadaan|what if|how about|sii wad|ii sii)/.test(q);
}

// Talooyinka korontada waxay ku salaysan yihiin xogta qofka iyo xisaab cad.
function localElectricityReply(text, history, data, language) {
  const q = text.toLowerCase().replace(/[’‘]/g, "'").trim();
  const previousLanguage = [...history].reverse().find(m => m.replyLanguage)?.replyLanguage;
  const so = /soomaali|somali/.test(q) ? true : /speak english|in english|english igula/.test(q)
    ? false : (previousLanguage || language) === "so";
  const reply = (en, somali) => ({ text: so ? somali : en, replyLanguage: so ? "so" : "en" });
  const money = n => currencySymbol() + Number(n || 0).toFixed(2);
  const list = (data.appliances || []).filter(a => a && a.name && Number.isFinite(monthlyKwh(a)));
  const ranked = [...list].sort((a,b) => monthlyKwh(b) - monthlyKwh(a));
  const top = ranked[0];
  const names = a => a.name.toLowerCase().split(/[ /,()]+/).filter(w => w.length > 2);
  const named = list.find(a => q.includes(a.name.toLowerCase()) || names(a).some(w => q.split(/[^a-z0-9]+/).includes(w)));
  const ac = /\bac\b|qaboojiye|air conditioner/.test(q);
  const appliance = named || (ac ? list.find(a => /\bac\b|qaboojiye|air conditioner/i.test(a.name)) : null);
  const last = data.lastReading;
  const energy = /koronto|laydh|mitir|saacad|biil|kwh|watt|qalab|qaboojiye|tamarta|isticmaal|kharash|kayd|qiime|electric|meter|energy|bill|power|appliance|usage|cost|hours?|voltage|amp|\bac\b|refrigerator|solar|cadceed|fuse|breaker/.test(q);
  const follow = /^(haye|haa|ok|yes|haddii|hadaan|what if|and |how about|ii sii|sii wad)/.test(q);
  if (/soomaali|somali|speak english|in english/.test(q) && !energy) return reply(
    "I can help with electricity in English. Ask me about your bill, appliances or meter.",
    "Haa, Af-Soomaali ayaan kugula hadlayaa. I weydii biilka, qalabka ama akhriska mitirka.");
  if (!energy && !follow && !appliance) return reply(
    "I can help with electricity, bills, appliances and meter readings. What would you like to know?",
    "Waxaan kaa caawin karaa korontada, biilka, qalabka iyo mitirka. Maxaad rabtaa inaad ogaato?");
  // Sharaxaad guud ayaa ka horraysa raadinta akhriska kaydsan.
  if (/difference.*(kw|watt)|farqiga.*(kw|watt)|what is a kwh|waa maxay kwh|meaning of kwh/.test(q)) return reply(
    "Watts measure power. Kilowatt hours (kWh) measure energy used over time. A 1,000 W device running for one hour uses 1 kWh.",
    "Watt wuxuu cabbiraa awoodda qalabka. kWh wuxuu cabbiraa tamarta la isticmaalay muddo. Qalab 1,000 W ah oo shaqeeya hal saac wuxuu isticmaalaa 1 kWh.");
  if (/how.*(read|calculate).*meter|sidee.*(akhri|xisaab).*mitir/.test(q)) return reply(
    "Read the cumulative kWh number on the meter. Subtract the previous reading from the current reading, then multiply the difference by your price per kWh. Check the decimal digits.",
    "Akhri tirada guud ee kWh ee mitirka. Akhriska hore ka jar kan hadda, kadib farqiga ku dhufo qiimaha halkii kWh. Hubi meelaha jajabka ah.");
  if (/akhris|meter|reading|mitir/.test(q)) return last ? reply(
    `Your latest saved reading is ${last.current} kWh. The previous reading was ${last.previous} kWh. Usage was ${Number(last.used).toFixed(2)} kWh, costing ${money(last.cost)}.`,
    `Akhriskii ugu dambeeyey waa ${last.current} kWh, kii horena waa ${last.previous} kWh. Farqigu waa ${Number(last.used).toFixed(2)} kWh, kharashkuna waa ${money(last.cost)}.`)
    : reply("No saved meter reading yet. Add both readings in Calculation.", "Weli akhris mitir lama kaydin. Labada akhris geli qaybta Xisaabinta.");
  const hm = q.match(/(\d+(?:\.\d+)?|hal|laba|saddex|afar|shan|one|two|three|four|five)\s*(?:saac\w*|hours?|hrs?)/);
  if (hm && /dhim|yare|reduce|less|save|kayd|haddii|what if/.test(q)) {
    const words = { hal:1,laba:2,saddex:3,afar:4,shan:5,one:1,two:2,three:3,four:4,five:5 };
    const a = appliance || (!ac ? top : null);
    if (!a) return reply("Add or select the appliance first so I can estimate the saving.", "Marka hore ku dar qalabka si aan u qiyaaso kaydka.");
    const hours = Math.min(Math.max(0, Number(a.hours)), words[hm[1]] || Number(hm[1]));
    const kwh = Math.max(0, Number(a.watts) - (Number(a.standby) || 0)) * hours * Number(a.quantity) * (Number(a.days) || 30) / 1000;
    return reply(`If ${a.name} runs ${hours} fewer hours daily, the estimated monthly saving is ${kwh.toFixed(2)} kWh or ${money(kwh * data.price)}.`,
      `Haddii ${a.name} aad ka yarayso ${hours} saac maalintii, bishii waxaad qiyaastii kaydsan kartaa ${kwh.toFixed(2)} kWh ama ${money(kwh * data.price)}.`);
  }
  if (/dhim|yare|kayd|reduce|save|saving|talo/.test(q)) {
    const match = q.match(/(\d+(?:\.\d+)?)\s*%/);
    if (match) {
      const pct = Math.min(100, Math.max(0, Number(match[1])));
      return reply(`A ${pct}% reduction from your estimated monthly bill would save ${money(data.monthlyBill * pct / 100)}. ${top ? `Start by reviewing the running time of ${top.name}.` : "Add appliances to get specific advice."}`,
        `Haddii biilka qiyaasta ah aad ka dhinto ${pct}%, waxaad bishii kaydsan kartaa ${money(data.monthlyBill * pct / 100)}. ${top ? `Ka bilow saacadaha uu shaqeeyo ${top.name}.` : "Ku dar qalabka si aan talo gaar ah kuu siiyo."}`);
    }
    return reply(`Turn off unused lights and devices. ${top ? `${top.name} is your largest estimated user at ${monthlyKwh(top).toFixed(1)} kWh per month. Review its running hours first.` : "Add your appliances for a personalized estimate."}`,
      `Demi laydhka iyo qalabka aan la isticmaalayn. ${top ? `${top.name} ayaa qiyaasta ugu badan isticmaala, ${monthlyKwh(top).toFixed(1)} kWh bishii. Marka hore eeg saacadaha uu shaqeeyo.` : "Ku dar qalabka si aan talo gaar ah kuu siiyo."}`);
  }
  if (appliance) return reply(`${appliance.name} uses about ${monthlyKwh(appliance).toFixed(2)} kWh per month, costing ${money(monthlyKwh(appliance) * data.price)}.`,
    `${appliance.name} wuxuu bishii isticmaalaa qiyaastii ${monthlyKwh(appliance).toFixed(2)} kWh, waxaana ku baxa ${money(monthlyKwh(appliance) * data.price)}.`);
  if (/ugu badan|highest|most|top|qalab|appliance/.test(q)) return top ? reply(
    `${top.name} is your largest estimated user: ${monthlyKwh(top).toFixed(2)} kWh per month, costing ${money(monthlyKwh(top) * data.price)}.`,
    `${top.name} ayaa ugu badan. Wuxuu bishii isticmaalaa ${monthlyKwh(top).toFixed(2)} kWh, waxaana ku baxa ${money(monthlyKwh(top) * data.price)}.`)
    : reply("Add appliances to compare their usage.", "Ku dar qalabka si aan u barbar dhigo isticmaalka.");
  if (/biil|bill|kharash|cost|qiime/.test(q)) return reply(
    `Your estimated monthly use is ${Number(data.monthlyUsage).toFixed(2)} kWh. At ${money(data.price)} per kWh, the estimated bill is ${money(data.monthlyBill)}.`,
    `Isticmaalka qiyaasta ah bishii waa ${Number(data.monthlyUsage).toFixed(2)} kWh. Qiimuhu waa ${money(data.price)} halkii kWh, biilka qiyaasta ahna waa ${money(data.monthlyBill)}.`);
  if (/watt|kwh|saacad|hours?/.test(q)) return reply(
    "To estimate daily kWh, multiply watts by hours and quantity, then divide by 1,000. Multiply kWh by the price per kWh to estimate cost.",
    "Si aad u hesho kWh maalinle ah, isku dhufo watts, saacadaha iyo tirada qalabka, kadibna u qaybi 1,000. Kharashka waxaa lagu helaa kWh oo lagu dhufto qiimaha halkii kWh.");
  if (/voltage|volt|amp|danab/.test(q)) return reply("Voltage is the electrical potential in volts. Current is measured in amperes. For a simple resistive load, watts = volts × amperes.",
    "Danabku waa farqiga koronto ee lagu cabbiro volt. Qulqulka waxaa lagu cabbiraa ampere. Qalab iska caabin leh, watts = volt × ampere.");
  return reply("I can explain electricity and use your saved data for estimates. Ask about a specific appliance, your bill or your latest meter reading.",
    "Waxaan sharxi karaa korontada, xogtaadana waan u adeegsan karaa qiyaasta. I weydii qalab gaar ah, biilka ama akhriskii ugu dambeeyey ee mitirka.");
}

