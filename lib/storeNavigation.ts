import {
  categories,
  categoryById,
  homeView,
  type CategoryId,
  type Vec3,
} from "@/lib/categories";

export interface StoreView {
  camera: Vec3;
  target: Vec3;
  trolley: Vec3;
  lookAt: Vec3;
}

export type CameraMode = "third" | "first" | "top" | "cinematic";

export interface CameraState {
  focus: Vec3;
  yaw: number;
  pitch: number;
  distance: number;
  orbitYaw: number;
  orbitPitch: number;
  orbitIdle: number;
  mode: CameraMode;
}

export type NavigationPhase = "idle" | "moving" | "aligning";

export interface ManualMovementInput {
  forward: number;
  steer: number;
  boost: boolean;
  stop: boolean;
}

export interface NavigationState {
  token: number;
  phase: NavigationPhase;
  waypoints: Vec3[];
  index: number;
  finalYaw: number;
  elapsed: number;
  stuckTime: number;
  speed: number;
  alignAtEnd: boolean;
}

export interface StoreControls {
  position: Vec3;
  yaw: number;
  forward: number;
  steer: number;
  camera: CameraState;
  navigation: NavigationState;
  destination: Vec3 | null;
  destinationAt: number;
}

interface StoreObstacle {
  x: number;
  z: number;
  halfX: number;
  halfZ: number;
  height: number;
}

const bounds = {
  minX: -10.8,
  maxX: 10.8,
  minZ: -28.2,
  maxZ: 18.2,
};

const cameraBounds = {
  minX: -10.9,
  maxX: 10.9,
  minZ: -27.6,
  maxZ: 17.7,
};

export const CAMERA_MIN_DISTANCE = 4.4;
export const CAMERA_MAX_DISTANCE = 16;
export const CAMERA_MIN_PITCH = 0.2;
export const CAMERA_MAX_PITCH = 0.92;
export const CAMERA_BASE_PITCH = 0.38;
export const CAMERA_FOCUS_AHEAD = 1.15;
export const CAMERA_FOCUS_HEIGHT = 0.9;
export const CAMERA_TROLLEY_CLEARANCE = 1.6;

export const CAMERA_MODES: CameraMode[] = ["third", "first", "top", "cinematic"];

export const CAMERA_MODE_LABELS: Record<CameraMode, string> = {
  third: "Third Person",
  first: "First Person",
  top: "Top View",
  cinematic: "Cinematic",
};

interface CameraModePreset {
  focusHeight: number;
  focusAhead: number;
  pitch: number;
  minPitch: number;
  maxPitch: number;
  distance: number;
  minDistance: number;
  maxDistance: number;
  yawOffset: number;
  fov: number;
}

export const CAMERA_MODE_PRESETS: Record<CameraMode, CameraModePreset> = {
  third: {
    focusHeight: CAMERA_FOCUS_HEIGHT,
    focusAhead: CAMERA_FOCUS_AHEAD,
    pitch: CAMERA_BASE_PITCH,
    minPitch: CAMERA_MIN_PITCH,
    maxPitch: CAMERA_MAX_PITCH,
    distance: 4.6,
    minDistance: CAMERA_MIN_DISTANCE,
    maxDistance: 6.2,
    yawOffset: 0,
    fov: 43,
  },
  first: {
    focusHeight: 1.62,
    focusAhead: 1,
    pitch: 0.02,
    minPitch: 0,
    maxPitch: 0.45,
    distance: 1,
    minDistance: 0.8,
    maxDistance: 6,
    yawOffset: 0,
    fov: 55,
  },
  top: {
    focusHeight: 0.5,
    focusAhead: 0.35,
    pitch: 0.86,
    minPitch: CAMERA_MIN_PITCH,
    maxPitch: CAMERA_MAX_PITCH,
    distance: 4.8,
    minDistance: CAMERA_MIN_DISTANCE,
    maxDistance: 6.2,
    yawOffset: 0,
    fov: 45,
  },
  cinematic: {
    focusHeight: 1.05,
    focusAhead: 0.75,
    pitch: 0.52,
    minPitch: CAMERA_MIN_PITCH,
    maxPitch: CAMERA_MAX_PITCH,
    distance: 5.6,
    minDistance: CAMERA_MIN_DISTANCE,
    maxDistance: 7.2,
    yawOffset: 0.35,
    fov: 50,
  },
};

