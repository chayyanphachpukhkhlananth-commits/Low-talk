const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
app.use(express.static(__dirname));

const rooms = new Map();

const questions = [
  "ถ้าย้อนกลับไปแก้ไขเรื่องหนึ่งในชีวิตได้ คุณจะเลือกเรื่องอะไร?",
  "มีเรื่องอะไรที่คุณอยากให้เพื่อนเข้าใจเกี่ยวกับตัวคุณมากกว่านี้?",
  "อะไรคือสิ่งที่ทำให้คุณมีความสุขแบบง่าย ๆ?",
  "ช่วงเวลาไหนในชีวิตที่คุณคิดถึงมากที่สุด?",
  "ถ้าไม่มีใครตัดสินคุณ คุณอยากทำอะไร?",
  "มีความฝันอะไรที่ยังไม่เคยบอกใคร?",
  "อะไรคือสิ่งที่คุณกลัวว่าจะเสียไปมากที่สุด?",
  "คุณคิดว่าตัวเองเปลี่ยนไปจากเมื่อ 3 ปีก่อนมากแค่ไหน?",
  "มีคำพูดอะไรที่คนอื่นพูดกับคุณแล้วคุณจำมาจนถึงวันนี้?",
  "คุณคิดว่าอะไรคือข้อดีของตัวเองที่คนอื่นอาจไม่ค่อยเห็น?",
  "ถ้าต้องอธิบายตัวเองด้วย 3 คำ จะเลือกคำว่าอะไร?",
  "มีเรื่องอะไรที่คุณอยากขอบคุณตัวเองในอดีต?",
  "อะไรคือสิ่งที่คุณอยากลองทำสักครั้งในชีวิต?",
  "คุณคิดว่าความสัมพันธ์ที่ดีควรเป็นแบบไหน?",
  "ถ้าเลือกได้หนึ่งคนให้กลับมาอยู่ในชีวิตอีกครั้ง คุณจะเลือกใคร?",
  "มีเรื่องอะไรที่คุณเคยเสียใจ แต่ตอนนี้กลับรู้สึกว่ามันสอนอะไรบางอย่าง?",
  "คุณอยากให้คนอื่นจำคุณในฐานะคนแบบไหน?",
  "อะไรคือสิ่งที่ทำให้คุณรู้สึกปลอดภัยเวลาอยู่กับใครสักคน?",
  "คุณเป็นคนเก็บความรู้สึกหรือพูดออกมาตรง ๆ?",
  "ถ้าวันนี้เป็นวันสุดท้ายที่ได้เจอเพื่อนกลุ่มนี้ คุณอยากพูดอะไรกับพวกเขา?",
  "มีอะไรที่คุณอยากเปลี่ยนแปลงในตัวเองไหม?",
  "อะไรคือสิ่งที่คุณให้ความสำคัญมากที่สุดในช่วงนี้?",
  "คุณคิดว่าตัวเองเป็นเพื่อนที่ดีไหม เพราะอะไร?",
  "ถ้าได้เงิน 1 ล้านบาทโดยไม่มีเงื่อนไข คุณจะเอาไปทำอะไร?",
  "สถานที่ไหนที่คุณอยากไปกับเพื่อนมากที่สุด?",
  "อะไรคือความทรงจำเล็ก ๆ ที่คุณไม่เคยลืม?",
  "ถ้าเลือกเปลี่ยนนิสัยตัวเองได้ 1 อย่าง คุณจะเปลี่ยนอะไร?",
  "อะไรทำให้คุณรู้สึกว่า 'นี่แหละ ตัวฉันจริง ๆ'?",
  "ถ้ามีโอกาสถามตัวเองในอนาคตได้ 1 คำถาม คุณจะถามอะไร?",
  "คุณอยากประสบความสำเร็จเรื่องอะไรมากที่สุด?",
  "อะไรคือสิ่งที่คุณอยากให้คนอื่นรู้ แต่ไม่ค่อยมีโอกาสพูด?",
  "คุณคิดว่าความสุขของคุณตอนนี้มีหน้าตาเป็นอย่างไร?",
  "มีใครที่คุณอยากบอกว่าขอบคุณมาก ๆ ไหม?",
  "ถ้าต้องใช้ชีวิตอยู่ในอีกประเทศหนึ่ง คุณจะเลือกประเทศไหน?",
  "คุณคิดว่าเพื่อนสนิทควรรู้เรื่องส่วนตัวของกันและกันมากแค่ไหน?",
  "อะไรคือเรื่องที่ทำให้คุณหัวเราะได้ทุกครั้ง?",
  "ถ้าสามารถย้อนเวลากลับไปบอกอะไรกับตัวเองตอนเด็กได้ คุณจะพูดว่าอะไร?",
  "คุณอยากให้ปีนี้ของตัวเองเป็นปีแบบไหน?",
  "อะไรคือสิ่งหนึ่งที่คุณไม่อยากเสียไปจากชีวิตตอนนี้?",
  "ถ้ามีเวลา 24 ชั่วโมงโดยไม่มีหน้าที่หรือความรับผิดชอบ คุณจะทำอะไร?",
  "คุณคิดว่าตัวเองโชคดีเรื่องอะไรที่สุด?",
  "มีอะไรที่คุณเคยคิดว่าทำไม่ได้ แต่สุดท้ายกลับทำได้?",
  "อะไรทำให้คุณรู้สึกภูมิใจในตัวเอง?",
  "คุณอยากให้เพื่อนจำช่วงเวลาที่เราเล่นเกมนี้ว่าอย่างไร?"
];

