import { Suspense, useMemo, useRef, useEffect, type MutableRefObject } from 'react'
import { useThree, useFrame, useLoader } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { EffectComposer, Vignette, SMAA } from '@react-three/postprocessing'
import * as THREE from 'three'
import Env from './Env'
import {
  upgradeClayClothMaterial,
  upgradeClaySkinMaterial,
  upgradeCorneaMaterial,
  upgradeHairCardMaterial,
  upgradeKnitMaterial,
  upgradeSkinMaterial,
  upgradeTearlineMaterial,
} from './photorealMaterials'
import { FOCUS_POINTS, FRAMES_PER_NODE } from '../data/focusPoints'
import { useStore } from '../store'
import { finaleProgressMetrics } from '../utils/scrollGlide'

const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`
useGLTF.preload(`${import.meta.env.BASE_URL}models/me.glb`, DRACO_PATH)

const POINTS = FOCUS_POINTS as readonly string[]
const M = POINTS.length
const RESUME_FRAMES = M * FRAMES_PER_NODE
const WORKS_ENTRANCE = 50
const FPS = 24
const NODE_LINE = 0.2

// Telephoto-Calibrated Leica Darkroom Studio chapter grading:
// Calibrated to the portrait camera's actual 22.9° FOV so real chiaroscuro light pools,
// diagonal softbox atmosphere, and deep velvet obsidian edges (#040407) all live inside the frame.
const CHAPTER_MOODS = [
  { edge: '#040407', key: '#281d29', warm: '#6a402e', cool: '#152544', accent: '#f0a888', rim: '#eed4c0' }, // Hero (-1) & Finale
  { edge: '#040408', key: '#1e2438', warm: '#6e3d28', cool: '#152d54', accent: '#7aa7f0', rim: '#ebd0bc' }, // 0: Iluvatar / vLLM
  { edge: '#030508', key: '#162736', warm: '#603e26', cool: '#10384e', accent: '#6ec4dc', rim: '#e4ceb8' }, // 1: Traffic VLM
  { edge: '#040409', key: '#231d3d', warm: '#682c42', cool: '#1c2459', accent: '#b79cf0', rim: '#e8c4b4' }, // 2: Photonics / Optics
  { edge: '#050407', key: '#2a2220', warm: '#6e4e2e', cool: '#17233b', accent: '#d9bc8c', rim: '#f0d7be' }, // 3: Education / Shanghai
  { edge: '#050407', key: '#2b1e23', warm: '#723626', cool: '#16223b', accent: '#e88b6e', rim: '#ecc6b2' }, // 4: Open-source Systems
  { edge: '#040407', key: '#18141f', warm: '#3d251d', cool: '#101829', accent: '#d8b49c', rim: '#dec4b0' }, // 5: Works Gallery
]

function moodForChapter(chapter: number) {
  const idx = THREE.MathUtils.clamp(chapter + 1, 0, CHAPTER_MOODS.length - 1)
  return CHAPTER_MOODS[idx]
}

// Telephoto-Calibrated Cinematic Darkroom Cyclorama (Zero Lines, Pure Light & Atmosphere)
// Uses camera-space angular projection matched to the 22.9° portrait lens so dramatic chiaroscuro
// falloff, a silky upper-left volumetric softbox light shaft, cool midnight counter-depth, and
// subtle world-space Oliphant painted canvas mottling frame the bust inside deep obsidian velvet.
function StudioCyclorama({ moodIdxRef }: { moodIdxRef: MutableRefObject<number> }) {
  const uniforms = useMemo(
    () => ({
      uEdge: { value: new THREE.Color('#040407') },
      uKey: { value: new THREE.Color('#281d29') },
      uWarm: { value: new THREE.Color('#6a402e') },
      uCool: { value: new THREE.Color('#152544') },
      uTime: { value: 0 },
    }),
    []
  )

  const targetEdge = useMemo(() => new THREE.Color(), [])
  const targetKey = useMemo(() => new THREE.Color(), [])
  const targetWarm = useMemo(() => new THREE.Color(), [])
  const targetCool = useMemo(() => new THREE.Color(), [])

  useFrame(({ clock }, dt) => {
    const mood = moodForChapter(moodIdxRef.current)
    targetEdge.set(mood.edge)
    targetKey.set(mood.key)
    targetWarm.set(mood.warm)
    targetCool.set(mood.cool)
    const k = 1 - Math.exp(-dt * 2.2)
    uniforms.uEdge.value.lerp(targetEdge, k)
    uniforms.uKey.value.lerp(targetKey, k)
    uniforms.uWarm.value.lerp(targetWarm, k)
    uniforms.uCool.value.lerp(targetCool, k)
    uniforms.uTime.value = clock.elapsedTime
  })

  return (
    <mesh scale={100}>
      <sphereGeometry args={[1, 56, 40]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec3 vWorldDir;
          varying vec3 vViewDir;
          void main() {
            vWorldDir = normalize(position);
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vViewDir = normalize(mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uEdge;
          uniform vec3 uKey;
          uniform vec3 uWarm;
          uniform vec3 uCool;
          uniform float uTime;
          varying vec3 vWorldDir;
          varying vec3 vViewDir;

          // Interleaved gradient noise (Jimenez 2014) for band-free 8-bit tonal dithering
          float ign(vec2 p) {
            vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
            return fract(magic.z * fract(dot(p, magic.xy)));
          }

          float hash21(vec2 p) {
            p = fract(p * vec2(123.34, 456.21));
            p += dot(p, p + 45.32);
            return fract(p.x * p.y);
          }

          float vnoise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            float a = hash21(i);
            float b = hash21(i + vec2(1.0, 0.0));
            float c = hash21(i + vec2(0.0, 1.0));
            float d = hash21(i + vec2(1.0, 1.0));
            return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
            for (int i = 0; i < 3; i++) {
              v += a * vnoise(p);
              p = rot * p * 2.02;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 vd = normalize(vViewDir);
            vec3 wd = normalize(vWorldDir);

            // Normalized screen-plane angular coordinates calibrated to the 22.9° telephoto portrait lens
            // At 16:10 desktop: uv.x ∈ [-1, +1] (~±18°), uv.y ∈ [-1, +1] (~±11.4°)
            float vz = max(0.25, -vd.z);
            vec2 uv = vec2((vd.x / vz) / 0.32, (vd.y / vz) / 0.205);

            // Subtle world-anchored Oliphant painted canvas mottling & drifting darkroom haze
            vec2 worldUv = vec2(atan(wd.x, -wd.z) * 2.6, wd.y * 3.8);
            float canvasWash = fbm(worldUv * 1.35 + vec2(0.8, -0.3)) - 0.5;
            float hazeDrift = fbm(worldUv * 1.1 + vec2(uTime * 0.012, -uTime * 0.008)) - 0.5;
            float organicMod = 1.0 + canvasWash * 0.22 + hazeDrift * 0.14;
            float breath = 0.96 + 0.04 * sin(uTime * 0.28);

            // Start from pure deep velvet obsidian (#040407) so corners merge invisibly with header & footer
            vec3 col = uEdge;

            // 1) Sculpted photographic portrait backlight pool behind the bust (true radial chiaroscuro falloff)
            vec2 pCenter = (uv - vec2(-0.02, 0.14)) * vec2(1.08, 1.18);
            float haloCore = exp(-dot(pCenter, pCenter) * 2.35);
            float haloSoft = exp(-dot(pCenter, pCenter) * 0.92);
            col += uKey * (0.62 * haloSoft * organicMod);
            col += mix(uKey, uWarm, 0.58) * (0.44 * haloCore) * breath;

            // 2) Silky diagonal volumetric studio key-light shaft sweeping from upper-left
            vec2 beamP = uv - vec2(-0.36, 0.42);
            // Diagonal axis angled ~34° down-right
            float perp = beamP.x * 0.56 + beamP.y * 0.83;
            float along = beamP.x * 0.83 - beamP.y * 0.56;
            float shaftCore = exp(-perp * perp * 3.4) * exp(-along * along * 0.95);
            float shaftFeather = exp(-perp * perp * 1.25) * smoothstep(-1.15, 0.15, -along) * smoothstep(1.35, -0.25, along);
            col += uWarm * (0.42 * shaftCore + 0.22 * shaftFeather) * organicMod * breath;

            // 3) Deep midnight-indigo cool atmospheric counter-fill on the right / lower-right
            vec2 pCool = (uv - vec2(0.52, -0.10)) * vec2(1.05, 1.25);
            float coolPool = exp(-dot(pCool, pCool) * 1.35);
            col += uCool * (0.68 * coolPool * organicMod);

            // 4) Whisper-soft studio backlight glow right behind head & shoulders silhouette for 3D lift
            vec2 pRim = (uv - vec2(0.0, 0.18)) * vec2(1.75, 1.45);
            float rimLift = exp(-dot(pRim, pRim) * 2.2);
            col += mix(uWarm, vec3(0.98, 0.82, 0.68), 0.26) * (0.20 * rimLift) * breath;

            // 5) Grounded lower darkroom floor falloff so Hero & Finale bottom typography sits on velvet obsidian
            float bottomDark = smoothstep(-1.05, -0.32, uv.y);
            float topDark = smoothstep(1.18, 0.42, uv.y);
            float sideDark = smoothstep(1.32, 0.48, abs(uv.x));
            col = mix(uEdge, col, (0.38 + 0.62 * bottomDark) * (0.48 + 0.52 * topDark) * (0.42 + 0.58 * sideDark));

            // Triangular screen-space dithering completely eliminates 8-bit gradient banding
            float n1 = ign(gl_FragCoord.xy);
            float n2 = ign(gl_FragCoord.xy + vec2(17.0, 31.0));
            col += (n1 + n2 - 1.0) * (1.25 / 255.0);

            gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
          }
        `}
      />
    </mesh>
  )
}

