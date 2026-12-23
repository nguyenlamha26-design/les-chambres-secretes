//! Moteur de particules des Chambres Secrètes, compilé en WebAssembly.
//!
//! Il anime les feuilles d'or de la page d'accueil : un vent tourbillonnant, la main du
//! visiteur qui les écarte et des envolées au clic. JavaScript lit directement le tableau
//! de sommets en mémoire et l'envoie à la carte graphique, sans copie intermédiaire.
//! Aucune dépendance.

use std::cell::UnsafeCell;

const MAX: usize = 6000;
/// x, y (0..1), taille en pixels, éclat (0..1), angle, matière (0 = or, 1 = cinabre, 2 = coquille d'œuf)
const STRIDE: usize = 6;

#[derive(Clone, Copy)]
struct Leaf {
    x: f32,
    y: f32,
    vx: f32,
    vy: f32,
    depth: f32,
    angle: f32,
    spin: f32,
    /// secondes restantes ; négatif = feuille permanente
    life: f32,
    kind: f32,
}

// Tout à zéro : la mémoire n'est alors pas recopiée dans le fichier .wasm.
const DEAD: Leaf = Leaf { x: 0.0, y: 0.0, vx: 0.0, vy: 0.0, depth: 0.0, angle: 0.0, spin: 0.0, life: 0.0, kind: 0.0 };

struct World {
    leaves: [Leaf; MAX],
    out: [f32; MAX * STRIDE],
    base: usize,
    next: usize,
    seed: u32,
    time: f32,
}

struct Shared(UnsafeCell<World>);
// Le module WebAssembly n'a qu'un seul fil d'exécution.
unsafe impl Sync for Shared {}

static WORLD: Shared = Shared(UnsafeCell::new(World {
    leaves: [DEAD; MAX],
    out: [0.0; MAX * STRIDE],
    base: 0,
    next: 0,
    seed: 0,
    time: 0.0,
}));

#[allow(clippy::mut_from_ref)]
fn world() -> &'static mut World {
    // Sûr : un seul fil, et aucune fonction exportée n'en appelle une autre.
    unsafe { &mut *WORLD.0.get() }
}

impl World {
    fn rnd(&mut self) -> f32 {
        // xorshift32
        self.seed ^= self.seed << 13;
        self.seed ^= self.seed >> 17;
        self.seed ^= self.seed << 5;
        (self.seed >> 8) as f32 / 16_777_216.0
    }

    fn kind(&mut self) -> f32 {
        let r = self.rnd();
        if r < 0.8 { 0.0 } else if r < 0.92 { 1.0 } else { 2.0 }
    }
}

/// Vent sans divergence : dérivées croisées d'une somme de sinus, les feuilles tournent sans s'entasser.
fn wind(x: f32, y: f32, t: f32) -> (f32, f32) {
    let a = x * 5.1 + t * 0.21;
    let b = y * 4.3 - t * 0.17;
    let c = (x + y) * 9.7 + t * 0.33;
    let shared = 0.45 * c.cos();
    (-(a.sin() * b.sin()) * 0.9 + shared, -(a.cos() * b.cos()) * 0.9 - shared)
}

/// Prépare `count` feuilles permanentes.
#[no_mangle]
pub extern "C" fn init(count: u32, seed: u32) {
    let w = world();
    w.seed = seed.max(1);
    w.base = (count as usize).min(MAX * 2 / 3);
    w.next = w.base;
    w.time = 0.0;
    w.leaves = [DEAD; MAX];
    for i in 0..w.base {
        let depth = 0.25 + 0.75 * w.rnd() * w.rnd();
        w.leaves[i] = Leaf {
            x: w.rnd(),
            y: w.rnd(),
            vx: 0.0,
            vy: 0.0,
            depth,
            angle: w.rnd() * 6.283,
            spin: (w.rnd() - 0.5) * 2.4,
            life: -1.0,
            kind: w.kind(),
        };
    }
}

/// Envolée de `n` feuilles depuis un point.
#[no_mangle]
pub extern "C" fn burst(x: f32, y: f32, n: u32, aspect: f32) {
    let w = world();
    let room = MAX - w.base;
    if room == 0 {
        return;
    }
    for _ in 0..(n as usize).min(room) {
        let a = w.rnd() * 6.283;
        let speed = 0.08 + 0.55 * w.rnd() * w.rnd();
        let leaf = Leaf {
            x,
            y,
            vx: a.cos() * speed / aspect.max(0.2),
            vy: a.sin() * speed - 0.12,
            depth: 0.5 + 0.5 * w.rnd(),
            angle: a,
            spin: (w.rnd() - 0.5) * 14.0,
            life: 0.9 + 1.3 * w.rnd(),
            kind: w.kind(),
        };
        let i = w.next;
        w.leaves[i] = leaf;
        w.next = if i + 1 >= MAX { w.base } else { i + 1 };
    }
}

