//! Petit kit de batterie synthétisé, joué par le moteur natif (même sons que drums.ts, en plus réactif).
//! Notes façon Drum Rack : 36 kick, 37 rim, 38/40 caisse claire, 39 clap, 42/44 charley fermé, 46 ouvert,
//! 41/43/45/47/48/50 toms, 49 crash, 51 ride.

use std::f32::consts::TAU;

pub const MAX_DRUMS: usize = 32;

/// Filtre biquad (formules RBJ).
#[derive(Clone, Copy)]
struct Biquad {
    b0: f32,
    b1: f32,
    b2: f32,
    a1: f32,
    a2: f32,
    z1: f32,
    z2: f32,
}

impl Biquad {
    fn new(kind: u8, freq: f32, q: f32, sr: f32) -> Self {
        let w = TAU * (freq / sr).min(0.49);
        let (sin, cos) = w.sin_cos();
        let alpha = sin / (2.0 * q);
        let (b0, b1, b2) = match kind {
            0 => ((1.0 + cos) / 2.0, -(1.0 + cos), (1.0 + cos) / 2.0), // passe-haut
            _ => (alpha, 0.0, -alpha),                                // passe-bande
        };
        let a0 = 1.0 + alpha;
        Biquad { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: -2.0 * cos / a0, a2: (1.0 - alpha) / a0, z1: 0.0, z2: 0.0 }
    }
    fn run(&mut self, x: f32) -> f32 {
        let y = self.b0 * x + self.z1;
        self.z1 = self.b1 * x - self.a1 * y + self.z2;
        self.z2 = self.b2 * x - self.a2 * y;
        y
    }
}

pub struct DrumVoice {
    pub note: u8,
    sr: f32,
    t: u32,
    len: u32,
    gain: f32,
    // Partie tonale (membrane) : fréquence qui descend de f_start à f_end.
    tone: f32,
    f_start: f32,
    f_end: f32,
    sweep: f32,
    sweep_env: f32,
    tone_decay: f32,
    phase: f32,
    // Partie bruit, filtrée.
    noise: f32,
    noise_decay: f32,
    filter: Option<Biquad>,
    rng: u32,
    clap: bool,
}

/// Facteur par échantillon pour descendre de 60 dB en `seconds`.
fn decay(seconds: f32, sr: f32) -> f32 {
    0.001f32.powf(1.0 / (seconds * sr))
}

impl DrumVoice {
    pub fn new(note: u8, velocity: u8, sr: f32, seed: u32) -> Option<Self> {
        let v = (velocity.max(1) as f32 / 127.0).clamp(0.15, 1.0);
        let mut d = DrumVoice {
            note,
            sr,
            t: 0,
            len: 0,
            gain: v * 0.9,
            tone: 0.0,
            f_start: 0.0,
            f_end: 0.0,
            sweep: 1.0,
            sweep_env: 1.0,
            tone_decay: 1.0,
            phase: 0.0,
            noise: 0.0,
            noise_decay: 1.0,
            filter: None,
            rng: seed,
            clap: false,
        };
        let membrane = |d: &mut DrumVoice, f_end: f32, mult: f32, sweep_s: f32, dec: f32, level: f32| {
            d.tone = level;
            d.f_end = f_end;
            d.f_start = f_end * mult;
            d.sweep = (-1.0 / (sweep_s * sr)).exp();
            d.tone_decay = decay(dec, sr);
        };
        let noise = |d: &mut DrumVoice, kind: u8, freq: f32, q: f32, dec: f32, level: f32| {
            d.noise = level;
            d.noise_decay = decay(dec, sr);
            d.filter = Some(Biquad::new(kind, freq, q, sr));
        };
        let tom = |n: u8| match n {
            41 => 41.2,
            43 => 49.0,
            45 => 55.0,
            47 => 65.4,
            48 => 82.4,
            _ => 98.0,
        };
        let secs = match note {
            36 => {
                membrane(&mut d, 45.0, 4.0, 0.03, 0.55, 1.0);
                0.6
            }
            37 => {
                membrane(&mut d, 220.0, 2.0, 0.01, 0.08, 0.5);
                0.1
            }
            38 | 40 => {
                membrane(&mut d, 98.0, 2.0, 0.015, 0.15, 0.4);
                noise(&mut d, 0, 1200.0, 0.7, 0.25, 0.7);
                0.3
            }
            39 => {
                noise(&mut d, 1, 1400.0, 1.2, 0.25, 1.6);
                d.clap = true;
                0.3
            }
            42 | 44 => {
                noise(&mut d, 0, 7500.0, 0.7, 0.08, 0.45);
                0.1
            }
            46 => {
                noise(&mut d, 0, 7500.0, 0.7, 0.45, 0.45);
                0.5
            }
            41 | 43 | 45 | 47 | 48 | 50 => {
                membrane(&mut d, tom(note), 2.5, 0.05, 0.7, 0.8);
                0.8
            }
            49 => {
                noise(&mut d, 0, 4500.0, 0.7, 1.8, 0.4);
                2.0
            }
            51 => {
                noise(&mut d, 0, 4500.0, 0.7, 1.4, 0.2);
                1.5
            }
            _ => return None,
        };
        d.len = (secs * sr) as u32;
        Some(d)
    }

    /// Échantillon suivant, ou None quand le son est fini.
    pub fn next(&mut self) -> Option<f32> {
        if self.t >= self.len {
            return None;
        }
        let mut x = 0.0;
        if self.tone > 1e-4 {
            let f = self.f_end + (self.f_start - self.f_end) * self.sweep_env;
            self.sweep_env *= self.sweep;
            self.phase = (self.phase + f / self.sr) % 1.0;
            x += (self.phase * TAU).sin() * self.tone;
            self.tone *= self.tone_decay;
        }
        if self.noise > 1e-4 {
            self.rng ^= self.rng << 13;
            self.rng ^= self.rng >> 17;
            self.rng ^= self.rng << 5;
            let white = (self.rng as f32 / u32::MAX as f32) * 2.0 - 1.0;
            let mut n = match self.filter.as_mut() {
                Some(f) => f.run(white),
                None => white,
            };
            // Clap : trois petites rafales avant la queue.
            if self.clap {
                let ms = self.t as f32 * 1000.0 / self.sr;
                if ms < 30.0 && (ms as u32 % 10) >= 6 {
                    n = 0.0;
                }
            }
            x += n * self.noise;
            self.noise *= self.noise_decay;
        }
        self.t += 1;
        Some(x * self.gain)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn chaque_son_se_termine_sans_saturer() {
        for note in 36..=51u8 {
            let mut d = DrumVoice::new(note, 127, 48000.0, 12345).unwrap();
            let mut peak = 0f32;
            let mut n = 0;
            while let Some(x) = d.next() {
                assert!(x.is_finite());
                peak = peak.max(x.abs());
                n += 1;
            }
            assert!(n > 1000 && n <= 2 * 48000, "note {note} : {n}");
            assert!(peak > 0.05 && peak < 1.5, "note {note} : crête {peak}");
        }
        assert!(DrumVoice::new(60, 100, 48000.0, 1).is_none());
    }
}
