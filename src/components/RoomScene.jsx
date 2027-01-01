import { useThree } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { useRef, useMemo, useCallback, useEffect } from "react";
import * as THREE from "three";
/* ─────────────────── Draggable wrapper ─────────────────── */
// Uses global pointermove/up on the canvas so dragging never "loses" the object

function Draggable({
  children,
  objId,
  position,
  onDragEnd,
  isWallItem,
  orbitRef,
}) {
  const groupRef = useRef();
  const isDragging = useRef(false);
  const offset = useRef(new THREE.Vector3());
  const floorPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.5),
    [],
  );
  const wallPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 0, 1), 6),
    [],
  );
  const intersection = useMemo(() => new THREE.Vector3(), []);
  const { camera, gl, raycaster, invalidate } = useThree();

  const getIntersection = useCallback(
    (clientX, clientY) => {
      const rect = gl.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(mouse, camera);
      const plane = isWallItem ? wallPlane : floorPlane;
      raycaster.ray.intersectPlane(plane, intersection);
      return intersection.clone();
    },
    [camera, gl, raycaster, floorPlane, wallPlane, isWallItem],
  );

  const onPointerDown = useCallback(
    (e) => {
      e.stopPropagation();
      if (isDragging.current) return;
      if (orbitRef?.current) orbitRef.current.enabled = false;
      isDragging.current = true;
      gl.domElement.style.cursor = "grabbing";

      const pt = getIntersection(e.clientX, e.clientY);
      const gp = groupRef.current.position;
      offset.current.set(pt.x - gp.x, 0, pt.z - gp.z);

      const onMove = (ev) => {
        if (!isDragging.current || !groupRef.current) return;
        invalidate();
        const p = getIntersection(ev.clientX, ev.clientY);
        if (isWallItem) {
          groupRef.current.position.x = THREE.MathUtils.clamp(
            p.x - offset.current.x,
            -5.5,
            5.5,
          );
        } else {
          groupRef.current.position.x = THREE.MathUtils.clamp(
            p.x - offset.current.x,
            -5.5,
            5.5,
          );
          groupRef.current.position.z = THREE.MathUtils.clamp(
            p.z - offset.current.z,
            -5.4,
            4.25,
          );
        }
      };
      const onUp = () => {
        window.removeEventListener("pointercancel", onUp);
        if (!groupRef.current) {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          return;
        }
        isDragging.current = false;
        gl.domElement.style.cursor = "grab";
        if (orbitRef?.current) orbitRef.current.enabled = true;
        const gp2 = groupRef.current.position;
        onDragEnd(objId, [gp2.x, gp2.y, gp2.z]);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    [camera, gl, getIntersection, isWallItem, objId, onDragEnd, orbitRef],
  );

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerDown={onPointerDown}
      onPointerOver={() => {
        if (!isDragging.current) gl.domElement.style.cursor = "grab";
      }}
      onPointerOut={() => {
        if (!isDragging.current) gl.domElement.style.cursor = "auto";
      }}
    >
      {children}
    </group>
  );
}

/* ─────────────────── Parametric Furniture ─────────────────── */

