// ==========================================================================
// APP STATE & CONSTANTS
// ==========================================================================

const numbers = [
  { n: 1, jp: 'いち', roma: 'ichi', note: '일 (いち)' },
  { n: 2, jp: 'に', roma: 'ni', note: '이 (に)' },
  { n: 3, jp: 'さん', roma: 'san', note: '삼 (さん)' },
  { n: 4, jp: 'よん/し', roma: 'yon/shi', note: '사. 보통 전화번호나 개수를 셀 때는 よん을 사용합니다.' },
  { n: 5, jp: 'ご', roma: 'go', note: '오 (ご)' },
  { n: 6, jp: 'ろく', roma: 'roku', note: '육 (ろく)' },
  { n: 7, jp: 'なな/しち', roma: 'nana/shichi', note: '칠. 날짜/시간(7시)은 しち, 전화번호/개수는 なな를 자주 씁니다.' },
  { n: 8, jp: 'はち', roma: 'hachi', note: '팔 (はち)' },
  { n: 9, jp: 'きゅう/く', roma: 'kyuu/ku', note: '구. 시간(9시)은 く, 일반 개수/전화번호는 きゅう를 씁니다.' },
  { n: 10, jp: 'じゅう', roma: 'juu', note: '십 (じゅう)' }
];

const phoneMap = {
  '0': 'ゼロ', '1': 'いち', '2': 'に', '3': 'さん', '4': 'よん',
  '5': 'ご', '6': 'ろく', '7': 'なな', '8': 'はち', '9': 'きゅう'
};

const introData = [
  { num: 1, jp: 'はじめまして。', kr: '처음 뵙겠습니다.', note: '자기소개를 시작할 때 건네는 첫 인사 표현' },
  { num: 2, jp: 'わたしは ＿＿ です。', kr: '저는 ＿＿ 입니다.', note: '이름을 말하는 구문. ＿＿ 자리에 이름을 넣으세요.' },
  { num: 3, jp: '＿＿ から きました。', kr: '＿＿ 에서 왔습니다.', note: '출신 국가나 지역을 나타낼 때 쓰는 표현' },
  { num: 4, jp: 'どうぞ よろしく おねがいします。', kr: '아무쪼록 잘 부탁합니다.', note: '소개를 마칠 때 예의를 갖추어 하는 끝인사' }
];

const hobbies = [
  { icon: '🏊', jp: 'すいえい', kr: '수영', note: '수영 (すいえい)' },
  { icon: '✈️', jp: 'りょこう', kr: '여행', note: '여행 (りょこう)' },
  { icon: '🎮', jp: 'ゲーム', kr: '게임', note: '게임 (げーむ / Katakana: 게임)' },
  { icon: '⚾', jp: 'やきゅう', kr: '야구', note: '야구 (やきゅう)' },
  { icon: '🎵', jp: 'おん가く', kr: '음악', note: '음악 (おんがく / 정확히는 음악 감상)' },
  { icon: '📚', jp: 'どくしょ', kr: '독서', note: '책 읽기, 독서 (どくしょ)' },
  { icon: '🎨', jp: 'え', kr: '그림', note: '그림 그리기 (え)' },
  { icon: '🍳', jp: 'りょうり', kr: '요리', note: '요리 (りょうり)' }
];

const quizzes = [
  { q: '낮에 하는 인사는?', opts: ['おはようございます', 'こんにちは', 'こんばんは', 'さようなら'], ans: 1 },
  { q: '저녁 인사로 알맞은 것은?', opts: ['おはよう', 'またね', 'こんにちは', 'こんばんは'], ans: 3 },
  { q: '「처음 뵙겠습니다」에 해당하는 표현은?', opts: ['さようなら', 'はじめまして', 'またね', 'ありがとう'], ans: 1 },
  { q: '「아무쪼록 잘 부탁합니다」의 일본어는?', opts: ['わたしは です', 'どうぞ よろしく', 'から きました', 'こんにちは'], ans: 1 },
  { q: '숫자 7을 일본어로 읽으면?', opts: ['ろく', 'はち', 'なな', 'きゅう'], ans: 2 },
  { q: '「취미는 무엇입니까?」를 일본어로 하면?', opts: ['なんねんせいですか', 'しゅみは なんですか', 'から きました', 'わたしは です'], ans: 1 },
  { q: '전화번호에서 0은 일본어로?', opts: ['ゼロ', 'いち', 'に', 'れい のみ'], ans: 0 },
  { q: '「また あした」의 뜻은?', opts: ['그럼 안녕', '또 내일 봐요', '처음 뵙겠습니다', '안녕하세요'], ans: 1 }
];

