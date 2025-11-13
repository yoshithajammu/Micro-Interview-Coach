// Micro-Interview Coach - app.js
// JSON FILE REMOVED — questions loaded inline here

(() => {
  // ---------------------------------------------------------
  // 1. QUESTIONS INLINE (REPLACES data/questions.json)
  // ---------------------------------------------------------
  const questions = [
    {
      id: 1,
      question: "Tell me about yourself in 60 seconds.",
      hint: "Focus on background, strengths, and what you want next.",
      modelAnswer:
        "I am a software developer with experience in frontend and backend technologies. I enjoy building user-centric applications, learning new tools, and collaborating with cross-functional teams. I am seeking roles where I can grow in full-stack engineering and contribute to impactful products."
    },
    {
      id: 2,
      question: "Explain a recent project you worked on and your role.",
      hint: "Describe the problem, your actions, and the outcome.",
      modelAnswer:
        "I developed a student evaluation app that automated grading using OCR and semantic matching. I designed the frontend, integrated AI for answer evaluation, and optimized the pipeline. The project reduced grading time substantially and increased accuracy on subjective answers."
    },
    {
      id: 3,
      question: "Why do you want this role?",
      hint: "Connect your goals with what the company/team does.",
      modelAnswer:
        "I want this role because it aligns with my goals to work on scalable consumer products, learn from experienced engineers, and build features that deliver measurable value to users. The team's focus on growth and clean engineering is especially appealing."
    },
    {
      id: 4,
      question: "How do you handle tight deadlines?",
      hint: "Show process, prioritization, and communication.",
      modelAnswer:
        "I break down tasks, prioritize the highest-impact items, communicate blockers early, and collaborate with teammates to redistribute work when needed. I also focus on delivering incremental value and ensuring quality through testing."
    },
    {
      id: 5,
      question: "Describe a technical challenge you overcame.",
      hint: "Be specific about the technical decisions and results.",
      modelAnswer:
        "I once optimized a slow data processing pipeline by moving heavy transforms to streaming operations and indexing key columns. This reduced processing time from hours to minutes and improved system reliability."
    }
  ];

  let currentQuestion = null;

  // ---------------------------------------------------------
  // ELEMENTS
  // ---------------------------------------------------------
  const qEl = document.getElementById("question");
  const hintEl = document.getElementById("hint");
  const newQBtn = document.getElementById("new-q");
  const startBtn = document.getElementById("start");
  const stopBtn = document.getElementById("stop");
  const transcriptEl = document.getElementById("transcript");
  const timerEl = document.getElementById("timer");
  const scoreEl = document.getElementById("score");
  const speakFeedbackBtn = document.getElementById("speak-feedback");
  const playAudioBtn = document.getElementById("play-audio");
  const reScoreBtn = document.getElementById("re-score");
  const exportJsonBtn = document.getElementById("export-json");
  const exportCsvBtn = document.getElementById("export-csv");
  const historyList = document.getElementById("history");
  const waveCanvas = document.getElementById("wave");

  // ---------------------------------------------------------
  // INDEXEDDB SETUP
  // ---------------------------------------------------------
  const DB = {
    db: null,
    open() {
      return new Promise((resolve, reject) => {
        const request = indexedDB.open("micro_interview_db", 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains("attempts")) {
            db.createObjectStore("attempts", { keyPath: "id", autoIncrement: true });
          }
        };
        request.onsuccess = () => {
          DB.db = request.result;
          resolve();
        };
        request.onerror = () => reject(request.error);
      });
    },
    put(item) {
      return new Promise((resolve, reject) => {
        const tx = DB.db.transaction("attempts", "readwrite");
        const store = tx.objectStore("attempts");
        const req = store.add(item);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    getAll() {
      return new Promise((resolve, reject) => {
        const tx = DB.db.transaction("attempts", "readonly");
        const store = tx.objectStore("attempts");
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
  };

  // ---------------------------------------------------------
  // TIMER
  // ---------------------------------------------------------
  let startTime = null;
  let timerInterval = null;

  function formatTime(ms) {
    const s = Math.floor(ms / 1000);
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function startTimer() {
    startTime = Date.now();
    timerInterval = setInterval(() => {
      timerEl.textContent = formatTime(Date.now() - startTime);
    }, 250);
  }
  function stopTimer() {
    clearInterval(timerInterval);
  }

  // ---------------------------------------------------------
  // SCORING
  // ---------------------------------------------------------
  function tokenize(t) {
    return (t || "").toLowerCase().match(/\w+/g) || [];
  }

  function scoreAnswer(transcript, model) {
    const tWords = new Set(tokenize(transcript));
    const mWords = tokenize(model);

    let matches = 0;
    mWords.forEach(w => {
      if (tWords.has(w)) matches++;
    });

    const coverage = mWords.length ? matches / mWords.length : 0;
    const lengthScore = Math.min(1, tokenize(transcript).length / 40);

    const score = Math.round((coverage * 0.7 + lengthScore * 0.3) * 100);

    return { score, coverage: Math.round(coverage * 100), length: tokenize(transcript).length };
  }

  // ---------------------------------------------------------
  // AUDIO + SPEECH RECOGNITION
  // ---------------------------------------------------------
  let rec = null;
  let mediaStream = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let audioBlobUrl = null;
  let audioBlob = null;

  async function startSession() {
    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      return alert("Microphone permission required.");
    }

    audioChunks = [];
    mediaRecorder = new MediaRecorder(mediaStream);

    mediaRecorder.ondataavailable = e => {
      if (e.data.size > 0) audioChunks.push(e.data);
    };

    mediaRecorder.onstop = () => {
      audioBlob = new Blob(audioChunks, { type: "audio/webm" });
      audioBlobUrl = URL.createObjectURL(audioBlob);
      playAudioBtn.disabled = false;
    };

    mediaRecorder.start();

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      rec = new SpeechRec();
      rec.interimResults = true;
      rec.lang = "en-US";

      rec.onresult = e => {
        const text = Array.from(e.results).map(r => r[0].transcript).join("");
        transcriptEl.textContent = text;
      };
      rec.start();
    }

    startBtn.disabled = true;
    stopBtn.disabled = false;
    startTimer();
  }

  async function stopSession() {
    if (mediaRecorder) mediaRecorder.stop();
    if (mediaStream) mediaStream.getTracks().forEach(t => t.stop());
    if (rec) rec.stop();

    stopTimer();

    // Evaluate
    const transcript = transcriptEl.textContent;
    const model = currentQuestion.modelAnswer;
    const result = scoreAnswer(transcript, model);

    scoreEl.textContent = `Score: ${result.score}`;

    const attempt = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      transcript,
      score: result.score,
      coverage: result.coverage,
      length: result.length,
      createdAt: new Date().toISOString(),
      audioUrl: audioBlobUrl
    };

    await DB.put(attempt);
    refreshHistory();

    startBtn.disabled = false;
    stopBtn.disabled = true;
    speakFeedbackBtn.disabled = false;
  }

  // ---------------------------------------------------------
  // HISTORY UI
  // ---------------------------------------------------------
  async function refreshHistory() {
    const items = await DB.getAll();
    if (!items.length) {
      historyList.innerHTML = '<li class="muted">No attempts yet.</li>';
      return;
    }

    historyList.innerHTML = "";
    items.reverse().forEach(item => {
      const li = document.createElement("li");
      li.innerHTML = `<div class="meta"><strong>${item.question}</strong>
      <small>${new Date(item.createdAt).toLocaleString()} • Score ${item.score}</small></div>`;
      historyList.appendChild(li);
    });
  }

  // ---------------------------------------------------------
  // SPEAK FEEDBACK
  // ---------------------------------------------------------
  function speakFeedback(attempt) {
    const text = `Your score is ${attempt.score}. Coverage ${attempt.coverage} percent.`;
    const u = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(u);
  }

  // ---------------------------------------------------------
  // EXPORT
  // ---------------------------------------------------------
  async function exportJSON() {
    const items = await DB.getAll();
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "attempts.json";
    a.click();
  }

  async function exportCSV() {
    const items = await DB.getAll();
    if (!items.length) return;
    const keys = ["createdAt", "question", "score", "coverage", "length", "transcript"];
    const rows = [keys.join(",")];

    items.forEach(it => {
      const row = keys.map(k => `"${String(it[k] || "").replace(/"/g, '""')}"`).join(",");
      rows.push(row);
    });

    const blob = new Blob([rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "attempts.csv";
    a.click();
  }

  // ---------------------------------------------------------
  // QUESTION PICKER
  // ---------------------------------------------------------
  function pickQuestion() {
    currentQuestion = questions[Math.floor(Math.random() * questions.length)];
    qEl.textContent = currentQuestion.question;
    hintEl.textContent = currentQuestion.hint;
    transcriptEl.textContent = "—";
    scoreEl.textContent = "Score: —";
  }

  // ---------------------------------------------------------
  // INIT
  // ---------------------------------------------------------
  (async () => {
    await DB.open();
    await refreshHistory();
    pickQuestion();
  })();

  // ---------------------------------------------------------
  // EVENTS
  // ---------------------------------------------------------
  newQBtn.onclick = pickQuestion;
  startBtn.onclick = startSession;
  stopBtn.onclick = stopSession;
  reScoreBtn.onclick = () => {
    const res = scoreAnswer(transcriptEl.textContent, currentQuestion.modelAnswer);
    scoreEl.textContent = `Score: ${res.score}`;
  };
  speakFeedbackBtn.onclick = async () => {
    const items = await DB.getAll();
    if (!items.length) return;
    speakFeedback(items[items.length - 1]);
  };
  playAudioBtn.onclick = () => audioBlobUrl && new Audio(audioBlobUrl).play();
  exportJsonBtn.onclick = exportJSON;
  exportCsvBtn.onclick = exportCSV;

  transcriptEl.contentEditable = true;
})();