function SofaMesh({ color = "#A8A19A", scale = 1 }) {
  const s = scale;
  return (
    <group scale={[s, s, s]}>
      <RoundedBox
        args={[2.4, 0.4, 0.9]}
        radius={0.05}
        position={[0, 0.2, 0]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      <RoundedBox
        args={[1.1, 0.15, 0.75]}
        radius={0.04}
        position={[-0.55, 0.47, 0.03]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[1.1, 0.15, 0.75]}
        radius={0.04}
        position={[0.55, 0.47, 0.03]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.9} />
      </RoundedBox>
      <RoundedBox
        args={[2.4, 0.5, 0.15]}
        radius={0.04}
        position={[0, 0.65, -0.38]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      <RoundedBox
        args={[0.15, 0.35, 0.8]}
        radius={0.04}
        position={[-1.2, 0.45, 0.02]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      <RoundedBox
        args={[0.15, 0.35, 0.8]}
        radius={0.04}
        position={[1.2, 0.45, 0.02]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.8} />
      </RoundedBox>
      {[
        [-1.05, 0, 0.3],
        [1.05, 0, 0.3],
        [-1.05, 0, -0.3],
        [1.05, 0, -0.3],
      ].map((p, i) => (
        <mesh key={i} position={p} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.08, 8]} />
          <meshStandardMaterial
            color="#7A746C"
            roughness={0.4}
            metalness={0.1}
          />
        </mesh>
      ))}
      <mesh
        position={[-0.7, 0.65, -0.15]}
        rotation={[0.15, 0.1, -0.1]}
        castShadow
      >
        <boxGeometry args={[0.3, 0.3, 0.08]} />
        <meshStandardMaterial color="#D4CFC6" roughness={0.95} />
      </mesh>
      <mesh
        position={[0.7, 0.65, -0.15]}
        rotation={[0.15, -0.1, 0.1]}
        castShadow
      >
        <boxGeometry args={[0.3, 0.3, 0.08]} />
        <meshStandardMaterial color="#D4CFC6" roughness={0.95} />
      </mesh>
    </group>
  );
}

function TableMesh({ color = "#B5A89A", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.55, 0.55, 0.05, 32]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 0.44, 16]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.35, 0.04, 24]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}

function ChairMesh({ color = "#9A9188", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <RoundedBox
        args={[0.5, 0.06, 0.5]}
        radius={0.02}
        position={[0, 0.42, 0]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      <RoundedBox
        args={[0.5, 0.55, 0.06]}
        radius={0.02}
        position={[0, 0.7, -0.22]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.85} />
      </RoundedBox>
      {[
        [-0.2, 0, 0.18],
        [0.2, 0, 0.18],
        [-0.2, 0, -0.18],
        [0.2, 0, -0.18],
      ].map((p, i) => (
        <mesh key={i} position={[p[0], 0.21, p[2]]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.42, 8]} />
          <meshStandardMaterial
            color="#6C665E"
            roughness={0.3}
            metalness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}

function PlantMesh({ color = "#7A9A7A", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.12, 0.3, 16]} />
        <meshStandardMaterial color="#C9B8A8" roughness={0.7} />
      </mesh>
      {[
        [0, 0.55, 0, 0.18],
        [-0.1, 0.65, 0.08, 0.14],
        [0.12, 0.6, -0.05, 0.12],
        [-0.05, 0.72, -0.08, 0.1],
        [0.08, 0.5, 0.1, 0.11],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <sphereGeometry args={[r, 8, 8]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? color : "#8AAB8A"}
            roughness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function LampMesh({ color = "#E0D8D0", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 0.04, 16]} />
        <meshStandardMaterial color="#4A4A4A" roughness={0.3} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 1.06, 8]} />
        <meshStandardMaterial color="#5A5A5A" roughness={0.3} metalness={0.7} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.18, 0.28, 16, 1, true]} />
        <meshStandardMaterial
          color={color}
          roughness={0.9}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight
        position={[0, 1.0, 0]}
        intensity={0.5}
        color="#FFF8F0"
        distance={3}
      />
    </group>
  );
}

function ShelfMesh({ color = "#C0A88A", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      {[0, 0.4, 0.8, 1.2].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <boxGeometry args={[0.9, 0.04, 0.3]} />
          <meshStandardMaterial color={color} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[-0.45, 0.6, 0]} castShadow>
        <boxGeometry args={[0.03, 1.24, 0.3]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      <mesh position={[0.45, 0.6, 0]} castShadow>
        <boxGeometry args={[0.03, 1.24, 0.3]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
    </group>
  );
}

function OttomanMesh({ color = "#C9B8A8", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <sphereGeometry
          args={[0.3, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]}
        />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.3, 0.04, 16]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
    </group>
  );
}

function CabinetMesh({ color = "#A89A88", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <RoundedBox
        args={[1.0, 0.8, 0.4]}
        radius={0.02}
        position={[0, 0.42, 0]}
        castShadow
      >
        <meshStandardMaterial color={color} roughness={0.5} />
      </RoundedBox>
      {[
        [-0.08, 0.42, 0.21],
        [0.08, 0.42, 0.21],
      ].map((p, i) => (
        <mesh key={i} position={p} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.08, 8]} />
          <meshStandardMaterial
            color="#D4C0A8"
            roughness={0.3}
            metalness={0.6}
          />
        </mesh>
      ))}
    </group>
  );
}

