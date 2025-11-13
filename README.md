# Micro-Interview Coach — Speech + Feedback Trainer

**One-liner:** A vanilla-JS single-page app that records short spoken answers (MediaRecorder + Web Audio), transcribes them live using the Web Speech API, auto-scores answers vs. model responses with a simple heuristic, provides instant spoken feedback (SpeechSynthesis), and stores attempts in IndexedDB with playback & export.

## Features (MVP)
- Random question prompts (from `data/questions.json`)
- Start / Stop recording (microphone)
- Live transcript via Web Speech API (fallback to audio-only recording if unsupported)
- Auto-score (keyword coverage + length heuristic)
- Spoken feedback (SpeechSynthesis)
- Waveform visualizer (Web Audio API analyser)
- Save attempts to IndexedDB (transcript, score, audio blob URL)
- History list with play, feedback and download actions
- Export all attempts as JSON / CSV

## Why this project?
Demonstrates multiple browser JS APIs not covered by the screen-recorder demo:
- `SpeechRecognition` (live speech-to-text)
- `speechSynthesis` (TTS feedback)
- `MediaRecorder` + `getUserMedia` (audio capture)
- `AudioContext` + `AnalyserNode` (visualizer)
- `IndexedDB` (persistent history)
- Vanilla JS DOM manipulation, fetch, and file exports

## How to host (snippets)
1. Place files under `/micro-interview/` (index.html, style.css, app.js, data/questions.json, README.md).
2. Open `index.html` via your snippet host. Allow microphone access when prompted.
3. Test by clicking **Start**, speak your answer, then **Stop**. Review History and export.

## Submission (paste into form)
**Project:** Micro-Interview Coach — Speech + Feedback Trainer  
**Link:** *(your snippet URL)*  
**Description (short):** A vanilla-JS single-page app that records spoken answers, transcribes with the Web Speech API, auto-scores against model answers, gives instant spoken feedback (SpeechSynthesis), visualizes audio in a canvas, and saves attempts in IndexedDB for review/export. Demonstrates SpeechRecognition, MediaRecorder, Web Audio, and IndexedDB.  
**Why different from sprint demo:** Focuses on speech-based interview practice (not screen capture).  
**Hashtags:** #NxtWave #Placementprep2025

---

If you want, I can:
- Minify the files for hosting,
- Add more questions to `data/questions.json`,
- Produce a short screencast script for your social share post.

Good luck — want the production-ready ZIP next? 🚀
