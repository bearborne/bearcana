// Backing up to Google Drive, from Manage data (js/manage-data.js). The backup
// is two files in Drive's hidden app folder (only Bearcana can see it), and
// Bearcana can't see anything else in your Drive. It uses GOOGLE_CLIENT_ID from
// cloud.js, and only shows on a device switched on with ?drive (see cloud.js).
//
// Tarot has a file of its own, in the shape it always had, so an older copy of
// the app on another device can't harm the rest. Saved charts and dreams go in the second.
//
// Save: what's here, plus anything in the Drive backup that isn't here (from
// another phone, say), so one device never wipes out another's. Charts and dreams
// deleted here leave Drive too. A section left out keeps what Drive has.
// Restore: adds the Drive backup to what's here, like restoring from a file.

const DRIVE = { token: null, expires: 0, client: null, gsi: null };
const DRIVE_FILE = "bearcana-backup.json", DRIVE_MORE = "bearcana-more.json";
const DRIVE_AT = "tarot-drive-at";
const DRIVE_API = "https://www.googleapis.com";

const DRIVE_ON = "tarot-drive-on";
const clientId = () => (typeof GOOGLE_CLIENT_ID === "string" && GOOGLE_CLIENT_ID.trim()) || "";

// ?drive switches Google Drive on for this device, ?drive=off off again;
// the address is then tidied back to the plain one.
{
  const q = new URLSearchParams(location.search);
  if (q.has("drive")) {
    try {
      if (q.get("drive") === "off") localStorage.removeItem(DRIVE_ON);
      else localStorage.setItem(DRIVE_ON, "1");
    } catch {}
    q.delete("drive");
    history.replaceState(null, "", location.pathname + (q.size ? `?${q}` : "") + location.hash);
  }
}
const driveOn = () => clientId() !== "" && readJSON(DRIVE_ON, 0) === 1;

// Google's sign-in script, loaded once, ahead of the first tap (a sign-in
// window only opens straight from a tap, so it can't wait for a download).
function loadGsi() {
  if (DRIVE.gsi) return DRIVE.gsi;
  const init = () => {
    DRIVE.client = google.accounts.oauth2.initTokenClient({
      client_id: clientId(),
      scope: "https://www.googleapis.com/auth/drive.appdata",
      callback: () => {},
    });
  };
  DRIVE.gsi = new Promise((ok, fail) => {
    if (window.google?.accounts?.oauth2) { init(); ok(); return; }   // already here (a new client ID)
    const s = el("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => { init(); ok(); };
    s.onerror = () => { DRIVE.gsi = null; fail(new Error("offline")); };
    document.head.append(s);
  });
  return DRIVE.gsi;
}

// A token to use Drive with, asking Google (a small window) when there's
// none yet or it has run out. Called straight from a tap.
function driveToken() {
  if (DRIVE.token && Date.now() < DRIVE.expires - 60e3) return Promise.resolve(DRIVE.token);
  if (!DRIVE.client) return Promise.reject(new Error(navigator.onLine ? "loading" : "offline"));
  return new Promise((ok, fail) => {
    DRIVE.client.callback = (res) => {
      if (res.error) { fail(new Error(res.error)); return; }
      DRIVE.token = res.access_token;
      DRIVE.expires = Date.now() + (+res.expires_in || 3600) * 1000;
      ok(DRIVE.token);
    };
    DRIVE.client.error_callback = (e) => fail(new Error(e?.type || "closed"));
    DRIVE.client.requestAccessToken();
  });
}

async function driveFetch(path, opts = {}) {
  // A connection that drops before Google answers is tried again, up to
  // three times, a little later each time (some networks are patchy).
  let res;
  for (let k = 0; ; k++) {
    try {
      res = await fetch(DRIVE_API + path, {
        ...opts,
        headers: { ...(opts.headers || {}), Authorization: `Bearer ${DRIVE.token}` },
      });
      break;
    } catch (e) {
      if (k === 2) throw new Error(`network: ${e?.message || e}`);   // never reached Google
      await wait(800 * (k + 1));
    }
  }
  if (res.status === 401) DRIVE.token = null;
  if (!res.ok) {
    // Google says why in its answer; keep the gist for the status line.
    let why = "";
    try { const j = await res.json(); why = j.error?.errors?.[0]?.reason || j.error?.status || j.error?.message || ""; } catch {}
    throw new Error(`drive ${res.status}${why ? ` ${why}` : ""}`);
  }
  return res;
}

// A backup file in the app folder, or null.
async function driveFile(name) {
  const q = encodeURIComponent(`name='${name}'`);
  const res = await driveFetch(`/drive/v3/files?spaces=appDataFolder&q=${q}&fields=files(id,modifiedTime)&orderBy=modifiedTime desc`);
  return (await res.json()).files?.[0] || null;
}

// What's in it; null if it's damaged. (No answer from Google is an error, so a
// save never replaces a backup it couldn't read.)
async function driveRead(file) {
  if (!file) return null;
  const text = await (await driveFetch(`/drive/v3/files/${file.id}?alt=media`)).text();
  try { return JSON.parse(text); } catch { return null; }
}

async function driveWrite(name, data, file) {
  const body = JSON.stringify(data);
  if (file) {
    await driveFetch(`/upload/drive/v3/files/${file.id}?uploadType=media`,
      { method: "PATCH", headers: { "Content-Type": "application/json" }, body });
    return;
  }
  const b = `bearcana${rand(1e9)}`;
  const meta = JSON.stringify({ name, parents: ["appDataFolder"], mimeType: "application/json" });
  await driveFetch("/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${b}` },
    body: `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n`
      + `--${b}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${b}--`,
  });
}

