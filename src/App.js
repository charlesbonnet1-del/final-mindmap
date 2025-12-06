import React, { useState, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Html, Line, Float } from "@react-three/drei";
import * as THREE from "three";

// --- CONFIGURATION DU THÈME ---
const THEME = {
  bg: "#F9F7F1", // Beige Crème
  dark: "#2D2D2D", // Gris Chaud

  // PALETTE HIERARCHIQUE
  level0: "#FFFFFF", // Blanc (Root)
  level1: "#EA580C", // Orange Brûlé (Categories)
  level2: "#F59E0B", // Jaune Ambre (Sous-catégories)
  level3: "#44403C", // Café/Marron (Détails)

  fontStack: '"Consolas", "Monaco", "Lucida Console", "Courier New", monospace',
};

// --- DATA STRUCTURE ---
const MINDMAP = {
  id: "root",
  label: "CHARLES BONNET",
  color: THEME.level0, // BLANC
  level: 0,
  children: [
    {
      id: "growth",
      label: "GROWTH & STRATEGY",
      color: THEME.level1, // ORANGE
      level: 1,
      children: [
        {
          id: "valmonde",
          label: "Hyper-Growth (Valmonde)",
          level: 2,
          color: THEME.level2, // JAUNE
          children: [
            {
              id: "v1",
              label: "Scaling: Subs x17",
              level: 3,
              color: THEME.level3,
            }, // CAFÉ
            {
              id: "v2",
              label: "PMF: Newsletter = 5x Rev",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
        {
          id: "lagardere",
          label: "Revenue Ops (Lagardère)",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "l2",
              label: "Reporting Vivendi Board",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "l3",
              label: "Pricing Strategy",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
      ],
    },
    {
      id: "ai",
      label: "AI ENGINEERING",
      color: THEME.level1, // ORANGE
      level: 1,
      children: [
        {
          id: "arch",
          label: "AI Architecture",
          level: 2,
          color: THEME.level2, // JAUNE
          children: [
            {
              id: "aa1",
              label: "Agent Building (GPTs & Gems)",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "aa2",
              label: "RAG & Prompt Eng.",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "aa3",
              label: "Vibe Coding Apps",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
        {
          id: "certif",
          label: "Education",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "c1",
              label: "CEGOS: AI Marketing",
              level: 3,
              color: THEME.level3,
            },
            { id: "c2", label: "INSEAD: Web3", level: 3, color: THEME.level3 },
          ],
        },
      ],
    },
    {
      id: "mindset",
      label: "MINDSET & EDGE",
      color: THEME.level1, // ORANGE
      level: 1,
      children: [
        {
          id: "poker",
          label: "Ex High-Stakes Poker Pro",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "p1",
              label: "Risk Mgmt & EV",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "p2",
              label: "Uncertainty decisions",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "p3",
              label: "Competitive Mindset",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
        {
          id: "innov",
          label: "Continuous Innovation",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "i1",
              label: "Web3/AI Governance",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
      ],
    },
    {
      id: "media",
      label: "SUBSCRIPTION EXPERTISE",
      color: THEME.level1, // ORANGE
      level: 1,
      children: [
        {
          id: "sub_models",
          label: "Subscription Models",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "sm1",
              label: "Pricing: +29% (Repricing)",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "sm2",
              label: "Offer Structure Design",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
        {
          id: "paywall",
          label: "Paywall Strategy",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "pw1",
              label: "Dynamic Paywalls",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "pw2",
              label: "Freemium vs Premium",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
        {
          id: "retention",
          label: "Retention",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "ret1",
              label: "Anti-Churn Segmentation",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "ret2",
              label: "LTV Maximization",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
        {
          id: "acquisition",
          label: "Acquisition",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "acq1",
              label: "Landing Pages",
              level: 3,
              color: THEME.level3,
            },
            {
              id: "acq2",
              label: "Conversion Funnels",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
        {
          id: "ed_align",
          label: "Editorial Alignment",
          level: 2,
          color: THEME.level2,
          children: [
            {
              id: "ea1",
              label: "Journalistic constraints vs Business",
              level: 3,
              color: THEME.level3,
            },
          ],
        },
      ],
    },
  ],
};

// --- PLANET NODE ---
function PlanetNode({ data, position, onClick, isOpen, isVisible = true }) {
  const meshRef = useRef();
  const [hovered, setHover] = useState(false);

  useFrame(() => {
    if (meshRef.current) meshRef.current.rotation.y += 0.002;
  });

  if (!isVisible) return null;

  let size = 0.6;
  if (data.level === 1) size = 0.5;
  if (data.level === 2) size = 0.35;
  if (data.level === 3) size = 0.15;

  const baseColor = new THREE.Color(data.color);

  // Pour le noeud central blanc, on utilise une bordure foncée pour le contraste
  const borderColor = data.level === 0 ? THEME.dark : data.color;

  return (
    <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.2}>
      <group position={position}>
        <mesh
          ref={meshRef}
          onClick={(e) => {
            e.stopPropagation();
            onClick && onClick(data.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHover(false);
            document.body.style.cursor = "auto";
          }}
        >
          <sphereGeometry args={[size, 32, 32]} />
          <meshStandardMaterial
            color={baseColor}
            roughness={1}
            metalness={0}
            emissive={baseColor}
            emissiveIntensity={hovered || isOpen ? 0.3 : 0}
            flatShading={false}
          />
        </mesh>

        <Html
          distanceFactor={12}
          position={[0, size * 1.4, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div
            style={{
              background: THEME.bg,
              padding: data.level === 3 ? "4px 8px" : "8px 12px",
              borderRadius: "4px",
              border: `1px solid ${borderColor}`,
              color: THEME.dark,
              fontSize:
                data.level === 3 ? "11px" : data.level === 0 ? "16px" : "13px",
              fontFamily: THEME.fontStack,
              whiteSpace: "nowrap",
              fontWeight: "bold",
              boxShadow:
                hovered || isOpen
                  ? `3px 3px 0px ${borderColor}`
                  : `2px 2px 0px rgba(0,0,0,0.1)`,
              transition: "all 0.1s ease-out",
              transform: hovered || isOpen ? "translate(-1px, -1px)" : "none",
            }}
          >
            {data.label}
          </div>
        </Html>
      </group>
    </Float>
  );
}

function Branch({ start, end, color, isVisible }) {
  if (!isVisible) return null;
  return (
    <Line
      points={[start, end]}
      color={THEME.level3} // Lignes sombres
      lineWidth={1}
      transparent
      opacity={0.2}
    />
  );
}

function SolarSystem3Level() {
  const [openNodes, setOpenNodes] = useState(["root", "growth"]);

  const toggleNode = (id) => {
    setOpenNodes((prev) =>
      prev.includes(id) ? prev.filter((n) => n !== id) : [...prev, id]
    );
  };

  const layout = useMemo(() => {
    const nodes = [];
    const links = [];
    const rootPos = new THREE.Vector3(0, 0, 0);

    // LEVEL 0
    nodes.push({ ...MINDMAP, position: rootPos, isOpen: true });

    // LEVEL 1
    if (MINDMAP.children) {
      MINDMAP.children.forEach((l1, i) => {
        const radiusL1 = 5;
        const angleL1 = (i / MINDMAP.children.length) * Math.PI * 2;
        const posL1 = new THREE.Vector3(
          Math.cos(angleL1) * radiusL1,
          Math.sin(angleL1 * 2) * 0.5,
          Math.sin(angleL1) * radiusL1
        );

        nodes.push({ ...l1, position: posL1, parent: "root" });
        links.push({
          start: rootPos,
          end: posL1,
          color: l1.color,
          parentId: "root",
        });

        // LEVEL 2
        if (l1.children) {
          l1.children.forEach((l2, j) => {
            const radiusL2 = 2.5;
            const angleL2 =
              (j / l1.children.length) * Math.PI * 2 + angleL1 + Math.PI / 4;
            const posL2 = new THREE.Vector3(
              posL1.x + Math.cos(angleL2) * radiusL2,
              posL1.y + Math.sin(angleL2) * 1,
              posL1.z + Math.sin(angleL2) * radiusL2
            );

            // CORRECTION ICI : On n'écrase plus la couleur avec 'color: l1.color'
            // On laisse l'objet 'l2' utiliser sa propre propriété 'color' définie dans MINDMAP
            nodes.push({
              ...l2,
              position: posL2,
              parent: l1.id,
              // color: l1.color  <-- LIGNE SUPPRIMÉE
            });
            links.push({
              start: posL1,
              end: posL2,
              color: l1.color,
              parentId: l1.id,
            });

            // LEVEL 3
            if (l2.children) {
              l2.children.forEach((l3, k) => {
                const radiusL3 = 1.5;
                const angleL3 =
                  (k / l2.children.length) * Math.PI * 2 +
                  angleL2 +
                  Math.PI / 2;
                const posL3 = new THREE.Vector3(
                  posL2.x + Math.cos(angleL3) * radiusL3,
                  posL2.y + Math.sin(angleL3 * 3) * 0.5,
                  posL2.z + Math.sin(angleL3) * radiusL3
                );

                // CORRECTION ICI AUSSI
                nodes.push({
                  ...l3,
                  position: posL3,
                  parent: l2.id,
                  // color: l1.color <-- LIGNE SUPPRIMÉE
                });
                links.push({
                  start: posL2,
                  end: posL3,
                  color: l1.color,
                  parentId: l2.id,
                });
              });
            }
          });
        }
      });
    }
    return { nodes, links };
  }, []);

  return (
    <group>
      {layout.links.map((link, i) => (
        <Branch
          key={i}
          start={link.start}
          end={link.end}
          color={link.color}
          isVisible={openNodes.includes(link.parentId)}
        />
      ))}
      {layout.nodes.map((node) => {
        const isVisible =
          node.level === 0 || (node.parent && openNodes.includes(node.parent));
        const isOpen = openNodes.includes(node.id);
        return (
          <PlanetNode
            key={node.id}
            data={node}
            position={node.position}
            onClick={node.children ? toggleNode : null}
            isOpen={isOpen}
            isVisible={isVisible}
          />
        );
      })}
    </group>
  );
}

export default function App() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        background: THEME.bg,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* HEADER GAUCHE */}
      <div
        style={{
          position: "absolute",
          top: "0",
          left: "0",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: "12px",
          zIndex: 10,
          pointerEvents: "none",
        }}
      >
        {/* BOUTON RETOUR */}
        <a
          href="https://charlesbonnet.xyz"
          target="_top"
          style={{
            pointerEvents: "auto",
            display: "inline-block",
            textDecoration: "none",
            color: THEME.dark,
            background: "rgba(255,255,255,0.6)",
            padding: "8px 16px",
            borderRadius: "4px",
            border: `1px solid ${THEME.dark}`,
            fontFamily: THEME.fontStack,
            fontSize: "12px",
            fontWeight: "bold",
            transition: "all 0.2s",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = THEME.dark;
            e.currentTarget.style.color = THEME.bg;
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.6)";
            e.currentTarget.style.color = THEME.dark;
          }}
        >
          ← Back to Home
        </a>

        {/* TITRE & SOUS-TITRE */}
        <div style={{ color: THEME.dark, fontFamily: THEME.fontStack }}>
          <h1
            style={{
              fontSize: "24px",
              fontWeight: "800",
              margin: 0,
              letterSpacing: "-1px",
            }}
          >
            CHARLES BONNET
          </h1>
          <p
            style={{
              fontSize: "12px",
              color: THEME.level1, // Sous-titre en Orange
              margin: "4px 0 0 0",
              fontWeight: "bold",
              textTransform: "uppercase",
            }}
          >
            // Digital Brain Architecture
          </p>
        </div>
      </div>

      <Canvas camera={{ position: [0, 8, 25], fov: 45 }}>
        <color attach="background" args={[THEME.bg]} />
        <ambientLight intensity={2.5} />
        <SolarSystem3Level />
        <OrbitControls
          enableZoom={true}
          enablePan={true}
          autoRotate={true}
          autoRotateSpeed={0.5}
          maxDistance={50}
          minDistance={5}
        />
      </Canvas>
    </div>
  );
}