let phoneSeq = [];
let activeDialogSpeakText = ""; // Holds voice text for current open popup
let quizIndex = 0;
let quizScore = 0;
let quizAnswered = false;

// ==========================================================================
// AUDIO SYNTHESIZER (WEB AUDIO API)
// ==========================================================================

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSound(type) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    const now = ctx.currentTime;
    
    if (type === 'click') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
      
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      
      osc.start(now);
      osc.stop(now + 0.12);
    } 
    else if (type === 'hover') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      
      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
      
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === 'correct') {
      // Harmonic major chord chime
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      
      osc.start(now);
      osc.stop(now + 0.45);
    } 
    else if (type === 'incorrect') {
      // Disappointing low buzz
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(90, now + 0.28);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      
      osc.start(now);
      osc.stop(now + 0.28);
    } 
    else if (type === 'success') {
      // Fanfare: C5 -> E5 -> G5 -> C6
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      const duration = 0.12;
      osc.type = 'triangle';
      
      osc.frequency.setValueAtTime(freqs[0], now);
      osc.frequency.setValueAtTime(freqs[1], now + duration);
      osc.frequency.setValueAtTime(freqs[2], now + duration * 2);
      osc.frequency.setValueAtTime(freqs[3], now + duration * 3);
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration * 6);
      
      osc.start(now);
      osc.stop(now + duration * 6);
    }
  } catch (e) {
    console.warn("Audio Context failed to play synthesized sound: ", e);
  }
}

// ==========================================================================
// TEXT-TO-SPEECH (WEB SPEECH API)
// ==========================================================================

let jpVoice = null;

function loadVoices() {
  if (typeof speechSynthesis === 'undefined') return;
  const voices = speechSynthesis.getVoices();
  // Filter for Japanese voice first
  jpVoice = voices.find(voice => voice.lang.startsWith('ja') || voice.lang === 'ja_JP');
}

// Bind voice changed listeners
if (typeof speechSynthesis !== 'undefined') {
  if (speechSynthesis.onvoiceschanged !== undefined) {
    speechSynthesis.onvoiceschanged = loadVoices;
  }
  loadVoices();
}

function speakJapanese(text) {
  if (typeof speechSynthesis === 'undefined') return;
  
  // Cancel any ongoing pronunciation
  speechSynthesis.cancel();
  
  // Clean special characters if necessary (e.g. slashes in "よん/し" to avoid speaking literal slash)
  let cleanText = text.split('/')[0]; // Pick first option if formatted as OptionA/OptionB
  cleanText = cleanText.replace(/＿＿/g, '소미'); // Replace blank lines with placeholder name so speech sounds natural
  
  const utterance = new SpeechSynthesisUtterance(cleanText);
  if (jpVoice) {
    utterance.voice = jpVoice;
  } else {
    utterance.lang = 'ja-JP';
  }
  utterance.rate = 0.88; // Educational speed
  utterance.pitch = 1.0;
  
  speechSynthesis.speak(utterance);
}

// ==========================================================================
// TAB NAVIGATION SYSTEM
// ==========================================================================

function initTabNavigation() {
  const tabs = document.querySelectorAll('.tab-btn');
  const contents = document.querySelectorAll('.tab-content');
  
  tabs.forEach(tab => {
    // Play subtle hover sound
    tab.addEventListener('mouseenter', () => playSound('hover'));
    
    tab.addEventListener('click', () => {
      playSound('click');
      const targetTab = tab.getAttribute('data-tab');
      
      tabs.forEach(t => t.classList.remove('active'));
      contents.forEach(c => c.classList.remove('active'));
      
      tab.classList.add('active');
      document.getElementById('tab-' + targetTab).classList.add('active');
      
      // Auto speech cancellation upon tab swap
      if (typeof speechSynthesis !== 'undefined') {
        speechSynthesis.cancel();
      }
    });
  });
}

// ==========================================================================
// POPUP DIALOG CONTROLS (NATIVE <DIALOG>)
// ==========================================================================

