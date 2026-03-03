import { useState, useRef, useEffect, useCallback } from "react";

// ==================== INTERACTIVE STARFIELD ====================
function StarField() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const starsRef = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w, h, raf;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      if (starsRef.current.length === 0) initStars();
    }

    function initStars() {
      starsRef.current = Array.from({ length: 280 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        baseR: Math.random() * 1.4 + 0.3,
        r: 0,
        baseO: Math.random() * 0.6 + 0.2,
        o: 0,
        twinkleSpeed: Math.random() * 0.02 + 0.005,
        twinkleOffset: Math.random() * Math.PI * 2,
        vx: 0,
        vy: 0,
      }));
    }

    function draw(time) {
      ctx.clearRect(0, 0, w, h);
      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      starsRef.current.forEach(s => {
        const dx = s.x - mx;
        const dy = s.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const interactRadius = 120;
        const twinkle = Math.sin(time * s.twinkleSpeed + s.twinkleOffset);

        if (dist < interactRadius) {
          const force = (1 - dist / interactRadius) * 3;
          s.vx += (dx / dist) * force * 0.3;
          s.vy += (dy / dist) * force * 0.3;
          s.r = s.baseR + (1 - dist / interactRadius) * 3;
          s.o = Math.min(1, s.baseO + (1 - dist / interactRadius) * 0.6);
        } else {
          s.r += (s.baseR - s.r) * 0.05;
          s.o += (s.baseO + twinkle * 0.15 - s.o) * 0.05;
        }

        s.vx *= 0.96;
        s.vy *= 0.96;
        s.x += s.vx;
        s.y += s.vy;

        if (s.x < 0) s.x = w;
        if (s.x > w) s.x = 0;
        if (s.y < 0) s.y = h;
        if (s.y > h) s.y = 0;

        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${s.o})`;
        ctx.fill();

        if (dist < interactRadius) {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r + 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(1 - dist / interactRadius) * 0.15})`;
          ctx.fill();
        }
      });

      if (mx > 0) {
        const nearby = starsRef.current.filter(s => {
          const d = Math.sqrt((s.x - mx) ** 2 + (s.y - my) ** 2);
          return d < 150;
        });
        for (let i = 0; i < nearby.length; i++) {
          for (let j = i + 1; j < nearby.length; j++) {
            const d = Math.sqrt((nearby[i].x - nearby[j].x) ** 2 + (nearby[i].y - nearby[j].y) ** 2);
            if (d < 100) {
              ctx.beginPath();
              ctx.moveTo(nearby[i].x, nearby[i].y);
              ctx.lineTo(nearby[j].x, nearby[j].y);
              ctx.strokeStyle = `rgba(255,255,255,${(1 - d / 100) * 0.12})`;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            }
          }
        }
      }

      raf = requestAnimationFrame(draw);
    }

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    const handleMouse = (e) => { mouseRef.current = { x: e.clientX, y: e.clientY }; };
    const handleTouch = (e) => { if (e.touches.length) mouseRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
    const handleLeave = () => { mouseRef.current = { x: -1000, y: -1000 }; };

    window.addEventListener("mousemove", handleMouse);
    window.addEventListener("touchmove", handleTouch);
    window.addEventListener("mouseleave", handleLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchmove", handleTouch);
      window.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

// ==================== HELPERS ====================
function midpoint(p1, p2) {
  return { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
}

const EMOJI_MAP = {
  ramadan: "🌙", ramandan: "🌙", moon: "🌙", love: "❤️", heart: "❤️",
  sun: "☀️", star: "⭐", fire: "🔥", hot: "🔥", water: "💧", rain: "🌧️",
  happy: "😊", sad: "😢", hello: "👋", hi: "👋", bye: "👋", yes: "✅",
  no: "❌", ok: "👍", cool: "😎", wow: "🤩", lol: "😂", cry: "😭",
  food: "🍕", eat: "🍴", drink: "🥤", coffee: "☕", tea: "🍵",
  music: "🎵", dance: "💃", sing: "🎤", play: "🎮", game: "🎮",
  sleep: "😴", dream: "💭", think: "🤔", idea: "💡", light: "💡",
  flower: "🌸", tree: "🌳", nature: "🌿", earth: "🌍", world: "🌍",
  peace: "☮️", pray: "🤲", god: "🙏", bless: "🙏", eid: "🌙",
  christmas: "🎄", birthday: "🎂", party: "🎉", celebrate: "🎊",
  cat: "🐱", dog: "🐶", bird: "🐦", fish: "🐟", butterfly: "🦋",
  rocket: "🚀", fly: "✈️", travel: "🌍", home: "🏠", car: "🚗",
  money: "💰", diamond: "💎", crown: "👑", king: "👑", queen: "👑",
  win: "🏆", book: "📚", write: "✍️", art: "🎨", paint: "🎨",
  time: "⏰", fast: "⚡", snow: "❄️", cold: "🥶", hug: "🤗",
  ghost: "👻", alien: "👽", robot: "🤖", magic: "✨", boom: "💥",
  thunder: "⚡", smile: "😊", angry: "😡", night: "🌃", rainbow: "🌈",
  pizza: "🍕", cake: "🎂", bangladesh: "🇧🇩", ramanan: "🌙",
  code: "💻", computer: "💻", phone: "📱", camera: "📸",
};

function getEmojiForText(text) {
  const lower = text.toLowerCase().trim();
  if (EMOJI_MAP[lower]) return EMOJI_MAP[lower];
  for (const [key, emoji] of Object.entries(EMOJI_MAP)) {
    if (lower.includes(key) || key.includes(lower)) return emoji;
  }
  return null;
}

async function getEmojiFromAPI(text) {
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514", max_tokens: 1000,
        messages: [{ role: "user", content: `Given the word "${text}", respond with ONLY a single emoji. Nothing else.` }]
      })
    });
    const d = await r.json();
    const e = d.content?.[0]?.text?.trim();
    return (e && e.length <= 8) ? e : "✨";
  } catch { return "✨"; }
}

