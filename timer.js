let running = false;
let startTime = 0;
let tick = null;
let times = JSON.parse(localStorage.getItem("cubeTimes")) || [];
let fileCount = 0;

const timeText = document.querySelector("#time");
const pad = document.querySelector("#pad");
const scrambleText = document.querySelector("#scramble");
const bestText = document.querySelector("#best");
const averageText = document.querySelector("#average");
const timeList = document.querySelector("#list");
const chart = document.querySelector("#chart");
const countText = document.querySelector("#count");
const deleteButton = document.querySelector("#delete-last");
const clearButton = document.querySelector("#clear-all");
const downloadButton = document.querySelector("#download");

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
  let ms = Date.now() - startTime;
  timeText.textContent = formatTime(ms);
  times.push(ms);
  saveTimes();
  showTimes();
  showScramble();
}

function saveTimes() {
  localStorage.setItem("cubeTimes", JSON.stringify(times.slice(fileCount)));
}

async function loadFileTimes() {
  let response = await fetch("times.json", { cache: "no-cache" });
  if (response.ok) {
    let fileTimes = await response.json();
    fileCount = fileTimes.length;
    times = fileTimes.concat(times);
    showTimes();
  }
}

function bestTime() {
  let best = times[0];
  for (let t of times) {
    if (t < best) {
      best = t;
    }
  }
  return best;
}

function averageOf5() {
  let last5 = times.slice(-5);
  last5.sort(function (a, b) {
    return a - b;
  });
  return (last5[1] + last5[2] + last5[3]) / 3;
}

function showTimes() {
  if (times.length === 0) {
    bestText.textContent = "-";
  } else {
    bestText.textContent = formatTime(bestTime());
  }

  if (times.length < 5) {
    averageText.textContent = "-";
  } else {
    averageText.textContent = formatTime(averageOf5());
  }

  countText.textContent = fileCount + " from your file, " + (times.length - fileCount) + " from this device";
  timeList.innerHTML = "";
  for (let t of times) {
    let item = document.createElement("li");
    item.textContent = formatTime(t);
    timeList.prepend(item);
  }

  showChart();
}

function showChart() {
  let last20 = times.slice(-20);
  let slowest = 0;
  for (let t of last20) {
    if (t > slowest) {
      slowest = t;
    }
  }

  chart.innerHTML = "";
  for (let t of last20) {
    let bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = (t / slowest) * 100 + "%";
    chart.append(bar);
  }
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

deleteButton.addEventListener("click", function () {
  if (times.length > fileCount) {
    times.pop();
    saveTimes();
    showTimes();
  }
});

clearButton.addEventListener("click", function () {
  if (confirm("Delete the times on this device? The times in your file stay.")) {
    times = times.slice(0, fileCount);
    saveTimes();
    showTimes();
  }
});

downloadButton.addEventListener("click", function () {
  let file = new Blob([JSON.stringify(times)], { type: "application/json" });
  let link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "times.json";
  link.click();
});

showScramble();
showTimes();
loadFileTimes();