const dialog = document.getElementById('popup');
const popupJp = document.getElementById('popupJp');
const popupKr = document.getElementById('popupKr');
const popupNote = document.getElementById('popupNote');
const popupPlaySpeech = document.getElementById('popupPlaySpeech');

function openPopup(jp, kr, note = '') {
  activeDialogSpeakText = jp;
  
  popupJp.textContent = jp;
  popupKr.textContent = kr;
  popupNote.textContent = note;
  
  // Display note field only if note is present
  if (note.trim() !== '') {
    popupNote.style.display = 'inline-block';
  } else {
    popupNote.style.display = 'none';
  }
  
  // Open dialog modal natively
  dialog.showModal();
  
  // Trigger speech audio immediately on card show
  speakJapanese(jp);
}

function closePopup() {
  playSound('click');
  dialog.close();
  if (typeof speechSynthesis !== 'undefined') {
    speechSynthesis.cancel();
  }
}

// Bind native dialog click-outside (light dismiss) fallback for Safari/Older browsers
if (dialog) {
  dialog.addEventListener('click', (event) => {
    // Only dismiss if the click target is the dialog backdrop itself
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      const clickInside = (
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width
      );
      if (!clickInside) {
        closePopup();
      }
    }
  });

  // Replay speech on play button click
  popupPlaySpeech.addEventListener('click', () => {
    playSound('click');
    speakJapanese(activeDialogSpeakText);
  });
}

// ==========================================================================
// RENDERERS & EVENT BINDINGS
// ==========================================================================

// Render: Greetings Tab interactions
function initGreetings() {
  const cards = document.querySelectorAll('.time-card, .farewell-card');
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => playSound('hover'));
    card.addEventListener('click', () => {
      playSound('click');
      const tts = card.getAttribute('data-tts');
      const meaning = card.getAttribute('data-meaning');
      const note = card.getAttribute('data-note');
      openPopup(tts, meaning, note);
    });
  });
}

// Render: Number Grid (1 to 10)
function initNumbers() {
  const numGrid = document.getElementById('numGrid');
  if (!numGrid) return;
  
  numGrid.innerHTML = ''; // Clear stub
  numbers.forEach(item => {
    const card = document.createElement('div');
    card.className = 'num-card';
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `숫자 ${item.n}, 일본어로 ${item.jp}`);
    
    card.innerHTML = `
      <div class="num">${item.n}</div>
      <div class="jp">${item.jp} <span class="speaker-icon">🔊</span></div>
      <div class="roma">${item.roma}</div>
    `;
    
    card.addEventListener('mouseenter', () => playSound('hover'));
    card.addEventListener('click', () => {
      playSound('click');
      openPopup(item.jp, `숫자 ${item.n} (${item.roma})`, item.note);
    });
    
    // Add accessibility trigger for enter key
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
    
    numGrid.appendChild(card);
  });
}