function ArtworkMesh({ color = "#E0D8D0", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh castShadow>
        <boxGeometry args={[0.55, 0.7, 0.03]} />
        <meshStandardMaterial color="#D4C0A8" roughness={0.4} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.48, 0.63]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.05, 0.018]}>
        <circleGeometry args={[0.12, 24]} />
        <meshStandardMaterial color="#A8B5C4" roughness={0.8} />
      </mesh>
    </group>
  );
}

function DecorMesh({ color = "#D4C0A8", scale = 1 }) {
  return (
    <group scale={[scale, scale, scale]}>
      <mesh position={[0, 0.2, 0]} castShadow>
        <latheGeometry
          args={[
            [
              new THREE.Vector2(0.06, 0),
              new THREE.Vector2(0.1, 0.08),
              new THREE.Vector2(0.12, 0.18),
              new THREE.Vector2(0.08, 0.28),
              new THREE.Vector2(0.06, 0.34),
            ],
            16,
          ]}
        />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.05} />
      </mesh>
    </group>
  );
}

/* ─────────────────── Furniture Router ─────────────────── */

export const FURNITURE_COMPONENTS = {
  sofa: SofaMesh,
  table: TableMesh,
  chair: ChairMesh,
  plant: PlantMesh,
  lamp: LampMesh,
  shelf: ShelfMesh,
  ottoman: OttomanMesh,
  cabinet: CabinetMesh,
  artwork: ArtworkMesh,
  decor: DecorMesh,
};

export const FURNITURE_LABELS = {
  sofa: "🛋️ Sofa",
  table: "☕ Table",
  chair: "🪑 Chair",
  plant: "🌿 Plant",
  lamp: "💡 Lamp",
  shelf: "📚 Shelf",
  ottoman: "🧶 Ottoman",
  cabinet: "🗄️ Cabinet",
  artwork: "🖼️ Artwork",
  decor: "🏺 Decor",
};

function FurnitureObject({ type, color, scale }) {
  const Component = FURNITURE_COMPONENTS[type] || DecorMesh;
  return <Component color={color} scale={scale} />;
}

/* ─────────────────── Room Shell ─────────────────── */