// Quiet darkroom air motes drifting gently through the studio key beam
function AtmosphericMotes({ moodIdxRef }: { moodIdxRef: MutableRefObject<number> }) {
  const count = 68
  const pointsRef = useRef<THREE.Points>(null)

  const { positions, seeds, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const sd = new Float32Array(count)
    const sz = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const a = Math.sin(i * 12.9898 + 1.2) * 43758.5453
      const b = Math.sin(i * 78.233 + 3.4) * 43758.5453
      const c = Math.sin(i * 39.425 + 5.6) * 43758.5453
      const rx = a - Math.floor(a)
      const ry = b - Math.floor(b)
      const rz = c - Math.floor(c)
      pos[i * 3] = (rx - 0.5) * 7.2
      pos[i * 3 + 1] = (ry - 0.36) * 4.8 + 1.05
      pos[i * 3 + 2] = (rz - 0.56) * 5.6 - 1.1
      sd[i] = rx * Math.PI * 2
      sz[i] = i % 6 === 0 ? 1.55 : 0.72 + ry * 0.48
    }
    return { positions: pos, seeds: sd, sizes: sz }
  }, [])

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#f3ede2') },
      uColorB: { value: new THREE.Color('#f0a888') },
    }),
    []
  )
  const targetAccent = useMemo(() => new THREE.Color(), [])

  useFrame(({ clock }, dt) => {
    uniforms.uTime.value = clock.elapsedTime
    const mood = moodForChapter(moodIdxRef.current)
    targetAccent.set(mood.accent)
    uniforms.uColorB.value.lerp(targetAccent, 1 - Math.exp(-dt * 2.0))
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.elapsedTime * 0.009
    }
  })

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          attribute float aSeed;
          attribute float aSize;
          uniform float uTime;
          varying float vAlpha;
          varying float vMix;
          varying float vBokeh;
          void main() {
            vec3 p = position;
            p.y += sin(uTime * 0.22 + aSeed) * 0.14;
            p.x += cos(uTime * 0.16 + aSeed * 1.7) * 0.09;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            float dist = max(1.0, -mv.z);
            gl_PointSize = clamp((24.0 * aSize) / dist, 1.5, 9.5);
            vBokeh = step(1.3, aSize);
            float baseA = mix(0.18, 0.09, vBokeh);
            vAlpha = (baseA + baseA * 0.60 * sin(uTime * 0.50 + aSeed * 2.3)) * smoothstep(10.0, 2.2, dist);
            vMix = fract(aSeed * 3.17);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying float vAlpha;
          varying float vMix;
          varying float vBokeh;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float pinpoint = smoothstep(0.5, 0.05, d);
            float bokehDisc = smoothstep(0.5, 0.28, d) * 0.85;
            float shape = mix(pinpoint, bokehDisc, vBokeh);
            vec3 col = mix(uColorA, uColorB, vMix);
            gl_FragColor = vec4(col, shape * vAlpha);
          }
        `}
      />
    </points>
  )
}

// Sculptural Obsidian Studio Three-Point Lighting
function Lights({ moodIdxRef }: { moodIdxRef: MutableRefObject<number> }) {
  const keyLightRef = useRef<THREE.DirectionalLight>(null)
  const keyTarget = useMemo(() => new THREE.Object3D(), [])
  const rimRef = useRef<THREE.DirectionalLight>(null)
  const targetRim = useMemo(() => new THREE.Color('#f27858'), [])

  useEffect(() => {
    const light = keyLightRef.current
    if (!light) return
    keyTarget.position.set(0, 1.15, -0.7)
    keyTarget.updateMatrixWorld()
    light.target = keyTarget
    light.shadow.camera.left = -2.2
    light.shadow.camera.right = 2.2
    light.shadow.camera.top = 2.2
    light.shadow.camera.bottom = -2.2
    light.shadow.camera.near = 2.5
    light.shadow.camera.far = 15.0
    light.shadow.camera.updateProjectionMatrix()
    light.shadow.bias = -0.0002
    light.shadow.normalBias = 0.014
    light.shadow.radius = 4.5
    light.shadow.blurSamples = 16
    light.shadow.intensity = 0.44
    light.shadow.needsUpdate = true
  }, [keyTarget])

  useFrame((_, dt) => {
    if (!rimRef.current) return
    const mood = moodForChapter(moodIdxRef.current)
    targetRim.set(mood.rim)
    rimRef.current.color.lerp(targetRim, 1 - Math.exp(-dt * 2.4))
  })

  return (
    <>
      <primitive object={keyTarget} />
      <Env
        intensity={0.34}
        rotationX={0}
        rotationY={28}
        rotationZ={0}
        asBackground={false}
        bgIntensity={0.2}
        bgBlur={0}
      />
      {/* Soft obsidian-studio ambient balance */}
      <hemisphereLight args={['#e6dfd8', '#1e1924', 0.84]} />
      {/* Broad softbox warm-neutral photographic studio key light (Concept B satin modeling) */}
      <directionalLight
        ref={keyLightRef}
        position={[3.6, 4.3, 6.2]}
        intensity={1.98}
        color="#ffeedd"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
        shadow-normalBias={0.014}
        shadow-radius={4.5}
      />
      {/* Balanced cool optical fill so both cheeks & stickers stay tack-sharp */}
      <directionalLight position={[-4.5, 3.0, 4.2]} intensity={1.14} color="#d8e0ee" />
      {/* Sculptural rim light carving the clay man bun & hair grooves crisply during Hero & 330° Works spin */}
      <directionalLight
        ref={rimRef}
        position={[-4.0, 4.0, -4.4]}
        intensity={1.38}
        color="#ecd0bc"
      />
      {/* Balanced opposite back-edge separation light for rear hair & dark charcoal clay sleeves */}
      <directionalLight position={[4.2, 2.8, -4.2]} intensity={1.12} color="#a8bce4" />
    </>
  )
}

// Each sticker belongs to one chapter stop on the camera path (`userData.sticker_stop` exported from Blender):
//   -1 = Hero-only identity badge (fades out gently as Chapter 1 arrives so cheeks stay uncluttered)
//    0..4 = Chapter-specific curated set (cross-fades cleanly in at its chapter and out by the next chapter).
// Stickers never accumulate over later chapters, so every camera stop frames ONLY its own crisp artwork.
function getStickerStop(o: any): number {
  const raw = o.userData?.sticker_stop ?? o.userData?.stickerStop
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw
  if (/^finale_/i.test(o.name)) return 6
  // Fallback mapping matching build_stickers.STICKER_LAYOUT stop_tag
  const fallback: Record<string, number> = {
    sticker8: -1,
    sticker2: 0, sticker6: 0, sticker5: 0, sticker12: 0,
    sticker3: 1, sticker4: 1, sticker14: 1, sticker15: 1,
    sticker7: 2, sticker13: 2, sticker11: 2, sticker16: 2,
    sticker9: 3, sticker10: 3,
    sticker0: 4, sticker1: 4, sticker17: 4,
  }
  return fallback[o.name] ?? 0
}
function PortraitRig({
  focusRef,
  frameRef,
  dofBokehRef,
  dofRangeRef,
  moodIdxRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  frameRef: MutableRefObject<number>
  dofBokehRef: MutableRefObject<number>
  dofRangeRef: MutableRefObject<number>
  moodIdxRef: MutableRefObject<number>
}) {
  const posX = 0
  const posY = 0.4
  const posZ = -0.7
  const scale = 2.25
  const rotationY = 0

  const cam = {
    damping: 0.085,
    dwell: 0.34,
    parallax: 2.5,
    parallaxEase: 0.08,
    mobilePullback: 1.22,
    mobileTimelineShift: 0.12,
  }

  const eye = {
    enabled: true,
    gain: 1.55,
    maxYaw: 12,
    maxPitch: 7,
    invertX: false,
    invertY: false,
    smooth: 0.19,
    crossEye: 4,
    crossRadius: 0.22,
  }

  const get = useThree((s) => s.get)
  const gl = useThree((s) => s.gl)
  const { scene, animations } = useGLTF(`${import.meta.env.BASE_URL}models/me.glb`, DRACO_PATH)
  const [sssMap, poreNormalMap] = useLoader(THREE.TextureLoader, [
    `${import.meta.env.BASE_URL}textures/skin_sss_map.webp`,
    `${import.meta.env.BASE_URL}textures/skin_pores_normal.webp`,
  ])

  const { model, manObj, eyes, badges, points, startPoint, glbCam, focusNode, dof } = useMemo(() => {
    const clone = scene.clone(true)
    const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy())
    const eyes: any[] = []
    const pmap: Record<string, any> = {}
    let startPoint: any = null
    let glbCam: any = null
    let focusNode: any = null

    clone.traverse((o: any) => {
      if (o.isMesh) {
        const isLens = /glasses_lenses/i.test(o.name)
        const isFrame = /glasses_frame/i.test(o.name)
        const isPads = /glasses_pads/i.test(o.name)
        const isHairCards = /hair_cards/i.test(o.name)
        const isLegacyHair = /^wanghao_hair$/i.test(o.name)
        const isEyelashes = /eyelashes/i.test(o.name)
        const isCornea = /_cornea$/i.test(o.name)
        const isTearline = /tearline/i.test(o.name)
        const isEyeball = /^eye[12]$/i.test(o.name)

        o.castShadow = !isLens && !isFrame && !isPads && !isCornea && !isTearline && !isEyelashes
        o.receiveShadow = !isLens && !isPads && !isCornea && !isTearline && !isEyelashes

        const isSticker = /^(sticker|finale_)/i.test(o.name)
        if (isSticker) {
          o.castShadow = false
          o.receiveShadow = false
          const stop = getStickerStop(o)
          o.visible = stop === -1
        }

        const isMatArray = Array.isArray(o.material)
        const srcMats = isMatArray ? o.material : [o.material]
        const nextMats = srcMats.map((m: any) => {
          if (!m) return m
          if (m.map) {
            m.map.anisotropy = maxAniso
            m.map.needsUpdate = true
          }
          if (isSticker) {
            // Matte-satin die-cut vinyl sticker finish: keeps warm off-white vinyl borders
            // crisp and tactile on Pixar clay skin without harsh glare or blowout.
            const cleanMat = new THREE.MeshStandardMaterial({
              name: `${m.name || o.name}_Vinyl`,
              map: m.map || null,
              color: '#ffffff',
              roughness: 0.44,
              metalness: 0.0,
              envMapIntensity: 0.28,
              emissive: new THREE.Color('#ffffff'),
              emissiveMap: m.map || null,
              emissiveIntensity: 0.14,
              alphaTest: 0.5,
              transparent: false,
              opacity: 1.0,
              depthWrite: true,
              side: THREE.FrontSide,
              polygonOffset: true,
              polygonOffsetFactor: -2,
              polygonOffsetUnits: -4,
            })
            if (cleanMat.map) {
              cleanMat.map.anisotropy = maxAniso
              cleanMat.map.needsUpdate = true
            }
            cleanMat.userData.isOpaqueState = true
            return cleanMat
          }
          if (/WangHaoClaySkinPBR/i.test(m.name || '')) {
            return upgradeClaySkinMaterial(m, sssMap, maxAniso)
          }
          if (/WangHaoClayClothPBR/i.test(m.name || '')) {
            return upgradeClayClothMaterial(m, maxAniso)
          }
          if (/WangHaoSkinPBR/i.test(m.name || '')) {
            return upgradeSkinMaterial(m, sssMap, poreNormalMap, maxAniso)
          }
          if (/WangHaoKnitPBR/i.test(m.name || '')) {
            return upgradeKnitMaterial(m, maxAniso)
          }
          if (isHairCards) {
            return upgradeHairCardMaterial(m, maxAniso, false)
          }
          if (/hair_volume/i.test(o.name)) {
            const hm = new THREE.MeshPhysicalMaterial({
              name: m.name || 'WangHaoHairVolumePhysical',
              map: m.map,
              normalMap: m.normalMap,
              roughnessMap: m.roughnessMap,
              roughness: 0.72,
              metalness: 0.0,
              specularIntensity: 0.28,
              envMapIntensity: 0.28,
              sheen: 0.20,
              sheenRoughness: 0.46,
              sheenColor: new THREE.Color('#261811'),
            })
            if (hm.map) hm.map.anisotropy = maxAniso
            hm.needsUpdate = true
            return hm
          }
          if (isEyelashes) {
            return upgradeHairCardMaterial(m, maxAniso, true)
          }
          if (isCornea) {
            return upgradeCorneaMaterial(m)
          }
          if (isTearline) {
            return upgradeTearlineMaterial(m)
          }
          if (isLegacyHair) {
            m.roughness = m.roughnessMap ? 1.0 : 0.55
            m.metalness = 0.0
            m.envMapIntensity = 0.72
            if (m.map) m.color.setRGB(1.65, 1.55, 1.45)
            m.needsUpdate = true
            return m
          }
          if (isPads) {
            // Solid brushed metallic titanium teardrop nose pads matching real glasses reference
            m.transparent = false
            m.opacity = 1.0
            m.depthWrite = true
            m.roughness = 0.24
            m.metalness = 0.90
            m.envMapIntensity = 1.15
            m.needsUpdate = true
            return m
          }
          if (isLens) {
            m.transparent = true
            m.opacity = 0.036
            m.depthWrite = false
            m.roughness = 0.03
            m.metalness = 0.02
            m.envMapIntensity = 1.05
            m.needsUpdate = true
            return m
          }
          if (isFrame) {
            m.roughness = 0.22
            m.metalness = 0.90
            m.envMapIntensity = 1.05
            m.needsUpdate = true
            return m
          }
          if (isEyeball) {
            m.flatShading = false
            m.roughness = 0.14
            m.envMapIntensity = 0.72
            m.needsUpdate = true
            return m
          }
          return m
        })
        o.material = isMatArray ? nextMats : nextMats[0]
      }
      if (o.isCamera) glbCam = o
      if (o.name === 'focus-start' || o.name === 'focus-0') startPoint = o
      if (o.name === 'focus-works') focusNode = o
      if (POINTS.includes(o.name)) pmap[o.name] = o
      if (/^eye[12]$/i.test(o.name)) {
        if (o.isMesh) o.geometry.computeVertexNormals()
        eyes.push({ obj: o, base: o.quaternion.clone(), x: o.position.x })
      }
    })

    if (eyes.length > 1) {
      const xs = eyes.map((e) => e.x)
      const mid = (Math.min(...xs) + Math.max(...xs)) / 2
      eyes.forEach((e) => {
        e.sx = e.x < mid ? -1 : 1
      })
    } else {
      eyes.forEach((e) => (e.sx = 0))
    }

    const pts = POINTS.map((n) => pmap[n] || null)
    const works = focusNode || pts[pts.length - 1] || null
    const start = startPoint || pts[0] || null
    const ud = (o: any): any => o?.userData ?? {}
    const hasDofParams = [...pts, start, works].some((o) => ud(o).dofBokeh !== undefined)
    const effBokeh = (o: any): number => (ud(o).dofEnabled === false ? 0 : (ud(o).dofBokeh ?? 0))
    const effRange = (o: any): number => ud(o).dofFocusRange ?? 0

    // Collect sticker meshes AFTER material assignment so badges hold the upgraded enamel materials:
    const stickerBadges: {
      mesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material>
      stop: number
      order: number
    }[] = []
    clone.traverse((o: any) => {
      if (o.isMesh && /^(sticker|finale_)/i.test(o.name)) {
        const orderRaw = o.userData?.finale_order ?? o.userData?.finaleOrder
        stickerBadges.push({
          mesh: o,
          stop: getStickerStop(o),
          order: typeof orderRaw === 'number' && Number.isFinite(orderRaw) ? orderRaw : 0,
        })
      }
    })

    const manObj = clone.getObjectByName('man') || null

    return {
      model: clone,
      manObj,
      eyes,
      badges: stickerBadges,
      points: pts,
      startPoint: start,
      glbCam,
      focusNode: works,
      dof: {
        has: hasDofParams,
        bokeh: pts.map(effBokeh),
        range: pts.map(effRange),
        startBokeh: effBokeh(start),
        startRange: effRange(start),
        worksBokeh: effBokeh(works),
        worksRange: effRange(works),
      },
    }
  }, [scene, gl, sssMap, poreNormalMap])

  const totalFrames = useMemo(() => {
    const clips: any[] = animations || []
    const camClip = clips.find((c: any) => c.name === 'CameraAction')
    const clip =
      camClip || (clips.length ? clips.reduce((a, b) => (b.duration > a.duration ? b : a)) : null)
    return clip ? Math.round(clip.duration * FPS) : RESUME_FRAMES + 2 * WORKS_ENTRANCE
  }, [animations])

  const mixer = useMemo(() => new THREE.AnimationMixer(model), [model])
  const actions = useRef<any[]>([])
  useEffect(() => {
    if (!animations || animations.length === 0) return
    mixer.stopAllAction()
    actions.current = animations.map((clip) => {
      const a = mixer.clipAction(clip)
      a.play()
      a.paused = true
      return { action: a, duration: clip.duration }
    })
    useStore.getState().setSceneReady(true)
    return () => {
      mixer.stopAllAction()
      actions.current = []
    }
  }, [mixer, animations])

  const mouse = useRef({ x: 0, y: 0 })
  const smouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    const onReset = () => {
      mouse.current.x = 0
      mouse.current.y = 0
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mouseleave', onReset)
    window.addEventListener('blur', onReset)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseleave', onReset)
      window.removeEventListener('blur', onReset)
    }
  }, [])

  const isMobile = useRef(
    typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches === true || window.innerWidth <= 640)
  )

  const anchorEls = useRef<any>(null)
  const galleryEl = useRef<any>(null)
  const heroPoseRef = useRef<{
    camPos: THREE.Vector3
    camQuat: THREE.Quaternion
    focusPos: THREE.Vector3
    manQuat: THREE.Quaternion
  } | null>(null)
  const finaleSmooth = useRef(0)
  const finaleHorizSmooth = useRef(0)
  const finaleTurnQuat = useRef(new THREE.Quaternion())
  const yAxisRef = useRef(new THREE.Vector3(0, 1, 0))
  const frameSmooth = useRef(0)
  const lastChapter = useRef(-99)
  const posA = useRef(new THREE.Vector3())
  const posB = useRef(new THREE.Vector3())

  const tmpEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const tmpQuat = useRef(new THREE.Quaternion())
  const desiredQuat = useRef(new THREE.Quaternion())
  const tmpVec = useRef(new THREE.Vector3())

  const camPos = useRef(new THREE.Vector3())
  const camQuat = useRef(new THREE.Quaternion())
  const camScl = useRef(new THREE.Vector3())
  const paraEuler = useRef(new THREE.Euler(0, 0, 0, 'YXZ'))
  const paraQuat = useRef(new THREE.Quaternion())

  useFrame((_, dt) => {
    const a = 1 - Math.pow(cam.damping, dt)

    if (!anchorEls.current || anchorEls.current.some((el: any) => !el || !el.isConnected)) {
      anchorEls.current = POINTS.map((n) => document.querySelector(`[data-point="${n}"]`))
    }
    const els = anchorEls.current

    const d = THREE.MathUtils.clamp(cam.dwell, 0, 0.49)
    const dwell = (t: number) => {
      if (d <= 0) return t
      if (t < d) return 0
      if (t > 1 - d) return 1
      return THREE.MathUtils.smoothstep((t - d) / (1 - 2 * d), 0, 1)
    }

    let sTarget = THREE.MathUtils.clamp(frameSmooth.current / FRAMES_PER_NODE - 1, -1, M - 1)
    if (els && els.length === M && els.every(Boolean)) {
      const refLine = window.scrollY + window.innerHeight * NODE_LINE
      const tops = els.map((el: any) => el.getBoundingClientRect().top + window.scrollY)
      if (refLine <= tops[0]) {
        const heroScroll = Math.max(1, tops[0] - window.innerHeight * NODE_LINE)
        sTarget = -1 + dwell(THREE.MathUtils.clamp(window.scrollY / heroScroll, 0, 1))
      } else if (refLine >= tops[M - 1]) {
        sTarget = M - 1
      } else {
        for (let i = 0; i < M - 1; i++) {
          if (refLine <= tops[i + 1]) {
            const t = (refLine - tops[i]) / Math.max(1, tops[i + 1] - tops[i])
            sTarget = i + dwell(t)
            break
          }
        }
      }
    }

    let frameTarget = THREE.MathUtils.clamp((sTarget + 1) * FRAMES_PER_NODE, 0, RESUME_FRAMES)
    let inWorks = false
    if (!galleryEl.current || !galleryEl.current.isConnected) {
      galleryEl.current = document.querySelector('.wk-gallery')
    }
    if (galleryEl.current) {
      const ih = window.innerHeight
      const rectTop = galleryEl.current.getBoundingClientRect().top
      const range = Math.max(0, galleryEl.current.offsetHeight - ih)
      if (rectTop < ih) {
        inWorks = true
        const entranceEnd = Math.min(RESUME_FRAMES + WORKS_ENTRANCE, totalFrames)
        if (rectTop > 0) {
          const pA = THREE.MathUtils.clamp(1 - rectTop / ih, 0, 1)
          frameTarget = RESUME_FRAMES + (entranceEnd - RESUME_FRAMES) * pA
        } else {
          const scrolled = THREE.MathUtils.clamp(-rectTop, 0, range)
          const pB = THREE.MathUtils.clamp(scrolled / window.innerWidth, 0, 1)
          frameTarget = entranceEnd + (totalFrames - entranceEnd) * pB
        }
      }
    }

    const smoothOff = THREE.MathUtils.smoothstep(
      frameTarget,
      RESUME_FRAMES,
      RESUME_FRAMES + WORKS_ENTRANCE
    )
    const aEff = THREE.MathUtils.lerp(a, 1, smoothOff)
    frameSmooth.current += (frameTarget - frameSmooth.current) * aEff
    const frame = frameSmooth.current

    if (actions.current.length) {
      // Sample exact Hero pose once at t = 0 so the Finale smoothly returns to the centered front view
      if (!heroPoseRef.current && glbCam) {
        for (const { action: act } of actions.current) act.time = 0
        mixer.update(0)
        glbCam.updateWorldMatrix(true, false)
        const hPos = new THREE.Vector3()
        const hQuat = new THREE.Quaternion()
        const hScl = new THREE.Vector3()
        glbCam.matrixWorld.decompose(hPos, hQuat, hScl)
        const hFocus = new THREE.Vector3(0, 1.3, 0)
        if (startPoint) startPoint.getWorldPosition(hFocus)
        const hManQuat = manObj ? manObj.quaternion.clone() : new THREE.Quaternion()
        heroPoseRef.current = { camPos: hPos, camQuat: hQuat, focusPos: hFocus, manQuat: hManQuat }
      }
      const t = frame / FPS
      for (const { action: act, duration } of actions.current) {
        act.time = Math.min(t, duration)
      }
      mixer.update(0)
    }
    if (frameRef) frameRef.current = frame

    const s = THREE.MathUtils.clamp(frame / FRAMES_PER_NODE - 1, -1, M - 1)

    // Curtain-call Finale: exact two-stage kinematic mirror of entering Works.
    // Stage B' (horiz 0 -> 1): portrait glides in from right edge to dead-center while Card 04 exits left.
    // Stage A' (total 0.5 -> 1): portrait stays dead-center and completes 180° -> 0° sculptural reveal as footer rises.
    const { total: finaleRaw, horiz: horizRaw } = finaleProgressMetrics()
    const fAlpha = 1 - Math.exp(-dt * 9.0)
    finaleSmooth.current += (finaleRaw - finaleSmooth.current) * fAlpha
    finaleHorizSmooth.current += (horizRaw - finaleHorizSmooth.current) * fAlpha
    const inFinale = finaleSmooth.current > 0.002
    const horizT = THREE.MathUtils.smoothstep(finaleHorizSmooth.current, 0.0, 1.0)
    const spinT = THREE.MathUtils.smoothstep(finaleSmooth.current, 0.02, 0.96)
    if (inFinale && manObj && heroPoseRef.current) {
      // Continuous negative-Y sculptural revolution (+330° -> +180° at center -> 0° Hero pose),
      // mirroring manAction's 0° -> -180° -> -329° Works-entry spin with C-infinity smoothness.
      finaleTurnQuat.current.setFromAxisAngle(
        yAxisRef.current,
        THREE.MathUtils.degToRad(330 * (1 - spinT))
      )
      manObj.quaternion.copy(heroPoseRef.current.manQuat).multiply(finaleTurnQuat.current)
    }

    // Cross-fade chapter stickers per camera stop + 18-badge Finale bloom behind the 180° back-of-head pass
    const stopCenter = (stop: number) => (stop === -1 ? -1.0 : stop)
    const worksOut = 1 - THREE.MathUtils.smoothstep(frame, RESUME_FRAMES + 4, RESUME_FRAMES + 30)
    for (const { mesh, stop, order } of badges) {
      let reveal: number
      if (stop === 6) {
        // Materialize silently while the face is turned away (~180° back-of-head at total 0.36..0.54)
        // so entering left profile stays bare clay (matching Works exit) and the 180° -> 0° reveal unveils all 18 badges!
        const startB = 0.36 + (order / 18) * 0.08
        const endB = startB + 0.08
        reveal = THREE.MathUtils.smoothstep(finaleSmooth.current, startB, endB)
      } else if (stop === -1) {
        reveal = (1 - THREE.MathUtils.smoothstep(s, -0.86, -0.34)) * (inFinale ? 0 : 1)
      } else {
        const c = stopCenter(stop)
        const inW = THREE.MathUtils.smoothstep(s, c - 0.44, c - 0.10)
        const outW = 1 - THREE.MathUtils.smoothstep(s, c + 0.20, c + 0.54)
        reveal = THREE.MathUtils.clamp(inW * outW, 0, 1) * worksOut
      }
      mesh.visible = reveal > 0.02
      const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial
      if (mat) {
        const wantOpaque = reveal >= 0.999
        if (mat.userData.isOpaqueState !== wantOpaque) {
          mat.userData.isOpaqueState = wantOpaque
          mat.transparent = !wantOpaque
          mat.depthWrite = wantOpaque
          mat.alphaTest = wantOpaque ? 0.5 : 0.05
          mat.needsUpdate = true
        }
        mat.opacity = reveal
      }
    }

    // Broadcast discrete chapter index (-1 = Hero, 0..4 = Resume nodes, 5 = Works, 6 = Finale)
    const chapter =
      inFinale && horizT > 0.35
        ? 6
        : inWorks && frameTarget > RESUME_FRAMES + 10
          ? 5
          : s < -0.42
            ? -1
            : THREE.MathUtils.clamp(Math.round(s), 0, M - 1)
    moodIdxRef.current = inFinale && horizT > 0.2 ? -1 : chapter
    if (chapter !== lastChapter.current) {
      lastChapter.current = chapter
      useStore.getState().setActiveChapter(chapter)
    }

    // Auto-focus depth-of-field anchor
    if (focusRef) {
      if (inWorks && focusNode) {
        focusNode.getWorldPosition(focusRef.current)
      } else if (s < 0 && startPoint && points[0]) {
        startPoint.getWorldPosition(posA.current)
        points[0].getWorldPosition(posB.current)
        focusRef.current.lerpVectors(posA.current, posB.current, THREE.MathUtils.clamp(s + 1, 0, 1))
      } else {
        const sc = THREE.MathUtils.clamp(s, 0, M - 1)
        const iA = Math.floor(sc)
        const iB = Math.min(iA + 1, M - 1)
        const f = sc - iA
        if (points[iA] && points[iB]) {
          points[iA].getWorldPosition(posA.current)
          points[iB].getWorldPosition(posB.current)
          focusRef.current.lerpVectors(posA.current, posB.current, f)
        }
      }
    }

    if (dofBokehRef && dofRangeRef) {
      if (!dof.has) {
        dofBokehRef.current = -1
      } else {
        const sample = (arr: number[], sv: number, wv: number): number => {
          if (inWorks) return wv
          if (s < 0)
            return THREE.MathUtils.lerp(sv, arr[0] ?? sv, THREE.MathUtils.clamp(s + 1, 0, 1))
          const sc = THREE.MathUtils.clamp(s, 0, M - 1)
          const iA = Math.floor(sc)
          const iB = Math.min(iA + 1, M - 1)
          return THREE.MathUtils.lerp(arr[iA] ?? 0, arr[iB] ?? 0, sc - iA)
        }
        dofBokehRef.current = sample(dof.bokeh, dof.startBokeh, dof.worksBokeh)
        dofRangeRef.current = sample(dof.range, dof.startRange, dof.worksRange) * scale
      }
    }

    const camera: any = get().camera
    if (glbCam && camera.isPerspectiveCamera) {
      glbCam.updateWorldMatrix(true, false)
      glbCam.matrixWorld.decompose(camPos.current, camQuat.current, camScl.current)
      const aspectNow = window.innerWidth / Math.max(1, window.innerHeight)
      const fovRad = THREE.MathUtils.degToRad(glbCam.fov || camera.fov || 39)
      if (inFinale && heroPoseRef.current) {
        // Exact frustum-matched horizontal entrance: portrait starts just outside the right edge
        // of the viewport (zero dead black void) and glides 1:1 with Card 04's leftward exit to
        // dead-center, then stays rock-steady dead-center during the 180° -> 0° reveal spin.
        const heroDist = heroPoseRef.current.camPos.distanceTo(heroPoseRef.current.focusPos) * (isMobile.current ? 1.06 : 1.08)
        const frustumHalfW = Math.tan(fovRad * 0.5) * heroDist * aspectNow
        const finaleOffscreenX = frustumHalfW + 1.05
        camPos.current.copy(heroPoseRef.current.camPos)
        camPos.current.x -= finaleOffscreenX * (1 - horizT)
        camQuat.current.copy(heroPoseRef.current.camQuat)
        focusRef.current.copy(heroPoseRef.current.focusPos)
      } else {
        // Ensure portrait exits 100% off-screen LEFT as Works cards glide past
        const offscreenX = Math.max(5.8, aspectNow * 4.4)
        const worksPanP = THREE.MathUtils.smoothstep(
          frame,
          RESUME_FRAMES + WORKS_ENTRANCE * 0.6,
          totalFrames
        )
        camPos.current.x += worksPanP * Math.max(3.2, offscreenX - 3.8)
      }
      const me = 1 - Math.pow(cam.parallaxEase, dt)
      smouse.current.x += (mouse.current.x - smouse.current.x) * me
      smouse.current.y += (mouse.current.y - smouse.current.y) * me
      const ax = THREE.MathUtils.degToRad(cam.parallax)
      paraEuler.current.set(-smouse.current.y * ax, -smouse.current.x * ax, 0)
      paraQuat.current.setFromEuler(paraEuler.current)
      tmpVec.current
        .copy(camPos.current)
        .sub(focusRef.current)
        .applyQuaternion(paraQuat.current)
      // Pull Hero framing noticeably closer so the 3D portrait commands the opening stage,
      // blending smoothly back to exact GLB keyframe distances by Chapter 01.
      const heroWeight = 1 - THREE.MathUtils.smoothstep(s, -0.98, -0.15)
      if (heroWeight > 0) {
        const heroPull = isMobile.current ? 0.96 : 0.98
        tmpVec.current.multiplyScalar(THREE.MathUtils.lerp(1, heroPull, heroWeight))
      }
      if (inFinale) {
        // Keep vertical scale & framing rock-steady throughout the horizontal right-to-center entrance
        const finalePull = isMobile.current ? 1.06 : 1.08
        tmpVec.current.multiplyScalar(finalePull)
      }
      if (isMobile.current) tmpVec.current.multiplyScalar(cam.mobilePullback)
      tmpVec.current.add(focusRef.current)
      if (heroWeight > 0) {
        // Give the full clay man bun generous breathing room below the Desktop top navbar while keeping Mobile portrait centered
        tmpVec.current.y += (isMobile.current ? -0.03 : 0.07) * heroWeight
      }
      if (inFinale) {
        // Center portrait cleanly between the 60px top navbar and the feathered bottom contact ledger
        tmpVec.current.y += isMobile.current ? -0.02 : -0.05
      }
      camera.position.copy(tmpVec.current)
      camera.quaternion.multiplyQuaternions(paraQuat.current, camQuat.current)
      // The side-to-side arc cuts across the nose halfway between stops 2 and 3.
      // Retreat along the lens axis, keeping both authored end poses unchanged.
      const arc = Math.abs(frame / FRAMES_PER_NODE - 2.5)
      if (arc < 0.5) camera.translateZ(scale * 0.64 * (1 - THREE.MathUtils.smoothstep(arc, 0, 0.5)))
      if (isMobile.current && cam.mobileTimelineShift !== 0) {
        const tlWeight = THREE.MathUtils.smoothstep(s, -0.8, 0.3) * (1 - smoothOff)
        if (tlWeight > 0) {
          const dist = camera.position.distanceTo(focusRef.current)
          camera.translateX(-dist * cam.mobileTimelineShift * tlWeight)
        }
      }
      if (camera.fov !== glbCam.fov) {
        camera.fov = glbCam.fov
        camera.updateProjectionMatrix()
      }
    }

    // Cursor-tracking eyes (disabled on touch/mobile)
    if (!eye.enabled || eyes.length === 0 || isMobile.current) return
    const sx = eye.invertX ? -1 : 1
    const sy = eye.invertY ? -1 : 1

    let ax = 0
    let ay = 0
    for (const e of eyes) {
      e.obj.getWorldPosition(tmpVec.current).project(camera)
      ax += tmpVec.current.x
      ay += tmpVec.current.y
    }
    ax /= eyes.length
    ay /= eyes.length

    const mx = smouse.current.x - ax
    const my = smouse.current.y - ay
    const yawBase = sx * mx * THREE.MathUtils.degToRad(eye.maxYaw) * eye.gain
    const pitch = sy * -my * THREE.MathUtils.degToRad(eye.maxPitch) * eye.gain

    const dist = Math.hypot(mx, my)
    const convWeight = THREE.MathUtils.clamp(1 - dist / eye.crossRadius, 0, 1)
    const convRad = THREE.MathUtils.degToRad(eye.crossEye) * convWeight

    for (const e of eyes) {
      const yaw = yawBase - e.sx * convRad
      tmpEuler.current.set(pitch, yaw, 0)
      tmpQuat.current.setFromEuler(tmpEuler.current)
      desiredQuat.current.copy(tmpQuat.current).multiply(e.base)
      e.obj.quaternion.slerp(desiredQuat.current, eye.smooth)
    }
  })

  return (
    <group
      position={[posX, posY, posZ]}
      rotation={[0, (rotationY * Math.PI) / 180, 0]}
      scale={scale}
    >
      <primitive object={model} />
    </group>
  )
}

// Clean photographic post-processing pipeline: SMAA + restrained studio Vignette.
// Intentionally excludes screen-space DepthOfField and Bloom which produced contour
// silhouette halos around the hair, ears, and matte sticker edges.
function PostPipeline() {
  return (
    <EffectComposer multisampling={4} stencilBuffer={false} depthBuffer>
      <Vignette offset={0.34} darkness={0.46} />
      <SMAA />
    </EffectComposer>
  )
}

export default function Scene() {
  const focusRef = useRef(new THREE.Vector3(0, 1.3, 0))
  const frameRef = useRef(0)
  const dofBokehRef = useRef(-1)
  const dofRangeRef = useRef(0.24)
  const moodIdxRef = useRef(-1)

  return (
    <>
      <StudioCyclorama moodIdxRef={moodIdxRef} />
      <AtmosphericMotes moodIdxRef={moodIdxRef} />

      <Suspense fallback={null}>
        <Lights moodIdxRef={moodIdxRef} />
        <PortraitRig
          focusRef={focusRef}
          frameRef={frameRef}
          dofBokehRef={dofBokehRef}
          dofRangeRef={dofRangeRef}
          moodIdxRef={moodIdxRef}
        />
      </Suspense>

      <PostPipeline />
    </>
  )
}
