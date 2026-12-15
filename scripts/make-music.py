# Original background track, synthesized from scratch (no samples) for the Stallfront demo video.
import numpy as np, wave, sys
SR = 44100
BPM = 112
BEAT = 60 / BPM
BAR = 4 * BEAT
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 61.0  # seconds; pass the video length
N = int(SR * DUR)
rng = np.random.default_rng(7)
mix = np.zeros((N, 2))

def midi(m): return 440 * 2 ** ((m - 69) / 12)
def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    sig = sig[: N - i] * gain
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    mix[i:i + len(sig), 0] += sig * l
    mix[i:i + len(sig), 1] += sig * r
def env(n, a, d, s, rel, sus_len):
    a, d, rel = int(a * SR), int(d * SR), int(rel * SR)
    e = np.concatenate([np.linspace(0, 1, a, endpoint=False), np.linspace(1, s, d, endpoint=False), np.full(max(0, sus_len - a - d), s), np.linspace(s, 0, rel)])
    return e[:n] if len(e) >= n else np.pad(e, (0, n - len(e)))

def pad(notes, length):
    n = int((length + 1.2) * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for m in notes:
        f = midi(m)
        for det in (-0.12, 0.0, 0.12):
            ff = f * 2 ** (det / 12)
            out += np.sin(2*np.pi*ff*t) + 0.35*np.sin(2*np.pi*2*ff*t) + 0.12*np.sin(2*np.pi*3*ff*t)
    return out * env(n, 0.35, 0.4, 0.75, 1.2, int(length * SR)) / (len(notes) * 3)

def pluck(m, length=0.6):
    f = midi(m); p = int(SR / f); n = int(length * SR)
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * np.linspace(1, 0, n) ** 1.5

def bass(m, length):
    n = int(length * SR); t = np.arange(n) / SR; f = midi(m)
    s = np.sin(2*np.pi*f*t) + 0.25*np.sin(2*np.pi*2*f*t)
    return s * env(n, 0.005, 0.08, 0.7, 0.05, int(length * SR * 0.85))

def kick():
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 28)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 9)
def snare():
    n = int(0.22 * SR); t = np.arange(n) / SR
    noise = rng.uniform(-1, 1, n); noise = noise - np.concatenate([[0], noise[:-1]]) * 0.6
    return (0.7 * noise * np.exp(-t * 22) + 0.3 * np.sin(2*np.pi*190*t) * np.exp(-t * 30))
def hat():
    n = int(0.06 * SR); t = np.arange(n) / SR
    noise = rng.uniform(-1, 1, n); hp = noise - np.concatenate([[0], noise[:-1]])
    return hp * np.exp(-t * 70)

# C - G - Am - F, one chord per bar
prog = [(48, [60, 64, 67, 71]), (43, [59, 62, 67, 69]), (45, [60, 64, 69, 71]), (41, [60, 65, 69, 72])]
arp = [0, 2, 1, 3, 2, 1, 3, 2]
bars = int(DUR / BAR) + 1
K, S, H = kick(), snare(), hat()
for b in range(bars):
    t0 = b * BAR
    root, ch = prog[b % 4]
    drums = 3 <= b < 21          # in at the app scene, out before the outro
    add(pad(ch, BAR), t0, 0.22, 0.0)
    for k, idx in enumerate(arp):            # eighth-note pluck arpeggio
        if b >= 1:
            add(pluck(ch[idx] + 12, 0.5), t0 + k * BEAT / 2, 0.16 if drums else 0.11, -0.35 + 0.1 * (k % 3))
    if b >= 3:
        for k in range(8):                     # eighth-note bass pulse
            add(bass(root + (12 if k in (3, 7) else 0), BEAT / 2), t0 + k * BEAT / 2, 0.30 if drums else 0.18)
    if drums:
        for k in range(4):
            add(K, t0 + k * BEAT, 0.55)
            if k in (1, 3): add(S, t0 + k * BEAT, 0.20, 0.1)
        for k in range(8):
            add(H, t0 + k * BEAT / 2 + (0.0 if k % 2 == 0 else 0.012), 0.10 if k % 2 else 0.06, 0.3)
    if b == 21:
        add(K, t0, 0.5)

# soft limiter and normalize
mix = np.tanh(mix * 1.2)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.9
pcm = (mix * 32767).astype(np.int16)
with wave.open("promo-bed.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("ok", DUR)