const NAV_MAX_SPEED = 3.1;
const NAV_GRID_STEP = 0.6;
const NAV_RADIUS = 0.62;
const SHELF_HALF_X = 0.78;
const SHELF_HALF_Z = 2.4;
const SHELF_FRONT_CLEARANCE = 0.7;
const MANUAL_MAX_SPEED = 2.55;
const MANUAL_BOOST_MULTIPLIER = 1.55;
const MANUAL_REVERSE_MULTIPLIER = 0.68;
const MANUAL_TURN_SPEED = 1.72;
const MANUAL_TURN_BOOST_MULTIPLIER = 1.24;
const MANUAL_ACCELERATION = 4.4;
const MANUAL_DECELERATION = 8.2;
const MANUAL_STEER_RESPONSE = 9;
const MANUAL_STOP_EPSILON = 0.012;

const storeObstacles: StoreObstacle[] = [
  ...categories.map((category) => ({
    x: category.shelf[0],
    z: category.z,
    halfX: SHELF_HALF_X,
    halfZ: SHELF_HALF_Z,
    height: 3.2,
  })),
  { x: 0, z: 14.2, halfX: 2.55, halfZ: 0.85, height: 2.0 },
  { x: -5.2, z: 15.2, halfX: 0.4, halfZ: 0.45, height: 4.5 },
  { x: 5.2, z: 15.2, halfX: 0.4, halfZ: 0.45, height: 4.5 },
  { x: -7.8, z: 11, halfX: 0.5, halfZ: 0.5, height: 1.5 },
  { x: 7.8, z: 11, halfX: 0.5, halfZ: 0.5, height: 1.5 },
  { x: -7.8, z: -26, halfX: 0.5, halfZ: 0.5, height: 1.5 },
  { x: 7.8, z: -26, halfX: 0.5, halfZ: 0.5, height: 1.5 },
  { x: -7.5, z: -2, halfX: 1.2, halfZ: 2.25, height: 2.2 },
  { x: 7.5, z: -2, halfX: 1.2, halfZ: 2.25, height: 2.2 },
];

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

export function dampAngle(current: number, target: number, lambda: number, delta: number): number {
  const difference = normalizeAngle(target - current);
  return normalizeAngle(current + difference * (1 - Math.exp(-lambda * delta)));
}

export function dampNumber(current: number, target: number, lambda: number, delta: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}

export function getForwardVector(yaw: number): [number, number] {
  return [Math.sin(yaw), Math.cos(yaw)];
}

function getCategoryApproach(categoryId: CategoryId): { position: Vec3; yaw: number } | null {
  const category = categoryById[categoryId];
  if (!category) return null;

  const offset = SHELF_HALF_X + NAV_RADIUS + SHELF_FRONT_CLEARANCE;
  const position: Vec3 = [
    category.shelf[0] - category.side * offset,
    0,
    category.z,
  ];
  return {
    position,
    yaw: Math.atan2(
      category.shelf[0] - position[0],
      category.z - position[2],
    ),
  };
}

export function getCameraPosition(
  yaw: number,
  pitch: number,
  distance: number,
  focus: Vec3,
): { x: number; y: number; z: number } {
  const horizontal = Math.cos(pitch) * distance;
  return {
    x: focus[0] + Math.sin(yaw) * horizontal,
    y: clamp(focus[1] + Math.sin(pitch) * distance, 1.55, 6.8),
    z: focus[2] + Math.cos(yaw) * horizontal,
  };
}

export function createFollowCameraState(
  position: Vec3,
  yaw: number,
  distance = 7.2,
  pitch = CAMERA_BASE_PITCH,
): CameraState {
  const [forwardX, forwardZ] = getForwardVector(yaw);
  return {
    focus: [
      position[0] + forwardX * CAMERA_FOCUS_AHEAD,
      CAMERA_FOCUS_HEIGHT,
      position[2] + forwardZ * CAMERA_FOCUS_AHEAD,
    ],
    yaw: normalizeAngle(yaw + Math.PI),
    pitch,
    distance,
    orbitYaw: 0,
    orbitPitch: 0,
    orbitIdle: 10,
    mode: "third",
  };
}

export function cycleCameraMode(controls: StoreControls): CameraMode {
  const currentIndex = CAMERA_MODES.indexOf(controls.camera.mode);
  const nextMode = CAMERA_MODES[(currentIndex + 1) % CAMERA_MODES.length];
  const preset = CAMERA_MODE_PRESETS[nextMode];

  controls.camera.mode = nextMode;
  controls.camera.pitch = preset.pitch;
  controls.camera.distance = clamp(preset.distance, preset.minDistance, preset.maxDistance);
  controls.camera.orbitYaw = 0;
  controls.camera.orbitPitch = 0;
  controls.camera.orbitIdle = 10;
  return nextMode;
}

