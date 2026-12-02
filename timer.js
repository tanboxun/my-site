let running = false;
let startTime = 0;
let tick = null;

const timeText = document.querySelector("#time");
const pad = document.querySelector("#pad");
const scrambleText = document.querySelector("#scramble");

const faces = ["R", "L", "U", "D", "F", "B"];
const endings = ["", "'", "2"];

function formatTime(ms) {
  return (ms / 1000).toFixed(2);
}

function showTime() {
  timeText.textContent = formatTime(Date.now() - startTime);
}

function startTimer() {
  running = true;
  startTime = Date.now();
  tick = setInterval(showTime, 10);
}

function stopTimer() {
  running = false;
  clearInterval(tick);
  showTime();
  showScramble();
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function makeScramble() {
  let moves = [];
  let last = "";
  for (let i = 0; i < 20; i++) {
    let face = pick(faces);
    while (face === last) {
      face = pick(faces);
    }
    moves.push(face + pick(endings));
    last = face;
  }
  return moves.join(" ");
}

function showScramble() {
  scrambleText.textContent = makeScramble();
}

function toggle() {
  if (running) {
    stopTimer();
  } else {
    startTimer();
  }
}

document.addEventListener("keydown", function (event) {
  if (event.code === "Space") {
    event.preventDefault();
    if (event.repeat) {
      return;
    }
    toggle();
  }
});

pad.addEventListener("pointerdown", function () {
  toggle();
});

showScramble();
