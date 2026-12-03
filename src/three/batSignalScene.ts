/*
 * Scène WebGL de l'accueil : le Bat-signal.
 * Un projecteur sur un toit envoie un faisceau dans les nuages, où s'affiche l'emblème.
 * La ville se découpe en silhouette sous la pluie. Le faisceau suit la souris,
 * et la caméra s'élève vers le ciel quand on fait défiler la page.
 *
 * Ce module est chargé à part (import dynamique) : three.js n'alourdit pas les autres pages.
 */
import * as THREE from 'three'

const BAT_PATH =
  'M32 8c-2 0-3 4-4 6-3-1-4-4-4-8-5 4-14 6-22 4 6 4 8 11 7 18 4-3 9-3 12 1 3-3 8-3 11 0l2 7 2-7c3-3 8-3 11 0 3-4 8-4 12-1-1-7 1-14 7-18-8 2-17 0-22-4 0 4-1 7-4 8-1-2-2-6-4-6z'

const CLOUD_Z = -70 // plan des nuages
const SOURCE = new THREE.Vector3(-15, -5, -16) // lentille du projecteur
const REST_TARGET = new THREE.Vector2(24, 5) // point visé au repos, sur le plan des nuages

export interface BatSignalScene {
  /** Position de la souris, de -1 à 1 sur chaque axe. */
  setPointer(x: number, y: number): void
  /** Avancement du scroll dans l'ouverture, de 0 à 1. */
  setProgress(p: number): void
  /** Met en pause (section hors écran, onglet caché) ou relance l'animation. */
  setActive(active: boolean): void
  dispose(): void
}

export interface SceneOptions {
  /** Moins de pluie et une résolution plus basse, pour les petits écrans. */
  lite?: boolean
  /** Appelé une fois la première image dessinée. */
  onReady?: () => void
}

/** Le cercle lumineux du Bat-signal, avec la chauve-souris en ombre, dessiné dans un canvas. */
function createSignalTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const glow = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  glow.addColorStop(0, 'rgba(255,255,255,1)')
  glow.addColorStop(0.62, 'rgba(255,255,255,0.95)')
  glow.addColorStop(0.7, 'rgba(255,255,255,0.35)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, size, size)
  // La chauve-souris : 64 x 40 dans son viewBox, centrée et agrandie.
  const scale = 5.2
  ctx.translate(size / 2 - 32 * scale, size / 2 - 22 * scale)
  ctx.scale(scale, scale)
  ctx.fillStyle = '#000'
  ctx.fill(new Path2D(BAT_PATH))
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.NoColorSpace
  return texture
}

// Bruit de valeur et fBm, partagés par les shaders des nuages et du faisceau.
const NOISE_GLSL = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
    return v;
  }