function makeRoomCode() {
  let code;
  do {
    code = Math.random().toString(36).slice(2, 8).toUpperCase();
  } while (rooms.has(code));
  return code;
}

function randomQuestion(room) {
  if (!room.unusedQuestions.length) room.unusedQuestions = [...questions];
  const index = Math.floor(Math.random() * room.unusedQuestions.length);
  return room.unusedQuestions.splice(index, 1)[0];
}

function publicRoom(room) {
  return {
    code: room.code,
    hostId: room.hostId,
    players: room.players.map(p => ({ id: p.id, name: p.name })),
    started: room.started,
    currentPlayerIndex: room.currentPlayerIndex,
    currentQuestion: room.currentQuestion,
    round: room.round
  };
}

io.on("connection", socket => {
  socket.on("createRoom", ({ name }, callback) => {
    name = String(name || "").trim();
    if (!name) return callback({ ok: false, error: "กรุณาใส่ชื่อ" });

    const code = makeRoomCode();
    const room = {
      code,
      hostId: socket.id,
      players: [{ id: socket.id, name: name.slice(0, 20) }],
      started: false,
      currentPlayerIndex: 0,
      currentQuestion: null,
      round: 1,
      unusedQuestions: [...questions]
    };

    rooms.set(code, room);
    socket.join(code);
    socket.roomCode = code;
    callback({ ok: true, code });
    io.to(code).emit("roomUpdate", publicRoom(room));
  });

  socket.on("joinRoom", ({ code, name }, callback) => {
    code = String(code || "").trim().toUpperCase();
    name = String(name || "").trim();

    const room = rooms.get(code);
    if (!room) return callback({ ok: false, error: "ไม่พบห้องนี้" });
    if (!name) return callback({ ok: false, error: "กรุณาใส่ชื่อ" });
    if (room.started) return callback({ ok: false, error: "เกมเริ่มไปแล้ว" });
    if (room.players.length >= 12) return callback({ ok: false, error: "ห้องเต็มแล้ว" });

    room.players.push({ id: socket.id, name: name.slice(0, 20) });
    socket.join(code);
    socket.roomCode = code;
    callback({ ok: true, code });
    io.to(code).emit("roomUpdate", publicRoom(room));
  });

  socket.on("startGame", () => {
    const room = rooms.get(socket.roomCode);
    if (!room || room.hostId !== socket.id) return;
    if (room.players.length < 2) {
      return socket.emit("errorMessage", "ต้องมีผู้เล่นอย่างน้อย 2 คน");
    }

    room.started = true;
    room.currentPlayerIndex = 0;
    room.round = 1;
    room.currentQuestion = randomQuestion(room);
    io.to(room.code).emit("roomUpdate", publicRoom(room));
  });

  socket.on("nextCard", () => {
    const room = rooms.get(socket.roomCode);
    if (!room || !room.started) return;

    room.currentPlayerIndex++;
    if (room.currentPlayerIndex >= room.players.length) {
      room.currentPlayerIndex = 0;
      room.round++;
    }

    room.currentQuestion = randomQuestion(room);
    io.to(room.code).emit("roomUpdate", publicRoom(room));
  });

  socket.on("chatMessage", message => {
    const room = rooms.get(socket.roomCode);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (!player) return;

    message = String(message || "").trim().slice(0, 300);
    if (!message) return;

    io.to(room.code).emit("chatMessage", {
      name: player.name,
      message
    });
  });

  socket.on("disconnect", () => {
    const code = socket.roomCode;
    const room = rooms.get(code);
    if (!room) return;

    room.players = room.players.filter(p => p.id !== socket.id);

    if (room.hostId === socket.id && room.players.length) {
      room.hostId = room.players[0].id;
    }

    if (!room.players.length) {
      rooms.delete(code);
      return;
    }

    if (room.currentPlayerIndex >= room.players.length) {
      room.currentPlayerIndex = 0;
    }

    io.to(code).emit("roomUpdate", publicRoom(room));
  });
});

server.listen(PORT, () => {
  console.log(`Pai Pueak Talk running on port ${PORT}`);
});