export function orbitCamera(camera: CameraState, dx: number, dy: number): void {
  camera.orbitYaw = clamp(camera.orbitYaw - dx * 0.0055, -Math.PI * 0.72, Math.PI * 0.72);
  camera.orbitPitch = clamp(camera.orbitPitch + dy * 0.0032, -0.24, 0.38);
  camera.orbitIdle = 0;
}

export function zoomCamera(camera: CameraState, deltaY: number): void {
  const delta = clamp(deltaY, -240, 240);
  const preset = CAMERA_MODE_PRESETS[camera.mode];
  camera.distance = clamp(
    camera.distance * Math.exp(delta * 0.0015),
    preset.minDistance,
    preset.maxDistance,
  );
}

export function updateCameraOrbit(camera: CameraState, delta: number): void {
  camera.orbitIdle += delta;
  if (camera.orbitIdle < 1.4) return;
  camera.orbitYaw = dampNumber(camera.orbitYaw, 0, 1.8, delta);
  camera.orbitPitch = dampNumber(camera.orbitPitch, 0, 1.8, delta);
}

export function createStoreControls(
  position: Vec3,
  yaw: number,
  camera: CameraState,
): StoreControls {
  return {
    position: [...position],
    yaw: normalizeAngle(yaw),
    forward: 0,
    steer: 0,
    camera,
    navigation: {
      token: 0,
      phase: "idle",
      waypoints: [],
      index: 0,
      finalYaw: normalizeAngle(yaw),
      elapsed: 0,
      stuckTime: 0,
      speed: 0,
      alignAtEnd: true,
    },
    destination: null,
    destinationAt: 0,
  };
}

export function startNavigation(
  controls: StoreControls,
  waypoints: Vec3[],
  finalYaw: number,
  alignAtEnd = true,
): void {
  controls.navigation.token += 1;
  controls.navigation.phase = waypoints.length ? "moving" : "idle";
  controls.navigation.waypoints = waypoints.map((point) => [...point]);
  controls.navigation.index = 0;
  controls.navigation.finalYaw = normalizeAngle(finalYaw);
  controls.navigation.elapsed = 0;
  controls.navigation.stuckTime = 0;
  controls.navigation.speed = 0;
  controls.navigation.alignAtEnd = alignAtEnd;
  controls.forward = 0;
  controls.steer = 0;
}

export function cancelNavigation(controls: StoreControls): void {
  controls.navigation.token += 1;
  controls.navigation.phase = "idle";
  controls.navigation.waypoints = [];
  controls.navigation.index = 0;
  controls.navigation.elapsed = 0;
  controls.navigation.stuckTime = 0;
  controls.navigation.speed = 0;
  controls.navigation.alignAtEnd = true;
  controls.destination = null;
  controls.destinationAt = 0;
  controls.forward = 0;
  controls.steer = 0;
}

export function stopManualMovement(controls: StoreControls): void {
  controls.navigation.speed = 0;
  controls.forward = 0;
  controls.steer = 0;
}

