// Lightweight vehicle dynamics for the CLS 63 AMG prototype.
// Units: metres, seconds, radians. Forward is local -Z; positive yaw turns left.
export function createVehiclePhysics() {
  const state = {
    speed: 0,
    lateralSpeed: 0,
    yaw: 0,
    yawRate: 0,
    steering: 0,
    slipAngle: 0
  };

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const approach = (value, target, amount) =>
    value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);

  function update(input, dt) {
    const step = clamp(dt, 0, 1 / 30);
    const throttle = input.gas ? 1 : 0;
    const brake = input.brake ? 1 : 0;
    const handbrake = input.handbrake ? 1 : 0;
    const steerInput = (input.left ? 1 : 0) - (input.right ? 1 : 0);

    // CLS 63 AMG-inspired road-car response, intentionally tuneable.
    const maxForwardSpeed = 69.4; // approx. 250 km/h
    const maxReverseSpeed = 8.3;
    const engineAcceleration = 6.8;
    const serviceBrake = 13.5;
    const rollingResistance = 0.42;
    const aeroDrag = 0.00042 * state.speed * Math.abs(state.speed);

    if (throttle) state.speed += engineAcceleration * throttle * step;
    if (brake) {
      const braking = serviceBrake * brake * step;
      state.speed = approach(state.speed, 0, braking);
    } else if (!throttle) {
      state.speed = approach(state.speed, 0, (rollingResistance + Math.abs(aeroDrag)) * step);
    }

    if (handbrake) {
      state.speed = approach(state.speed, 0, 5.2 * step);
    }

    state.speed = clamp(state.speed, -maxReverseSpeed, maxForwardSpeed);

    const speedAbs = Math.abs(state.speed);
    const speedFactor = clamp(speedAbs / 7, 0, 1);
    const steeringLimit = THREE_SAFE_TAN_LIMIT;
    const speedSteering = 1 / (1 + speedAbs * 0.018);
    const targetSteering = steerInput * steeringLimit * speedSteering;
    state.steering += (targetSteering - state.steering) * (1 - Math.exp(-9 * step));

    // Front axle steers the car; rear grip falls sharply while the handbrake is held.
    const wheelbase = 2.85;
    const kinematicYawRate = (state.speed / wheelbase) * Math.tan(state.steering);
    const rearGrip = handbrake ? 0.16 : 1;
    const frontGripResponse = 7.5;
    const rearGripResponse = 5.0 * rearGrip;

    // Lateral velocity is the car's sideways slide in its own coordinate frame.
    const lateralTarget = -kinematicYawRate * speedAbs * (handbrake ? 0.42 : 0.12);
    const lateralResponse = handbrake ? rearGripResponse : frontGripResponse;
    state.lateralSpeed += (lateralTarget - state.lateralSpeed) *
      (1 - Math.exp(-lateralResponse * step));

    const slip = Math.atan2(state.lateralSpeed, Math.max(speedAbs, 1));
    state.slipAngle = slip;

    // A handbrake pull lets the rear rotate; normal grip damps unwanted yaw.
    const driftYaw = handbrake
      ? -slip * (1.7 + speedFactor * 1.2)
      : -slip * 0.22;
    const targetYawRate = kinematicYawRate + driftYaw;
    const yawResponse = handbrake ? 2.8 : 6.5;
    state.yawRate += (targetYawRate - state.yawRate) *
      (1 - Math.exp(-yawResponse * step));

    // Tyre grip recentres lateral motion after steering input is released.
    const lateralDamping = handbrake ? 0.22 : 1.9;
    state.lateralSpeed *= Math.exp(-lateralDamping * step);

    state.yaw += state.yawRate * step;

    return {
      speed: state.speed,
      lateralSpeed: state.lateralSpeed,
      yaw: state.yaw,
      yawRate: state.yawRate,
      steering: state.steering,
      slipAngle: state.slipAngle
    };
  }

  return { state, update };
}

// Maximum steering lock for a road-going performance sedan.
const THREE_SAFE_TAN_LIMIT = 0.48;
