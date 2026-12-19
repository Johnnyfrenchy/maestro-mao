// Réglage du lien Maestro → Ableton Live (port virtuel loopMIDI), avec guide pas à pas et test.
import { useEffect, useState } from 'preact/hooks';
import { AudioWaveform, CheckCircle2, Circle, Download, Eye, RefreshCw, Send } from 'lucide-preact';
import * as liveApi from '../core/liveApi';
import { live } from '../core/live';
import { useLiveLink, useLiveStatus } from '../core/hooks';
import { Markdown } from './Markdown';

const STEPS = [
  "**Installe loopMIDI** (gratuit, de Tobias Erichsen) depuis tobias-erichsen.de, puis lance-le.",
  "Dans loopMIDI, tape le nom `Maestro vers Live` en bas à gauche et clique sur **+** : le câble virtuel est créé. Laisse loopMIDI ouvert (ou coche son démarrage automatique avec Windows).",
  "Ici, choisis ce port dans la liste ci-dessous (Maestro le trouve souvent tout seul).",
  "Dans Live : **Options > Réglages > Link, Tempo & MIDI** (Settings). Dans la liste des ports MIDI, sur la ligne **In: Maestro vers Live**, active **Track**.",
  "Dans Live, crée une piste MIDI avec un instrument, arme-la (bouton d'enregistrement de la piste) ou mets son Monitor sur **In**. Puis clique sur **Tester** ici : tu dois entendre un accord dans Live.",
];

