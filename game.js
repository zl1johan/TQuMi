// Edita estos cinco recuerdos para personalizar la aventura.
const CARTAS_HISTORIA = [
  { titulo: "El comienzo de algo bonito", mensaje: "¿Es curioso no? ¿Cómo fue que todo comenzó? ¿Fue azar o fue el destino? ¿Fue suerte o una decisión de Dios de cruzarte en mi camino? A veces los mejores capítulos empiezan con una conversación aleatoria, pero en nuestro caso, todo sucedió por una llamada. Si bien no la contestaste, escribiste y todo lo que paso después lo renaciste. Pues desde que llegaste, hasta los días normales tienen un poquito más de magia. ♡" },
  { titulo: "Quien es UMI?", mensaje: "Sabes? Nunca había puesto un apodo tan lindo, nunca me la curré tanto, pero eso día que lo inventé, lo hice sabiendo que no se lo ponía a alguien ordinario. Te admiro umi, eres como el ウミ (en japones, mar, pronunciación “umi”) has pasado por tantas cosas, pero no te detienes, sigues adelante, eres una guerrera de primera, con unas olas llenas de fuerza que impulsa a cualquiera. Tu corazón es único, lleno de lindos pétalos, que en algún momento cediste a personas que no lo valoraron, pero no dejes que los marchiten, por más espinas que te hayan herido, tu sigue siendo esa rosa resplandeciente, que llena a todos de un amor indescriptible." },
  { titulo: "Tus gustos son mis gustos", mensaje: "Tenemos tantas cosas en común. No sabes lo difícil que me es encontrar a alguien que le guste el duko, cro, spreen, en fin.  La verdad es que contigo puedo reír, soñar y ser yo. Tuve mucha suerte de encontrarte, de tener a alguien que me comprenda, que me escuche con una absoluta atención y que aprecie todo lo que le digo. Eres una de las únicas personas que me gusta darles consejos, y también de la que me gusta recibirlos." },
  { titulo: "Te extraño", mensaje: "Por favor nunca me faltes, eres lo que le hace bonito a mis días más trágicos, ere la amistad que quiero que perdure por el resto de mi vida. Se que últimamente no hablamos y que los dos estamos algo distanciados. Entiendo que estamos ocupados y que cada uno está en su movie. Sin embargo, quiero que sepas que aquí estoy para lo que necesites. Si estas triste, aburrida, enojada, CONTAMELO!, yo te quito eso con mis payasadas, nos metemos a jugar algo o simplemente recochamos, pues para eso estamos los amigos. Nunca pienses que me voy a burlar de ti o algo para el estilo, yo estoy aquí para escucharte, y para hacerte los días felices, así como tú haces con los miios.  ¿No estemos tan distanciados, va?" },
  { titulo: "El ticket", mensaje: "Este cofre guarda un deseo: que nos queden muchísimas historias por vivir, abrazos por compartir y motivos para celebrar. Pero sobre todo que llegue lo más antes posible, ese día en el que nos veamos, en el que podamos compartir un día completo, lleno de abrazos y aventuras. Que llegue el día de conocerte, aunque ya te conozco, pero se que me queda mucho por conocer. Te quiero mucho UMI. ♡" }
];


const SPIDERMAN_SPRITE = [
  ".....KKKKKK.....",
  "...KKRRRRRRKK...",
  "..KRRRRKRRRRRK..",
  ".KRRKKRRRRKKRRK.",
  ".KRKWWKRRKWWKRK.",
  ".KRKWWWKRRKWWWRK",
  ".KRKWWWKRRKWWWRK",
  "..KRKKKRRRRKKRK.",
  "...KKRRRRRRKK...",
  "....KKKKKKKK....",
  "..KBBKRRRRKBBK..",
  ".KBKBBKRKKRKBBK.",
  ".KRKBBBBBBBBKRK.",
  "..KKBBBBBBBBKK..",
  "...KBBK..KBBK...",
  "...KRRK..KRRK...",
  "..KRRRK..KRRRK..",
  "..KKKKK..KKKKK.."
];