export function updateManualMovement(
  controls: StoreControls,
  input: ManualMovementInput,
  delta: number,
): boolean {
  const navigation = controls.navigation;
  const forwardRequest = clamp(input.forward, -1, 1);
  const steerRequest = clamp(input.steer, -1, 1);
  const hasRequest = forwardRequest !== 0 || steerRequest !== 0;

  if (navigation.phase !== "idle" && (hasRequest || input.stop)) {
    cancelNavigation(controls);
  }
  if (navigation.phase !== "idle" && !hasRequest && !input.stop) return false;

  if (input.stop) {
    stopManualMovement(controls);
    return false;
  }

  const boost = input.boost ? MANUAL_BOOST_MULTIPLIER : 1;
  const speedLimit =
    MANUAL_MAX_SPEED *
    boost *
    (forwardRequest < 0 ? MANUAL_REVERSE_MULTIPLIER : 1);
  const desiredSpeed = forwardRequest * speedLimit;
  const turnSpeed = MANUAL_TURN_SPEED * boost * (input.boost ? MANUAL_TURN_BOOST_MULTIPLIER : 1);

  controls.steer = dampNumber(controls.steer, steerRequest, MANUAL_STEER_RESPONSE, delta);
  if (Math.abs(controls.steer) < MANUAL_STOP_EPSILON) controls.steer = 0;
  controls.yaw = normalizeAngle(
    controls.yaw + controls.steer * turnSpeed * delta,
  );

  navigation.speed = dampNumber(
    navigation.speed,
    desiredSpeed,
    desiredSpeed === 0 ? MANUAL_DECELERATION : MANUAL_ACCELERATION,
    delta,
  );
  if (desiredSpeed === 0 && Math.abs(navigation.speed) < MANUAL_STOP_EPSILON) {
    navigation.speed = 0;
  }

  if (Math.abs(navigation.speed) > MANUAL_STOP_EPSILON) {
    const [forwardX, forwardZ] = getForwardVector(controls.yaw);
    const step = navigation.speed * delta;
    let next = resolveStorePosition(
      controls.position[0] + forwardX * step,
      controls.position[2] + forwardZ * step,
      NAV_RADIUS,
    );

    if (next.collided) {
      const xOnly = resolveStorePosition(
        controls.position[0] + forwardX * step,
        controls.position[2],
        NAV_RADIUS,
      );
      const zOnly = resolveStorePosition(
        controls.position[0],
        controls.position[2] + forwardZ * step,
        NAV_RADIUS,
      );
      const xProgress = Math.abs(xOnly.x - controls.position[0]);
      const zProgress = Math.abs(zOnly.z - controls.position[2]);
      if (xProgress > zProgress && xProgress > 0.001) next = xOnly;
      else if (zProgress > 0.001) next = zOnly;
    }

    const moved = Math.hypot(
      next.x - controls.position[0],
      next.z - controls.position[2],
    );
    if (next.collided && moved < Math.abs(step) * 0.2) navigation.speed = 0;

    controls.position[0] = next.x;
    controls.position[2] = next.z;
  }

  controls.forward = clamp(navigation.speed / MANUAL_MAX_SPEED, -1, 1);
  return (
    Math.abs(navigation.speed) > 0.03 || Math.abs(controls.steer) > 0.03
  );
}

function resolveAgainstObstacles(
  x: number,
  z: number,
  radius: number,
  limits: typeof bounds,
  obstacles: StoreObstacle[],
): { x: number; z: number; collided: boolean } {
  let nextX = clamp(x, limits.minX, limits.maxX);
  let nextZ = clamp(z, limits.minZ, limits.maxZ);
  let collided = nextX !== x || nextZ !== z;

  for (let pass = 0; pass < 2; pass += 1) {
    for (const obstacle of obstacles) {
      const expandedX = obstacle.halfX + radius;
      const expandedZ = obstacle.halfZ + radius;
      const inside =
        nextX > obstacle.x - expandedX &&
        nextX < obstacle.x + expandedX &&
        nextZ > obstacle.z - expandedZ &&
        nextZ < obstacle.z + expandedZ;
      if (!inside) continue;

      const corrections = [
        { amount: obstacle.x - expandedX - nextX, axis: "x" as const },
        { amount: obstacle.x + expandedX - nextX, axis: "x" as const },
        { amount: obstacle.z - expandedZ - nextZ, axis: "z" as const },
        { amount: obstacle.z + expandedZ - nextZ, axis: "z" as const },
      ].sort((first, second) => Math.abs(first.amount) - Math.abs(second.amount));
      const correction = corrections[0];
      if (!correction) continue;

      if (correction.axis === "x") nextX += correction.amount;
      else nextZ += correction.amount;
      nextX = clamp(nextX, limits.minX, limits.maxX);
      nextZ = clamp(nextZ, limits.minZ, limits.maxZ);
      collided = true;
    }
  }

  return { x: nextX, z: nextZ, collided };
}

export function resolveStorePosition(
  x: number,
  z: number,
  radius = 0.55,
): { x: number; z: number; collided: boolean } {
  return resolveAgainstObstacles(x, z, radius, bounds, storeObstacles);
}

const gridColumns = Math.floor((bounds.maxX - bounds.minX) / NAV_GRID_STEP) + 1;
const gridRows = Math.floor((bounds.maxZ - bounds.minZ) / NAV_GRID_STEP) + 1;
const gridWalkable = new Uint8Array(gridColumns * gridRows);

