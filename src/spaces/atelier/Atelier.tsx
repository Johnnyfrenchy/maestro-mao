import { useEffect, useMemo, useState } from 'preact/hooks';
import { AudioWaveform, Clipboard, Dices, Drum, FileMusic, FolderOpen, Flame, Lock, LockOpen, Music, Orbit, Play, Disc3, Sparkles, Square, Sun, Trash2, Wine, Zap } from 'lucide-preact';
import type { LucideIcon } from 'lucide-preact';
import { Hero } from '../../components/Hero';
import { PianoKeyboard } from '../../components/PianoKeyboard';
import { playNotes } from '../../core/audio';
import { NOTE_NAMES_FR, SCALES, scaleById, scaleNotes } from '../../core/theory';
import { MODES, STYLES, TONIC_NAMES, chordsToText, generateMelody, generateProgression, makeProgression, renderEvents, styleById, substitutions, toMidiFile } from '../../core/compose';
import type { Fn, ModeId, NoteEvent, TrackId } from '../../core/compose';
import { live, notesToMessages } from '../../core/live';
import { useLiveLink } from '../../core/hooks';
import { saveFile, openSavedFolder } from '../../core/files';
import { startPreview, stopPreview, updatePreview, setLive } from './preview';
import './atelier.css';

const ICONS: Record<string, LucideIcon> = { epic: Flame, electro: Orbit, house: Disc3, glitch: Zap, jazz: Wine, indie: Sun };
const FN_LABEL: Record<Fn, string> = { T: 'Tonique', S: 'Sous-dominante', D: 'Dominante' };
const TRACKS: { id: TrackId; label: string }[] = [{ id: 'chords', label: 'Accords' }, { id: 'bass', label: 'Basse' }, { id: 'melody', label: 'Mélodie' }];
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
const newSeed = () => Math.floor(Math.random() * 2 ** 31);

