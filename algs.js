const algsBox = document.querySelector("#algs");

async function loadAlgs() {
  let response = await fetch("algs.json");
  let algs = await response.json();
  for (let alg of algs) {
    let line = document.createElement("p");
    line.textContent = alg.name + ": ";
    let moves = document.createElement("code");
    moves.textContent = alg.moves;
    line.append(moves);
    algsBox.append(line);
  }
}

loadAlgs();