for (let row = 0; row < gridRows; row += 1) {
  for (let column = 0; column < gridColumns; column += 1) {
    const x = bounds.minX + column * NAV_GRID_STEP;
    const z = bounds.minZ + row * NAV_GRID_STEP;
    gridWalkable[row * gridColumns + column] = resolveStorePosition(x, z, NAV_RADIUS).collided ? 0 : 1;
  }
}

function gridIndex(column: number, row: number): number {
  return row * gridColumns + column;
}

function nearestWalkableCell(x: number, z: number): number {
  const column = clamp(Math.round((x - bounds.minX) / NAV_GRID_STEP), 0, gridColumns - 1);
  const row = clamp(Math.round((z - bounds.minZ) / NAV_GRID_STEP), 0, gridRows - 1);
  if (gridWalkable[gridIndex(column, row)]) return gridIndex(column, row);

  for (let radius = 1; radius < Math.max(gridColumns, gridRows); radius += 1) {
    for (let dz = -radius; dz <= radius; dz += 1) {
      for (let dx = -radius; dx <= radius; dx += 1) {
        if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue;
        const nextColumn = column + dx;
        const nextRow = row + dz;
        if (nextColumn < 0 || nextColumn >= gridColumns || nextRow < 0 || nextRow >= gridRows) continue;
        const index = gridIndex(nextColumn, nextRow);
        if (gridWalkable[index]) return index;
      }
    }
  }
  return -1;
}

function cellWorld(index: number): Vec3 {
  const column = index % gridColumns;
  const row = Math.floor(index / gridColumns);
  return [bounds.minX + column * NAV_GRID_STEP, 0, bounds.minZ + row * NAV_GRID_STEP];
}

function hasClearLine(from: Vec3, to: Vec3): boolean {
  const distance = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const steps = Math.max(1, Math.ceil(distance / 0.18));
  for (let step = 1; step < steps; step += 1) {
    const t = step / steps;
    const x = from[0] + (to[0] - from[0]) * t;
    const z = from[2] + (to[2] - from[2]) * t;
    if (resolveStorePosition(x, z, NAV_RADIUS).collided) return false;
  }
  return true;
}

export function findWalkPath(current: Vec3, target: Vec3): Vec3[] {
  const start = nearestWalkableCell(current[0], current[2]);
  const goal = nearestWalkableCell(target[0], target[2]);
  if (start < 0 || goal < 0) return [];

  const total = gridColumns * gridRows;
  const costs = new Float64Array(total).fill(Number.POSITIVE_INFINITY);
  const previous = new Int32Array(total).fill(-1);
  const visited = new Uint8Array(total);
  const open: number[] = [start];
  costs[start] = 0;

  const goalColumn = goal % gridColumns;
  const goalRow = Math.floor(goal / gridColumns);
  while (open.length) {
    let bestAt = 0;
    let bestScore = Number.POSITIVE_INFINITY;
    for (let index = 0; index < open.length; index += 1) {
      const node = open[index];
      const column = node % gridColumns;
      const row = Math.floor(node / gridColumns);
      const score =
        costs[node] +
        (Math.abs(column - goalColumn) + Math.abs(row - goalRow)) * NAV_GRID_STEP;
      if (score < bestScore) {
        bestScore = score;
        bestAt = index;
      }
    }
    const node = open.splice(bestAt, 1)[0];
    if (node === goal) break;
    if (visited[node]) continue;
    visited[node] = 1;

    const column = node % gridColumns;
    const row = Math.floor(node / gridColumns);
    const neighbors = [
      [column + 1, row],
      [column - 1, row],
      [column, row + 1],
      [column, row - 1],
    ];
    for (const [nextColumn, nextRow] of neighbors) {
      if (nextColumn < 0 || nextColumn >= gridColumns || nextRow < 0 || nextRow >= gridRows) continue;
      const next = gridIndex(nextColumn, nextRow);
      if (!gridWalkable[next] || visited[next]) continue;
      const cost = costs[node] + NAV_GRID_STEP;
      if (cost < costs[next]) {
        costs[next] = cost;
        previous[next] = node;
        if (!open.includes(next)) open.push(next);
      }
    }
  }

  if (previous[goal] < 0 && goal !== start) return [];
  const cells: number[] = [];
  let cursor = goal;
  while (cursor !== -1) {
    cells.push(cursor);
    if (cursor === start) break;
    cursor = previous[cursor];
  }
  cells.reverse();

  const points = cells.map(cellWorld);
  points[0] = [current[0], 0, current[2]];
  points[points.length - 1] = [target[0], 0, target[2]];

  const smoothed: Vec3[] = [];
  let anchor = 0;
  while (anchor < points.length - 1) {
    let farthest = anchor + 1;
    for (let candidate = points.length - 1; candidate > anchor + 1; candidate -= 1) {
      if (hasClearLine(points[anchor], points[candidate])) {
        farthest = candidate;
        break;
      }
    }
    smoothed.push(points[farthest]);
    anchor = farthest;
  }
  return smoothed;
}