/// Avance la simulation et remplit le tableau de sommets. Renvoie le nombre de feuilles à dessiner.
#[no_mangle]
pub extern "C" fn step(dt: f32, mx: f32, my: f32, aspect: f32) -> u32 {
    let w = world();
    let dt = dt.clamp(0.0, 0.05);
    w.time += dt;
    let t = w.time;
    let mut n = 0usize;
    for i in 0..MAX {
        let permanent = i < w.base;
        let mut l = w.leaves[i];
        if !permanent && l.life <= 0.0 {
            continue;
        }
        let (wx, wy) = wind(l.x, l.y, t);
        let drag = if permanent { 1.6 } else { 2.2 };
        let k = 1.0 - (-drag * dt).exp();
        let calm = 0.022 * l.depth;
        l.vx += (wx * calm - l.vx) * k;
        l.vy += (wy * calm + 0.012 * l.depth - l.vy) * k;
        // la main écarte les feuilles proches
        let dx = (l.x - mx) * aspect;
        let dy = l.y - my;
        let d2 = dx * dx + dy * dy;
        if d2 < 0.03 && d2 > 1e-6 {
            let push = (1.0 - d2 / 0.03) * 1.1 * l.depth * dt;
            let d = d2.sqrt();
            l.vx += dx / d * push / aspect.max(0.2);
            l.vy += dy / d * push;
            l.spin += push * 6.0;
        }
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        l.angle += l.spin * dt;
        l.spin += (l.spin.signum() * 0.8 - l.spin) * dt * 0.5;
        let mut alpha = 0.35 + 0.65 * l.depth;
        if permanent {
            // sortie d'un côté, retour de l'autre
            l.x = if l.x > 1.05 { -0.04 } else if l.x < -0.05 { 1.04 } else { l.x };
            l.y = if l.y > 1.05 { -0.04 } else if l.y < -0.05 { 1.04 } else { l.y };
        } else {
            l.life -= dt;
            l.vy += 0.10 * dt;
            alpha *= (l.life * 1.6).clamp(0.0, 1.0);
        }
        w.leaves[i] = l;
        // une feuille d'or n'éclate que lorsqu'elle fait face à la lumière
        let glint = (l.angle * 1.7 + l.depth * 9.0).sin().abs().powi(6);
        let o = n * STRIDE;
        w.out[o] = l.x;
        w.out[o + 1] = l.y;
        w.out[o + 2] = 1.6 + 7.5 * l.depth * l.depth;
        w.out[o + 3] = alpha * (0.28 + 0.72 * glint);
        w.out[o + 4] = l.angle;
        w.out[o + 5] = l.kind;
        n += 1;
    }
    n as u32
}

#[no_mangle]
pub extern "C" fn vertices() -> *const f32 {
    world().out.as_ptr()
}

#[cfg(test)]
mod tests {
    use super::*;

    // Les fonctions partagent un état global : un seul test, dans l'ordre.
    #[test]
    fn simulation() {
        init(500, 42);
        assert_eq!(step(0.016, -9.0, -9.0, 1.6), 500);
        for _ in 0..4000 {
            step(0.05, 0.5, 0.5, 1.6);
        }
        let w = world();
        for l in &w.leaves[..500] {
            assert!(l.x.is_finite() && l.y.is_finite());
            assert!((-0.1..=1.1).contains(&l.x), "x hors champ : {}", l.x);
            assert!((-0.1..=1.1).contains(&l.y), "y hors champ : {}", l.y);
        }
        // une envolée s'ajoute puis disparaît, et ne déborde jamais
        burst(0.5, 0.5, 200, 1.6);
        assert_eq!(step(0.016, -9.0, -9.0, 1.6), 700);
        for _ in 0..60 {
            step(0.05, -9.0, -9.0, 1.6);
        }
        assert_eq!(step(0.016, -9.0, -9.0, 1.6), 500);
        for _ in 0..50 {
            burst(0.1, 0.1, 100_000, 1.6);
        }
        assert!(step(0.016, 0.1, 0.1, 1.6) as usize <= MAX);
        init(u32::MAX, 0);
        assert!(step(0.016, 0.0, 0.0, 0.0) as usize <= MAX);
    }
}
