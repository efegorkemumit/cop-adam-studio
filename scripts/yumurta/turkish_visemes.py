"""Approximate Turkish articulation inside aligned words using each take's vowel energy."""
import numpy as np

VOWELS = "aeıioöuü"


def letter_group(letter):
    if letter in "bmp":
        return "closed"
    if letter in "fv":
        return "teeth"
    if letter in "oöuü":
        return "round"
    if letter in "ae":
        return "open"
    return "wide"


def word_track(samples, rate, word, times):
    text = word["word"].replace("I", "ı").replace("İ", "i").lower()
    letters = [letter for letter in text if letter.isalpha()]
    begin, end = word["start"], word["end"]
    if not letters or end <= begin:
        return []
    duration = end - begin
    weights = np.array([1.8 if c in VOWELS else 0.8 for c in letters])
    edges = np.r_[0, weights.cumsum()] / weights.sum()
    centers = (edges[:-1] + edges[1:]) / 2
    vowels = np.array([centers[i] for i,c in enumerate(letters) if c in VOWELS])
    predicted = np.r_[0, vowels, 1]
    observed = [begin]
    # Search inside disjoint windows so syllable ordering is always preserved.
    size = max(32, round(rate * .032))
    hann = np.hanning(size)
    frequency = np.fft.rfftfreq(size, 1 / rate)
    band = (frequency >= 180) & (frequency <= 1600)
    for i,center in enumerate(vowels, start=1):
        low = begin + duration * (predicted[i-1]+center) / 2
        high = begin + duration * (center+predicted[i+1]) / 2
        candidates = np.linspace(low, high, max(3, round((high-low)*100)))
        candidate_scores = []
        expected = begin + duration * center
        for t in candidates:
            first = max(0, round(t*rate)-size//2)
            x = samples[first:first+size]
            power = np.abs(np.fft.rfft(x * hann[:len(x)], n=size))[band] ** 2
            prior = .5 * ((t-expected) / max(.012, (high-low)/2)) ** 2
            candidate_scores.append(np.log(np.sum(power) + 1e-8) - prior)
        observed.append(candidates[int(np.argmax(candidate_scores))])
    observed.append(end)
    measured = np.interp(times, observed, predicted)
    indices = np.searchsorted(edges[1:],measured,side="right").clip(0,len(letters)-1)
    return [letter_group(letters[i]) for i in indices]


def turkish_track(samples, rate, words, count, fps=30):
    times = (np.arange(count) + .5) / fps
    track = [[0, "rest_closed"] for _ in times]
    half = max(1, round(rate * .013))
    envelope = []
    for t in times:
        center = round(t*rate)
        x = samples[max(0,center-half):center+half]
        envelope.append(float(np.sqrt(np.mean(x*x))) if len(x) else 0.)
    floor = max(.0035, max(envelope, default=0) * .042)
    peak = max(.04, np.percentile(envelope, 93)) if envelope else 1.
    for word in words:
        frames = np.flatnonzero((times >= word["start"]) & (times < word["end"]))
        for i, group in zip(frames, word_track(samples,rate,word,times[frames])):
            if envelope[i] < floor:
                continue
            if group == "closed":
                track[i] = [0, "closed"]
            else:
                opening = min(1, .17 + .72 * (envelope[i]/peak) ** .65)
                track[i] = [round(opening,3), group]
    return track