function Room({ wallColor, floorColor }) {
  const floorMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({ color: floorColor, roughness: 0.85 }),
    [floorColor],
  );
  const wallMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: wallColor,
        roughness: 0.6,
        side: THREE.FrontSide,
      }),
    [wallColor],
  );
  const trimMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#E8E4DE", roughness: 0.4 }),
    [],
  );

  return (
    <group>
      {/* Floor Island */}
      <group position={[0, -1.5, -0.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={floorMat}>
          <planeGeometry args={[14, 11]} />
        </mesh>
        {/* Foundation Block */}
        <mesh position={[0, -0.201, 0]} receiveShadow>
          <boxGeometry args={[14, 0.4, 11]} />
          <meshStandardMaterial color="#D4CFC6" roughness={0.9} />
        </mesh>
      </group>

      {/* Back Wall */}
      <group position={[0, 2.25, -6]}>
        <mesh receiveShadow material={wallMat}>
          <boxGeometry args={[14, 7.5, 0.2]} />
        </mesh>
        {/* Baseboard */}
        <mesh position={[0, -3.65, 0.15]} material={trimMat}>
          <boxGeometry args={[14, 0.2, 0.1]} />
        </mesh>
      </group>

      {/* Left Wall */}
      <group position={[-7, 2.25, -0.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh receiveShadow material={wallMat}>
          <boxGeometry args={[11, 7.5, 0.2]} />
        </mesh>
        {/* Baseboard */}
        <mesh position={[0, -3.65, 0.15]} material={trimMat}>
          <boxGeometry args={[11, 0.2, 0.1]} />
        </mesh>
      </group>
    </group>
  );
}

/* ─────────────────── Scene ─────────────────── */

export function Scene({
  objects,
  wallColor,
  floorColor,
  selectedId,
  onSelectObject,
  onDragEnd,
  sceneRef,
}) {
  const orbitRef = useRef();
  const { scene } = useThree();

  useEffect(() => {
    if (sceneRef) sceneRef.current = scene;
  }, [scene, sceneRef]);

  return (
    <>
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#FFF8F0", "#C0C8D0", 0.4]} />
      <directionalLight
        position={[4, 8, 4]}
        intensity={1.4}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={30}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <directionalLight position={[-4, 6, -2]} intensity={0.4} />
      <directionalLight position={[0, 3, 8]} intensity={0.3} />

      <Room wallColor={wallColor} floorColor={floorColor} />

      {objects.map((obj) => {
        const pos = obj.position || { x: 0, y: 0, z: 0 };
        const rot = obj.rotation || { x: 0, y: 0, z: 0 };
        const isWall = obj.type === "artwork" || obj.type === "shelf";

        // Floor items: y = -1.5 (floor level). Wall items: y = 1.2, z = -5.85 (flush against back wall)
        const worldY = isWall ? 1.2 : -1.5;
        const worldZ = isWall ? -5.85 : pos.z;

        return (
          <Draggable
            key={obj.id}
            objId={obj.id}
            position={[pos.x, worldY, worldZ]}
            isWallItem={isWall}
            onDragEnd={onDragEnd}
            orbitRef={orbitRef}
          >
            <group
              onClick={(e) => {
                e.stopPropagation();
                onSelectObject(obj.id);
              }}
              rotation={[rot.x || 0, rot.y || 0, rot.z || 0]}
            >
              <FurnitureObject
                type={obj.type}
                color={(() => {
                  // If detected color is near-white (likely a detection artifact), use type defaults
                  const hex = obj.colors?.[0]?.hex || "#B5A89A";
                  const r = parseInt(hex.slice(1, 3), 16);
                  const g = parseInt(hex.slice(3, 5), 16);
                  const b = parseInt(hex.slice(5, 7), 16);
                  const brightness = (r + g + b) / 3;
                  // If too bright (>220) or too dark (<30), use a sensible default per type
                  if (
                    obj.confidence != null &&
                    (brightness > 220 || brightness < 30)
                  ) {
                    const defaults = {
                      sofa: "#A8A19A",
                      table: "#B5A89A",
                      chair: "#9A9188",
                      cabinet: "#8A7A6C",
                      lamp: "#E0D8C8",
                      plant: "#7A9A7A",
                      ottoman: "#C9B8A8",
                      shelf: "#C0A88A",
                      artwork: "#E0D8D0",
                      decor: "#D4C0A8",
                    };
                    return defaults[obj.type] || "#B5A89A";
                  }
                  return hex;
                })()}
                scale={obj.scale || 1}
              />
              {selectedId === obj.id && (
                <mesh
                  position={[0, isWall ? 0 : 0.01, isWall ? 0 : 0]}
                  rotation={isWall ? [0, 0, 0] : [-Math.PI / 2, 0, 0]}
                >
                  <ringGeometry args={[0.8, 0.95, 32]} />
                  <meshBasicMaterial
                    color="#A8A19A"
                    transparent
                    opacity={0.5}
                  />
                </mesh>
              )}
            </group>
          </Draggable>
        );
      })}

      <OrbitControls
        ref={orbitRef}
        makeDefault
        target={[0, 1.6, -0.5]}
        minPolarAngle={Math.PI / 8}
        maxPolarAngle={Math.PI / 2.1}
        minZoom={9}
        maxZoom={120}
        enablePan={true}
        panSpeed={0.8}
        rotateSpeed={0.6}
        zoomSpeed={0.8}
      />
    </>
  );
}