// Render: Phone Number Builder Panel
function initPhoneBuilder() {
  const phoneDisplay = document.getElementById('phoneDisplay');
  const phoneButtons = document.getElementById('phoneButtons');
  if (!phoneButtons) return;
  
  phoneButtons.innerHTML = ''; // Clear stub
  
  // Render digits 0-9
  for (let i = 0; i <= 9; i++) {
    const btn = document.createElement('button');
    btn.className = 'phone-btn';
    btn.textContent = i;
    btn.setAttribute('aria-label', `숫자 패드 ${i}`);
    
    btn.addEventListener('mouseenter', () => playSound('hover'));
    btn.addEventListener('click', () => {
      playSound('click');
      phoneSeq.push(i.toString());
      updatePhoneUI();
    });
    phoneButtons.appendChild(btn);
  }
  
  // Render Hyphen button
  const hyphenBtn = document.createElement('button');
  hyphenBtn.className = 'phone-btn control';
  hyphenBtn.textContent = '-(の)';
  hyphenBtn.setAttribute('aria-label', '하이픈 입력');
  hyphenBtn.addEventListener('mouseenter', () => playSound('hover'));
  hyphenBtn.addEventListener('click', () => {
    playSound('click');
    if (phoneSeq.length > 0 && phoneSeq[phoneSeq.length - 1] !== '-') {
      phoneSeq.push('-');
      updatePhoneUI();
    }
  });
  phoneButtons.appendChild(hyphenBtn);
  
  // Render Backspace button
  const delBtn = document.createElement('button');
  delBtn.className = 'phone-btn control';
  delBtn.textContent = '⌫';
  delBtn.setAttribute('aria-label', '한 글자 지우기');
  delBtn.addEventListener('mouseenter', () => playSound('hover'));
  delBtn.addEventListener('click', () => {
    playSound('click');
    phoneSeq.pop();
    updatePhoneUI();
  });
  phoneButtons.appendChild(delBtn);
  
  // Render Clear button
  const clearBtn = document.createElement('button');
  clearBtn.className = 'phone-btn control clear';
  clearBtn.textContent = '전체 삭제';
  clearBtn.setAttribute('aria-label', '입력된 전화번호 초기화');
  clearBtn.addEventListener('mouseenter', () => playSound('hover'));
  clearBtn.addEventListener('click', () => {
    playSound('click');
    phoneSeq = [];
    updatePhoneUI();
  });
  phoneButtons.appendChild(clearBtn);
  
  // Render Voice Speak button
  const speakBtn = document.createElement('button');
  speakBtn.className = 'phone-btn control';
  speakBtn.style.borderColor = 'var(--primary)';
  speakBtn.style.color = 'var(--primary)';
  speakBtn.innerHTML = '🔊 전체 듣기';
  speakBtn.setAttribute('aria-label', '조합된 전화번호 소리내어 읽기');
  speakBtn.addEventListener('mouseenter', () => playSound('hover'));
  speakBtn.addEventListener('click', () => {
    if (phoneSeq.length === 0) return;
    playSound('click');
    
    // Construct text representation to read
    const jpList = phoneSeq.map(char => char === '-' ? ' の ' : phoneMap[char]);
    speakJapanese(jpList.join(' '));
  });
  phoneButtons.appendChild(speakBtn);
}

function updatePhoneUI() {
  const display = document.getElementById('phoneDisplay');
  if (phoneSeq.length === 0) {
    display.classList.remove('has-value');
    display.innerHTML = '아래 번호 패드를 눌러서 읽을 번호를 조합하세요';
    return;
  }
  
  display.classList.add('has-value');
  
  // Text reading string mapping (with 'の' for hyphen)
  const readableSeq = phoneSeq.join('');
  const jpPronunciation = phoneSeq.map(char => {
    if (char === '-') return '<strong style="color:var(--primary);margin:0 4px;">の(노)</strong>';
    return phoneMap[char];
  }).join(' ');
  
  display.innerHTML = `
    <span style="font-size:14px; color:var(--text-sub); font-weight:600; letter-spacing:1px; margin-bottom:6px;">${readableSeq}</span>
    <div style="font-size:22px; font-weight:800; color:var(--secondary); word-break:break-all;">${jpPronunciation}</div>
  `;
}

// Render: Introduction Expressions Grid
function initIntroCards() {
  const grid = document.getElementById('introCards');
  if (!grid) return;
  
  grid.innerHTML = ''; // Clear stub
  introData.forEach(item => {
    const card = document.createElement('div');
    card.className = 'intro-card';
    card.setAttribute('tabindex', '0');
    card.innerHTML = `
      <span class="num-badge">${item.num}</span>
      <div class="jp">${item.jp} <span class="speaker-icon">🔊</span></div>
      <div class="kr">${item.kr}</div>
    `;
    
    card.addEventListener('mouseenter', () => playSound('hover'));
    card.addEventListener('click', () => {
      playSound('click');
      openPopup(item.jp, item.kr, item.note);
    });
    
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
    
    grid.appendChild(card);
  });
}

// Country profile introductions speaker template
window.setIntro = function(name, country, jpCountry) {
  playSound('click');
  const dialogBox = document.getElementById('introDialog');
  
  const voiceSpeechText = `はじめまして。わたしは ${name} です。 ${jpCountry} から きました。どうぞ よろしく おねがいします。`;
  
  dialogBox.innerHTML = `
    <div class="intro-bubble">
      <div class="intro-bubble-title">
        <span>👤</span> <strong>${name} (${country} 출신)</strong>
        <button class="nav-btn" style="padding: 4px 12px; font-size:12px; background:var(--primary); margin-left:auto;" onclick="speakJapanese('${voiceSpeechText}')">
          🔊 음성 듣기
        </button>
      </div>
      <div class="intro-bubble-text">
        はじめまして。<br>
        わたしは <strong style="color:var(--primary);">${name}</strong> です。<br>
        <strong style="color:var(--secondary);">${jpCountry}</strong> から きました。<br>
        どうぞ よろしく おねがいします。
      </div>
      <div class="intro-bubble-kr">
        "처음 뵙겠습니다. 저는 ${name}입니다. ${country}에서 왔습니다. 아무쪼록 잘 부탁합니다."
      </div>
    </div>
  `;
  
  // Autoplay intro speech
  speakJapanese(voiceSpeechText);
};

