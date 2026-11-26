const EMOJI = {joy:"😄",sadness:"😢",anger:"😠",fear:"😨",love:"❤️",surprise:"😲"};
const COLOR = {joy:"#f5b301",sadness:"#4a90e2",anger:"#e5484d",fear:"#8e5fd1",love:"#e84f9a",surprise:"#18b5a0"};
const EXAMPLES = ["I am feeling very happy today","I am so disappointed with everything","I am nervous about the exam","I love spending time with my friends"];
const $ = id => document.getElementById(id);

EXAMPLES.forEach(t => {
  const b = document.createElement("button");
  b.textContent = t;
  b.onclick = () => { $("text").value = t; analyze(); };
  $("chips").appendChild(b);
});

async function analyze() {
  const text = $("text").value.trim();
  $("error").hidden = true;
  if (!text) return showError("Please type a sentence first.");
  $("go").disabled = true; $("go").textContent = "Analyzing…";
  try {
    const res = await fetch("/predict", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({text})
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    render(data);
  } catch (e) {
    $("result").hidden = true;
    showError(e.message || "Could not reach the server. Is app.py running?");
  } finally {
    $("go").disabled = false; $("go").textContent = "Analyze";
  }
}

function render({emotion, confidence, probabilities}) {
  $("emoji").textContent = EMOJI[emotion] || "🙂";
  $("label").textContent = emotion;
  $("conf").textContent = `Confidence: ${(confidence * 100).toFixed(1)}%`;
  $("bars").innerHTML = "";
  Object.entries(probabilities).sort((a, b) => b[1] - a[1]).forEach(([name, p]) => {
    const row = document.createElement("div");
    row.className = "row";
    row.innerHTML = `<span>${name}</span><div class="track"><div class="fill" style="background:${COLOR[name] || "#888"}"></div></div><span>${(p * 100).toFixed(1)}%</span>`;
    $("bars").appendChild(row);
    requestAnimationFrame(() => row.querySelector(".fill").style.width = (p * 100) + "%");
  });
  $("result").hidden = false;
}

function showError(msg) { $("error").textContent = msg; $("error").hidden = false; }
$("go").onclick = analyze;
$("text").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); analyze(); } });