export function Atelier() {
  const [styleId, setStyleId] = useState('epic');
  const style = styleById(styleId);
  const [tonic, setTonic] = useState(0);
  const [mode, setMode] = useState<ModeId>('minor');
  const [bpm, setBpm] = useState(90);
  const [bars, setBars] = useState<4 | 8>(4);
  const [romans, setRomans] = useState<string[]>([]);
  const [locks, setLocks] = useState<boolean[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [melodySeed, setMelodySeed] = useState<number | null>(null);
  const [mutes, setMutes] = useState<Record<TrackId, boolean>>({ chords: false, bass: false, melody: false });
  const [metronome, setMetronome] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [activeBar, setActiveBar] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const link = useLiveLink();

  const prog = useMemo(() => (romans.length ? makeProgression(romans, tonic, mode) : null), [romans, tonic, mode]);
  const melody = useMemo(() => (prog && melodySeed !== null ? generateMelody(prog, style, melodySeed) : []), [prog, style, melodySeed]);
  const events = useMemo(() => (prog ? renderEvents(prog, style, melody) : []), [prog, style, melody]);
  const opts = { events, bpm, bars: romans.length || bars, mutes, metronome, onBar: setActiveBar };

  // Le moteur audio suit l'état pendant la lecture.
  useEffect(() => { if (playing && prog) updatePreview(opts); }, [events, bpm]);
  useEffect(() => { if (playing) setLive(opts); }, [mutes, metronome]);
  useEffect(() => () => stopPreview(), []);

  const stop = () => { stopPreview(); setPlaying(false); setActiveBar(null); };
  const play = async () => { if (!prog) return; setPlaying(true); await startPreview(opts); };

  const chooseStyle = (id: string) => {
    const s = styleById(id);
    setStyleId(id); setMode(s.defaultMode); setBpm(Math.round((s.bpm[0] + s.bpm[1]) / 2));
    setRomans([]); setLocks([]); setSelected(null); setMelodySeed(null); stop();
  };

  const generate = (n = bars) => {
    const keep = romans.map((r, i) => (locks[i] ? r : null));
    const p = generateProgression(style, tonic, mode, n, newSeed(), keep);
    setRomans(p.romans);
    setLocks((l) => p.romans.map((_, i) => !!l[i]));
    setSelected(null);
    if (melodySeed !== null) setMelodySeed(newSeed());
  };
  const chooseBars = (n: 4 | 8) => { setBars(n); if (romans.length) generate(n); };

  const toggleLock = (i: number) => setLocks((l) => l.map((v, k) => (k === i ? !v : v)));
  const applySub = (i: number, r: string) => { setRomans((rs) => rs.map((x, k) => (k === i ? r : x))); setLocks((l) => l.map((v, k) => (k === i ? true : v))); };
  const clickChord = (i: number) => {
    setSelected(selected === i ? null : i);
    if (prog && !playing) playNotes(prog.chords[i].notes, { duration: 1.4, velocity: 80 });
  };

  const sendToLive = async () => {
    const part = (t: TrackId, ch: number) => notesToMessages(events.filter((e: NoteEvent) => e.track === t), bpm, ch);
    const msgs = [...part('chords', 1), ...part('bass', 2), ...part('melody', 3)].sort((a, b) => a.at - b.at || (a.bytes[0] & 0xf0) - (b.bytes[0] & 0xf0));
    try { await live.play(msgs); setNote('Envoyé ! Dans Live, règle l’entrée de tes trois pistes sur les canaux 1, 2 et 3, et arme-les.'); }
    catch (e) { setNote(String(e instanceof Error ? e.message : e)); }
  };
  const exportMidi = async () => {
    const name = `maestro-${styleId}-${TONIC_NAMES[tonic]}-${bpm}bpm.mid`.replace(/[♭♯]/g, (c) => (c === '♭' ? 'b' : '#'));
    try { setSaved(await saveFile(name, toMidiFile(events, bpm), 'audio/midi')); } catch (e) { setSaved(`Échec de l'enregistrement : ${e}`); }
  };
  const copyChords = async () => {
    if (!prog) return;
    try { await navigator.clipboard.writeText(chordsToText(prog, style.name, bpm)); setNote('Accords copiés dans le presse-papiers.'); }
    catch { setNote('Impossible de copier ici : sélectionne le texte à la main.'); }
  };

  const activeIdx = activeBar ?? selected;
  const activeChord = prog && activeIdx !== null ? prog.chords[activeIdx] : null;
  const scale = scaleById(mode);
  const scalePcs = scale.intervals.map((i) => 48 + tonic + i);
  const sel = prog && selected !== null ? { i: selected, chord: prog.chords[selected], subs: substitutions(romans[selected], { tonic, mode }) } : null;

  // Bac à sable
  const [sbTonic, setSbTonic] = useState(0);
  const [sbScale, setSbScale] = useState('minor');
  const sbTargets = scaleNotes(48 + sbTonic, sbScale, false);

  return (
    <div class="atelier">
      <Hero kind="atelier" Icon={Sparkles} title="Atelier de composition">
        Choisis une ambiance, lance le dé : l'Atelier te propose des accords, une basse et une idée de mélodie. Rien n'est noté, tout est à toi.
      </Hero>

      <section class="card">
        <h2 class="at-h"><Music size={22} color="var(--atelier)" /> Ton ambiance</h2>
        <div class="style-grid">
          {STYLES.map((s) => {
            const Ico = ICONS[s.id] ?? Music;
            return (
              <button key={s.id} class={`style-card ${s.id === styleId ? 'on' : ''}`} style={{ '--c': s.color }} onClick={() => chooseStyle(s.id)} aria-pressed={s.id === styleId}>
                <span class="style-ico"><Ico size={22} strokeWidth={2.4} /></span>
                <strong>{s.name}</strong>
                <span class="style-desc">{s.description}</span>
                <span class="style-meta">{s.bpm[0]}-{s.bpm[1]} bpm</span>
              </button>
            );
          })}
        </div>

        <div class="row atelier-controls">
          <label class="small muted">Tonique
            <select value={tonic} onChange={(e) => setTonic(+(e.currentTarget as HTMLSelectElement).value)}>
              {TONIC_NAMES.map((n, i) => <option key={i} value={i}>{n}</option>)}
            </select>
          </label>
          <label class="small muted">Mode
            <select value={mode} onChange={(e) => setMode((e.currentTarget as HTMLSelectElement).value as ModeId)}>
              {MODES.map((m) => <option key={m.id} value={m.id}>{m.name}{style.modes.includes(m.id) ? ' ★' : ''}</option>)}
            </select>
          </label>
          <label class="small muted tempo">Tempo : <strong>{bpm} bpm</strong>
            <input type="range" min={60} max={160} value={bpm} onInput={(e) => setBpm(+(e.currentTarget as HTMLInputElement).value)} />
          </label>
          <div class="small muted">Mesures
            <div class="row chips-atelier" style={{ gap: 6, marginTop: 4 }}>
              {([4, 8] as const).map((n) => <button key={n} class={`chip ${bars === n ? 'selected' : ''}`} onClick={() => chooseBars(n)}>{n}</button>)}
            </div>
          </div>
          <button class="btn btn-atelier btn-lg gen" onClick={() => generate()}><Dices size={22} /> {romans.length ? 'Générer à nouveau' : 'Générer'}</button>
        </div>
        <p class="muted small" style={{ margin: '10px 0 0' }}>★ = modes conseillés pour ce style. {scale.name} : {scale.mood}.</p>
      </section>

      <section class="card">
        <h2 class="at-h"><AudioWaveform size={22} color="var(--atelier)" /> Progression</h2>
        {!prog ? (
          <div class="empty">
            <Dices size={34} color="var(--atelier)" />
            <p><strong>Pas encore d'accords.</strong> Choisis un style puis clique sur « Générer » : tu pourras ensuite verrouiller ce que tu aimes et relancer le dé pour le reste.</p>
          </div>
        ) : (
          <>
            <div class="fn-legend small muted">
              {(['T', 'S', 'D'] as Fn[]).map((f) => <span key={f}><i class={`dot fn-${f}`} /> {FN_LABEL[f]}</span>)}
            </div>
            <div class={`chord-grid bars-${prog.chords.length}`}>
              {prog.chords.map((c, i) => (
                <div key={i} class={`chord-card fn-${c.fn} ${selected === i ? 'sel' : ''} ${activeBar === i ? 'live' : ''}`}>
                  <button class="chord-main" onClick={() => clickChord(i)} aria-label={`Accord ${c.name}, mesure ${i + 1}`}>
                    <span class="chord-bar">{i + 1}</span>
                    <span class="chord-sym">{c.name}</span>
                    <span class="chord-rom">{c.roman}</span>
                  </button>
                  <button class={`lock ${locks[i] ? 'on' : ''}`} onClick={() => toggleLock(i)} title={locks[i] ? 'Déverrouiller cet accord' : 'Garder cet accord à la prochaine génération'} aria-pressed={!!locks[i]}>
                    {locks[i] ? <Lock size={15} /> : <LockOpen size={15} />}
                  </button>
                </div>
              ))}
            </div>

            {sel && (
              <div class="subs">
                <div class="small muted" style={{ marginBottom: 8 }}>Alternatives pour <strong>{sel.chord.name}</strong> ({sel.chord.roman}), clique pour l'appliquer :</div>
                <div class="sub-list">
                  {sel.subs.map((s) => {
                    const info = makeProgression([s.roman], tonic, mode).chords[0];
                    return (
                      <button key={s.roman} class="sub" onClick={() => applySub(sel.i, s.roman)}>
                        <span class="sub-head"><strong>{info.name}</strong><span class="chip soft">{s.roman}</span></span>
                        <span class="small muted">{s.why}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div class="row melody-row">
              <strong class="at-sub">Mélodie</strong>
              <button class="btn" onClick={() => setMelodySeed(newSeed())}><Dices size={16} /> {melodySeed === null ? 'Générer une idée' : 'Autre idée'}</button>
              {melodySeed !== null && <button class="btn btn-ghost" onClick={() => setMelodySeed(null)}><Trash2 size={16} /> Effacer</button>}
              <span class="small muted">{melodySeed === null ? 'Pas de mélodie pour l’instant.' : `${melody.length} notes, dans la gamme.`}</span>
            </div>

            <div class="row transport">
              {playing
                ? <button class="btn btn-atelier" onClick={stop}><Square size={16} fill="currentColor" /> Stop</button>
                : <button class="btn btn-atelier" onClick={play}><Play size={16} fill="currentColor" /> Écouter en boucle</button>}
              <span class="row chips-atelier" style={{ gap: 6 }}>
                {TRACKS.map((t) => (
                  <button key={t.id} class={`chip ${mutes[t.id] ? '' : 'selected'}`} onClick={() => setMutes({ ...mutes, [t.id]: !mutes[t.id] })} aria-pressed={!mutes[t.id]} title={mutes[t.id] ? 'Réactiver' : 'Couper'}>
                    {t.label}{mutes[t.id] ? ' (muet)' : ''}
                  </button>
                ))}
                <button class={`chip ${metronome ? 'selected' : ''}`} onClick={() => setMetronome(!metronome)} aria-pressed={metronome}><Drum size={14} /> Métronome</button>
              </span>
            </div>

            <div class="kb-wrap">
              <div class="small muted kb-cap">
                {activeChord
                  ? <>Accord affiché : <strong>{activeChord.name}</strong> (les points marquent ses notes)</>
                  : <>Gamme de {TONIC_NAMES[tonic]} {scale.name.toLowerCase()} : les points marquent les notes à utiliser</>}
              </div>
              <PianoKeyboard low={48} high={84} targets={activeChord ? activeChord.notes : scalePcs} targetPcs={!activeChord} labels="targets" />
            </div>
          </>
        )}
      </section>

      {prog && (
        <section class="card">
          <h2 class="at-h"><FileMusic size={22} color="var(--atelier)" /> Emporte ton idée</h2>
          <div class="row">
            {link.available && link.port && <button class="btn btn-ableton" onClick={sendToLive}><AudioWaveform size={16} /> Envoyer vers Live</button>}
            {link.available && !link.port && <a class="btn" href="#/reglages"><AudioWaveform size={16} /> Relier à Live…</a>}
            <button class="btn" onClick={exportMidi}><FileMusic size={16} /> Exporter en .mid</button>
            <button class="btn" onClick={copyChords}><Clipboard size={16} /> Copier les accords</button>
          </div>
          <p class="muted small" style={{ marginBottom: 0 }}>
            {link.available
              ? 'Vers Live : accords sur le canal 1, basse sur le canal 2, mélodie sur le canal 3. Dans Live, mets l’entrée MIDI de chaque piste sur le canal correspondant (« In: Maestro vers Live », canal 1, 2 ou 3) et arme-les pour enregistrer.'
              : 'L’envoi direct vers Live fonctionne dans le logiciel installé. Ici, exporte en .mid.'}
            {' '}Le fichier .mid contient trois pistes (Accords, Basse, Mélodie) : glisse-le simplement dans Live.
          </p>
          {saved && (
            <div class="feedback ok row" style={{ marginTop: 12 }}>
              <span>Fichier enregistré : <code>{saved}</code></span>
              {isTauri && <button class="btn" onClick={() => openSavedFolder()}><FolderOpen size={16} /> Ouvrir le dossier</button>}
            </div>
          )}
          {note && <div class="feedback info" style={{ marginTop: 12 }}>{note}</div>}
        </section>
      )}

      <section class="card">
        <h2 class="at-h"><Dices size={22} color="var(--atelier)" /> Bac à sable : improviser sans fausse note</h2>
        <div class="row atelier-controls">
          <label class="small muted">Tonique
            <select value={sbTonic} onChange={(e) => setSbTonic(+(e.currentTarget as HTMLSelectElement).value)}>
              {NOTE_NAMES_FR.map((n, i) => <option key={i} value={i}>{n}</option>)}
            </select>
          </label>
          <label class="small muted">Gamme
            <select value={sbScale} onChange={(e) => setSbScale((e.currentTarget as HTMLSelectElement).value)}>
              {SCALES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </label>
          <span class="chip gold">{scaleById(sbScale).mood}</span>
        </div>
        <p class="muted small">Les touches colorées sont dans la gamme : joue-les dans l'ordre que tu veux, tout sonnera juste.</p>
        <PianoKeyboard low={48} high={84} targets={sbTargets} targetPcs labels="targets" />
      </section>
    </div>
  );
}
