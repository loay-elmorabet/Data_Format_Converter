const $ = (id) => document.getElementById(id);

let currentDirection = "xml-to-json";

function setDirection(dir) {
  currentDirection = dir;
  for (const btn of document.querySelectorAll("#directionButtons button")) {
    btn.classList.toggle("active", btn.dataset.dir === dir);
  }
}

function setStatus(label, text) {
  const el = $("status");
  el.hidden = false;
  el.textContent = `${label}: ${text}`;
}

for (const btn of document.querySelectorAll("#directionButtons button")) {
  btn.addEventListener("click", () => setDirection(btn.dataset.dir));
}

$("convertBtn").addEventListener("click", async () => {
  const res = await fetch("/api/convert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      direction: currentDirection,
      content: $("input").value,
      filename: "editor-input",
    }),
  });
  const data = await res.json();
  if (data.ok) {
    $("output").value = data.output;
    setStatus("OK", `${currentDirection} valid against players.xsd`);
  } else {
    $("output").value = "";
    setStatus("ERROR", data.error || "Conversion failed");
  }
});
