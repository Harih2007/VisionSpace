import { useRef, useState } from "react";
import { rooms } from "./rooms";
import "./hero.css";

export function Hero({
  room,
  select,
  openStudio,
  colors,
  choose,
  chosen,
  save,
  stored,
  Arrow,
  Bookmark,
}) {
  const [compare, setCompare] = useState(false);
  const [swatches, togglePalette] = useState(false);
  const [offset, slide] = useState(50);
  const [peek, preview] = useState(null);
  const finger = useRef();
  const other = rooms[(room.index + 1) % rooms.length];
  function finish(e) {
    if (!finger.current) return;
    const dx = e.clientX - finger.current.x,
      dy = e.clientY - finger.current.y;
    finger.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(dy))
      select(room.index - Math.sign(dx));
  }
  return (
    <section className="editorial" aria-label="Featured interiors">
      <div
        className="spread"
        data-compare={compare}
        style={{ "--divide": offset + "%" }}
        onPointerDown={(e) => {
          if (
            compare ||
            e.pointerType === "mouse" ||
            !e.isPrimary ||
            e.target.closest("button,input,a")
          )
            return;
          finger.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={finish}
        onPointerCancel={() => (finger.current = null)}
      >
        {rooms.map((r) => (
          <img
            key={r.slug}
            className="roomArt"
            alt={r.name + " interior"}
            data-current={r.index === room.index}
            aria-hidden={r.index !== room.index}
            fetchPriority={r.index === room.index ? "high" : "low"}
            src={r.image}
            draggable="false"
          />
        ))}
        {compare && (
          <div className="splitView">
            <img
              className="roomArt"
              alt={other.name + " interior"}
              src={other.image}
            />
            <div className="divider">
              <span>
                <Arrow back />
                <Arrow />
              </span>
            </div>
            <input
              aria-label={"Compare " + room.name + " with " + other.name}
              type="range"
              min="0"
              max="100"
              value={offset}
              onChange={(e) => slide(+e.target.value)}
            />
            <div className="roomLabels">
              <span>{room.name}</span>
              <span>{other.name}</span>
            </div>
          </div>
        )}
        <div className="mast">
          <button
            className="glass paletteTrigger"
            aria-label="Material palette"
            aria-expanded={swatches}
            hidden={compare}
            onClick={() => togglePalette(!swatches)}
          >
            <span
              style={{
                background: "linear-gradient(120deg," + colors.join(",") + ")",
              }}
            />
          </button>
          <div className="issue">
            <i /> Interior design studio
          </div>
          <div className="topTools">
            <button
              className="glass"
              aria-pressed={compare}
              onClick={() => {
                togglePalette(false);
                setCompare(!compare);
                slide(50);
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.7"
                fill="none"
              >
                <path d="M12 2v20M9 5H3v14h6M15 5h6v14h-6" />
              </svg>
              {compare ? "Close comparison" : "Compare rooms"}
            </button>
            <button
              className="glass mark"
              aria-label={"Save " + room.name + " board"}
              onClick={save}
            >
              <Bookmark full={stored} />
            </button>
          </div>
        </div>
        <div className="headline" inert={compare}>
          <h1>
            The room <em>edit.</em>
          </h1>
          <p>Explore interior palettes and arrange your own space in 3D.</p>
          <div className="coverLinks">
            <button className="primary" onClick={() => openStudio("Photo")}>
              Open studio <Arrow />
            </button>
            <button
              className="planLink"
              onClick={() => openStudio("3D layout")}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.45"
                fill="none"
              >
                <path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5" />
              </svg>{" "}
              3D planner
            </button>
          </div>
        </div>
        <div data-open={swatches} className="sampleBook" inert={compare}>
          <div className="samplePaper">
            <div className="notation">
              <span>Palette {room.number}</span>
              <code>{colors[peek ?? chosen].toUpperCase()}</code>
            </div>
            <div className="samples" onPointerLeave={() => preview(null)}>
              {colors.map((c, i) => (
                <button
                  key={i}
                  aria-label={"Edit " + c + " in the studio"}
                  style={{ backgroundColor: c }}
                  onFocus={() => preview(i)}
                  onBlur={() => preview(null)}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") preview(i);
                  }}
                  onClick={() => {
                    togglePalette(false);
                    choose(i);
                    openStudio("Photo");
                  }}
                />
              ))}
            </div>
            <button
              className="useColors"
              onClick={() => {
                togglePalette(false);
                openStudio("3D layout");
              }}
            >
              Try this palette <Arrow />
            </button>
          </div>
        </div>
      </div>
      <div className="film">
        <div className="frameInfo" aria-live="polite">
          <span>
            {room.number} <i>/</i> 06
          </span>
          <h2 key={room.name}>{room.name}</h2>
        </div>
        <div className="reel">
          {rooms.map((r) => (
            <button
              key={r.slug}
              aria-label={"Show " + r.name}
              aria-pressed={r.index === room.index}
              onClick={() => select(r.index)}
            >
              <img alt="" src={r.image} decoding="async" />
            </button>
          ))}
        </div>
        <div className="turnPage">
          <button
            aria-label="Previous room"
            onClick={() => select(room.index - 1)}
          >
            <Arrow back />
          </button>
          <button aria-label="Next room" onClick={() => select(room.index + 1)}>
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
