import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

export function AnimatedNumber({ value, suffix = '' }) {
  const shouldReduceMotion = useReducedMotion()
  const numericValue = Number.isFinite(Number(value)) ? Number(value) : 0
  const motionVal = useMotionValue(numericValue)
  const [displayValue, setDisplayValue] = useState(numericValue)

  useEffect(() => {
    if (shouldReduceMotion) {
      motionVal.jump(numericValue)
      return undefined
    }

    const controls = animate(motionVal, numericValue, {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest))
      },
    })

    return () => controls.stop()
  }, [motionVal, numericValue, shouldReduceMotion])

  const shown = shouldReduceMotion ? numericValue : displayValue

  return (
    <span className="mono">
      {shown}
      {suffix}
    </span>
  )
}
