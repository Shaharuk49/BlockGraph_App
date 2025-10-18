import React, { useState, useRef, useEffect } from "react";

export default function App() {
  const [boxes, setBoxes] = useState([{ id: 0, x: 80, y: 80, parent: null }]);
  const idRef = useRef(1);
  const containerRef = useRef(null);
  const draggingRef = useRef({ is: false, id: null, offsetX: 0, offsetY: 0 });

  const handleBoxMouseDown = (e, box) => {
    e.stopPropagation();

    const rect = e.currentTarget.getBoundingClientRect();
    draggingRef.current = {
      is: true,
      id: box.id,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!draggingRef.current.is) return;
    const id = draggingRef.current.id;
    const containerRect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - containerRect.left - draggingRef.current.offsetX;
    const y = e.clientY - containerRect.top - draggingRef.current.offsetY;
    setBoxes((prev) => prev.map((b) => (b.id === id ? { ...b, x, y } : b)));
    draggingRef.current.moved = true;
  };

  const handleMouseUp = () => {
    if (!draggingRef.current.is) return;
    const { id, moved } = draggingRef.current;
    draggingRef.current.is = false;

    if (!moved) {
      const newId = idRef.current++;
      setBoxes((prev) => [
        ...prev,
        {
          id: newId,
          x: prev.find((p) => p.id === id).x + 220,
          y: prev.find((p) => p.id === id).y,
          parent: id,
        },
      ]);
    }
  };

  useEffect(() => {
    const onMove = (e) => handleMouseMove(e);
    const onUp = () => handleMouseUp();
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  const getCenter = (box) => {
    const width = 120;
    const height = 80;
    return { x: box.x + width / 2, y: box.y + height / 2 };
  };

  const containerStyle = {
    width: "100vw",
    height: "100vh",
    background: "#f3f4f6",
    position: "relative",
    overflow: "hidden",
  };

  const boxStyleBase = {
    width: 120,
    height: 80,
    background: "#ec4899",
    color: "white",
    borderRadius: 12,
    boxShadow: "0 6px 12px rgba(0,0,0,0.12)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    userSelect: "none",
    cursor: "pointer",
  };

  return (
    <div ref={containerRef} style={containerStyle}>
      
      <svg
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
        }}
      >
        {boxes.map((b) =>
          b.parent != null ? (
            <line
              key={`l-${b.parent}-${b.id}`}
              x1={getCenter(boxes.find((x) => x.id === b.parent)).x}
              y1={getCenter(boxes.find((x) => x.id === b.parent)).y}
              x2={getCenter(b).x}
              y2={getCenter(b).y}
              stroke="#9ca3af"
              strokeWidth={2}
              strokeDasharray="8 6"
              strokeLinecap="round"
            />
          ) : null
        )}
      </svg>

      {boxes.map((b) => (
        <div
          key={b.id}
          onMouseDown={(e) => handleBoxMouseDown(e, b)}
          onDoubleClick={(e) => e.stopPropagation()}
          style={{
            ...boxStyleBase,
            left: b.x,
            top: b.y,
            width: boxStyleBase.width,
            height: boxStyleBase.height,
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 700 }}>{b.id}</div>
          <div style={{ marginTop: 6, fontSize: 24, lineHeight: 1 }}>+</div>
        </div>
      ))}
    </div>
  );
}