(() => {
  "use strict";

  const SIDE = 13;
  const TILE_W = 148;
  const TILE_H = 76;
  const WALL_Z = 48;
  const MOVE_MS = 1000 / 2.4;
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const lightCanvas = document.createElement("canvas");
  lightCanvas.width = 180;
  lightCanvas.height = 100;
  const lightCtx = lightCanvas.getContext("2d");
  const lightSprite = document.createElement("canvas");
  lightSprite.width = 256;
  lightSprite.height = 256;
  const lightSpriteCtx = lightSprite.getContext("2d");
  const spiderCanvas = document.createElement("canvas");
  const spiderImg = new Image();
  const soundButton = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");
  const counter = document.getElementById("chest-counter");
  const objective = document.getElementById("objective");
  const welcomeModal = document.getElementById("welcome-modal");
  const letterModal = document.getElementById("letter-modal");
  const endingModal = document.getElementById("ending-modal");
  const cardsViewerModal = document.getElementById("cards-viewer-modal");
  const cardsViewerTitle = document.getElementById("cards-viewer-title");
  const cardsViewerMessage = document.getElementById("cards-viewer-message");
  const cardsViewerProgress = document.getElementById("cards-viewer-progress");
  const letterProgress = document.getElementById("letter-progress");
  const cardTabs = document.querySelectorAll(".card-tab");
  const toast = document.getElementById("toast");
  const spiderSpriteCanvas = document.createElement("canvas");
  spiderSpriteCanvas.width = 16;
  spiderSpriteCanvas.height = 18;
  const spiderSpriteCtx = spiderSpriteCanvas.getContext("2d");
  spiderSpriteCtx.imageSmoothingEnabled = false;
  const bushCache = [];
  const keys = {
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right"
  };
  const vectors = {
    up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
    left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
  };
  const bushColors = ["#06140a", "#0d2914", "#174221", "#245e31", "#367d44"];
  const grassColors = ["#0a1514", "#0e1d1b", "#122622"];
  const bushClusters = [
    [-39, -77, 18, 15], [-20, -88, 18, 14], [1, -91, 19, 15], [21, -81, 19, 15], [40, -69, 17, 14],
    [-48, -57, 16, 14], [-29, -65, 20, 16], [-7, -68, 20, 16], [15, -61, 21, 16], [39, -51, 18, 15],
    [-43, -37, 17, 14], [-23, -43, 21, 16], [0, -43, 22, 16], [25, -35, 20, 15], [46, -26, 14, 12],
    [-13, -20, 22, 14], [14, -20, 22, 14]
  ];

  let pixelRatio = 1;
  let screenWidth = window.innerWidth;
  let screenHeight = window.innerHeight;
  let maze;
  let chests = [];
  let goal;
  let player = { x: 1, y: 1 };
  let motion = null;
  let camera = { x: 0, y: 0, initialized: false };
  let started = false;
  let finished = false;
  let victoryTriggered = false;
  let spiderImageReady = false;
  let gameState = "WELCOME";
  let activeModal = "welcome";
  let openedCount = 0;
  let heldDirection = null;
  let nextMoveAt = 0;
  let facingLeft = false;
  let walkingUntil = 0;
  let toastTimer = 0;
  let particles = [];
  let confetti = [];
  let fireworks = [];
  let rockets = [];
  let lastRocketAt = 0;
  let fireflies = [];
  let balloons = [];
  let fireSparks = [];
  let lastFireSpawn = -1;
  let lastTime = 0;

  canvas.setAttribute("aria-label", "Laberinto nocturno isométrico. Muévete con las flechas o WASD.");

  function clearExteriorBackground(imageData, width, height) {
    const data = imageData.data;
    const total = width * height;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const enqueue = index => {
      if (visited[index]) return;
      const offset = index * 4;
      const red = data[offset];
      const green = data[offset + 1];
      const blue = data[offset + 2];
      if (data[offset + 3] === 0 || red <= 205 || green <= 205 || blue <= 205 ||
          Math.max(red, green, blue) - Math.min(red, green, blue) >= 30) return;
      visited[index] = 1;
      queue[tail] = index;
      tail += 1;
    };

    enqueue(0);
    enqueue(width - 1);
    enqueue((height - 1) * width);
    enqueue(total - 1);
    while (head < tail) {
      const index = queue[head];
      head += 1;
      data[index * 4 + 3] = 0;
      const x = index % width;
      if (x > 0) enqueue(index - 1);
      if (x + 1 < width) enqueue(index + 1);
      if (index >= width) enqueue(index - width);
      if (index + width < total) enqueue(index + width);
    }

    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        if (data[(y * width + x) * 4 + 3] === 0) continue;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
    return maxX < 0 ? null : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
  }

  spiderImg.onload = () => {
    spiderCanvas.width = spiderImg.naturalWidth;
    spiderCanvas.height = spiderImg.naturalHeight;
    const spiderCtx = spiderCanvas.getContext("2d", { willReadFrequently: true });
    spiderCtx.imageSmoothingEnabled = false;
    spiderCtx.drawImage(spiderImg, 0, 0);
    try {
      const imageData = spiderCtx.getImageData(0, 0, spiderCanvas.width, spiderCanvas.height);
      const bounds = clearExteriorBackground(imageData, spiderCanvas.width, spiderCanvas.height);
      spiderCtx.putImageData(imageData, 0, 0);
      if (bounds) {
        const spriteData = spiderCtx.getImageData(bounds.x, bounds.y, bounds.width, bounds.height);
        spiderCanvas.width = bounds.width;
        spiderCanvas.height = bounds.height;
        spiderCtx.putImageData(spriteData, 0, 0);
      }
    } catch (error) {
      console.warn("No se pudo limpiar el fondo de Spider-Man; se dibujará la imagen original.", error);
    }
    spiderImageReady = true;
  };
  spiderImg.onerror = event => {
    console.warn("No se pudo cargar ./assets/spiderman.png; se usará el sprite integrado.", event);
  };
  spiderImg.src = "./assets/spiderman.png";

  function resize() {
    screenWidth = window.innerWidth;
    screenHeight = window.innerHeight;
    pixelRatio = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.round(screenWidth * pixelRatio);
    canvas.height = Math.round(screenHeight * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    lightCtx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    lightCtx.imageSmoothingEnabled = false;
  }

  function seededRandomFactory(seed) {
    return () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function hashCell(x, y, salt) {
    return Math.abs((x * 73856093 ^ y * 19349663 ^ (salt || 0) * 83492791) | 0);
  }

  function project(gx, gy) {
    return {
      x: (gx - gy) * (TILE_W / 2),
      y: (gx + gy) * (TILE_H / 2)
    };
  }

  function buildMaze() {
    const map = Array.from({ length: SIDE }, () => Array(SIDE).fill(1));
    const stack = [{ x: 1, y: 1 }];
    const random = seededRandomFactory(2487);
    map[1][1] = 0;

    while (stack.length) {
      const current = stack[stack.length - 1];
      const choices = [
        { x: current.x, y: current.y - 2 },
        { x: current.x + 2, y: current.y },
        { x: current.x, y: current.y + 2 },
        { x: current.x - 2, y: current.y }
      ].filter(point => point.x > 0 && point.x < SIDE - 1 &&
        point.y > 0 && point.y < SIDE - 1 && map[point.y][point.x] === 1);
      if (!choices.length) {
        stack.pop();
        continue;
      }
      const next = choices[Math.floor(random() * choices.length)];
      map[(current.y + next.y) / 2][(current.x + next.x) / 2] = 0;
      map[next.y][next.x] = 0;
      stack.push(next);
    }

    const queue = [{ x: 1, y: 1, distance: 0 }];
    const visited = new Set(["1,1"]);
    for (let index = 0; index < queue.length; index += 1) {
      const cell = queue[index];
      Object.values(vectors).forEach(vector => {
        const x = cell.x + vector.x;
        const y = cell.y + vector.y;
        const key = `${x},${y}`;
        if (map[y] && map[y][x] === 0 && !visited.has(key)) {
          visited.add(key);
          queue.push({ x, y, distance: cell.distance + 1 });
        }
      });
    }

    const farthest = queue.reduce((best, cell) => cell.distance > best.distance ? cell : best, queue[0]);
    const candidates = queue.filter(cell => (cell.x !== 1 || cell.y !== 1) &&
      !(cell.x === farthest.x && cell.y === farthest.y) &&
      cell.x + 1 < SIDE && cell.y + 1 < SIDE && map[cell.y + 1][cell.x + 1] === 0)
      .sort((a, b) => a.distance - b.distance);
    const placed = [];
    for (let index = 1; index <= CARTAS_HISTORIA.length; index += 1) {
      const target = farthest.distance * index / (CARTAS_HISTORIA.length + 1);
      const candidate = candidates
        .filter(cell => !placed.some(item => item.x === cell.x && item.y === cell.y))
        .reduce((best, cell) => !best || Math.abs(cell.distance - target) < Math.abs(best.distance - target) ? cell : best, null);
      placed.push({
        x: candidate.x,
        y: candidate.y,
        opened: false,
        openProgress: 0,
        openedAt: 0,
        index: index - 1
      });
      map[candidate.y + 1][candidate.x] = 0;
      map[candidate.y][candidate.x + 1] = 0;
    }
    // Keep an alternate route to the portal open before the memories are collected.
    map[2][1] = 0;
    for (let x = 1; x < SIDE - 1; x += 1) {
      map[3][x] = 0;
      map[9][x] = 0;
    }
    for (let y = 3; y <= 9; y += 1) map[y][SIDE - 2] = 0;
    return { map, chests: placed, goal: { x: farthest.x, y: farthest.y } };
  }

  function drawDiamond(draw, centerX, centerY, fill, stroke) {
    draw.beginPath();
    draw.moveTo(centerX, centerY - TILE_H / 2);
    draw.lineTo(centerX + TILE_W / 2, centerY);
    draw.lineTo(centerX, centerY + TILE_H / 2);
    draw.lineTo(centerX - TILE_W / 2, centerY);
    draw.closePath();
    draw.fillStyle = fill;
    draw.fill();
    if (stroke) {
      draw.strokeStyle = stroke;
      draw.lineWidth = 1;
      draw.stroke();
    }
  }

  function drawFloor(gx, gy, centerX, centerY, time, flyLights) {
    const seed = hashCell(gx, gy, 7);
    const base = grassColors[seed % grassColors.length];
    drawDiamond(ctx, centerX, centerY, base, "rgba(91,123,94,.12)");

    if (seed % 11 === 0 || seed % 13 === 4) {
      ctx.save();
      ctx.translate(centerX + (seed % 17) - 8, centerY + ((seed >> 3) % 13) - 6);
      ctx.rotate(-.08);
      ctx.fillStyle = "#071011";
      ctx.beginPath();
      ctx.ellipse(0, 0, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(80,124,115,.3)";
      ctx.fillRect(-13, -2, 15, 1);
      ctx.fillRect(6, 1, 8, 1);
      ctx.restore();
      if (seed % 22 === 0) drawPlankBridge(centerX, centerY);
    }

    if (seed % 5 === 0 || seed % 7 === 3) {
      const stoneX = centerX + (seed % 27) - 13;
      const stoneY = centerY + ((seed >> 5) % 15) - 7;
      drawPebble(stoneX, stoneY, 8 + seed % 6, 3 + seed % 3, seed);
      if (seed % 3 === 0) drawPebble(stoneX + 13, stoneY + 5, 6, 3, seed + 3);
    }

    drawGrassAndFlowers(gx, gy, centerX, centerY, seed, time);

    const nearBush = [[0, -1], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) =>
      maze[gy + dy] && maze[gy + dy][gx + dx] === 1);
    if (nearBush && seed % 4 === 0) {
      const sway = Math.sin(time * .002 + gx + gy) * 2.5;
      flyLights.push({
        x: centerX + (seed % 31) - 15 + sway,
        y: centerY - 5 + ((seed >> 4) % 18) - 9 + Math.cos(time * .0014 + gx) * 2,
        pulse: .35 + (Math.sin(time * .004 + seed) + 1) * .28
      });
    }
  }

  function drawPebble(x, y, width, height, seed) {
    ctx.fillStyle = "#07100e";
    ctx.beginPath();
    ctx.ellipse(x + 1, y + 2, width, height, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = seed % 2 ? "#243b32" : "#31473a";
    ctx.beginPath();
    ctx.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(147,164,119,.24)";
    ctx.fillRect(Math.round(x - width / 2), Math.round(y - 1), Math.max(2, width / 2), 1);
  }

  function drawPlankBridge(centerX, centerY) {
    ctx.save();
    ctx.translate(centerX, centerY + 2);
    ctx.rotate(-.08);
    for (let i = 0; i < 5; i += 1) {
      const y = -8 + i * 4;
      ctx.fillStyle = "#171b17";
      ctx.fillRect(-22, y + 1, 44, 4);
      ctx.fillStyle = i % 2 ? "#59402b" : "#64482e";
      ctx.fillRect(-22, y, 44, 3);
      ctx.fillStyle = "rgba(199,159,102,.28)";
      ctx.fillRect(-18, y, 35, 1);
      ctx.fillStyle = "#2a291f";
      ctx.fillRect(-15, y + 1, 1, 1);
      ctx.fillRect(14, y + 1, 1, 1);
    }
    ctx.restore();
  }

  function drawGrassAndFlowers(gx, gy, centerX, centerY, seed, time) {
    const offsetX = (seed % 35) - 17;
    const offsetY = ((seed >> 2) % 15) - 7;
    ctx.fillStyle = "#294e37";
    ctx.fillRect(centerX + offsetX, centerY + offsetY, 1, 5);
    ctx.fillRect(centerX + offsetX - 3, centerY + offsetY + 2, 3, 1);
    ctx.fillRect(centerX + offsetX + 1, centerY + offsetY + 1, 3, 1);

    if (seed % 17 === 2 || seed % 19 === 9) {
      const flowerColors = ["#d9d9cf", "#739bc4", "#b6515b"];
      const flower = flowerColors[seed % flowerColors.length];
      const x = centerX + ((seed >> 5) % 33) - 16;
      const y = centerY + ((seed >> 8) % 15) - 7;
      ctx.fillStyle = "#233e2e";
      ctx.fillRect(x, y + 3, 1, 3);
      ctx.fillStyle = flower;
      ctx.fillRect(x - 2, y, 2, 2);
      ctx.fillRect(x + 1, y, 2, 2);
      ctx.fillRect(x, y - 2, 2, 2);
      ctx.fillStyle = "#c9b772";
      ctx.fillRect(x, y, 1, 1);
    } else if (seed % 23 === 5) {
      const x = centerX + offsetX + 6;
      const y = centerY + offsetY;
      ctx.fillStyle = "#17201b";
      ctx.fillRect(x - 4, y + 2, 9, 3);
      ctx.fillStyle = "#9c4d4a";
      ctx.fillRect(x - 3, y - 2, 7, 4);
      ctx.fillStyle = "#dfd3b5";
      ctx.fillRect(x - 1, y - 2, 1, 1);
      ctx.fillRect(x + 2, y - 1, 1, 1);
    }
  }

  function drawBushCluster(draw, gx, gy, centerX, centerY, cluster, index) {
    const [rawX, offsetY, rawRadiusX, rawRadiusY] = cluster;
    const radiusScale = (TILE_W * .58) / 70;
    const offsetX = rawX * radiusScale;
    const radiusX = rawRadiusX * radiusScale;
    const radiusY = rawRadiusY * radiusScale;
    const seed = hashCell(gx + index, gy - index, 41);
    const tone = offsetY < -70 ? (seed % 3 === 0 ? 4 : 3) : seed % 4;
    const x = centerX + offsetX;
    const y = centerY + offsetY;
    draw.save();
    draw.translate(x, y);
    draw.rotate(((seed % 9) - 4) * .025);
    draw.fillStyle = bushColors[tone];
    draw.beginPath();
    draw.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
    draw.ellipse(-radiusX * .38, -radiusY * .12, radiusX * .62, radiusY * .72, 0, 0, Math.PI * 2);
    draw.ellipse(radiusX * .34, radiusY * .08, radiusX * .62, radiusY * .72, 0, 0, Math.PI * 2);
    draw.ellipse(0, -radiusY * .42, radiusX * .69, radiusY * .64, 0, 0, Math.PI * 2);
    draw.fill();

    draw.globalAlpha = .45;
    draw.fillStyle = bushColors[Math.min(4, tone + 1)];
    draw.beginPath();
    draw.ellipse(-radiusX * .22, -radiusY * .52, radiusX * .34, Math.max(1.5, radiusY * .16),
      -.12, 0, Math.PI * 2);
    draw.ellipse(radiusX * .3, -radiusY * .23, radiusX * .22, Math.max(1.5, radiusY * .13),
      .14, 0, Math.PI * 2);
    draw.fill();
    draw.restore();
  }

  function drawBushTexture(draw, variant) {
    const centerX = 95;
    const groundY = 138;
    const seed = hashCell(variant, variant + 1, 23);
    draw.fillStyle = "rgba(0,0,0,.48)";
    draw.beginPath();
    draw.ellipse(centerX + 2, groundY + 7, TILE_W * .47, 15, 0, 0, Math.PI * 2);
    draw.fill();

    draw.fillStyle = bushColors[0];
    draw.beginPath();
    draw.ellipse(centerX, groundY - 25, TILE_W * .58, 39, 0, 0, Math.PI * 2);
    draw.fill();
    draw.fillStyle = bushColors[1 + variant % 2];
    draw.beginPath();
    draw.ellipse(centerX - 36, groundY - 34, 40, 31, 0, 0, Math.PI * 2);
    draw.ellipse(centerX + 34, groundY - 31, 41, 32, 0, 0, Math.PI * 2);
    draw.ellipse(centerX - 13, groundY - 59, 39, 35, 0, 0, Math.PI * 2);
    draw.ellipse(centerX + 17, groundY - 57, 40, 36, 0, 0, Math.PI * 2);
    draw.fill();

    const crown = draw.createRadialGradient(centerX - 24, groundY - 82, 2,
      centerX + 5, groundY - 52, 70);
    crown.addColorStop(0, bushColors[4]);
    crown.addColorStop(.3, bushColors[3]);
    crown.addColorStop(.62, bushColors[2]);
    crown.addColorStop(1, bushColors[0]);
    draw.fillStyle = crown;
    draw.beginPath();
    draw.ellipse(centerX + 22, groundY - 58, 43, 37, 0, 0, Math.PI * 2);
    draw.ellipse(centerX - 5, groundY - 78, 35, 31, 0, 0, Math.PI * 2);
    draw.fill();

    bushClusters.forEach((cluster, index) =>
      drawBushCluster(draw, variant * 17, variant * 11, centerX, groundY, cluster, index));

    if (seed % 7 === 2) {
      draw.fillStyle = "#7e343d";
      draw.fillRect(centerX - 16, groundY - 48, 3, 3);
      draw.fillRect(centerX - 12, groundY - 50, 3, 3);
    } else if (seed % 11 === 4) {
      draw.fillStyle = "#d1c895";
      draw.fillRect(centerX + 3, groundY - 47, 3, 3);
      draw.fillRect(centerX + 1, groundY - 46, 2, 2);
    }
  }

  function initTextures() {
    for (let variant = 0; variant < 3; variant += 1) {
      const texture = document.createElement("canvas");
      texture.width = 190;
      texture.height = 170;
      const textureCtx = texture.getContext("2d");
      textureCtx.imageSmoothingEnabled = false;
      drawBushTexture(textureCtx, variant);
      bushCache.push(texture);
    }

    const lightGradient = lightSpriteCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
    for (let index = 0; index < 16; index += 1) {
      const stop = index / 15;
      const alpha = Math.pow(1 - stop, 2.3);
      lightGradient.addColorStop(stop, `rgba(255,255,255,${alpha})`);
    }
    lightSpriteCtx.fillStyle = lightGradient;
    lightSpriteCtx.fillRect(0, 0, 256, 256);

    const palette = {
      K: "#111111",
      R: "#e11d48",
      W: "#ffffff",
      B: "#1d4ed8"
    };
    spiderSpriteCtx.clearRect(0, 0, 16, 18);
    SPIDERMAN_SPRITE.forEach((row, y) => {
      Array.from(row).forEach((pixel, x) => {
        if (pixel !== ".") {
          spiderSpriteCtx.fillStyle = palette[pixel];
          spiderSpriteCtx.fillRect(x, y, 1, 1);
        }
      });
    });
  }

  function drawBush(gx, gy, centerX, centerY, time) {
    const sway = Math.sin(time * .002 + gx + gy) * 1.25;
    const variant = hashCell(gx, gy, 23) % bushCache.length;
    ctx.drawImage(bushCache[variant], centerX - 95 + sway, centerY - 138);
  }

  function drawBushConnector(centerX, centerY, time, seed) {
    const sway = Math.sin(time * .002 + seed) * 2;
    const baseY = centerY - WALL_Z + 22;
    const variant = seed % bushCache.length;
    ctx.drawImage(bushCache[variant], centerX - 55 + sway, baseY - 81, 110, 100);
  }

  function drawChest(centerX, groundY, chest, time) {
    if (chest.opened) chest.openProgress = Math.min(1, Math.max(0, (time - chest.openedAt) / 450));
    const x = centerX;
    const y = groundY;
    if (!chest.opened) {
      const pulse = .55 + (Math.sin(time * .004 + x * .02 + groundY) + 1) * .225;
      const glow = ctx.createRadialGradient(x, y - 14, 2, x, y - 14, 50);
      glow.addColorStop(0, `rgba(234,179,8,${.2 * pulse})`);
      glow.addColorStop(.45, `rgba(255,184,54,${.12 * pulse})`);
      glow.addColorStop(1, "rgba(255,173,43,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 52, y - 66, 104, 104);
    }
    ctx.fillStyle = "rgba(0,0,0,.42)";
    ctx.beginPath();
    ctx.ellipse(x, groundY + 4, 23, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    drawIsoChestBody(0, 0, chest.openProgress);
    ctx.restore();
  }

  function drawIsoChestBody(x, y, openProgress) {
    const halfW = 19;
    const depth = 10;
    const baseH = 22;
    const lidH = 10;
    const edge = "#2b1908";
    const backY = y - baseH - depth / 2;
    const sideY = y - baseH;
    const frontY = y - baseH + depth / 2;
    const leftX = x - halfW;
    const rightX = x + halfW;

    ctx.beginPath();
    ctx.moveTo(x, backY);
    ctx.lineTo(leftX, sideY);
    ctx.lineTo(leftX, y - depth / 2);
    ctx.lineTo(x, y + depth / 2);
    ctx.closePath();
    ctx.fillStyle = "#9c6932";
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, backY);
    ctx.lineTo(rightX, sideY);
    ctx.lineTo(rightX, y - depth / 2);
    ctx.lineTo(x, y + depth / 2);
    ctx.closePath();
    ctx.fillStyle = "#7c5124";
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, backY);
    ctx.lineTo(rightX, sideY);
    ctx.lineTo(x, frontY);
    ctx.lineTo(leftX, sideY);
    ctx.closePath();
    ctx.fillStyle = "#1a0f07";
    ctx.fill();

    ctx.strokeStyle = "rgba(231,181,114,.55)";
    ctx.lineWidth = 1;
    for (let row = 0; row < 3; row += 1) {
      const grainY = y - 16 + row * 5;
      ctx.beginPath();
      ctx.moveTo(leftX + 5, grainY);
      ctx.lineTo(x - 2, grainY + 3);
      ctx.moveTo(x + 2, grainY + 3);
      ctx.lineTo(rightX - 5, grainY);
      ctx.stroke();
    }

    if (openProgress > 0) {
      const glow = ctx.createRadialGradient(x, y - baseH + 1, 1, x, y - baseH + 1, 30);
      glow.addColorStop(0, `rgba(255,199,82,${.42 * openProgress})`);
      glow.addColorStop(1, "rgba(255,156,32,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(x - 31, y - baseH - 28, 62, 52);
    }

    const topBackY = backY - lidH;
    const topSideY = sideY - lidH;
    const topFrontY = frontY - lidH;
    ctx.save();
    ctx.translate(x, backY);
    ctx.rotate(-openProgress * 28 * Math.PI / 180);
    ctx.translate(-x, -backY);

    ctx.beginPath();
    ctx.moveTo(x, topBackY);
    ctx.lineTo(rightX, topSideY);
    ctx.lineTo(x, topFrontY);
    ctx.lineTo(leftX, topSideY);
    ctx.closePath();
    ctx.fillStyle = "#b57c3e";
    ctx.fill();
    ctx.strokeStyle = edge;
    ctx.lineWidth = 2;
    ctx.stroke();

    const drawLidFace = (points, color) => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      points.slice(1).forEach(point => ctx.lineTo(point[0], point[1]));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = edge;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };
    const bottomBack = [x, backY];
    const bottomRight = [rightX, sideY];
    const bottomFront = [x, frontY];
    const bottomLeft = [leftX, sideY];
    const topBack = [x, topBackY];
    const topRight = [rightX, topSideY];
    const topFront = [x, topFrontY];
    const topLeft = [leftX, topSideY];
    drawLidFace([topBack, topLeft, bottomLeft, bottomBack], "#9c6932");
    drawLidFace([topBack, topRight, bottomRight, bottomBack], "#7c5124");
    drawLidFace([topLeft, topFront, bottomFront, bottomLeft], "#9c6932");
    drawLidFace([topRight, topFront, bottomFront, bottomRight], "#7c5124");

    ctx.strokeStyle = "#e4e4e7";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 7, topFrontY + 2);
    ctx.lineTo(x, topFrontY + 5);
    ctx.lineTo(x + 7, topFrontY + 2);
    ctx.stroke();
    ctx.fillStyle = "#e4e4e7";
    ctx.fillRect(x - 3, topFrontY + 1, 6, 8);
    ctx.fillStyle = edge;
    ctx.fillRect(x - 1, topFrontY + 3, 2, 4);
    ctx.restore();
  }

  function drawPortal(centerX, groundY, time) {
    const width = 64;
    const height = 126;
    const frame = 14;
    const top = groundY - height;
    const left = centerX - width / 2;
    const innerLeft = left + frame;
    const innerWidth = width - frame * 2;
    const innerTop = top + frame;
    const innerHeight = height - frame - 8;

    ctx.save();
    const aura = ctx.createRadialGradient(centerX, top + height * .48, 4,
      centerX, top + height * .48, 78);
    aura.addColorStop(0, "rgba(168,85,247,.2)");
    aura.addColorStop(.55, "rgba(126,34,206,.1)");
    aura.addColorStop(1, "rgba(126,34,206,0)");
    ctx.fillStyle = aura;
    ctx.fillRect(centerX - 80, top - 8, 160, height + 16);

    ctx.fillStyle = "#140d1f";
    ctx.fillRect(left, top, frame, height);
    ctx.fillRect(left + width - frame, top, frame, height);
    ctx.fillRect(left, top, width, frame);
    ctx.fillRect(left, groundY - 8, width, 8);
    ctx.fillStyle = "#3b1d5e";
    for (let row = 0; row < 7; row += 1) {
      const blockY = top + row * 17;
      ctx.fillRect(left + 2, blockY, frame - 4, 11);
      ctx.fillRect(left + width - frame + 2, blockY + 6, frame - 4, 11);
    }
    for (let column = 0; column < 4; column += 1) {
      ctx.fillRect(left + column * 17 + 3, top + 2, 10, frame - 4);
      ctx.fillRect(left + column * 17 + 3, groundY - 7, 10, 5);
    }
    ctx.fillStyle = "#08050d";
    ctx.fillRect(innerLeft, innerTop, innerWidth, innerHeight);

    ctx.save();
    ctx.beginPath();
    ctx.rect(innerLeft, innerTop, innerWidth, innerHeight);
    ctx.clip();
    const vortex = ctx.createRadialGradient(centerX, innerTop + innerHeight * .48, 2,
      centerX, innerTop + innerHeight * .48, innerHeight * .72);
    vortex.addColorStop(0, "#e879f9");
    vortex.addColorStop(.36, "#a855f7");
    vortex.addColorStop(.78, "#7e22ce");
    vortex.addColorStop(1, "#260a3b");
    ctx.fillStyle = vortex;
    ctx.fillRect(innerLeft, innerTop, innerWidth, innerHeight);
    for (let wave = 0; wave < 4; wave += 1) {
      ctx.save();
      ctx.translate(centerX, innerTop + innerHeight / 2);
      ctx.rotate(time * .00045 * (wave % 2 ? -1 : 1) + wave * .7);
      ctx.strokeStyle = wave % 2 ? "rgba(232,121,249,.7)" : "rgba(126,34,206,.8)";
      ctx.lineWidth = 2 + wave % 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7 + wave * 4, 20 + wave * 7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (let i = 0; i < 12; i += 1) {
      const phase = time * .001 + i * 1.7;
      const px = centerX + Math.sin(phase) * (8 + (i % 4) * 3);
      const py = innerTop + ((time * .025 + i * 13) % innerHeight);
      ctx.globalAlpha = .45 + (Math.sin(phase * 2) + 1) * .25;
      ctx.fillStyle = i % 2 ? "#e879f9" : "#f0abfc";
      ctx.fillRect(Math.round(px), Math.round(py), 2 + i % 2, 3);
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    ctx.strokeStyle = "#3b1d5e";
    ctx.lineWidth = 2;
    ctx.strokeRect(left, top, width, height);
    ctx.restore();
  }

  function drawPortalGlow(centerX, groundY, time) {
    const pulse = .85 + Math.sin(time * .003) * .15;
    const glow = ctx.createRadialGradient(centerX, groundY - 62, 3,
      centerX, groundY - 62, 95);
    glow.addColorStop(0, `rgba(168,85,247,${.14 * pulse})`);
    glow.addColorStop(.42, `rgba(126,34,206,${.06 * pulse})`);
    glow.addColorStop(1, "rgba(126,34,206,0)");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = glow;
    ctx.fillRect(centerX - 97, groundY - 159, 194, 194);
    ctx.restore();
  }

  function drawFireflies(flyLights) {
    flyLights.forEach(fly => {
      const radius = 7 + fly.pulse * 5;
      const glow = ctx.createRadialGradient(fly.x, fly.y, 0, fly.x, fly.y, radius);
      glow.addColorStop(0, `rgba(186,187,94,${fly.pulse * .25})`);
      glow.addColorStop(1, "rgba(134,165,73,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(fly.x - radius, fly.y - radius, radius * 2, radius * 2);
      ctx.fillStyle = `rgba(201,195,111,${.35 + fly.pulse * .55})`;
      ctx.fillRect(Math.round(fly.x), Math.round(fly.y), 2, 2);
    });
  }

  function getVisualPosition(time) {
    if (!motion) return { x: player.x, y: player.y };
    const progress = Math.min(1, Math.max(0, (time - motion.startedAt) / motion.duration));
    const eased = progress * progress * (3 - 2 * progress);
    const visual = {
      x: motion.fromX + (motion.toX - motion.fromX) * eased,
      y: motion.fromY + (motion.toY - motion.fromY) * eased
    };
    if (progress === 1) motion = null;
    return visual;
  }

  function drawWorld(time, dt) {
    const visual = getVisualPosition(time);
    const focus = project(visual.x, visual.y);
    if (!camera.initialized) {
      camera.x = focus.x;
      camera.y = focus.y;
      camera.initialized = true;
    }
    const ease = 1 - Math.exp(-(dt * 1000) / 90);
    camera.x += (focus.x - camera.x) * ease;
    camera.y += (focus.y - camera.y) * ease;
    const worldOffsetX = screenWidth / 2 - camera.x;
    const worldOffsetY = screenHeight / 2 + 46 - camera.y;
    const flyLights = [];

    ctx.fillStyle = "#040608";
    ctx.fillRect(0, 0, screenWidth, screenHeight);

    for (let depth = 0; depth <= (SIDE - 1) * 2; depth += 1) {
      for (let gx = Math.max(0, depth - SIDE + 1); gx <= Math.min(SIDE - 1, depth); gx += 1) {
        const gy = depth - gx;
        const projected = project(gx, gy);
        const centerX = projected.x + worldOffsetX;
        const centerY = projected.y + worldOffsetY;
        drawFloor(gx, gy, centerX, centerY, time, flyLights);

        if (maze[gy][gx] === 1) {
          if (inView(centerX, centerY, 170)) {
            drawBush(gx, gy, centerX, centerY, time);
            if (gx + 1 < SIDE && maze[gy][gx + 1] === 1) {
              const next = project(gx + 1, gy);
              drawBushConnector((projected.x + next.x) / 2 + worldOffsetX,
                (projected.y + next.y) / 2 + worldOffsetY, time, hashCell(gx, gy, 71));
            }
            if (gy + 1 < SIDE && maze[gy + 1][gx] === 1) {
              const next = project(gx, gy + 1);
              drawBushConnector((projected.x + next.x) / 2 + worldOffsetX,
                (projected.y + next.y) / 2 + worldOffsetY, time, hashCell(gx, gy, 89));
            }
          }
        } else {
          const chest = chests.find(item => item.x === gx && item.y === gy);
          if (chest) drawChest(centerX, centerY, chest, time);
          if (gx === goal.x && gy === goal.y) drawPortal(centerX, centerY, time);
          if (!victoryTriggered && gx === player.x && gy === player.y) {
            drawPlayer(screenWidth / 2, screenHeight / 2 + 46, time);
          }
        }
      }
    }

    if (victoryTriggered) drawPlayer(screenWidth / 2, screenHeight / 2 + 46, time);
    drawFireflies(flyLights);
    if (!victoryTriggered) applyDarkness(time);
    const portalPosition = project(goal.x, goal.y);
    drawPortalGlow(portalPosition.x + worldOffsetX, portalPosition.y + worldOffsetY, time);
    drawHeartParticles();
    if (victoryTriggered) drawCelebration(time);
  }

  function inView(x, y, margin) {
    return x > -margin && x < screenWidth + margin &&
      y > -margin && y < screenHeight + margin;
  }

  function applyDarkness(time) {
    const flicker = .97 + Math.sin(time * .0021) * .025 + Math.sin(time * .0047) * .012;
    const mobile = window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
    const radius = (mobile ? 165 : 210) * flicker;
    const lightX = screenWidth / 2 + (facingLeft ? -26 : 26);
    const lightY = screenHeight / 2 - 12;
    lightCtx.globalCompositeOperation = "source-over";
    lightCtx.fillStyle = "#030508";
    lightCtx.fillRect(0, 0, 180, 100);
    lightCtx.globalCompositeOperation = "destination-out";
    const maskWidth = radius * 2 * 180 / screenWidth;
    const maskHeight = radius * 2 * 100 / screenHeight;
    const maskX = lightX * 180 / screenWidth - maskWidth / 2;
    const maskY = lightY * 100 / screenHeight - maskHeight / 2;
    lightCtx.drawImage(lightSprite, maskX, maskY, maskWidth, maskHeight);
    lightCtx.globalCompositeOperation = "source-over";
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(lightCanvas, 0, 0, screenWidth, screenHeight);
    ctx.imageSmoothingEnabled = false;

    const warm = ctx.createRadialGradient(lightX, lightY, 2, lightX, lightY, 125);
    warm.addColorStop(0, "rgba(255,145,45,.14)");
    warm.addColorStop(.38, "rgba(232,137,47,.07)");
    warm.addColorStop(1, "rgba(220,120,40,0)");
    ctx.fillStyle = warm;
    ctx.fillRect(lightX - 130, lightY - 130, 260, 260);
  }

  function drawPlayer(centerX, groundY, time) {
    const walking = time < walkingUntil;
    const phase = walking ? time / MOVE_MS * Math.PI : 0;
    const celebratoryHop = victoryTriggered ? Math.max(0, Math.sin(time * .006)) * 8 : 0;
    const bob = victoryTriggered ? -celebratoryHop : walking ? Math.sin(phase * 2) * 2.2 : 0;
    const tilt = victoryTriggered ? Math.sin(time * .006) * .08 : walking ? Math.sin(phase) * .12 : 0;
    const squash = walking ? 1 - Math.abs(Math.sin(phase)) * .035 : 1;
    const shadowY = groundY + 10;

    ctx.fillStyle = "rgba(0,0,0,.48)";
    ctx.beginPath();
    ctx.ellipse(centerX, shadowY, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(centerX, groundY - 3 + bob);
    ctx.rotate(tilt);
    ctx.scale(facingLeft ? -1 : 1, squash);
    ctx.imageSmoothingEnabled = false;
    const sprite = spiderImageReady ? spiderCanvas : spiderSpriteCanvas;
    const aspect = (spiderImg.naturalWidth && spiderImg.naturalHeight)
      ? spiderImg.naturalWidth / spiderImg.naturalHeight
      : .85;
    const drawH = 84;
    const drawW = drawH * aspect;
    ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
    if (victoryTriggered) drawBirthdayCake(ctx, time);
    else drawHandTorch(ctx, time);
    ctx.restore();
  }

  function drawHandTorch(draw, time) {
    draw.fillStyle = "#17110d";
    draw.fillRect(25, -48, 8, 22);
    draw.fillStyle = "#805129";
    draw.fillRect(27, -46, 4, 18);
    draw.fillStyle = "#ad7545";
    draw.fillRect(27, -41, 4, 3);
    draw.fillRect(27, -33, 4, 3);
    draw.fillStyle = "#9c3d20";
    draw.fillRect(24, -57, 11, 12);
    draw.fillStyle = "#ed7728";
    draw.fillRect(26, -60, 7, 13);
    draw.fillStyle = time % 240 < 120 ? "#ffd56d" : "#f7b64e";
    draw.fillRect(28, -59, 4, 8);
    draw.fillStyle = "#fff0a8";
    draw.fillRect(29, -62, 2, 5);

    if (Math.floor(time / 55) !== lastFireSpawn && !finished) {
      lastFireSpawn = Math.floor(time / 55);
      fireSparks.push({
        x: 25 + Math.random() * 9, y: -59,
        vx: (Math.random() - .5) * .55, vy: -.55 - Math.random() * .55,
        life: 9 + Math.random() * 10
      });
    }
    fireSparks = fireSparks.filter(spark => spark.life > 0);
    fireSparks.forEach(spark => {
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.life -= 1;
      draw.fillStyle = spark.life % 3 ? "#f79a42" : "#ffe48a";
      draw.fillRect(Math.round(spark.x), Math.round(spark.y), 2, 2);
    });
  }

  function drawBirthdayCake(draw, time) {
    draw.fillStyle = "#e62429";
    draw.fillRect(-10, -29, 17, 5);
    draw.fillRect(30, -29, 9, 5);
    draw.fillStyle = "#111";
    draw.fillRect(4, -30, 5, 7);
    draw.fillRect(30, -30, 6, 7);

    draw.fillStyle = "#432a24";
    draw.fillRect(4, -41, 32, 21);
    draw.fillStyle = "#f4e8d2";
    draw.fillRect(6, -40, 28, 17);
    draw.fillStyle = "#df8892";
    draw.fillRect(5, -31, 30, 5);
    draw.fillRect(8, -24, 24, 3);
    draw.fillStyle = "#fff1da";
    draw.fillRect(8, -38, 24, 3);
    draw.fillRect(10, -35, 3, 3);
    draw.fillRect(20, -35, 3, 3);
    draw.fillRect(29, -35, 3, 3);
    draw.fillStyle = "#f4cd69";
    draw.fillRect(11, -51, 3, 12);
    draw.fillRect(25, -50, 3, 11);
    draw.fillStyle = time % 240 < 120 ? "#f28a48" : "#fff0a1";
    draw.fillRect(10, -56, 5, 6);
    draw.fillRect(24, -55, 5, 6);
    draw.fillStyle = "#fff0a1";
    draw.fillRect(12, -58, 2, 4);
    draw.fillRect(26, -57, 2, 4);
  }

  function spawnHeartParticles() {
    for (let i = 0; i < 12; i += 1) {
      particles.push({
        x: screenWidth / 2, y: screenHeight / 2 - 22,
        vx: (Math.random() - .5) * 2.1, vy: -Math.random() * 2 - .5,
        life: 70 + Math.random() * 25,
        color: i % 2 ? "#f18a9a" : "#eac6c2"
      });
    }
  }

  function drawHeartParticles() {
    particles = particles.filter(particle => particle.life > 0);
    particles.forEach(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.life -= 1;
      ctx.fillStyle = particle.color;
      ctx.fillRect(Math.round(particle.x), Math.round(particle.y), 4, 4);
      ctx.fillRect(Math.round(particle.x - 3), Math.round(particle.y - 2), 3, 3);
      ctx.fillRect(Math.round(particle.x + 3), Math.round(particle.y - 2), 3, 3);
      ctx.fillRect(Math.round(particle.x), Math.round(particle.y - 3), 4, 3);
    });
  }

  function makeConfetti() {
    const palette = ["#facc15", "#f43f5e", "#22d3ee", "#e879f9", "#4ade80", "#f8fafc"];
    return {
      x: Math.random() * screenWidth,
      y: -10 - Math.random() * screenHeight,
      vx: Math.random() * 1.5 - .75,
      vy: 1 + Math.random() * 2,
      size: 3 + Math.floor(Math.random() * 4),
      color: palette[Math.floor(Math.random() * palette.length)],
      angle: Math.random() * Math.PI,
      spin: (Math.random() - .5) * .11
    };
  }

  function makeBalloon(index) {
    const palette = ["#f43f5e", "#22d3ee", "#e879f9", "#facc15", "#4ade80", "#fb923c"];
    return {
      x: 20 + Math.random() * Math.max(1, screenWidth - 40),
      y: 12 + Math.random() * Math.max(1, screenHeight - 24),
      size: 12 + Math.random() * 7,
      color: palette[index % palette.length],
      phase: Math.random() * Math.PI * 2,
      speed: .35 + Math.random() * .45
    };
  }

  function makeRocket() {
    const palette = ["#facc15", "#f43f5e", "#22d3ee", "#e879f9", "#4ade80"];
    return {
      x: 28 + Math.random() * Math.max(1, screenWidth - 56),
      y: screenHeight + 4,
      targetY: screenHeight * (.16 + Math.random() * .34),
      vx: (Math.random() - .5) * .8,
      vy: -7 - Math.random() * 2.5,
      color: palette[Math.floor(Math.random() * palette.length)],
      trail: []
    };
  }

  function burstRocket(rocket) {
    const palette = ["#facc15", "#f43f5e", "#22d3ee", "#e879f9", "#4ade80"];
    const color = rocket.color;
    const count = 34;
    for (let index = 0; index < count; index += 1) {
      const angle = Math.PI * 2 * index / count + (Math.random() - .5) * .16;
      const speed = 1.4 + Math.random() * 3.2;
      fireworks.push({
        x: rocket.x,
        y: rocket.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: .045 + Math.random() * .035,
        life: 32 + Math.random() * 22,
        maxLife: 54,
        size: 2 + Math.floor(Math.random() * 2),
        color: Math.random() < .72 ? color : palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function drawCelebration(time) {
    confetti = confetti.filter(piece => piece.y < screenHeight + 10);
    while (confetti.length < 140) confetti.push(makeConfetti());
    confetti.forEach(piece => {
      piece.x += piece.vx + Math.sin(time * .001 + piece.y) * .25;
      piece.y += piece.vy;
      piece.angle += piece.spin;
      ctx.save();
      ctx.translate(Math.round(piece.x), Math.round(piece.y));
      ctx.rotate(piece.angle);
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 1.6);
      ctx.restore();
    });
    if (time - lastRocketAt >= 600 || lastRocketAt === 0) {
      rockets.push(makeRocket());
      lastRocketAt = time;
    }

    rockets = rockets.filter(rocket => rocket.y > rocket.targetY);
    rockets.forEach(rocket => {
      rocket.trail.unshift({ x: rocket.x, y: rocket.y, alpha: 1 });
      rocket.trail = rocket.trail.slice(0, 9);
      rocket.trail.forEach((point, index) => {
        ctx.globalAlpha = 1 - index / rocket.trail.length;
        ctx.fillStyle = index < 3 ? "#fff7c2" : rocket.color;
        ctx.fillRect(Math.round(point.x), Math.round(point.y), 3, 3);
      });
      ctx.globalAlpha = 1;
      rocket.x += rocket.vx;
      rocket.y += rocket.vy;
      rocket.vy += .035;
      if (rocket.y <= rocket.targetY) burstRocket(rocket);
    });

    fireworks = fireworks.filter(spark => spark.life > 0);
    fireworks.forEach(spark => {
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.vy += spark.gravity;
      spark.vx *= .986;
      spark.life -= 1;
      ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
      ctx.fillStyle = spark.color;
      ctx.fillRect(Math.round(spark.x), Math.round(spark.y), spark.size, spark.size);
      if (spark.size > 2) {
        ctx.fillRect(Math.round(spark.x + 1), Math.round(spark.y - 1), 1, 1);
      }
    });
    ctx.globalAlpha = 1;
    balloons.forEach(balloon => {
      balloon.phase += .018;
      balloon.x += Math.sin(balloon.phase) * .22;
      balloon.y -= balloon.speed;
      if (balloon.y < -balloon.size * 2) {
        balloon.y = screenHeight + balloon.size + Math.random() * 80;
        balloon.x = 20 + Math.random() * Math.max(1, screenWidth - 40);
      }
      ctx.strokeStyle = "rgba(228,225,209,.58)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(balloon.x, balloon.y + balloon.size);
      ctx.quadraticCurveTo(balloon.x + Math.sin(balloon.phase) * 4,
        balloon.y + balloon.size + 10, balloon.x + Math.cos(balloon.phase) * 3,
        balloon.y + balloon.size + 23);
      ctx.stroke();
      ctx.fillStyle = balloon.color;
      ctx.beginPath();
      ctx.ellipse(balloon.x, balloon.y, balloon.size * .67, balloon.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.fillRect(Math.round(balloon.x - balloon.size * .27),
        Math.round(balloon.y - balloon.size * .36), 3, 5);
      ctx.fillStyle = balloon.color;
      ctx.beginPath();
      ctx.moveTo(balloon.x - 3, balloon.y + balloon.size - 1);
      ctx.lineTo(balloon.x + 3, balloon.y + balloon.size - 1);
      ctx.lineTo(balloon.x, balloon.y + balloon.size + 4);
      ctx.closePath();
      ctx.fill();
    });
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2300);
  }

  function updateHud() {
    counter.textContent = `COFRES: ${openedCount}/5`;
    objective.textContent = openedCount < CARTAS_HISTORIA.length
      ? "Encuentra los cinco recuerdos ocultos"
      : "Sigue explorando el bosque";
  }

  function beginMove(directionName, time) {
    if (motion && time - motion.startedAt >= motion.duration) motion = null;
    if (gameState !== "PLAYING" || activeModal || motion) return;
    const direction = vectors[directionName];
    if (!direction) return;
    const x = player.x + direction.x;
    const y = player.y + direction.y;
    if (!maze[y] || maze[y][x] !== 0) return;

    const step = { fromX: player.x, fromY: player.y, toX: x, toY: y, startedAt: time, duration: MOVE_MS };
    motion = step;
    window.setTimeout(() => {
      if (motion === step) motion = null;
    }, MOVE_MS);
    player = { x, y };
    facingLeft = directionName === "left" ? true : directionName === "right" ? false : facingLeft;
    walkingUntil = time + MOVE_MS;
    nextMoveAt = time + MOVE_MS;
    checkTreasure();
  }

  function checkTreasure() {
    const chest = chests.find(item => !item.opened && item.x === player.x && item.y === player.y);
    if (chest) {
      chest.opened = true;
      chest.openedAt = performance.now();
      openedCount += 1;
      updateHud();
      spawnHeartParticles();
      showLetter(chest.index);
      window.GameAudio.playTrack(window.GameAudio.tracks.cofres[chest.index], 0.45);
      return;
    }
    if (player.x === goal.x && player.y === goal.y) {
      if (openedCount === CARTAS_HISTORIA.length) {
        if (victoryTriggered) return;
        victoryTriggered = true;
        finishGame();
      } else {
        showToast("Abre los 5 cofres para cruzar el portal");
      }
    }
  }

  function showLetter(index) {
    const letter = CARTAS_HISTORIA[index];
    letterProgress.textContent = `MEMORY ${String(index + 1).padStart(2, "0")} / 05`;
    document.getElementById("letter-title").textContent = letter.titulo;
    document.getElementById("letter-message").textContent = letter.mensaje;
    letterModal.classList.remove("hidden");
    activeModal = "letter";
    document.getElementById("continue-button").focus();
  }

  function continueLetter() {
    if (activeModal !== "letter") return;
    letterModal.classList.add("hidden");
    activeModal = null;
  }

  function selectCard(index) {
    const letter = CARTAS_HISTORIA[index];
    if (!letter) return;
    cardsViewerProgress.textContent = `MEMORY ${String(index + 1).padStart(2, "0")} / 05`;
    cardsViewerTitle.textContent = letter.titulo;
    cardsViewerMessage.textContent = letter.mensaje;
    cardTabs.forEach(tab => {
      const selected = Number(tab.dataset.cardIndex) === index;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-pressed", String(selected));
    });
  }

  function openCardsViewer() {
    selectCard(0);
    cardsViewerModal.classList.remove("hidden");
    activeModal = "cards";
    cardTabs[0].focus();
  }

  function closeCardsViewer() {
    cardsViewerModal.classList.add("hidden");
    activeModal = "ending";
    document.getElementById("read-again-button").focus();
  }

  function finishGame() {
    if (finished) return;
    finished = true;
    gameState = "ENDING";
    activeModal = "ending";
    window.GameAudio.playTrack(window.GameAudio.tracks.final, 0.85);
    lastRocketAt = performance.now();
    const colors = ["#facc15", "#f43f5e", "#22d3ee", "#e879f9", "#4ade80"];
    for (let i = 0; i < 12; i += 1) {
      burstRocket({
        x: screenWidth * (.08 + .84 * (i + .5) / 12),
        y: screenHeight * (.12 + Math.random() * .32),
        color: colors[i % colors.length]
      });
    }
    confetti = [];
    for (let i = 0; i < 140; i += 1) confetti.push(makeConfetti());
    balloons = Array.from({ length: 25 }, (_, index) => makeBalloon(index));
    endingModal.classList.remove("hidden");
  }

  function resetGame() {
    endingModal.classList.add("hidden");
    cardsViewerModal.classList.add("hidden");
    letterModal.classList.add("hidden");
    welcomeModal.classList.add("hidden");
    chests.forEach(chest => {
      chest.opened = false;
      chest.openProgress = 0;
      chest.openedAt = 0;
    });
    victoryTriggered = false;
    player = { x: 1, y: 1 };
    motion = null;
    camera.initialized = false;
    openedCount = 0;
    finished = false;
    started = true;
    gameState = "PLAYING";
    activeModal = null;
    heldDirection = null;
    nextMoveAt = 0;
    walkingUntil = 0;
    facingLeft = false;
    particles = [];
    confetti = [];
    fireworks = [];
    rockets = [];
    balloons = [];
    lastRocketAt = 0;
    fireSparks = [];
    lastTime = 0;
    toast.classList.remove("visible");
    updateHud();
  }

  function frame(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    if (heldDirection && gameState === "PLAYING" && !activeModal && !motion && now >= nextMoveAt) {
      beginMove(heldDirection, now);
    }
    drawWorld(now, dt);
    window.requestAnimationFrame(frame);
  }

  document.getElementById("start-button").addEventListener("click", () => {
    started = true;
    gameState = "PLAYING";
    activeModal = null;
    welcomeModal.classList.add("hidden");
    window.GameAudio.unlockAndStart();
  });

  soundButton.addEventListener("click", () => {
    const isMuted = window.GameAudio.toggleMute();
    soundIcon.textContent = isMuted ? "♪" : "♫";
    soundButton.setAttribute("aria-label", isMuted ? "Activar sonido" : "Silenciar sonido");
  });

  document.getElementById("continue-button").addEventListener("click", continueLetter);
  document.getElementById("read-again-button").addEventListener("click", openCardsViewer);
  document.getElementById("restart-button").addEventListener("click", resetGame);
  document.getElementById("back-to-celebration-button").addEventListener("click", closeCardsViewer);
  cardTabs.forEach(tab => {
    tab.addEventListener("click", () => selectCard(Number(tab.dataset.cardIndex)));
  });

  document.addEventListener("keydown", event => {
    const direction = keys[event.key];
    if (direction) {
      event.preventDefault();
      if (!event.repeat) {
        heldDirection = direction;
        beginMove(direction, performance.now());
      }
      return;
    }
    if ((event.key === "Enter" || event.key === " ") && activeModal === "letter") {
      event.preventDefault();
      continueLetter();
    }
  });

  document.addEventListener("keyup", event => {
    if (keys[event.key] && heldDirection === keys[event.key]) heldDirection = null;
  });

  window.addEventListener("blur", () => { heldDirection = null; });

  document.querySelectorAll(".dpad").forEach(button => {
    const direction = button.dataset.direction;
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      if (button.setPointerCapture) button.setPointerCapture(event.pointerId);
      heldDirection = direction;
      beginMove(direction, performance.now());
    });
    const release = event => {
      event.preventDefault();
      if (heldDirection === direction) heldDirection = null;
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
  });

  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", resize);

  resize();
  const initial = buildMaze();
  maze = initial.map;
  chests = initial.chests;
  goal = initial.goal;
  initTextures();
  window.requestAnimationFrame(frame);
})();
