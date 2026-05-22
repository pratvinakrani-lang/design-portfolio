import React, { useRef, useState } from 'react';

export default function RoomView({ room, onHotspotClick, activeId }) {
  const containerRef = useRef(null);
  const dragRef = useRef({ dragging: false, startX: 0, startOffset: 0 });
  const [offset, setOffset] = useState(0);
  const [didDrag, setDidDrag] = useState(false);

  const handlePointerDown = (e) => {
    dragRef.current = { dragging: true, startX: e.clientX, startOffset: offset };
    setDidDrag(false);
    containerRef.current?.setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 4) setDidDrag(true);
    setOffset((dragRef.current.startOffset + dx * 0.35) % 120);
  };
  const handlePointerUp = () => { dragRef.current.dragging = false; };

  // Build room background
  const roomStyle = room.bgImage
    ? {
        backgroundImage: room.bgImage,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { background: room.bgGradient };

  return (
    <div
      ref={containerRef}
      className="room-wrap"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ cursor: dragRef.current.dragging ? "grabbing" : "grab", ...roomStyle }}
    >
      {/* Parallax overlay layers (only shown for gradient rooms) */}
      {!room.bgImage && (
        <>
          <div className="room-ceiling-layer" style={{ transform: `translateX(${offset * 0.06}px)` }} />
          <div className="room-wall-layer"    style={{ transform: `translateX(${offset * 0.14}px)` }} />
          <div className="room-floor-layer"   style={{ transform: `translateX(${offset * 0.04}px)` }} />
          <div className="room-furniture-layer" style={{ transform: `translateX(${offset * 0.22}px)` }} />
        </>
      )}
      {room.bgImage && (
        <div style={{ transform: `translateX(${offset * 0.08}px)`, position: "absolute", inset: 0,
          backgroundImage: room.bgImage, backgroundSize: "110%", backgroundPosition: `${50 - offset * 0.05}% center` }}
        />
      )}

      <div className="room-vignette" />

      {/* Drag hint */}
      <div className="drag-hint">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 8l4 4-4 4M10 8l-4 4 4 4" />
        </svg>
        Drag to look around
      </div>

      {/* Room name badge */}
      <div className="room-badge" style={{ borderColor: room.accentColor + "66", color: room.accentColor }}>
        <span className="room-badge-name">{room.name}</span>
        <span className="room-badge-area">{room.area}</span>
      </div>

      {/* Hotspots */}
      {room.hotspots.map(h => (
        <button
          key={h.id}
          className={`hotspot ${activeId === h.id ? "hotspot-active" : ""}`}
          style={{ left: `${h.x}%`, top: `${h.y}%` }}
          onClick={() => { if (!didDrag) onHotspotClick(h); }}
        >
          <span className="hotspot-ring" style={{ borderColor: room.accentColor + "88" }} />
          <span className="hotspot-dot" style={{
            background: room.accentColor,
            boxShadow: `0 0 12px ${room.accentColor}88`
          }} />
          <span className="hotspot-label" style={{
            color: room.accentColor,
            borderColor: room.accentColor + "55"
          }}>{h.label}</span>
        </button>
      ))}
    </div>
  );
}