export function setClickDestination(controls: StoreControls, point: Vec3): boolean {
  const destination: Vec3 = [point[0], 0, point[2]];
  if (resolveStorePosition(destination[0], destination[2], NAV_RADIUS).collided) return false;
  if (Math.hypot(destination[0] - controls.position[0], destination[2] - controls.position[2]) < 0.14) {
    return false;
  }
  const path = findWalkPath(controls.position, destination);
  if (!path.length) return false;
  startNavigation(
    controls,
    path,
    Math.atan2(destination[0] - controls.position[0], destination[2] - controls.position[2]),
    false,
  );
  controls.destination = destination;
  controls.destinationAt = Date.now();
  return true;
}

export function resolveCameraPosition(
  x: number,
  z: number,
  height: number,
): { x: number; z: number; collided: boolean } {
  const visibleObstacles = storeObstacles.filter(
    (obstacle) => height < obstacle.height + 0.25,
  );
  return resolveAgainstObstacles(x, z, 0.24, cameraBounds, visibleObstacles);
}

export function resolveCameraFocus(focus: Vec3): Vec3 {
  const visibleObstacles = storeObstacles.filter(
    (obstacle) => focus[1] < obstacle.height + 0.25,
  );
  const safe = resolveAgainstObstacles(
    focus[0],
    focus[2],
    0.32,
    cameraBounds,
    visibleObstacles,
  );
  return [safe.x, focus[1], safe.z];
}

function segmentHitsObstacle(
  focus: Vec3,
  desired: { x: number; y: number; z: number },
  obstacle: StoreObstacle,
  padding: number,
): boolean {
  if (Math.min(focus[1], desired.y) > obstacle.height + 0.25) return false;

  const limits = [
    {
      min: obstacle.x - obstacle.halfX - padding,
      max: obstacle.x + obstacle.halfX + padding,
      origin: focus[0],
      direction: desired.x - focus[0],
    },
    {
      min: 0.12,
      max: obstacle.height + 0.3,
      origin: focus[1],
      direction: desired.y - focus[1],
    },
    {
      min: obstacle.z - obstacle.halfZ - padding,
      max: obstacle.z + obstacle.halfZ + padding,
      origin: focus[2],
      direction: desired.z - focus[2],
    },
  ];

  let entry = 0;
  let exit = 1;
  for (const axis of limits) {
    if (Math.abs(axis.direction) < 0.0001) {
      if (axis.origin < axis.min || axis.origin > axis.max) return false;
      continue;
    }
    let first = (axis.min - axis.origin) / axis.direction;
    let second = (axis.max - axis.origin) / axis.direction;
    if (first > second) [first, second] = [second, first];
    entry = Math.max(entry, first);
    exit = Math.min(exit, second);
    if (entry > exit) return false;
  }
  return entry >= 0 && entry <= 1;
}

export function isCameraSegmentClear(
  focus: Vec3,
  desired: { x: number; y: number; z: number },
): boolean {
  if (resolveCameraPosition(desired.x, desired.z, desired.y).collided) return false;
  return !storeObstacles.some((obstacle) =>
    segmentHitsObstacle(focus, desired, obstacle, 0.2),
  );
}

