import { useState } from "react";

export default function DatabaseSync({ language, appliances, meterLogs, setAppliances, setMeterLogs }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const L = (en, so) => language === "so" ? so : en;
  async function request(path, entries) {
    const response = await fetch(path, entries === undefined ? {} : {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries })
    });
    if (!response.ok) throw new Error("Database unavailable");
    return (await response.json()).entries;
  }
  async function sync(save) {
    const prompt = save
      ? L("Replace the shared database lists with this browser's lists?", "Xogta wadaagga ah ku beddel xogta browser-kan?")
      : L("Replace this browser's lists with the shared database lists?", "Xogta browser-kan ku beddel xogta database-ka?");
    if (!window.confirm(prompt)) return;
    setBusy(true); setNotice("");
    try {
      if (save) {
        await request("/api/appliances", appliances);
        await request("/api/meter-readings", meterLogs);
      } else {
        const [a, m] = await Promise.all([request("/api/appliances"), request("/api/meter-readings")]);
        setAppliances(a); setMeterLogs(m);
      }
      setNotice(L("Done.", "Waa la dhammeeyey."));
    } catch {
      setNotice(L("Sync failed. Check the database connection.", "Xiriirku wuu fashilmay. Hubi database-ka."));
    } finally { setBusy(false); }
  }
  return <section className="panel">
    <h3>{L("Shared database", "Database-ka wadaagga ah")}</h3>
    <p>{L("Demo workspace shared by all users.", "Xog tijaabo ah oo dhammaan isticmaalayaashu wadaagaan.")}</p>
    <button type="button" className="primary-button" disabled={busy} onClick={() => sync(true)}>
      {L("Save to database", "Ku kaydi database-ka")}
    </button>{" "}
    <button type="button" className="secondary-button" disabled={busy} onClick={() => sync(false)}>
      {L("Load from database", "Ka soo rar database-ka")}
    </button>
    <p role="status">{busy ? L("Working…", "Waa la shaqaynayaa…") : notice}</p>
  </section>;
}
