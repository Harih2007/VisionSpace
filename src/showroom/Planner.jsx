import { useRef, useState, useLayoutEffect } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Scene, FURNITURE_COMPONENTS } from "../components/RoomScene";

function Fit() {
  const { size, camera, invalidate } = useThree();
  useLayoutEffect(() => {
    camera.zoom = Math.max(9, Math.min(size.width / 20, size.height / 18));
    camera.updateProjectionMatrix();
    invalidate();
  }, [size.width, size.height, camera, invalidate]);
  return null;
}
export default function Planner({ objects, colors, update }) {
  const [selected, select] = useState(null),
    [error, fail] = useState(false);
  const ref = useRef(null);
  const item = objects.find((o) => o.id === selected);
  function patch(id, data) {
    update({
      objects: objects.map((o) => (o.id === id ? { ...o, ...data } : o)),
    });
  }
  function add(type) {
    if (!type) return;
    const id = Date.now();
    update({
      objects: [
        ...objects,
        {
          id,
          type,
          position: { x: 0, z: 1.6 },
          rotation: { y: 0 },
          scale: 1.4,
          colors: [{ hex: colors[2] }],
        },
      ],
    });
    select(id);
  }
  async function download() {
    if (!ref.current) return;
    try {
      const { GLTFExporter } = await import(
        "three/addons/exporters/GLTFExporter.js"
      );
      const bytes = await new GLTFExporter().parseAsync(ref.current, {
        binary: true,
      });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([bytes], { type: "model/gltf-binary" }),
      );
      a.download = "VisionSpace.glb";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch {
      fail(true);
    }
  }
  return (
    <div className="planner">
      <div className="canvas">
        <Canvas
          orthographic
          camera={{ position: [12, 10, 12], zoom: 24, near: 0.1, far: 120 }}
          dpr={[1, 1.5]}
          shadows
          frameloop="demand"
          onPointerMissed={() => select(null)}
          fallback={<p>WebGL is unavailable in this browser.</p>}
        >
          <Fit />
          <Scene
            objects={objects}
            wallColor={colors[0]}
            floorColor={colors[1]}
            selectedId={selected}
            onSelectObject={select}
            sceneRef={ref}
            onDragEnd={(id, [x, , z]) => {
              patch(id, { position: { x, z } });
              select(id);
            }}
          />
        </Canvas>
      </div>
      <div className="actions">
        <select
          aria-label="Add furniture"
          value=""
          onChange={(e) => add(e.target.value)}
        >
          <option value="">＋ Add furniture</option>
          {Object.keys(FURNITURE_COMPONENTS).map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={selected ?? ""}
          aria-label="Selected piece"
          onChange={(e) =>
            select(e.target.value === "" ? null : +e.target.value)
          }
        >
          <option value="">Select piece</option>
          {objects.map((o, i) => (
            <option key={o.id} value={o.id}>
              {i + 1}. {o.type}
            </option>
          ))}
        </select>
        <button onClick={download}>Export GLB ↓</button>
      </div>
      {item ? (
        <div className="actions selected">
          {colors.map((color, i) => (
            <button
              key={i}
              className="paint"
              aria-label={"Recolor " + item.type + " " + color}
              style={{ background: color }}
              onClick={() => patch(selected, { colors: [{ hex: color }] })}
            />
          ))}
          <button
            onClick={() =>
              patch(selected, {
                rotation: { y: item.rotation.y + Math.PI / 4 },
              })
            }
          >
            Rotate
          </button>
          {[-1, 1].map((d) => (
            <button
              key={d}
              aria-label={d === 1 ? "Enlarge" : "Shrink"}
              onClick={() =>
                patch(selected, {
                  scale: Math.max(0.4, Math.min(3, item.scale + d * 0.2)),
                })
              }
            >
              {d === 1 ? "＋" : "−"}
            </button>
          ))}
          <button
            onClick={() => {
              update({ objects: objects.filter((o) => o.id !== selected) });
              select(null);
            }}
          >
            Remove
          </button>
        </div>
      ) : (
        <p>
          Drag a piece to move it. Drag empty space to orbit. This is a sample
          room with your palette.
        </p>
      )}
      {error && (
        <p role="alert">
          The room could not be exported. Try saving the board instead.
        </p>
      )}
    </div>
  );
}
