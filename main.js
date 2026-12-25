const levels = [
  {icon:"🛷", title:"Santa's Workshop", question:"Santa's first gift list is missing. Where should he search?", hint:"The elves make and wrap presents here.", answers:["The beach","Santa's workshop","A volcano"], correct:1, success:"You found the first gift! The elves cheer!"},
  {icon:"❄️", title:"The Snowy Forest", question:"A gift is hidden beneath a sparkling tree. Which clue helps most?", hint:"Look for the tree decorated with lights.", answers:["Follow the glowing star","Follow muddy footprints","Follow a rainbow"], correct:2, success:"Aha! The forest gift is safe in the sleigh!"},
  {icon:"🏠", title:"The Cozy Cabin", question:"A little note says the next gift is where a stocking hangs.", hint:"Think of a warm room with a fireplace.", answers:["The kitchen sink","The rooftop","The fireplace"], correct:0, success:"You rescued the cabin gift!"},
  {icon:"🌌", title:"The Northern Lights", question:"The aurora points toward the final snowy hill. What should Santa follow?", hint:"A bright path in the night sky.", answers:["A dark cave","The green lights","A puddle"], correct:1, success:"The northern lights guided you to another gift!"},
  {icon:"🎁", title:"The Final Present", question:"One last present remains. What completes Santa's Christmas mission?", hint:"The best gift is something shared with kindness.", answers:["Keep it hidden","Forget the gift","Share the joy"], correct:2, success:"All gifts recovered! Christmas is saved!"}
];

const $ = id => document.getElementById(id);
let currentLevel = 0, score = 0, wasm = null, answered = false, secretBuffer = "";
const sections = ["game","rewards","greeting"];
function showOnly(id) { sections.forEach(s => $(s).classList.toggle("hidden", s !== id)); }
function setFeedback(text, good=false) { $("feedback").textContent = text; $("feedback").style.color = good ? "#83edbd" : "#ffd77c"; }

async function loadWasm() {
  if (typeof createGameModule === "function") {
    try {
      const Module = await createGameModule();
      wasm = {
        game_reset: () => Module._game_reset(),
        game_submit_answer: (level, answer) => Module._game_submit_answer(level, answer),
        game_get_score: () => Module._game_get_score(),
        game_get_completed: level => Module._game_get_completed(level),
        game_get_max_score: () => Module._game_get_max_score()
      };
      wasm.game_reset();
    } catch (err) {
      console.warn("WebAssembly module unavailable; using the built-in JavaScript fallback:", err);
      wasm = null;
    }
  } else {
    wasm = null;
  }
  score = 0;
  return true;
}
function updateScore() {
  $("score").textContent = score;
  $("progress").style.width = `${score}%`;
  $("levelNum").textContent = Math.min(currentLevel + 1, 5);
}
function renderLevel() {
  const level = levels[currentLevel];
  answered = false;
  $("levelIcon").textContent = level.icon;
  $("levelLabel").textContent = `LEVEL 0${currentLevel+1} · ${level.title.toUpperCase()}`;
  $("question").textContent = level.question;
  $("hint").textContent = "Hint: " + level.hint;
  $("hint").classList.add("hidden");
  $("feedback").textContent = "";
  $("nextBtn").classList.add("hidden");
  $("answers").innerHTML = "";
  level.answers.forEach((answer, index) => {
    const button = document.createElement("button");
    button.className = "answer";
    button.textContent = `${index+1}. ${answer}`;
    button.addEventListener("click", () => chooseAnswer(index));
    $("answers").appendChild(button);
  });
  updateScore();
}
function chooseAnswer(index) {
  if (answered) return;
  const level = levels[currentLevel];
  const result = wasm ? wasm.game_submit_answer(currentLevel, index) : (index === level.correct ? 1 : 0);
  if (result === 1) {
    answered = true;
    score = wasm ? wasm.game_get_score() : score + 20;
    [...$("answers").children].forEach((button, i) => {
      button.disabled = true;
      if (i === index) button.classList.add("correct");
    });
    setFeedback("✨ " + level.success, true);
    $("nextBtn").textContent = currentLevel === 4 ? "See my reward →" : "Next level →";
    $("nextBtn").classList.remove("hidden");
    updateScore();
  } else {
    const selected = $("answers").children[index];
    selected.classList.add("wrong");
    selected.disabled = true;
    setFeedback("Not quite! Try another answer. You can do it!");
  }
}
function finishGame() {
  showOnly("rewards");
  $("finalScore").textContent = score;
  if (score >= 100) {
    $("rewardTitle").textContent = "Ultimate Christmas magic!";
    $("rewardText").textContent = "Perfect score! Your ultimate Christmas surprise is ready.";
  } else if (score >= 60) {
    $("rewardTitle").textContent = "Your animated greeting awaits!";
    $("rewardText").textContent = "Wonderful work! You unlocked the animated Christmas card and its festive melody.";
  } else {
    $("rewardTitle").textContent = "A little Christmas cheer!";
    $("rewardText").textContent = "You unlocked your basic Christmas greeting. Play again to discover more magic.";
  }
}
function showGreeting() {
  const name = $("playerName").value.trim() || "Friend";
  $("greetName").textContent = name;
  $("greetScore").textContent = `${score} / 100`;
  $("ultimateGift").classList.toggle("hidden", score < 100);
  // The original Web Audio melody is deliberately gated at 60 points.
  $("musicBtn").classList.toggle("hidden", score < 60);
  $("musicNote").classList.toggle("hidden", score < 60);
  $("greetingCard").classList.toggle("premium", score >= 60);
  showOnly("greeting");
  launchConfetti();
}
function launchConfetti() {
  for (let i=0;i<34;i++) {
    const bit=document.createElement("span");
    bit.textContent=["✦","❄","•","✧"][i%4];
    bit.style.cssText=`position:fixed;z-index:8;left:${Math.random()*100}vw;top:-20px;color:${["#f4c96b","#e34f59","#9be6c6","#fff"][i%4]};font-size:${12+Math.random()*16}px;pointer-events:none;animation:confettiFall ${2+Math.random()*2}s linear forwards`;
    document.body.appendChild(bit); setTimeout(()=>bit.remove(),4300);
  }
}
const style=document.createElement("style");
style.textContent="@keyframes confettiFall{to{transform:translateY(110vh) rotate(540deg);opacity:0}} .greeting-card.premium{animation:cardGlow 3s ease-in-out infinite alternate}@keyframes cardGlow{to{box-shadow:0 0 40px #e9c76b55,0 20px 65px #0007}}";
document.head.appendChild(style);