export function resolveCameraBoom(
  focus: Vec3,
  desired: { x: number; y: number; z: number },
): { x: number; y: number; z: number } {
  const direction = {
    x: desired.x - focus[0],
    y: desired.y - focus[1],
    z: desired.z - focus[2],
  };
  let safeScale = 1;
  let blockingHeight = 0;

  for (const obstacle of storeObstacles) {
    if (Math.min(focus[1], desired.y) > obstacle.height + 0.25) continue;

    const limits = [
      {
        min: obstacle.x - obstacle.halfX - 0.2,
        max: obstacle.x + obstacle.halfX + 0.2,
        origin: focus[0],
        direction: direction.x,
      },
      {
        min: 0.12,
        max: obstacle.height + 0.3,
        origin: focus[1],
        direction: direction.y,
      },
      {
        min: obstacle.z - obstacle.halfZ - 0.2,
        max: obstacle.z + obstacle.halfZ + 0.2,
        origin: focus[2],
        direction: direction.z,
      },
    ];

    let entry = 0;
    let exit = 1;
    let hit = true;
    for (const axis of limits) {
      if (Math.abs(axis.direction) < 0.0001) {
        if (axis.origin < axis.min || axis.origin > axis.max) {
          hit = false;
          break;
        }
        continue;
      }
      let first = (axis.min - axis.origin) / axis.direction;
      let second = (axis.max - axis.origin) / axis.direction;
      if (first > second) [first, second] = [second, first];
      entry = Math.max(entry, first);
      exit = Math.min(exit, second);
      if (entry > exit) {
        hit = false;
        break;
      }
    }

    if (hit && entry >= 0 && entry < 1) {
      safeScale = Math.min(safeScale, Math.max(0.42, entry - 0.05));
      blockingHeight = Math.max(blockingHeight, obstacle.height);
    }
  }

  const boomDistance = Math.max(0.001, Math.hypot(direction.x, direction.y, direction.z));
  const minimumScale = clamp(
    (CAMERA_FOCUS_AHEAD + CAMERA_TROLLEY_CLEARANCE) / boomDistance,
    0.62,
    1,
  );
  const scale = safeScale < 1 ? safeScale : Math.max(safeScale, minimumScale);
  const x = clamp(focus[0] + direction.x * scale, cameraBounds.minX, cameraBounds.maxX);
  const z = clamp(focus[2] + direction.z * scale, cameraBounds.minZ, cameraBounds.maxZ);
  const y = clamp(
    Math.max(focus[1] + direction.y * scale, blockingHeight > 0 ? blockingHeight + 0.55 : 0),
    1.55,
    6.8,
  );
  return { x, y, z };
}

export function getStoreView(categoryId: CategoryId | null): StoreView {
  const data = categoryId ? categoryById[categoryId] : null;
  const approach = categoryId ? getCategoryApproach(categoryId) : null;
  const trolley = approach?.position ?? data?.trolley ?? homeView.trolley;
  const lookAt = data?.lookAt ?? homeView.lookAt;
  const yaw =
    approach?.yaw ??
    Math.atan2(lookAt[0] - trolley[0], lookAt[2] - trolley[2]);
  const follow = createFollowCameraState(
    trolley,
    yaw,
    data ? CAMERA_MODE_PRESETS.third.distance : 9.2,
  );
  const followCamera = getCameraPosition(follow.yaw, follow.pitch, follow.distance, follow.focus);
  const camera = data
    ? ([followCamera.x, followCamera.y, followCamera.z] as Vec3)
    : ([...homeView.camera] as Vec3);
  return {
    camera,
    target: [...follow.focus],
    trolley,
    lookAt,
  };
}

export function getViewControls(view: StoreView): { yaw: number; camera: CameraState } {
  const yaw = Math.atan2(
    view.lookAt[0] - view.trolley[0],
    view.lookAt[2] - view.trolley[2],
  );
  const distance = clamp(
    Math.hypot(
      view.camera[0] - view.target[0],
      view.camera[1] - view.target[1],
      view.camera[2] - view.target[2],
    ),
    CAMERA_MIN_DISTANCE,
    CAMERA_MAX_DISTANCE,
  );
  return {
    yaw,
    camera: createFollowCameraState(view.trolley, yaw, distance),
  };
}

export function navigateToCategory(
  controls: StoreControls,
  categoryId: CategoryId | null,
  activeCategory: CategoryId | null = null,
): boolean {
  const nextView = getStoreView(categoryId);
  const nextControls = getViewControls(nextView);
  const safeDestination = resolveStorePosition(
    nextView.trolley[0],
    nextView.trolley[2],
    NAV_RADIUS,
  );
  const destination: Vec3 = [safeDestination.x, 0, safeDestination.z];
  const distance = Math.hypot(
    controls.position[0] - destination[0],
    controls.position[2] - destination[2],
  );
  const alreadyThere =
    categoryId === activeCategory &&
    controls.navigation.phase === "idle" &&
    distance < 0.35;

  const camera = controls.camera;
  const preset = CAMERA_MODE_PRESETS[camera.mode];
  camera.yaw = nextControls.camera.yaw;
  camera.pitch = preset.pitch;
  camera.distance = camera.mode === "third" ? nextControls.camera.distance : preset.distance;
  camera.orbitYaw = 0;
  camera.orbitPitch = 0;
  camera.orbitIdle = 10;
  if (!alreadyThere) {
    const path = findWalkPath(controls.position, destination);
    if (!path.length) {
      cancelNavigation(controls);
      return false;
    }
    startNavigation(controls, path, nextControls.yaw);
    controls.destination = destination;
    controls.destinationAt = Date.now();
  }
  return !alreadyThere;
}