// What's here, with whatever only the other backup has added in.
function unionBackup(here, there) {
  if (!there || !Array.isArray(there.history)) return here;
  const ids = new Set(here.history.map((r) => r.id));
  const history = [...here.history, ...there.history.filter((r) => r && r.id && !ids.has(r.id))]
    .sort((a, b) => a.t - b.t);
  const notes = { ...(there.notes && typeof there.notes === "object" ? there.notes : {}), ...here.notes };
  const tids = new Set(here.themes.map((t) => t.id));
  const themes = [...here.themes, ...(Array.isArray(there.themes) ? there.themes.filter((t) => t && t.id && !tids.has(t.id)) : [])];
  return { ...here, history, notes, themes };
}

// What went wrong, in a few words.
function driveTrouble(e) {
  const m = e?.message || "";
  if (m === "offline" || !navigator.onLine) return "No internet connection";
  if (m === "loading") return "Google is still loading, try again in a moment";
  if (/closed|access_denied/.test(m)) return "Google sign-in was closed";
  // Anything else: say what it was, briefly, so it can be looked into.
  return `Couldn't reach Google Drive (${m.slice(0, 80) || "unknown"})`;
}

let driveBusy = false;
async function driveBackup(sections) {
  if (!driveOn() || driveBusy) return;
  if (sections.includes("dreams") && !DREAMS.ready) { driveStatus("Your dreams can't be read right now. Close the app and open it again."); return; }
  const token = driveToken();   // first, while this still counts as the tap
  driveBusy = true;
  driveStatus("Backing up…");
  const done = [];
  let trouble = "";
  try {
    await token;
    for (const k of sections) {
      const name = k === "tarot" ? DRIVE_FILE : DRIVE_MORE;
      const file = await driveFile(name), there = await driveRead(file);
      const data = k === "tarot" ? unionBackup(backupData(), there)
        : { ...(isMap(there) ? there : {}), app: "Bearcana", version: 2, exported: new Date().toISOString(), [k]: k === "dreams" ? unionDreams(there?.[k]) : unionCharts(there?.[k]) };
      await driveWrite(name, data, file);
      try { localStorage.setItem(DRIVE_AT, String(Date.now())); } catch {}
      backedUp([k]);
      done.push(k);
    }
    toast("Backed up to Google Drive");
  } catch (e) {
    trouble = `${done.length ? `${sectionNames(done)} saved, but not ${sectionNames(sections.filter((k) => !done.includes(k)))}. ` : ""}${driveTrouble(e)}`;
  } finally {
    driveBusy = false;
    driveStatus(trouble);
  }
}

async function driveRestore(sections) {
  if (!driveOn() || driveBusy) return;
  const token = driveToken();
  driveBusy = true;
  driveStatus("Looking in your Drive…");
  let said = "";
  try {
    await token;
    const tarot = sections.includes("tarot") ? await driveRead(await driveFile(DRIVE_FILE)) : null;
    const more = sections.some((k) => k !== "tarot") ? await driveRead(await driveFile(DRIVE_MORE)) : null;
    const data = { ...(isMap(tarot) ? tarot : {}), astrology: more?.astrology, dreams: more?.dreams };
    if (sectionsIn(data).some((k) => sections.includes(k))) dataSay(await importBackup(data, sections));
    else said = `No ${sectionNames(sections)} backup in your Google Drive yet`;
  } catch (e) {
    said = driveTrouble(e);
  } finally {
    driveBusy = false;
    driveStatus(said);
  }
}

function driveDisconnect() {
  if (DRIVE.token) try { google.accounts.oauth2.revoke(DRIVE.token, () => {}); } catch {}
  DRIVE.token = null;
  driveStatus("Disconnected from Google Drive");
}

// The line under the buttons: the last Drive backup, or what's happening.
function driveStatus(text) {
  const line = $("driveStatus");
  line.replaceChildren();
  if (!driveOn() && !text) { line.hidden = true; return; }
  line.hidden = false;
  const at = +readJSON(DRIVE_AT, 0) || 0;
  line.append(text || (at ? `Last saved to Drive ${dateText(at)}, ${timeText(at)}` : "Google Drive is ready"));
  if (driveBusy) return;
  if (DRIVE.token) {
    const off = el("button", "link small", "Disconnect");
    off.addEventListener("click", driveDisconnect);
    line.append(" · ", off);
  }
}

// Gets Google ready when Manage data opens, so a tap can sign in at once.
function setUpDrive() {
  $("driveRows").hidden = !driveOn();
  driveStatus();
  if (driveOn()) loadGsi().catch(() => {});
}
