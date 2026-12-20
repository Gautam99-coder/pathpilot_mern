import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function RouteSculpture() {
  const groupRef = useRef(null)
  const planeRef = useRef(null)

  const { curve, tubeGeo, waypointPositions, planeGeo } = useMemo(() => {
    const pts = [
      new THREE.Vector3(-2.6, -1.0, -0.3),
      new THREE.Vector3(-1.3, -0.2, 0.5),
      new THREE.Vector3(0.0, 0.25, -0.15),
      new THREE.Vector3(1.25, 0.85, 0.45),
      new THREE.Vector3(2.5, 1.35, -0.2)
    ]
    const spline = new THREE.CatmullRomCurve3(pts)
    const tube = new THREE.TubeGeometry(spline, 64, 0.055, 12, false)

    // Simple low-poly paper plane dart
    const dart = new THREE.ConeGeometry(0.14, 0.46, 3)
    dart.rotateZ(-Math.PI / 2)

    return { curve: spline, tubeGeo: tube, waypointPositions: pts, planeGeo: dart }
  }, [])

  useEffect(() => {
    return () => {
      tubeGeo.dispose()
      planeGeo.dispose()
    }
  }, [tubeGeo, planeGeo])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    if (groupRef.current) {
      // Gentle mouse parallax (capped small)
      const targetY = state.pointer.x * 0.1
      const targetX = -state.pointer.y * 0.08
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY, delta * 3)
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, delta * 3)
    }

    if (planeRef.current) {
      const progress = (t * 0.09) % 1
      const pos = curve.getPointAt(progress)
      const tangent = curve.getTangentAt(progress)
      planeRef.current.position.copy(pos).add(new THREE.Vector3(0, 0.18, 0))
      const lookTarget = pos.clone().add(tangent).add(new THREE.Vector3(0, 0.18, 0))
      planeRef.current.lookAt(lookTarget)
    }
  })

  return (
    <group ref={groupRef}>
      {/* Matte ink route ribbon */}
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial color="#0E1220" roughness={0.35} metalness={0.25} />
      </mesh>

      {/* Subtle faint orbital ring */}
      <mesh rotation={[Math.PI / 2.2, 0.25, 0]}>
        <torusGeometry args={[2.2, 0.012, 8, 96]} />
        <meshStandardMaterial color="#D9D4C6" roughness={0.8} />
      </mesh>

      {/* Signal-orange emissive waypoints */}
      {waypointPositions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[idx === 2 ? 0.18 : 0.12, 20, 20]} />
          <meshStandardMaterial
            color={idx === 0 || idx === 4 ? '#0E1220' : '#FF6A2B'}
            emissive={idx === 2 ? '#FF6A2B' : '#000000'}
            emissiveIntensity={idx === 2 ? 0.55 : 0}
            roughness={0.25}
            metalness={0.15}
          />
        </mesh>
      ))}

      {/* Traveling paper-plane marker */}
      <mesh ref={planeRef} geometry={planeGeo}>
        <meshStandardMaterial color="#FF6A2B" roughness={0.3} metalness={0.1} />
      </mesh>
    </group>
  )
}

export default function FlightRouteScene() {
  return (
    <div className="h-full w-full min-h-[320px]" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.35, 5.2], fov: 38 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.85} />
        <directionalLight position={[4, 5, 4]} intensity={1.35} />
        <directionalLight position={[-4, -2, 2]} intensity={0.45} color="#EAE6DB" />
        <RouteSculpture />
      </Canvas>
    </div>
  )
}
