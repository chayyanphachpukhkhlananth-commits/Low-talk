const socket = io();

const $ = id => document.getElementById(id);
const home = $("home");
const lobby = $("lobby");
const game = $("game");

let myRoom = null;

function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(window.__toast);
  window.__toast = setTimeout(() => el.classList.remove("show"), 2200);
}

function showLobby(code) {
  myRoom = code;
  home.classList.add("hidden");
  lobby.classList.remove("hidden");
  game.classList.add("hidden");
  $("roomCode").textContent = code;
}

$("createBtn").onclick = () => {
  const name = $("nameInput").value.trim();
  $("homeError").textContent = "";
  if (!name) return $("homeError").textContent = "กรุณาใส่ชื่อก่อน";

  socket.emit("createRoom", { name }, result => {
    if (!result.ok) return $("homeError").textContent = result.error;
    showLobby(result.code);
  });
};

$("joinBtn").onclick = () => {
  const name = $("nameInput").value.trim();
  const code = $("roomInput").value.trim().toUpperCase();
  $("homeError").textContent = "";

  if (!name || !code) {
    return $("homeError").textContent = "ใส่ชื่อและรหัสห้องก่อน";
  }

  socket.emit("joinRoom", { name, code }, result => {
    if (!result.ok) return $("homeError").textContent = result.error;
    showLobby(result.code);
  });
};

$("roomInput").addEventListener("input", e => {
  e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
});

$("copyBtn").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("roomCode").textContent);
    toast("คัดลอกรหัสห้องแล้ว ✨");
  } catch {
    toast("รหัสห้อง: " + $("roomCode").textContent);
  }
};

$("startBtn").onclick = () => socket.emit("startGame");

$("nextBtn").onclick = () => socket.emit("nextCard");

socket.on("roomUpdate", room => {
  $("roomCode").textContent = room.code;
  $("gameRoomCode").textContent = room.code;
  $("playerCount").textContent = `(${room.players.length}/12)`;

  const list = $("players");
  list.innerHTML = "";

  room.players.forEach(player => {
    const el = document.createElement("div");
    el.className = "player" + (player.id === room.hostId ? " host" : "");
    el.textContent = player.name;
    list.appendChild(el);
  });

  const isHost = socket.id === room.hostId;
  $("startBtn").style.display = isHost ? "block" : "none";
  $("lobbyMessage").textContent = isHost
    ? (room.players.length >= 2 ? "พร้อมแล้ว กดเริ่มเกมได้เลย!" : "ต้องมีผู้เล่นอย่างน้อย 2 คน")
    : "รอ Host เริ่มเกม...";

  if (room.started) {
    lobby.classList.add("hidden");
    game.classList.remove("hidden");

    const current = room.players[room.currentPlayerIndex];
    $("currentPlayer").textContent = current ? current.name : "-";
    $("question").textContent = room.currentQuestion || "...";
    $("round").textContent = room.round;
  } else {
    lobby.classList.remove("hidden");
    game.classList.add("hidden");
  }
});

$("chatForm").onsubmit = e => {
  e.preventDefault();
  const input = $("chatInput");
  const message = input.value.trim();
  if (!message) return;
  socket.emit("chatMessage", message);
  input.value = "";
  input.focus();
};

socket.on("chatMessage", data => {
  const row = document.createElement("div");
  row.className = "message";

  const name = document.createElement("b");
  name.textContent = data.name + ": ";

  const message = document.createElement("span");
  message.textContent = data.message;

  row.append(name, message);
  $("messages").appendChild(row);
  $("messages").scrollTop = $("messages").scrollHeight;
});

socket.on("errorMessage", message => toast(message));

socket.on("connect_error", () => {
  toast("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองรีเฟรชหน้า");
});