`

export function createBatSignalScene(
  canvas: HTMLCanvasElement,
  options: SceneOptions = {},
): BatSignalScene | null {
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !options.lite, alpha: true })
  } catch {
    return null // WebGL indisponible : le faisceau CSS reste affiché
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, options.lite ? 1.25 : 1.75))
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0x08080c, 30, 110)
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 300)
  const disposables: { dispose(): void }[] = []
  const track = <T extends { dispose(): void }>(item: T) => (disposables.push(item), item)

  const signalTexture = track(createSignalTexture())
  const hit = REST_TARGET.clone() // point lumineux actuel sur les nuages
  const target = REST_TARGET.clone()
  const signalColor = new THREE.Color(1.0, 0.86, 0.42)

  /* ---------- Nuages : plan de bruit animé, éclairé par le signal ---------- */
  const cloudMaterial = track(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uHit: { value: hit },
        uRadius: { value: 9 },
        uSignal: { value: signalTexture },
        uColor: { value: signalColor },
        uPower: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vPos;
        void main() {
          vPos = position.xy;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime, uRadius, uPower;
        uniform vec2 uHit;
        uniform sampler2D uSignal;
        uniform vec3 uColor;
        varying vec2 vPos;
        ${NOISE_GLSL}
        void main() {
          vec2 p = vPos * 0.025;
          float density = fbm(p + vec2(uTime * 0.012, uTime * 0.004));
          density = smoothstep(0.35, 0.85, density + fbm(p * 2.2 - uTime * 0.02) * 0.35);
          // Lueur orangée de la ville vers le bas du ciel
          float cityGlow = smoothstep(40.0, -30.0, vPos.y) * 0.35;
          vec3 base = mix(vec3(0.05, 0.055, 0.075), vec3(0.22, 0.12, 0.07), cityGlow) * (0.35 + density);
          // Projection du signal
          vec2 local = (vPos - uHit) / uRadius;
          float inside = step(abs(local.x), 1.0) * step(abs(local.y), 1.0);
          float sig = texture2D(uSignal, local * 0.5 + 0.5).r * inside;
          float halo = exp(-dot(local, local) * 0.35) * 0.25;
          vec3 lit = uColor * (sig * (0.35 + density * 1.1) + halo * density) * uPower;
          float alpha = clamp(0.25 + density * 0.75, 0.0, 1.0);
          gl_FragColor = vec4(base + lit, alpha);
        }
      `,
    }),
  )
  const clouds = new THREE.Mesh(track(new THREE.PlaneGeometry(320, 200)), cloudMaterial)
  clouds.position.set(0, 25, CLOUD_Z)
  scene.add(clouds)

  /* ---------- Faisceau : cône ouvert, transparent et additif ---------- */
  const beamGeometry = track(new THREE.CylinderGeometry(1, 0.05, 1, 64, 1, true))
  beamGeometry.translate(0, 0.5, 0) // base du cône à l'origine
  const beamMaterial = track(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 }, uColor: { value: signalColor }, uPower: { value: 0 } },
      vertexShader: /* glsl */ `
        varying float vAlong;
        varying vec3 vNormal, vView;
        varying vec2 vUv;
        void main() {
          vAlong = position.y;
          vUv = uv;
          vec4 world = modelMatrix * vec4(position, 1.0);
          vNormal = normalize(mat3(modelMatrix) * normal);
          vView = normalize(cameraPosition - world.xyz);
          gl_Position = projectionMatrix * viewMatrix * world;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime, uPower;
        uniform vec3 uColor;
        varying float vAlong;
        varying vec3 vNormal, vView;
        varying vec2 vUv;
        ${NOISE_GLSL}
        void main() {
          float facing = abs(dot(normalize(vNormal), normalize(vView)));
          float core = pow(facing, 2.5);
          float fade = pow(1.0 - vAlong, 1.4) * 0.85 + 0.08;
          // Poussière et pluie qui traversent la lumière
          float dust = 0.75 + 0.5 * fbm(vec2(vUv.x * 18.0, vAlong * 6.0 - uTime * 0.6));
          float a = (core * 0.55 + 0.04) * fade * dust * uPower;
          gl_FragColor = vec4(uColor, clamp(a, 0.0, 1.0));
        }
      `,
    }),
  )
  const beam = new THREE.Mesh(beamGeometry, beamMaterial)
  beam.position.copy(SOURCE)
  scene.add(beam)

  /* ---------- Le projecteur ---------- */
  const projector = new THREE.Group()
  const metal = track(new THREE.MeshBasicMaterial({ color: 0x18181e }))
  const body = new THREE.Mesh(track(new THREE.CylinderGeometry(0.85, 1, 1.6, 32, 1, true)), metal)
  body.position.y = -0.8
  const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.88, 0.08, 12, 48)), metal)
  ring.rotation.x = Math.PI / 2
  const lensMaterial = track(new THREE.MeshBasicMaterial({ color: signalColor }))
  const lens = new THREE.Mesh(track(new THREE.CircleGeometry(0.82, 48)), lensMaterial)
  lens.rotation.x = -Math.PI / 2
  projector.add(body, ring, lens)
  projector.position.copy(SOURCE)
  scene.add(projector)

  // Toit sous le projecteur
  const roofMaterial = track(new THREE.MeshBasicMaterial({ color: 0x07070a }))
  const roof = new THREE.Mesh(track(new THREE.BoxGeometry(14, 6, 8)), roofMaterial)
  roof.position.set(SOURCE.x, SOURCE.y - 4.2, SOURCE.z)
  scene.add(roof)

  /* ---------- Gotham en silhouette, avec des fenêtres allumées ---------- */
  const towerCount = options.lite ? 50 : 90
  const towers = new THREE.InstancedMesh(
    track(new THREE.BoxGeometry(1, 1, 1)),
    track(new THREE.MeshBasicMaterial({ color: 0x0a0a0f })),
    towerCount,
  )
  const windowPositions: number[] = []
  const matrix = new THREE.Matrix4()
  const random = mulberry32(1939) // graine fixe : la même ville à chaque visite
  for (let i = 0; i < towerCount; i++) {
    const w = 2 + random() * 4
    const h = 4 + random() ** 2.2 * 26
    const x = -90 + random() * 180
    const z = -40 - random() * 25
    matrix.compose(
      new THREE.Vector3(x, -14 + h / 2, z),
      new THREE.Quaternion(),
      new THREE.Vector3(w, h, w),
    )
    towers.setMatrixAt(i, matrix)
    for (let k = 0; k < h * 0.6; k++) {
      if (random() > 0.25) continue
      windowPositions.push(x + (random() - 0.5) * w * 0.8, -14 + random() * h, z + w / 2 + 0.05)
    }
  }
  scene.add(towers)
  const windowGeometry = track(new THREE.BufferGeometry())
  windowGeometry.setAttribute('position', new THREE.Float32BufferAttribute(windowPositions, 3))
  const windows = new THREE.Points(
    windowGeometry,
    track(
      new THREE.PointsMaterial({
        color: 0xffc27a,
        size: 0.18,
        transparent: true,
        opacity: 0.55,
        fog: true,
      }),
    ),
  )
  scene.add(windows)

  /* ---------- Pluie : segments animés dans le shader ---------- */
  const drops = options.lite ? 900 : 2200
  const rainPositions = new Float32Array(drops * 6)
  const rainEnd = new Float32Array(drops * 2)
  for (let i = 0; i < drops; i++) {
    const x = -40 + random() * 80
    const y = -15 + random() * 50
    const z = -30 + random() * 38
    rainPositions.set([x, y, z, x, y, z], i * 6)
    rainEnd.set([0, 1], i * 2)
  }
  const rainGeometry = track(new THREE.BufferGeometry())
  rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3))
  rainGeometry.setAttribute('aEnd', new THREE.BufferAttribute(rainEnd, 1))
  const rainMaterial = track(
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        attribute float aEnd;
        uniform float uTime;
        varying float vEnd;
        void main() {
          vec3 p = position;
          float speed = 26.0 + fract(p.x * 13.1) * 10.0;
          p.y = mod(p.y - uTime * speed + 15.0, 50.0) - 15.0;
          p.x += aEnd * 0.25 - p.y * 0.04;
          p.y += aEnd * 0.9;
          vEnd = aEnd;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vEnd;
        void main() { gl_FragColor = vec4(0.75, 0.8, 0.95, 0.22 * vEnd); }
      `,
    }),
  )
  scene.add(new THREE.LineSegments(rainGeometry, rainMaterial))

  /* ---------- Animation ---------- */
  const pointer = new THREE.Vector2()
  let progress = 0
  let power = 0 // allumage du projecteur, de 0 à 1
  let running = false
  let frame = 0
  let ready = false
  let last = performance.now()
  let time = 0
  const up = new THREE.Vector3(0, 1, 0)
  const hitWorld = new THREE.Vector3()
  const direction = new THREE.Vector3()

  let narrow = false // écran en portrait : signal recentré

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Sur écran étroit, on recule un peu pour garder le signal dans le cadre.
    narrow = camera.aspect < 0.8
    camera.fov = narrow ? 72 : 55
    camera.updateProjectionMatrix()
  }
  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(canvas)
  resize()

  function render() {
    const now = performance.now()
    const delta = Math.min((now - last) / 1000, 0.05)
    last = now
    time += delta
    power = Math.min(1, power + delta * 0.45)
    // Léger vacillement de l'ampoule
    const flicker = power * (0.94 + 0.06 * Math.sin(time * 23) * Math.sin(time * 7.3))

    // Le point visé suit la souris, avec un balayage lent quand elle ne bouge pas.
    target.set(
      (narrow ? 6 : REST_TARGET.x) + pointer.x * 26 + Math.sin(time * 0.15) * 3,
      (narrow ? 12 : REST_TARGET.y) + pointer.y * 10 + Math.sin(time * 0.21) * 1.5,
    )
    hit.lerp(target, 1 - Math.exp(-delta * 2.2))

    // Orientation et longueur du faisceau jusqu'aux nuages
    hitWorld.set(hit.x + clouds.position.x, hit.y + clouds.position.y, CLOUD_Z)
    direction.subVectors(hitWorld, SOURCE)
    const length = direction.length()
    direction.normalize()
    beam.quaternion.setFromUnitVectors(up, direction)
    beam.scale.set(8.5, length, 8.5)
    projector.quaternion.copy(beam.quaternion)

    // Caméra : légère parallaxe à la souris, puis montée vers le ciel au scroll
    camera.position.set(pointer.x * 1.2, 1 + progress * 14 + pointer.y * 0.6, 14 - progress * 6)
    camera.lookAt(pointer.x * 2, 6 + progress * 22, CLOUD_Z)

    cloudMaterial.uniforms.uTime!.value = time
    cloudMaterial.uniforms.uPower!.value = flicker
    beamMaterial.uniforms.uTime!.value = time
    beamMaterial.uniforms.uPower!.value = flicker
    rainMaterial.uniforms.uTime!.value = time
    lensMaterial.color.copy(signalColor).multiplyScalar(0.2 + 0.8 * flicker)

    renderer.render(scene, camera)
    if (!ready) {
      ready = true
      options.onReady?.()
    }
  }

  function loop() {
    render()
    if (running) frame = requestAnimationFrame(loop)
  }

  function setActive(active: boolean) {
    if (active === running) return
    running = active
    if (active) {
      last = performance.now() // ignore le temps passé en pause
      frame = requestAnimationFrame(loop)
    } else cancelAnimationFrame(frame)
  }

  setActive(true)

  return {
    setPointer(x, y) {
      pointer.set(x, y)
    },
    setProgress(p) {
      progress = p
    },
    setActive,
    dispose() {
      setActive(false)
      resizeObserver.disconnect()
      disposables.forEach((d) => d.dispose())
      towers.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

/** Petit générateur pseudo-aléatoire déterministe. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
