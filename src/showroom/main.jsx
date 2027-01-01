import { Component, lazy, Suspense, useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { rooms, initialLayout } from "./rooms";
import "./style.css";

const Planner = lazy(() => import("./Planner"));
const vaultKey = "visionspace.studio.v1";
const restore = () => {
  try {
    const items = JSON.parse(localStorage.getItem(vaultKey));
    return Array.isArray(items)
      ? items.filter(
          (item) =>
            rooms[item.index] &&
            item.colors?.length === 5 &&
            Array.isArray(item.objects),
        )
      : [];
  } catch {
    return [];
  }
};
function Arrow({ back = false }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      style={{ rotate: back ? "180deg" : "0deg" }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M3 12h17m-7-7 7 7-7 7" />
    </svg>
  );
}
function Bookmark({ full }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={full ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4Z" />
    </svg>
  );
}
class Boundary extends Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <p role="alert">
        The 3D workspace couldn’t open. Try a browser with WebGL enabled or
        return to the photo view.
      </p>
    ) : (
      this.props.children
    );
  }
}
function draft(index) {
  const room = rooms[index];
  return {
    index,
    colors: room.colors,
    objects: initialLayout(room),
    note: "",
    light: 100,
    tone: 100,
  };
}

function Studio() {
  const [board, setBoard] = useState(() => draft(0)),
    [saved, setSaved] = useState(restore);
  const [tab, mode] = useState("Photo"),
    [photo, setPhoto] = useState(""),
    [split, divide] = useState(48);
  const [message, notify] = useState(""),
    [chosen, choose] = useState(0);
  const drafts = useRef(new Map());
  const input = useRef(null),
    shelf = useRef(null),
    serial = useRef(0),
    timer = useRef(0);
  const { index, colors, objects, note, light, tone } = board,
    room = rooms[index];
  const current = saved.find((item) => item.index === index);
  const stored = current && JSON.stringify(current) === JSON.stringify(board);
  function update(changes) {
    setBoard((b) => ({ ...b, ...changes }));
  }
  function announce(value) {
    clearTimeout(timer.current);
    notify(value);
    timer.current = setTimeout(() => notify(""), 3200);
  }
  function select(i) {
    const next = (i + rooms.length) % rooms.length;
    if (next !== index) {
      drafts.current.set(index, board);
      setBoard(
        drafts.current.get(next) ??
          saved.find((s) => s.index === next) ??
          draft(next),
      );
    }
    choose(0);
  }
  function persist(rows) {
    try {
      localStorage.setItem(vaultKey, JSON.stringify(rows));
      setSaved(rows);
      return true;
    } catch {
      announce("Storage unavailable. Allow site storage to save boards.");
      return false;
    }
  }
  function save() {
    if (persist([board, ...saved.filter((s) => s.index !== index)]))
      announce(room.name + " saved on this device");
  }
  function openStudio(view) {
    mode(view);
    document.getElementById("studio").scrollIntoView();
  }
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo);
    },
    [photo],
  );
  async function load(file) {
    if (!file) return;
    if (
      !/^image\/(jpeg|png|webp|avif)$/.test(file.type) ||
      file.size > 16 * 1024 * 1024
    ) {
      announce("Choose a JPG, PNG, WebP or AVIF photo under 16 MB.");
      return;
    }
    const token = ++serial.current;
    const url = URL.createObjectURL(file),
      img = new Image();
    img.src = url;
    try {
      await img.decode();
      if (token !== serial.current) {
        URL.revokeObjectURL(url);
        return;
      }
      setPhoto(url);
      divide(48);
      mode("Compare");
    } catch {
      URL.revokeObjectURL(url);
      announce("This photo couldn’t be opened. Try another file.");
    }
  }
  const imageStyle = {
    filter: "brightness(" + light + "%) saturate(" + tone + "%)",
  };
  return (
    <>
      <header id="top">
        <a className="brand" href="#top">
          <img src="./mark.svg" alt="" />
          VisionSpace
        </a>
        <nav>
          <a href="#collection">Collection</a>
          <a href="#studio">Design studio</a>
        </nav>
        <button className="saved" onClick={() => shelf.current.showModal()}>
          <Bookmark full={saved.length > 0} /> Saved{" "}
          <small>{saved.length}</small>
        </button>
      </header>
      <main>
        <section className="cover" aria-label="Featured rooms">
          <div className="copy">
            <div className="kicker">
              <i /> Interior design studio
            </div>
            <h1>
              The room
              <br />
              <em>edit.</em>
            </h1>
            <p>
              Find a palette, compare it with your space and arrange the
              furniture in 3D.
            </p>
            <button className="primary" onClick={() => openStudio("Photo")}>
              Open studio <Arrow />
            </button>
            <a href="#collection" className="textLink">
              Browse the collection <Arrow />
            </a>
          </div>
          <div className="coverArt">
            <div className="heroPhoto">
              <img
                key={room.slug}
                fetchPriority="high"
                src={room.image}
                alt={room.name + " interior reference"}
              />
              <div className="label">Nº {room.number} / 06</div>
              <button
                aria-label={"Save " + room.name}
                className="pin"
                onClick={save}
              >
                <Bookmark full={stored} />
              </button>
              <div className="legend" aria-live="polite">
                <h2>{room.name}</h2>
                <span>{room.description}</span>
              </div>
              <div className="turn">
                <button
                  aria-label="Previous room"
                  onClick={() => select(index - 1)}
                >
                  <Arrow back />
                </button>
                <button
                  aria-label="Next room"
                  onClick={() => select(index + 1)}
                >
                  <Arrow />
                </button>
              </div>
            </div>
            <div className="strip">
              <span>Palette</span>
              {colors.map((color, i) => (
                <button
                  key={i}
                  aria-label={"Edit color " + color}
                  style={{ background: color }}
                  onClick={() => {
                    choose(i);
                    openStudio("Photo");
                  }}
                />
              ))}
              <code>{colors[chosen].toUpperCase()}</code>
            </div>
          </div>
        </section>
        <section id="collection">
          <div className="sectionHead">
            <h2>The collection</h2>
            <span>Six interiors</span>
          </div>
          <div className="gallery">
            {rooms.map((r) => (
              <button
                key={r.slug}
                aria-pressed={index === r.index}
                onClick={() => {
                  select(r.index);
                  openStudio("Photo");
                }}
              >
                <div>
                  <img loading="lazy" src={r.image} alt="" />
                  <span>{r.number}</span>
                </div>
                <strong>
                  {r.name}
                  <Arrow />
                </strong>
              </button>
            ))}
          </div>
        </section>
        <section id="studio">
          <div className="sectionHead">
            <h2>Design studio</h2>
            <button className="saved" onClick={save}>
              <Bookmark full={stored} />
              {stored ? "Saved" : current ? "Update board" : "Save board"}
            </button>
          </div>
          <div className="workbench">
            <div className="tools">
              <div className="tabs">
                {["Photo", "Compare", "3D layout"].map((v) => (
                  <button
                    key={v}
                    aria-pressed={v === tab}
                    onClick={() => mode(v)}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <select
                aria-label="Reference room"
                value={index}
                onChange={(e) => select(Number(e.target.value))}
              >
                {rooms.map((r) => (
                  <option key={r.slug} value={r.index}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            {tab === "3D layout" ? (
              <Boundary>
                <Suspense fallback={<p role="status">Opening 3D workspace…</p>}>
                  <Planner key={index} {...{ colors, objects, update }} />
                </Suspense>
              </Boundary>
            ) : (
              <div
                className="photoTools"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  load(e.dataTransfer.files[0]);
                }}
              >
                <div className="compare" style={{ "--split": split + "%" }}>
                  <img
                    src={room.image}
                    alt={room.name + " reference"}
                    style={imageStyle}
                  />
                  {tab === "Compare" && photo ? (
                    <>
                      <img className="original" src={photo} alt="Your room" />
                      <b>Your room</b>
                      <b>Reference</b>
                      <div className="handle">
                        <span>↔</span>
                      </div>
                      <input
                        aria-label="Photo comparison divider"
                        type="range"
                        min="0"
                        max="100"
                        value={split}
                        onChange={(e) => divide(+e.target.value)}
                      />
                    </>
                  ) : tab === "Compare" ? (
                    <button
                      className="primary prompt"
                      onClick={() => input.current.click()}
                    >
                      Choose a room photo <Arrow />
                    </button>
                  ) : (
                    <b>{room.name}</b>
                  )}
                </div>
                <div className="photoBar">
                  <button onClick={() => input.current.click()}>
                    {photo ? "Replace photo" : "Add your photo"} ＋
                  </button>
                  {photo && (
                    <button
                      onClick={() => {
                        setPhoto("");
                        mode("Photo");
                      }}
                    >
                      Remove photo
                    </button>
                  )}
                  <input
                    hidden
                    type="file"
                    ref={input}
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => {
                      load(e.target.files[0]);
                      e.target.value = "";
                    }}
                  />
                  <span>Photos stay in this tab.</span>
                </div>
              </div>
            )}
            <aside>
              <div className="kicker">Material palette</div>
              <h3>{room.name}</h3>
              <div className="chips">
                {colors.map((color, i) => (
                  <button
                    key={i}
                    style={{ background: color }}
                    aria-label={"Select " + color}
                    aria-pressed={chosen === i}
                    onClick={() => choose(i)}
                  />
                ))}
              </div>
              <label className="colorField">
                <input
                  type="color"
                  value={colors[chosen]}
                  onChange={(e) =>
                    update({
                      colors: colors.map((color, i) =>
                        i === chosen ? e.target.value : color,
                      ),
                    })
                  }
                />
                <code>{colors[chosen].toUpperCase()}</code>
                <span>Edit color</span>
              </label>
              <p>
                The first two swatches set the walls and floor in 3D. Select
                furniture to apply any swatch.
              </p>
              {tab !== "3D layout" && (
                <>
                  <div className="barTitle">
                    Reference image{" "}
                    <button onClick={() => update({ light: 100, tone: 100 })}>
                      Reset
                    </button>
                  </div>
                  {[
                    ["Brightness", "light", light],
                    ["Saturation", "tone", tone],
                  ].map(([label, k, value]) => (
                    <label className="slider" key={k}>
                      {label}
                      <input
                        type="range"
                        min="50"
                        max="150"
                        value={value}
                        onChange={(e) => update({ [k]: +e.target.value })}
                      />
                      {value}%
                    </label>
                  ))}
                </>
              )}
              <label className="notes">
                Design notes
                <textarea
                  maxLength="800"
                  placeholder="Materials, pieces to keep, ideas…"
                  value={note}
                  onChange={(e) => update({ note: e.target.value })}
                />
              </label>
              <p>
                Boards save this palette, layout, adjustments and notes in your
                browser. AI rendering is offline.
              </p>
            </aside>
          </div>
        </section>
      </main>
      <footer>
        <span>VisionSpace</span>
        <a href="#top">Back to top ↑</a>
      </footer>
      <dialog ref={shelf} aria-labelledby="shelfTitle">
        <div className="sectionHead">
          <h2 id="shelfTitle">Saved boards</h2>
          <button
            className="close"
            aria-label="Close saved boards"
            onClick={() => shelf.current.close()}
          >
            ×
          </button>
        </div>
        {!saved.length && (
          <p>Save a room in the studio to find it here on this device.</p>
        )}
        {saved.map((s) => (
          <div className="row" key={s.index}>
            <button
              onClick={() => {
                drafts.current.set(index, board);
                setBoard(s);
                choose(0);
                shelf.current.close();
                openStudio("Photo");
              }}
            >
              <img src={rooms[s.index].image} alt="" />
              {rooms[s.index].name}
            </button>
            <button
              onClick={() => {
                if (persist(saved.filter((item) => item !== s))) {
                  drafts.current.delete(s.index);
                  announce("Board removed");
                }
              }}
            >
              Remove
            </button>
          </div>
        ))}
        <span role="status">{message}</span>
      </dialog>
      <div className="notice" role="status">
        {message}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<Studio />);
