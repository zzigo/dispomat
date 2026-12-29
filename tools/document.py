#!/usr/bin/env python3
"""Prepares a recording or a film of a technique for its note: less noise, the attack first, sizes for the web.

  python3 tools/document.py <file.wav|mp4> <folder>/<key>[-<what>] [--from s] [--to s] [--low 45] [--cut 14] [--masters]

A sound becomes _local/media/<folder>/<key>.ogg and starts on its attack. A film becomes .mp4 (540 wide, its sound cleaned) and keeps
a quarter of a second before the attack, so that the gesture is seen. --masters also keeps a 24-bit WAV in _local/media/masters.
The original is only read. What is in _local/ is never published: when its rights are clear, move the file beside its note and build.
Needs ffmpeg, numpy, scipy.
"""
import argparse, os, subprocess, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import uniform_filter1d
from scipy.signal import butter, istft, sosfilt, stft

RATE, N = 48000, 2048
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
run = lambda *c: subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, c)], check=True, capture_output=True).stdout
load = lambda f: np.frombuffer(run('-i', f, '-ac', 1, '-ar', RATE, '-f', 'f32le', '-'), np.float32).astype(float)
level = lambda x, n: np.sqrt(np.convolve(x ** 2, np.ones(n) / n, 'same'))

def denoise(x, cut):
    """Spectral gate. The noise is what the quietest tenth of the recording holds; nothing goes down more than `cut` dB."""
    _, _, Z = stft(x, RATE, nperseg=N, noverlap=N * 3 // 4)
    power, total = abs(Z) ** 2, (abs(Z) ** 2).sum(0)
    heard = np.where(total > total.max() * 1e-12)[0]
    quiet = heard[np.argsort(total[heard])[:max(8, len(heard) // 10)]]
    noise = power[:, quiet].mean(1, keepdims=True) + 1e-20
    gain = np.maximum(np.sqrt(np.clip(1 - 2 * noise / np.maximum(power, 1e-20), 0, 1)), 10 ** (-cut / 20))
    # It opens at once and closes slowly, so that a tail does not flutter.
    for i in range(1, gain.shape[1]): gain[:, i] = np.maximum(gain[:, i], gain[:, i - 1] * 0.82)
    y = istft(Z * uniform_filter1d(gain, 3, axis=0), RATE, nperseg=N, noverlap=N * 3 // 4)[1]
    return np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]

def attack(x):
    e = abs(sosfilt(butter(2, 300, 'hp', fs=RATE, output='sos'), x))
    return int(np.argmax(e > e.max() * 0.06))

def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('file'); a.add_argument('to_note'); a.add_argument('--from', dest='a', type=float, default=0); a.add_argument('--to', dest='b', type=float)
    a.add_argument('--low', type=float, default=45); a.add_argument('--cut', type=float, default=14); a.add_argument('--masters', action='store_true')
    o = a.parse_args(); folder, name = o.to_note.split('/')
    whole = denoise(sosfilt(butter(4, o.low, 'hp', fs=RATE, output='sos'), load(o.file)), o.cut)
    end = int(o.b * RATE) if o.b else len(whole); at = int(o.a * RATE); at += attack(whole[at:end])
    y = whole[max(0, at - int(0.002 * RATE)):end].copy(); film = o.file.lower().endswith(('.mp4', '.mov', '.webm'))
    if not o.b:
        # The end is where the tail is 62 dB under the peak.
        e = level(y, 4800); y = y[:min(len(y), np.where(e > abs(y).max() * 10 ** (-62 / 20))[0][-1] + RATE // 5)]
    k, m = int(0.002 * RATE), min(int((0.12 if o.b else 0.35) * RATE), len(y) // 3)
    y[:k] *= np.linspace(0, 1, k); y[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2; y *= 10 ** (-1 / 20) / abs(y).max()
    place = os.path.join(root, '_local', 'media', folder); os.makedirs(place, exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        w = os.path.join(t, 'a.wav')
        if film:
            start = max(0, at / RATE - 0.25); long = end / RATE - start; seg = whole[int(start * RATE):end]
            wavfile.write(w, RATE, (seg / abs(seg).max() * 10 ** (-1 / 20)).astype(np.float32)); out = os.path.join(place, name + '.mp4')
            run('-ss', start, '-t', long, '-i', o.file, '-i', w, '-map', '0:v', '-map', '1:a', '-map_metadata', -1, '-af', f'afade=t=in:d=0.01,afade=t=out:st={max(0, long - 0.15)}:d=0.15',
                '-vf', "scale='min(540,iw)':-2", '-c:v', 'libx264', '-crf', 24, '-preset', 'slow', '-pix_fmt', 'yuv420p', '-g', 15, '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out)
        else:
            wavfile.write(w, RATE, y.astype(np.float32)); out = os.path.join(place, name + '.ogg'); run('-i', w, '-map_metadata', -1, '-c:a', 'libvorbis', '-q:a', 5, out)
        if o.masters:
            d = os.path.join(root, '_local', 'media', 'masters'); os.makedirs(d, exist_ok=True); run('-i', w, '-map_metadata', -1, '-c:a', 'pcm_s24le', os.path.join(d, name + '.wav'))
    print(f'{os.path.relpath(out, root)}: attack at {at / RATE:.3f} s of the original, {os.path.getsize(out) // 1024} kB')

if __name__ == '__main__': main()