export function updateNavigation(controls: StoreControls, delta: number): boolean {
  const navigation = controls.navigation;
  if (navigation.phase === "idle") return false;

  navigation.elapsed += delta;
  controls.steer = 0;

  if (navigation.phase === "aligning") {
    controls.yaw = dampAngle(controls.yaw, navigation.finalYaw, 9, delta);
    navigation.speed = dampNumber(navigation.speed, 0, 12, delta);
    controls.forward = navigation.speed / NAV_MAX_SPEED;
    if (
      Math.abs(normalizeAngle(navigation.finalYaw - controls.yaw)) < 0.02 ||
      navigation.elapsed > 0.9
    ) {
      controls.yaw = navigation.finalYaw;
      navigation.speed = 0;
      navigation.phase = "idle";
      navigation.waypoints = [];
      navigation.index = 0;
      controls.destination = null;
      controls.destinationAt = 0;
      controls.forward = 0;
    }
    return true;
  }

  const target = navigation.waypoints[navigation.index];
  if (!target) {
    finishNavigation(controls);
    return true;
  }

  const dx = target[0] - controls.position[0];
  const dz = target[2] - controls.position[2];
  const distance = Math.hypot(dx, dz);
  if (distance < 0.16) {
    navigation.index += 1;
    navigation.stuckTime = 0;
    if (navigation.index >= navigation.waypoints.length) finishNavigation(controls);
    return true;
  }

  const desiredYaw = Math.atan2(dx, dz);
  const yawError = normalizeAngle(desiredYaw - controls.yaw);
  controls.yaw = dampAngle(controls.yaw, desiredYaw, 7, delta);
  const alignment = clamp(1 - Math.abs(yawError) / 0.85, 0, 1);
  const desiredSpeed = Math.min(NAV_MAX_SPEED, distance * 1.9) * alignment;
  navigation.speed = dampNumber(
    navigation.speed,
    desiredSpeed,
    desiredSpeed > navigation.speed ? 2.8 : 7,
    delta,
  );
  if (navigation.speed < 0.02) {
    controls.forward = 0;
    return true;
  }

  const step = Math.min(distance, navigation.speed * delta);
  const [forwardX, forwardZ] = getForwardVector(controls.yaw);
  let next = resolveStorePosition(
    controls.position[0] + forwardX * step,
    controls.position[2] + forwardZ * step,
    NAV_RADIUS,
  );

  if (next.collided) {
    const xOnly = resolveStorePosition(
      controls.position[0] + forwardX * step,
      controls.position[2],
      NAV_RADIUS,
    );
    const zOnly = resolveStorePosition(
      controls.position[0],
      controls.position[2] + forwardZ * step,
      NAV_RADIUS,
    );
    const xProgress = Math.abs(xOnly.x - controls.position[0]);
    const zProgress = Math.abs(zOnly.z - controls.position[2]);
    if (xProgress > zProgress && xProgress > 0.001) next = xOnly;
    else if (zProgress > 0.001) next = zOnly;
  }

  const moved = Math.hypot(next.x - controls.position[0], next.z - controls.position[2]);
  navigation.stuckTime = moved < 0.004 ? navigation.stuckTime + delta : 0;
  if (navigation.stuckTime > 0.6) {
    cancelNavigation(controls);
    return true;
  }

  controls.position[0] = next.x;
  controls.position[2] = next.z;
  controls.forward = navigation.speed / NAV_MAX_SPEED;
  return true;
}

function finishNavigation(controls: StoreControls): void {
  const navigation = controls.navigation;
  if (navigation.alignAtEnd) {
    navigation.phase = "aligning";
    navigation.elapsed = 0;
    controls.forward = 0;
    return;
  }
  navigation.speed = 0;
  navigation.phase = "idle";
  navigation.waypoints = [];
  navigation.index = 0;
  controls.destination = null;
  controls.destinationAt = 0;
  controls.forward = 0;
}
