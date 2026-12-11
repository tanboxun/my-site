import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, collection, addDoc, deleteDoc, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR-API-KEY",
  authDomain: "YOUR-PROJECT.firebaseapp.com",
  projectId: "YOUR-PROJECT",
  storageBucket: "YOUR-PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR-SENDER-ID",
  appId: "YOUR-APP-ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const timesCollection = collection(db, "times");

let running = false;
let startTime = 0;
let tick = null;
let times = [];
let timeDocs = [];

const timeText = document.querySelector("#time");
const pad = document.querySelector("#pad");
const scrambleText = document.querySelector("#scramble");
const bestText = document.querySelector("#best");
const averageText = document.querySelector("#average");
const timeList = document.querySelector("#list");
const chart = document.querySelector("#chart");
const statusText = document.querySelector("#status");
const deleteButton = document.querySelector("#delete-last");
const clearButton = document.querySelector("#clear-all");
const downloadButton = document.querySelector("#download");
const emailBox = document.querySelector("#email");
const passwordBox = document.querySelector("#password");
const signInButton = document.querySelector("#sign-in");
const signOutButton = document.querySelector("#sign-out");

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
  saveTime(ms);
  showScramble();
}

async function saveTime(ms) {
  if (auth.currentUser === null) {
    statusText.textContent = "Not signed in, so that time was not saved.";
    return;
  }
  try {
    await addDoc(timesCollection, { ms: ms, at: Date.now() });
  } catch (error) {
    statusText.textContent = "Could not save: " + error.code;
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
  if (event.target.tagName === "INPUT") {
    return;
  }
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

deleteButton.addEventListener("click", async function () {
  if (timeDocs.length > 0) {
    try {
      await deleteDoc(timeDocs[timeDocs.length - 1].ref);
    } catch (error) {
      statusText.textContent = "Could not delete: " + error.code;
    }
  }
});

clearButton.addEventListener("click", async function () {
  if (confirm("Delete all your times, online, on every device?")) {
    try {
      for (let d of timeDocs) {
        await deleteDoc(d.ref);
      }
    } catch (error) {
      statusText.textContent = "Could not delete: " + error.code;
    }
  }
});

downloadButton.addEventListener("click", function () {
  let file = new Blob([JSON.stringify(times)], { type: "application/json" });
  let link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "times.json";
  link.click();
});

signInButton.addEventListener("click", async function () {
  try {
    await signInWithEmailAndPassword(auth, emailBox.value, passwordBox.value);
    passwordBox.value = "";
  } catch (error) {
    statusText.textContent = "Could not sign in: " + error.code;
  }
});

signOutButton.addEventListener("click", function () {
  signOut(auth);
});

onAuthStateChanged(auth, function (user) {
  if (user) {
    statusText.textContent = "Signed in. Your solves save online.";
  } else {
    statusText.textContent = "Not signed in. Sign in to save your solves.";
  }
});

let timesQuery = query(timesCollection, orderBy("at"));
onSnapshot(timesQuery, function (snapshot) {
  timeDocs = snapshot.docs;
  times = [];
  for (let d of timeDocs) {
    times.push(d.data().ms);
  }
  showTimes();
});

showScramble();
showTimes();