// Render: Hobby Dictionary Selection
function initHobbySelector() {
  const grid = document.getElementById('hobbyGrid');
  const questionBox = document.getElementById('hobbyQuestion');
  if (!grid) return;
  
  grid.innerHTML = ''; // Clear stub
  hobbies.forEach(item => {
    const card = document.createElement('div');
    card.className = 'hobby-card';
    card.setAttribute('tabindex', '0');
    card.innerHTML = `
      <div class="icon">${item.icon}</div>
      <div class="jp">${item.jp} <span class="speaker-icon">🔊</span></div>
      <div class="kr">${item.kr}</div>
    `;
    
    card.addEventListener('mouseenter', () => playSound('hover'));
    card.addEventListener('click', () => {
      // Toggle selected class
      document.querySelectorAll('.hobby-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      
      playSound('click');
      
      const answerJp = `${item.jp}です。`;
      const answerKr = `${item.kr}입니다.`;
      
      const textNode = document.getElementById('hobbyAnswer');
      const krNode = document.getElementById('hobbyAnswerKr');
      
      textNode.innerHTML = `${answerJp} <button class="nav-btn" style="padding: 2px 8px; font-size:11px; background:var(--accent); color:var(--text-main); margin-left: 10px;" onclick="speakJapanese('${answerJp}')">🔊</button>`;
      textNode.style.color = 'var(--accent)';
      textNode.style.fontWeight = '800';
      textNode.style.fontStyle = 'normal';
      
      krNode.textContent = answerKr;
      
      // Auto speak B's response
      speakJapanese(answerJp);
    });
    
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
    
    grid.appendChild(card);
  });

  // Bind click sound and pronunciation to question A bubble
  if (questionBox) {
    questionBox.addEventListener('click', () => {
      playSound('click');
      speakJapanese(questionBox.getAttribute('data-tts'));
    });
  }
}

// ==========================================================================
// INTERACTIVE QUIZ SYSTEM
// ==========================================================================

function getStoredHighScore() {
  return localStorage.getItem('japanese_high_score') || 0;
}

function saveHighScore(score) {
  const currentHigh = getStoredHighScore();
  if (score > currentHigh) {
    localStorage.setItem('japanese_high_score', score);
    return true; // New record
  }
  return false;
}

function renderQuiz() {
  const area = document.getElementById('quizArea');
  const progressText = document.getElementById('quizBar');
  if (!area) return;
  
  // Calculate percentage progress bar
  const progressPercentage = (quizIndex / quizzes.length) * 100;
  if (progressText) {
    progressText.style.width = `${progressPercentage}%`;
  }
  
  // Show Completion scoreboard
  if (quizIndex >= quizzes.length) {
    playSound('success');
    const isNewHigh = saveHighScore(quizScore);
    const bestScore = getStoredHighScore();
    
    // Choose stars based on score
    let starsStr = '⭐';
    if (quizScore >= 8) starsStr = '⭐⭐⭐';
    else if (quizScore >= 5) starsStr = '⭐⭐';
    
    let subMessage = "조금 더 분발해 볼까요? 다시 한 번 복습해 봐요!";
    if (quizScore >= 8) subMessage = "완벽해요! 단원을 마스터하셨습니다! 🎉";
    else if (quizScore >= 5) subMessage = "훌륭합니다! 조금만 더 하면 백점이에요!";

    area.innerHTML = `
      <div class="score-board">
        <div class="congrats">🎉 단원 퀴즈 완료! 🎉</div>
        <div class="stars">${starsStr}</div>
        <div style="font-size: 16px; color:var(--text-sub); margin-bottom: 18px;">${subMessage}</div>
        <div style="margin: 10px 0; font-size:18px;">
          최종 정답 개수: <strong>${quizScore}</strong> / ${quizzes.length} 문제
        </div>
        
        <div class="highscore-badge">
          🏆 개인 최고 기록: ${bestScore}개 맞춤
          ${isNewHigh ? ' <span style="color:var(--primary); font-weight:800;">[NEW RECORD]</span>' : ''}
        </div>
        
        <div style="margin-top: 24px;">
          <button class="nav-btn" onclick="resetQuiz()">다시 도전하기</button>
        </div>
      </div>
    `;
    return;
  }
  
  const activeQ = quizzes[quizIndex];
  quizAnswered = false;
  
  area.innerHTML = `
    <div class="quiz-card">
      <div class="quiz-q">
        <span style="color:var(--primary); font-weight:900;">Q${quizIndex + 1}.</span> 
        <span>${activeQ.q}</span>
      </div>
      <div class="options-grid">
        ${activeQ.opts.map((optionText, idx) => `
          <button class="opt-btn" onclick="checkQuizAnswer(${idx})">${optionText}</button>
        `).join('')}
      </div>
      <div class="quiz-feedback" id="qfb"></div>
    </div>
    
    <div class="quiz-nav">
      <span class="quiz-progress-text">진행 상태: ${quizIndex + 1} / ${quizzes.length} 문제</span>
      <button class="nav-btn" id="nextQuizBtn" onclick="nextQuizStep()" disabled>다음 문제 →</button>
    </div>
  `;
}

window.checkQuizAnswer = function(chosenIdx) {
  if (quizAnswered) return;
  quizAnswered = true;
  
  const activeQ = quizzes[quizIndex];
  const buttons = document.querySelectorAll('.opt-btn');
  const feedback = document.getElementById('qfb');
  const nextBtn = document.getElementById('nextQuizBtn');
  
  if (chosenIdx === activeQ.ans) {
    // Correct
    playSound('correct');
    quizScore++;
    buttons[chosenIdx].classList.add('correct');
    
    feedback.innerHTML = `<span>✅</span> <strong>정답입니다!</strong> 정말 잘하셨어요.`;
    feedback.className = 'quiz-feedback show ok';
  } else {
    // Incorrect
    playSound('incorrect');
    buttons[chosenIdx].classList.add('wrong');
    buttons[activeQ.ans].classList.add('correct');
    
    feedback.innerHTML = `<span>❌</span> <strong>틀렸습니다!</strong> 정답은 <strong>${activeQ.opts[activeQ.ans]}</strong> 입니다.`;
    feedback.className = 'quiz-feedback show ng';
  }
  
  if (nextBtn) {
    nextBtn.disabled = false;
  }
};

window.nextQuizStep = function() {
  playSound('click');
  quizIndex++;
  renderQuiz();
};

window.resetQuiz = function() {
  playSound('click');
  quizIndex = 0;
  quizScore = 0;
  quizAnswered = false;
  renderQuiz();
};

// ==========================================================================
// DARK / LIGHT THEME TOGGLE
// ==========================================================================

function initThemeToggle() {
  const toggleBtn = document.getElementById('themeToggle');
  if (!toggleBtn) return;
  
  const toggleIcon = toggleBtn.querySelector('.theme-icon');
  const toggleText = toggleBtn.querySelector('.theme-text');
  
  // Read saved theme or default to system preference
  const savedTheme = localStorage.getItem('japanese_theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  let currentTheme = 'light';
  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    currentTheme = 'dark';
  }
  
  // Set initial theme
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeToggleUI(currentTheme, toggleIcon, toggleText);
  
  toggleBtn.addEventListener('click', () => {
    playSound('click');
    const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('japanese_theme', newTheme);
    updateThemeToggleUI(newTheme, toggleIcon, toggleText);
  });
}

function updateThemeToggleUI(theme, iconNode, textNode) {
  if (theme === 'dark') {
    iconNode.textContent = '🌙';
    textNode.textContent = '다크 모드';
  } else {
    iconNode.textContent = '☀️';
    textNode.textContent = '라이트 모드';
  }
}

// ==========================================================================
// APPLICATION INITIALIZATION
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initTabNavigation();
  initThemeToggle();
  initGreetings();
  initNumbers();
  initPhoneBuilder();
  initIntroCards();
  initHobbySelector();
  renderQuiz();
});
