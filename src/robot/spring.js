// A damped spring. Damping below one leaves a little overshoot.
export function spring(value, frequency, damping) {
  const omega = 2*Math.PI*frequency
  return {
    value, velocity:0,
    step(dt, target, rate = 1) {
      const steps = Math.ceil(dt*120)
      const h = dt/steps
      const w = omega*rate
      for (let i = 0; i < steps; i++) {
        this.velocity += (w*w*(target-this.value) - 2*damping*w*this.velocity)*h
        this.value += this.velocity*h
      }
      return this.value
    }
  }
}
