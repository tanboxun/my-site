let running = false;
let startTime = 0;
let tick = null;

const timeText = document.querySelector("#time");
const pad = document.querySelector("#pad");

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
