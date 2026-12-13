import React, { useEffect, useState } from "react";

export default function Game() {
  const [enemies, setEnemies] = useState([]);
  const [running, setRunning] = useState(true);
  const [hp, setHp] = useState(100);
  const [score, setScore] = useState(0);

  const center = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };

  //Spawn enemies
  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => spawnEnemy(), 2000);
    return () => clearInterval(interval);
  }, [running]);

  function spawnEnemy() {
    const id = crypto.randomUUID();

    const typePool = ["normal", "fast", "tank"];
    const type = typePool[Math.floor(Math.random() * typePool.length)];

    let x, y;
    const side = Math.floor(Math.random() * 4);

    if (side === 0) {
      x = Math.random() * window.innerWidth;
      y = 0;
    } else if (side === 1) {
      x = Math.random() * window.innerWidth;
      y = window.innerHeight;
    } else if (side === 2) {
      x = 0;
      y = Math.random() * window.innerHeight;
    } else {
      x = window.innerWidth;
      y = Math.random() * window.innerHeight;
    }

    setEnemies((prev) => [
      ...prev,
      {
        id,
        x,
        y,
        hp: type === "tank" ? 3 : 1,
        type,
      },
    ]);
  }

  //Enemy movement
  useEffect(() => {
    if (!running) return;

    const interval = setInterval(() => {
      setEnemies((prev) =>
        prev
          .map((enemy) => {
            const dx = center.x - enemy.x;
            const dy = center.y - enemy.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            const speed =
              enemy.type === "fast" ? 1.5 : enemy.type === "tank" ? 0.5 : 1.0;

            const newX = enemy.x + (dx / dist) * speed;
            const newY = enemy.y + (dy / dist) * speed;

            if (dist < 40) {
              setHp((h) => h - 1);
              return null;
            }

            return { ...enemy, x: newX, y: newY };
          })
          .filter(Boolean)
      );
    }, 20);

    return () => clearInterval(interval);
  }, [running]);

  //Game Over screen
  useEffect(() => {
    if (hp <= 0) {
      setRunning(false);
    }
  }, [hp]);

  //Function to attack enemies
  function hitEnemy(id) {
    setEnemies((prev) =>
      prev
        .map((e) => {
          if (e.id === id) {
            const newHp = e.hp - 1;
            if (newHp <= 0) {
              setScore((s) => s +
                (e.type === "tank" ? 10 : e.type === "fast" ? 8 : 5));
              return null;
            }
            return { ...e, hp: newHp };
          }
          return e;
        })
        .filter(Boolean)
    );
  }

  // Restart
  function restartGame() {
    setEnemies([]);
    setHp(5);
    setScore(0);
    setRunning(true);
  }

  return (
    <div className="relative w-screen h-screen">
      {/* Player */}
      <img src="public/earth2.jpeg" className="absolute left-1/2 top-1/2 
                      -translate-x-5 -translate-y-5 
                      ">
      </img>

      {/* Enemies */}
      {enemies.map((enemy) => (
        <div
          key={enemy.id}
          onClick={() => hitEnemy(enemy.id)}
          className={`
            absolute rounded-full cursor-pointer 
            ${enemy.type === "normal" ? "bg-red-500 w-6 h-6" : ""}
            ${enemy.type === "fast" ? "bg-green-300 w-5 h-5" : ""}
            ${enemy.type === "tank" ? "bg-purple-600 w-8 h-8 border-2 border-purple-300" : ""}
          `}
          style={{
            left: enemy.x + "px",
            top: enemy.y + "px",
            transition: "left 0.02s linear, top 0.02s linear",
          }}
        ></div>
      ))}

      {/* HUD */}
      <div className="absolute top-4 left-4 text-white text-xl space-y-3">
        <p>💕 HP: {hp}</p>
        <p>✨ Score: {score}</p>
      </div>

      {/* Game Over */}
      {!running && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70">
          <div className="text-center text-white">
            <h1 className="text-4xl mb-4 font-bold">Game Over</h1>
            <button
              onClick={restartGame}
              className="px-6 py-3 bg-blue-500 rounded-lg text-xl hover:bg-blue-600 transition"
            >
              Restart
            </button>
          </div>
        </div>
      )}
    </div>
  );
}