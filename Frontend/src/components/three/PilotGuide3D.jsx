import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Center, useGLTF } from '@react-three/drei'
import { Box3, Vector3 } from 'three'

function GuideModel({ compact = false }) {
  const { scene } = useGLTF('/models/pathpilot-guide.glb')
  const ref = useRef(null)
  const model = useMemo(() => {
    const clone = scene.clone(true)
    clone.updateMatrixWorld(true)
    const bounds = new Box3().setFromObject(clone)
    const size = bounds.getSize(new Vector3())
    const targetHeight = compact ? 1.95 : 2.8
    clone.scale.setScalar(targetHeight / Math.max(size.y, 0.001))
    return clone
  }, [scene, compact])
  const armRefs = useRef({})
  const baseRotations = useRef(null)

  useEffect(() => {
    armRefs.current = {
      shoulder: model.getObjectByName('RightShoulder'),
      elbow: model.getObjectByName('RightElbow'),
      hand: model.getObjectByName('RightHand'),
      leftShoulder: model.getObjectByName('LeftShoulder')
    }
    const { shoulder, elbow, hand, leftShoulder } = armRefs.current
    if (shoulder && elbow && hand && leftShoulder) {
      baseRotations.current = {
        shoulder: shoulder.rotation.z,
        elbow: elbow.rotation.z,
        hand: hand.rotation.z,
        leftShoulder: leftShoulder.rotation.z
      }
    }
  }, [model])

  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.getElapsedTime()
    const { shoulder, elbow, hand, leftShoulder } = armRefs.current
    const base = baseRotations.current

    // Wave hello when the pilot appears, then repeat it once each minute.
    const greeting = t < 4
    const minutePhase = (t - 60) % 60
    const minuteGesture = t >= 60 && minutePhase < 5
    const wave = greeting ? Math.sin(t * Math.PI * 2.2) : 0

    ref.current.position.y = Math.sin(t * (minuteGesture ? 2.3 : 1.4)) * (minuteGesture ? 0.075 : 0.035)
    ref.current.rotation.y = state.pointer.x * 0.16 + Math.sin(t * 0.35) * (minuteGesture ? 0.15 : 0.055)
    ref.current.rotation.x = -state.pointer.y * 0.07 + Math.sin(t * 0.55) * 0.025

    if (base && shoulder && elbow && hand && leftShoulder) {
      shoulder.rotation.z = base.shoulder + (greeting ? 0.38 + Math.max(0, wave) * 0.55 : 0)
      elbow.rotation.z = base.elbow + (greeting ? 0.35 + Math.max(0, wave) * 0.5 : 0)
      hand.rotation.z = base.hand + (greeting ? wave * 0.38 : 0)
      leftShoulder.rotation.z = base.leftShoulder + (minuteGesture ? Math.sin(minutePhase * 1.25) * 0.16 : 0)
    }
  })

  return (
    <group ref={ref}>
      <Center>
        <primitive object={model} />
      </Center>
    </group>
  )
}

export default function PilotGuide3D({ className = '', compact = false }) {
  return (
    <div
      className={`relative h-full w-full ${compact ? 'min-h-[88px]' : 'min-h-[280px]'} ${className}`}
      aria-label="PathPilot 3D Guide"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0.05, compact ? 3.5 : 4.5], fov: 36 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight position={[4, 6, 5]} intensity={1.55} />
        <directionalLight position={[-4, 2, -2]} intensity={0.65} color="#FFE5D4" />
        <Suspense fallback={null}>
          <GuideModel compact={compact} />
        </Suspense>
      </Canvas>
    </div>
  )
}

useGLTF.preload('/models/pathpilot-guide.glb')