export function LivePanel() {
  const st = useLiveStatus();
  const link = useLiveLink();
  const [msg, setMsg] = useState<string | null>(null);

  if (!link.available) {
    return <p class="muted">Le lien avec Live fonctionne dans le logiciel installé sur Windows (pas dans un navigateur).</p>;
  }

  const test = async () => {
    try {
      await live.sendChords([[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], 110, 2);
      setMsg('Accords envoyés à Live (Do, Fa, Sol, Do). Tu les entends ?');
    } catch (e) { setMsg(String(e)); }
  };

  return (
    <div class="grid">
      <div class="row" style={{ gap: 16 }}>
        <span class="row" style={{ gap: 6 }}>{st.running ? <CheckCircle2 size={18} color="var(--ok)" /> : <Circle size={18} color="var(--border)" />} {st.running ? `${st.name ?? 'Live'} est ouvert` : 'Live est fermé'}</span>
        <span class="row" style={{ gap: 6 }}>{link.port ? <CheckCircle2 size={18} color="var(--ok)" /> : <Circle size={18} color="var(--border)" />} {link.port ? `Relié via « ${link.port} »` : 'Pas encore relié'}</span>
      </div>
      <ol class="grid" style={{ gap: 6, paddingLeft: 20, margin: 0 }}>
        {STEPS.map((s, i) => <li key={i}><Markdown text={s} /></li>)}
      </ol>
      <div class="row">
        <label class="row">Port vers Live :
          <select value={link.port ?? ''} onChange={(e) => live.choosePort((e.currentTarget as HTMLSelectElement).value)}>
            <option value="" disabled>Choisir…</option>
            {link.outputs.filter((o) => !/launchkey|MIDIOUT\d/i.test(o)).map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
        <button class="btn" onClick={() => live.refreshOutputs()}><RefreshCw size={16} /> Actualiser</button>
        <button class="btn btn-primary" disabled={!link.port} onClick={test}><Send size={16} /> Tester</button>
      </div>
      {link.error && <div class="feedback err">{link.error}</div>}
      {msg && <div class="feedback info">{msg}</div>}
    </div>
  );
}

/** Bouton « Envoyer vers Live » pour une suite d'accords. Se désactive avec une aide si Live n'est pas relié. */
export function SendToLiveButton({ chords, bpm = 100, beatsPerChord = 4, label = 'Envoyer vers Live' }: { chords: number[][]; bpm?: number; beatsPerChord?: number; label?: string }) {
  const link = useLiveLink();
  const [state, setState] = useState<'idle' | 'sent' | 'err'>('idle');
  if (!link.available) return null;
  if (!link.port) {
    return <a class="btn" href="#/reglages" title="Relie Maestro à Live dans les réglages"><AudioWaveform size={16} /> Relier à Live…</a>;
  }
  return (
    <button
      class="btn"
      style={{ borderColor: 'var(--ableton)', color: 'var(--ableton-dark, #d95f16)' }}
      onClick={async () => {
        try { await live.sendChords(chords, bpm, beatsPerChord); setState('sent'); setTimeout(() => setState('idle'), 2500); } catch { setState('err'); }
      }}
    >
      <AudioWaveform size={16} /> {state === 'sent' ? 'Envoyé !' : state === 'err' ? 'Échec, vérifie les réglages' : label}
    </button>
  );
}

const OSC_STEPS = [
  "Clique sur **Installer le script** : Maestro copie AbletonOSC (gratuit, open source) dans `Documents/Ableton/User Library/Remote Scripts`.",
  "**Redémarre Live** pour qu'il découvre le script.",
  "Dans Live : **Options > Réglages > Link, Tempo & MIDI** (Settings). Dans une case **Surface de contrôle** (Control Surface) libre, choisis **AbletonOSC**. Live affiche « AbletonOSC: Listening for OSC on port 11000 ».",
  "Clique sur **Vérifier** : si c'est vert, Maestro peut valider tes exercices directement dans Live.",
];

/** Niveau 2 : Maestro lit l'état de Live (tempo, pistes, clips) via AbletonOSC. */
export function LiveVisionPanel() {
  const [installed, setInstalled] = useState<boolean | null>(null);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!liveApi.oscAvailable()) return;
    liveApi.isInstalled().then(setInstalled).catch(() => setInstalled(false));
    liveApi.ping().then(setConnected);
  }, []);

  if (!liveApi.oscAvailable()) {
    return <p class="muted">Cette fonction marche dans le logiciel installé sur Windows.</p>;
  }

  const doInstall = async () => {
    setBusy(true);
    try { const p = await liveApi.install(); setInstalled(true); setMsg(`Script installé dans ${p}. Redémarre Live maintenant.`); }
    catch (e) { setMsg(`Installation impossible : ${e}`); }
    setBusy(false);
  };
  const check = async () => {
    setBusy(true);
    const ok = await liveApi.ping();
    setConnected(ok);
    if (ok) {
      try {
        const s = await liveApi.snapshot(8);
        setMsg(`Live répond : ${Math.round(s.tempo)} BPM, ${s.tracks.length} piste(s)${s.playing ? ', lecture en cours' : ''}.`);
      } catch { setMsg('Live répond.'); }
    } else {
      setMsg("Pas de réponse. Vérifie que Live est ouvert et qu'AbletonOSC est choisi comme Surface de contrôle (Control Surface).");
    }
    setBusy(false);
  };

  const dot = (ok: boolean | null) => ok ? <CheckCircle2 size={18} color="var(--ok)" /> : <Circle size={18} color="var(--border)" />;
  return (
    <div class="grid">
      <div class="row" style={{ gap: 16 }}>
        <span class="row" style={{ gap: 6 }}>{dot(installed)} {installed ? 'Script installé' : 'Script pas encore installé'}</span>
        <span class="row" style={{ gap: 6 }}>{dot(connected)} {connected ? 'Maestro voit Live' : 'Live ne répond pas encore'}</span>
      </div>
      <ol class="grid" style={{ gap: 6, paddingLeft: 20, margin: 0 }}>
        {OSC_STEPS.map((s, i) => <li key={i}><Markdown text={s} /></li>)}
      </ol>
      <div class="row">
        <button class="btn" disabled={busy} onClick={doInstall}><Download size={16} /> {installed ? 'Réinstaller le script' : 'Installer le script'}</button>
        <button class="btn btn-primary" disabled={busy} onClick={check}><Eye size={16} /> Vérifier</button>
      </div>
      {msg && <div class={`feedback ${connected === false ? 'err' : 'info'}`}>{msg}</div>}
    </div>
  );
}