$("startBtn").addEventListener("click", async () => {
  $("startBtn").disabled = true;
  await loadWasm();
  currentLevel=0; score=0; showOnly("game"); renderLevel();
});
$("hintBtn").addEventListener("click", () => $("hint").classList.remove("hidden"));
$("nextBtn").addEventListener("click", () => {
  if (currentLevel < 4) { currentLevel++; renderLevel(); }
  else finishGame();
});
$("greetingBtn").addEventListener("click", showGreeting);
$("playAgain").addEventListener("click", () => { $("startBtn").disabled=false; $("home").scrollIntoView({behavior:"smooth"}); showOnly("game"); currentLevel=0;score=0; loadWasm().then(renderLevel); });
document.addEventListener("keydown", e => {
  if (! $("game").classList.contains("hidden") && ["1","2","3"].includes(e.key)) chooseAnswer(Number(e.key)-1);
  if (e.key.length===1 && /[a-z]/i.test(e.key)) {
    secretBuffer=(secretBuffer+e.key.toUpperCase()).slice(-7);
    if (secretBuffer==="PRANJAL") { $("secretToast").classList.remove("hidden"); setTimeout(()=>$("secretToast").classList.add("hidden"),6500); secretBuffer=""; }
  }
});
$("openGift").addEventListener("click", () => {
  $("openGift").classList.add("opened");
  $("giftMessage").textContent="🎉 Surprise! The brightest Christmas magic is the happiness you share. Merry Christmas!";
  launchConfetti();
});
let audioContext=null, melodyTimer=null, noteIndex=0;
const melody=[523.25,659.25,783.99,659.25,587.33,698.46,783.99,698.46,523.25,587.33,659.25,523.25,392,440,523.25,392];
function playNote() {
  if (!audioContext) audioContext=new (window.AudioContext||window.webkitAudioContext)();
  const osc=audioContext.createOscillator(), gain=audioContext.createGain();
  osc.type="sine"; osc.frequency.value=melody[noteIndex++%melody.length];
  gain.gain.setValueAtTime(.0001,audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(.07,audioContext.currentTime+.03);
  gain.gain.exponentialRampToValueAtTime(.0001,audioContext.currentTime+.34);
  osc.connect(gain);gain.connect(audioContext.destination);osc.start();osc.stop(audioContext.currentTime+.36);
}
$("musicBtn").addEventListener("click", async () => {
  if (score < 60) return;
  if (melodyTimer) { clearInterval(melodyTimer); melodyTimer=null; $("musicBtn").textContent="♫ Play Christmas music"; return; }
  if (!audioContext) audioContext=new (window.AudioContext||window.webkitAudioContext)();
  await audioContext.resume(); playNote(); melodyTimer=setInterval(playNote,390);
  $("musicBtn").textContent="Ⅱ Stop Christmas music";
});