async function recognizeText(canvasDataUrl) {
  try {
    const b64 = canvasDataUrl.split(",")[1];
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514", max_tokens: 1000,
        messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: "image/png", data: b64 } },
          { type: "text", text: "Read the handwritten text in this image. Respond with ONLY the word(s), nothing else. If unreadable say 'unclear'." }
        ]}]
      })
    });
    const d = await r.json();
    return d.content?.[0]?.text?.trim() || "unclear";
  } catch { return "unclear"; }
}

// ==================== MAIN APP ====================
export default function AirWrite() {
  const [screen, setScreen] = useState("home");
  const [roomCode, setRoomCode] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [penSize, setPenSize] = useState(3);
  const [recognizedText, setRecognizedText] = useState("");
  const [emoji, setEmoji] = useState("");
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [syncStatus, setSyncStatus] = useState("idle");
  const [facingMode, setFacingMode] = useState("user");

  const videoRef = useRef(null);
  const drawCanvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastPoint = useRef(null);
  const streamRef = useRef(null);
  const syncInterval = useRef(null);
  const allStrokes = useRef([]);

  const genRoom = () => {
    const c = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(c);
    return c;
  };

  const startCamera = useCallback(async (facing) => {
    try {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing || facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => { videoRef.current.play(); resizeCanvas(); };
      }
    } catch { alert("Camera access denied. Please allow camera permissions."); }
  }, [facingMode]);

  const redrawStrokes = useCallback(() => {
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, c.width, c.height);
    allStrokes.current.forEach(stroke => {
      if (stroke.points.length < 2) return;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = stroke.size;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length - 1; i++) {
        const mid = midpoint(stroke.points[i], stroke.points[i + 1]);
        ctx.quadraticCurveTo(stroke.points[i].x, stroke.points[i].y, mid.x, mid.y);
      }
      ctx.lineTo(stroke.points[stroke.points.length - 1].x, stroke.points[stroke.points.length - 1].y);
      ctx.stroke();
      ctx.shadowBlur = 0;
    });
  }, []);

  const resizeCanvas = useCallback(() => {
    const c = drawCanvasRef.current;
    if (!c) return;
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    redrawStrokes();
  }, [redrawStrokes]);

  const getPos = (e) => e.touches
    ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
    : { x: e.clientX, y: e.clientY };

  const startDraw = (e) => {
    e.preventDefault();
    isDrawing.current = true;
    const pos = getPos(e);
    lastPoint.current = pos;
    allStrokes.current.push({ points: [pos], size: penSize });
  };

  const onDraw = (e) => {
    e.preventDefault();
    if (!isDrawing.current) return;
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    const pos = getPos(e);
    const cur = allStrokes.current[allStrokes.current.length - 1];
    if (cur) cur.points.push(pos);

    if (lastPoint.current) {
      const mid = midpoint(lastPoint.current, pos);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = penSize;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 12;
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.quadraticCurveTo(lastPoint.current.x, lastPoint.current.y, mid.x, mid.y);
      ctx.stroke();
      ctx.shadowBlur = 24;
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = penSize + 6;
      ctx.beginPath();
      ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
      ctx.quadraticCurveTo(lastPoint.current.x, lastPoint.current.y, mid.x, mid.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    }
    lastPoint.current = pos;
  };

  const endDraw = () => {
    isDrawing.current = false;
    lastPoint.current = null;
    syncData();
  };

  const syncData = async () => {
    if (!roomCode) return;
    try {
      const d = allStrokes.current.map(s => ({ points: s.points.slice(-300), size: s.size }));
      await window.storage.set(`aw:${roomCode}:s`, JSON.stringify({ d, t: Date.now() }), true);
    } catch {}
  };

  const startSync = useCallback((code) => {
    if (syncInterval.current) clearInterval(syncInterval.current);
    setSyncStatus("listening");
    syncInterval.current = setInterval(async () => {
      try {
        const r = await window.storage.get(`aw:${code}:s`, true);
        if (r?.value) {
          const data = JSON.parse(r.value);
          if (data.d) { allStrokes.current = data.d; redrawStrokes(); setSyncStatus("synced"); }
        }
      } catch {}
      try {
        const r2 = await window.storage.get(`aw:${code}:r`, true);
        if (r2?.value) {
          const d = JSON.parse(r2.value);
          if (d.text) setRecognizedText(d.text);
          if (d.emoji) { setEmoji(d.emoji); setShowEmoji(true); }
        }
      } catch {}
    }, 600);
  }, [redrawStrokes]);

  const handleRecognize = async () => {
    // Offline-friendly: just ask the user what they wrote,
    // then map that text to an emoji locally.
    const text = window.prompt("What word did you write?");
    if (!text) {
      setRecognizedText("");
      setEmoji("");
      setShowEmoji(false);
      return;
    }

    setIsRecognizing(true);
    const cleaned = text.trim();
    setRecognizedText(cleaned);

    const em = getEmojiForText(cleaned) || "✨";
    setEmoji(em);
    setShowEmoji(true);

    if (roomCode && window.storage?.set) {
      try {
        await window.storage.set(
          `aw:${roomCode}:r`,
          JSON.stringify({ text: cleaned, emoji: em }),
          true
        );
      } catch {
        // ignore sync errors
      }
    }
    setIsRecognizing(false);
  };

  const clearCanvas = () => {
    const c = drawCanvasRef.current;
    if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height);
    allStrokes.current = [];
    setRecognizedText(""); setEmoji(""); setShowEmoji(false);
    syncData();
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
      if (syncInterval.current) clearInterval(syncInterval.current);
    };
  }, []);

  useEffect(() => {
    const h = () => resizeCanvas();
    window.addEventListener("resize", h);
    return () => window.removeEventListener("resize", h);
  }, [resizeCanvas]);

  const mono = "'SF Mono', 'Fira Code', 'Cascadia Code', 'Consolas', monospace";

  // ============ HOME ============
  if (screen === "home") {
    return (
      <div style={{
        minHeight: "100vh", background: "#000", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", fontFamily: mono, color: "#fff",
        padding: "24px", position: "relative", overflow: "hidden",
      }}>
        <StarField />

        <div style={{ position: "relative", zIndex: 1, textAlign: "center", maxWidth: 380, width: "100%" }}>
          <div style={{ marginBottom: "64px" }}>
            <div style={{
              fontSize: "clamp(52px, 14vw, 80px)", fontWeight: 200, letterSpacing: "-4px",
              color: "#fff", lineHeight: 1, marginBottom: "12px",
            }}>
              E.<span style={{ fontWeight: 700 }}>Mubarak</span>
            </div>
            <div style={{
              fontSize: "11px", letterSpacing: "8px", textTransform: "uppercase",
              color: "rgba(255,255,255,0.3)", fontWeight: 300,
            }}>
              write · share · celebrate
            </div>
          </div>

          <button
            onClick={() => { genRoom(); setScreen("camera"); setTimeout(() => startCamera("user"), 150); }}
            style={{
              width: "100%", padding: "16px", fontSize: "13px", fontWeight: 500,
              fontFamily: mono, letterSpacing: "3px", textTransform: "uppercase",
              background: "#fff", border: "none", color: "#000",
              borderRadius: "6px", cursor: "pointer", marginBottom: "10px",
              transition: "opacity 0.2s",
            }}
            onMouseEnter={e => e.target.style.opacity = "0.85"}
            onMouseLeave={e => e.target.style.opacity = "1"}
          >
            open camera
          </button>

          <button
            onClick={() => { genRoom(); setScreen("desktop"); }}
            style={{
              width: "100%", padding: "16px", fontSize: "13px", fontWeight: 500,
              fontFamily: mono, letterSpacing: "3px", textTransform: "uppercase",
              background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#fff",
              borderRadius: "6px", cursor: "pointer", marginBottom: "40px",
              transition: "border-color 0.2s",
            }}
            onMouseEnter={e => e.target.style.borderColor = "rgba(255,255,255,0.5)"}
            onMouseLeave={e => e.target.style.borderColor = "rgba(255,255,255,0.2)"}
          >
            desktop viewer
          </button>

          <div style={{
            display: "flex", alignItems: "center", gap: "10px",
            marginBottom: "20px", opacity: 0.25, fontSize: "10px", letterSpacing: "4px",
          }}>
            <div style={{ flex: 1, height: "1px", background: "#fff" }} />
            <span>join room</span>
            <div style={{ flex: 1, height: "1px", background: "#fff" }} />
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <input type="text" value={joinCode}
              onChange={e => setJoinCode(e.target.value.toUpperCase())}
              placeholder="——————" maxLength={6}
              style={{
                flex: 1, padding: "14px", fontSize: "20px", fontFamily: mono,
                letterSpacing: "8px", textAlign: "center",
                background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "6px", color: "#fff", outline: "none",
              }}
            />
            <button onClick={() => {
              if (joinCode.length >= 4) { setRoomCode(joinCode); setScreen("camera"); setTimeout(() => startCamera("user"), 150); }
            }} style={{
              padding: "14px 20px", fontSize: "16px", fontWeight: 600, fontFamily: mono,
              background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)",
              color: "#fff", borderRadius: "6px", cursor: "pointer",
            }}>→</button>
          </div>
        </div>
      </div>
    );
  }

  // ============ DESKTOP ============
  if (screen === "desktop") {
    return (
      <div style={{
        minHeight: "100vh", background: "#000", display: "flex",
        fontFamily: mono, color: "#fff", position: "relative", overflow: "hidden",
      }}>
        <StarField />

        <div style={{
          width: "320px", minWidth: "320px", padding: "28px 24px",
          display: "flex", flexDirection: "column", alignItems: "center",
          borderRight: "1px solid rgba(255,255,255,0.06)",
          position: "relative", zIndex: 1, overflowY: "auto",
        }}>
          <button onClick={() => { if (syncInterval.current) clearInterval(syncInterval.current); setScreen("home"); }}
            style={{ alignSelf: "flex-start", background: "none", border: "none", color: "rgba(255,255,255,0.4)",
              fontSize: "13px", cursor: "pointer", fontFamily: mono, marginBottom: "28px" }}>
            ← back
          </button>

          <div style={{ fontSize: "24px", fontWeight: 200, marginBottom: "32px", letterSpacing: "-1px" }}>
            E.<span style={{ fontWeight: 700 }}>Mubarak</span>
          </div>

          <div style={{ background: "#fff", borderRadius: "8px", padding: "12px", marginBottom: "24px" }}>
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${
                encodeURIComponent((typeof window !== "undefined" ? window.location.origin : "") + `/?room=${roomCode}`)
              }&format=svg`}
              alt="QR"
              style={{ width: "180px", height: "180px", display: "block" }}
            />
          </div>

          <div style={{ fontSize: "10px", letterSpacing: "5px", opacity: 0.3, marginBottom: "6px", textTransform: "uppercase" }}>
            room
          </div>
          <div style={{
            fontSize: "28px", fontWeight: 700, letterSpacing: "10px", marginBottom: "24px", fontFamily: mono,
          }}>{roomCode}</div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "20px" }}>
            <div style={{
              width: "6px", height: "6px", borderRadius: "50%",
              background: syncStatus === "synced" ? "#fff" : "rgba(255,255,255,0.2)",
              boxShadow: syncStatus === "synced" ? "0 0 8px #fff" : "none",
            }} />
            <span style={{
              fontSize: "11px", letterSpacing: "3px",
              color: syncStatus === "synced" ? "#fff" : "rgba(255,255,255,0.3)",
              textTransform: "uppercase",
            }}>
              {syncStatus === "synced" ? "synced" : syncStatus === "listening" ? "listening" : "idle"}
            </span>
          </div>

          <button onClick={() => startSync(roomCode)} style={{
            width: "100%", padding: "12px", fontSize: "11px", fontWeight: 600,
            fontFamily: mono, letterSpacing: "3px", textTransform: "uppercase",
            background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff", borderRadius: "6px", cursor: "pointer",
          }}>
            {syncStatus === "idle" ? "start listening" : "restart"}
          </button>

          {recognizedText && (
            <div style={{
              marginTop: "28px", padding: "18px", width: "100%", textAlign: "center",
              border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px",
            }}>
              <div style={{ fontSize: "9px", opacity: 0.3, letterSpacing: "3px", marginBottom: "10px", textTransform: "uppercase" }}>
                recognized
              </div>
              <div style={{ fontSize: "20px", fontWeight: 600 }}>
                {recognizedText}
                {showEmoji && <span style={{ fontSize: "28px", marginLeft: "8px" }}>{emoji}</span>}
              </div>
            </div>
          )}

          <div style={{
            marginTop: "auto", paddingTop: "20px",
            fontSize: "10px", opacity: 0.15, textAlign: "center", lineHeight: 1.8,
          }}>
            scan qr on your phone<br />to start drawing
          </div>
        </div>

        <div style={{ flex: 1, position: "relative", zIndex: 1, background: "rgba(255,255,255,0.01)" }}>
          <canvas ref={drawCanvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          {syncStatus !== "synced" && (
            <div style={{
              position: "absolute", inset: 0, display: "flex", alignItems: "center",
              justifyContent: "center", opacity: 0.12, fontSize: "13px", letterSpacing: "3px",
              flexDirection: "column", gap: "8px",
            }}>
              <div style={{ fontSize: "40px" }}>✦</div>
              waiting for input
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============ CAMERA ============
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000", fontFamily: mono, overflow: "hidden" }}>
      <video ref={videoRef} autoPlay playsInline muted style={{
        position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
        transform: facingMode === "user" ? "scaleX(-1)" : "none",
      }} />

      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.08)", pointerEvents: "none" }} />

      <canvas ref={drawCanvasRef}
        onMouseDown={startDraw} onMouseMove={onDraw} onMouseUp={endDraw} onMouseLeave={endDraw}
        onTouchStart={startDraw} onTouchMove={onDraw} onTouchEnd={endDraw}
        style={{
          position: "absolute", inset: 0, width: "100%", height: "100%",
          touchAction: "none", cursor: "crosshair", zIndex: 10,
        }}
      />

      {/* Top bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, padding: "14px 16px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)", zIndex: 20,
      }}>
        <button onClick={() => {
          if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
          setScreen("home");
        }} style={{
          background: "rgba(255,255,255,0.08)", border: "none", color: "#fff",
          fontSize: "16px", padding: "8px 12px", borderRadius: "6px", cursor: "pointer",
        }}>✕</button>

        <span style={{ fontSize: "10px", letterSpacing: "3px", opacity: 0.5 }}>{roomCode}</span>

        <button onClick={() => {
          const nf = facingMode === "user" ? "environment" : "user";
          setFacingMode(nf); startCamera(nf);
        }} style={{
          background: "rgba(255,255,255,0.08)", border: "none", color: "#fff",
          fontSize: "14px", padding: "8px 12px", borderRadius: "6px", cursor: "pointer",
        }}>⟳</button>
      </div>

      {/* Center controls + result */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "16px",
          zIndex: 20,
          pointerEvents: "none",
        }}
      >
        {recognizedText && (
          <div
            style={{
              padding: "10px 20px",
              background: "rgba(0,0,0,0.6)",
              borderRadius: "8px",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255,255,255,0.08)",
              textAlign: "center",
              color: "#fff",
              pointerEvents: "auto",
            }}
          >
            <span style={{ fontSize: "20px", fontWeight: 600 }}>
              {recognizedText}
            </span>
            {showEmoji && (
              <span
                style={{
                  fontSize: "28px",
                  marginLeft: "8px",
                  display: "inline-block",
                  animation: "pop 0.45s cubic-bezier(0.68,-0.55,0.265,1.55)",
                }}
              >
                {emoji}
              </span>
            )}
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            padding: "6px 16px",
            background: "rgba(0,0,0,0.4)",
            borderRadius: "20px",
            backdropFilter: "blur(10px)",
            pointerEvents: "auto",
          }}
        >
          <span style={{ fontSize: "9px", letterSpacing: "2px", opacity: 0.4 }}>
            THIN
          </span>
          <input
            type="range"
            min="2"
            max="10"
            value={penSize}
            onChange={(e) => setPenSize(Number(e.target.value))}
            style={{ width: "80px", accentColor: "#fff" }}
          />
          <span style={{ fontSize: "9px", letterSpacing: "2px", opacity: 0.4 }}>
            THICK
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            marginTop: "8px",
            pointerEvents: "auto",
          }}
        >
          <button
            onClick={clearCanvas}
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "16px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>

          <button
            onClick={handleRecognize}
            disabled={isRecognizing}
            style={{
              height: "48px",
              padding: "0 28px",
              borderRadius: "24px",
              background: isRecognizing
                ? "rgba(255,255,255,0.06)"
                : "#fff",
              border: "none",
              color: isRecognizing ? "#fff" : "#000",
              fontSize: "12px",
              fontWeight: 700,
              fontFamily: mono,
              letterSpacing: "3px",
              cursor: isRecognizing ? "wait" : "pointer",
              textTransform: "uppercase",
            }}
          >
            {isRecognizing ? "reading..." : "recognize"}
          </button>

          <button
            onClick={() => {
              allStrokes.current.pop();
              redrawStrokes();
            }}
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "14px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ↩
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pop {
          0% { transform: scale(0) rotate(-15deg); opacity: 0; }
          60% { transform: scale(1.3) rotate(4deg); }
          100% { transform: scale(1) rotate(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
}