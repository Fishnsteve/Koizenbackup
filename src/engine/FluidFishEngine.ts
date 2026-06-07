// FluidFishEngine - Refactored for fewer allocations & clearer instance reuse
// - Reuses temp arrays stored on the engine instance
// - Keeps state creation as factory, recomputes caches only when needed
// - updateFishSpine and renderFluidFish are instance methods to reuse temporaries

// KoiPersonality type (optional)
type KoiPersonality = any;

export interface FishSpineJoint {
  x: number;
  y: number;
  angle: number;
}

export interface FluidFishState {
  id?: number;
  spine: FishSpineJoint[];
  tailSpine?: FishSpineJoint[];
  bodyWidths: number[];
  targetX: number;
  targetY: number;
  baseSize: number;
  color: string;
  patchColor?: string;
  bendiness: number;
  swimSpeed: number;
  wavePhase: number;
  personality?: KoiPersonality;
  species?: string;
  patternType?: 'none' | 'stripes' | 'spots' | 'gradient' | 'scales' | 'marble' | 'koi_classic' | 'sakura';
  hasGlow?: boolean;
  finColor: string;
  eyeColor: string;
  scaleColor: string;
  specularColor: string;
  specularShininess: number;

  _cachedColors?: {
    finColor: string;
    finColorDark: string;
    finColorLight: string;
    bodyGradientStops?: [string, string, string];
  };
  _lastBaseSizeForWidths?: number;

  // Movement/AI helpers
  _internalTarget?: { x: number; y: number };
  _internalState?: 'roaming' | 'seeking' | 'exploring' | 'schooling' | 'playing' | 'hiding' | 'chasing' | 'dartAway';
  _stateTimer?: number;
  _exploreCenter?: { x: number; y: number };
  _schoolingLeaderId?: number;
  _interactionCooldown?: number;
  _chasingTarget?: number;
  _lastWakeTime?: number;
  _isHiding?: boolean;
  _hidingSpot?: { x: number; y: number } | null;
  _seekingOffset?: { x: number; y: number };
  _perceivedHeight?: number;
  _satiation?: number;
  _schoolId?: number;
  _isSchoolLeader?: boolean;
}

export class FluidFishEngine {
  // Constants
  static readonly SPINE_SEGMENTS = 11;
  static readonly MAX_ANGLE_DIFF = Math.PI / 2;
  static readonly SEGMENT_LENGTH = 18;
  static readonly BODY_WIDTH_PROFILE = [
    0.8, 1.2, 1.25, 1.0, 0.65, 0.4, 0.3, 0.25, 0.2, 0.15, 0.15,
  ];

  // Temp arrays reused every frame (preallocated to SPINE_SEGMENTS length)
  private rightSideX: number[];
  private rightSideY: number[];
  private leftSideX: number[];
  private leftSideY: number[];

  // Cache common Math functions to local properties for faster access
  private readonly _cos = Math.cos;
  private readonly _sin = Math.sin;
  private readonly _PI = Math.PI;

  constructor() {
    const n = FluidFishEngine.SPINE_SEGMENTS;
    this.rightSideX = new Array(n).fill(0);
    this.rightSideY = new Array(n).fill(0);
    this.leftSideX = new Array(n).fill(0);
    this.leftSideY = new Array(n).fill(0);
  }

  // -------------------------
  // Factory
  // -------------------------
  static createFishState(x: number, y: number, size: number, color: string): FluidFishState {
    const spine: FishSpineJoint[] = new Array(FluidFishEngine.SPINE_SEGMENTS);
    const segmentLength = FluidFishEngine.SEGMENT_LENGTH * (size / 10);

    for (let i = 0; i < FluidFishEngine.SPINE_SEGMENTS; i++) {
      spine[i] = { x: x - i * segmentLength, y: y, angle: 0 };
    }

    const bodyWidths = FluidFishEngine.BODY_WIDTH_PROFILE.map((w) => w * size);

    const state: FluidFishState = {
      spine,
      bodyWidths,
      targetX: x,
      targetY: y,
      baseSize: size,
      color,
      bendiness: 0.4,
      swimSpeed: 0.8,
      wavePhase: Math.random() * Math.PI * 2,
      finColor: FluidFishEngine.adjustColor(color, 60),
      eyeColor: '#ffffff',
      scaleColor: FluidFishEngine.adjustColor(color, 50),
      specularColor: '#ffffff',
      specularShininess: 40,
      _cachedColors: undefined,
      _lastBaseSizeForWidths: size,
      _internalState: 'roaming',
      _stateTimer: 0,
      _interactionCooldown: 0,
      _isHiding: false,
      _satiation: Math.random() * 0.2,
      _schoolId: undefined,
      _isSchoolLeader: false,
      // optional fields left undefined
    };

    FluidFishEngine.recomputeCachedColors(state);
    return state;
  }

  // -------------------------
  // Utilities (static - pure)
  // -------------------------
  private static normalizeAngle(angle: number): number {
    // Fast normalize to [-PI, PI]
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    return angle;
  }

  static lerpAngle(a: number, b: number, t: number): number {
    const diff = this.normalizeAngle(b - a);
    return a + diff * t;
  }

  private static recomputeCachedColors(state: FluidFishState) {
    state._cachedColors = {
      finColor: state.finColor,
      finColorDark: this.adjustColor(state.finColor, -30),
      finColorLight: this.adjustColor(state.finColor, 30),
      bodyGradientStops: [
        this.adjustColor(state.color, 30),
        state.color,
        this.adjustColor(state.color, -20),
      ],
    };
  }

  private static adjustColor(color: string, adjustment: number): string {
    const hex = (color || '#000000').replace('#', '');
    const r = Math.max(0, Math.min(255, parseInt(hex.substring(0, 2) || '0', 16) + adjustment));
    const g = Math.max(0, Math.min(255, parseInt(hex.substring(2, 4) || '0', 16) + adjustment));
    const b = Math.max(0, Math.min(255, parseInt(hex.substring(4, 6) || '0', 16) + adjustment));

    const toHex = (c: number) => {
      const hexVal = Math.round(c).toString(16);
      return hexVal.length === 1 ? '0' + hexVal : hexVal;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  // -------------------------
  // Physics / Spine update (instance method to reuse temps)
  // -------------------------
  updateFishSpine(
    fishState: FluidFishState,
    allFishStates: FluidFishState[],
    deltaTime: number,
    bounds: { width: number; height: number; padding: number }
  ): void {
    if (!fishState._internalTarget) return;
    const targetX = fishState._internalTarget.x;
    const targetY = fishState._internalTarget.y;

    // Recompute body widths when baseSize changes (rare)
    if (fishState._lastBaseSizeForWidths !== fishState.baseSize) {
      const bs = fishState.baseSize;
      for (let i = 0; i < FluidFishEngine.BODY_WIDTH_PROFILE.length; i++) {
        fishState.bodyWidths[i] = FluidFishEngine.BODY_WIDTH_PROFILE[i]! * bs;
      }
      fishState._lastBaseSizeForWidths = bs;
    }

    // Recompute cached colors only if needed
    if (!fishState._cachedColors || fishState._cachedColors.finColor !== fishState.finColor) {
      FluidFishEngine.recomputeCachedColors(fishState);
    }

    // Wave update - gentle undulation (deltaTime in ms)
    const waveSpeed = fishState.swimSpeed * 1.2;
    fishState.wavePhase += (waveSpeed * deltaTime) / 120;

    const spine = fishState.spine;
    if (!spine || spine.length === 0) return;

    const head = spine[0];
    if (!head) return;

    const segmentLength = FluidFishEngine.SEGMENT_LENGTH * (fishState.baseSize / 20);

    // Move head toward target with undulation and boundary avoidance
    let dx = targetX - head.x;
    let dy = targetY - head.y;
    let distToTarget = Math.hypot(dx, dy);

    const padding = bounds.padding;
    if (head.x < padding && dx < 0) dx = Math.abs(dx) * 0.1;
    if (head.x > bounds.width - padding && dx > 0) dx = -Math.abs(dx) * 0.1;
    if (head.y < padding && dy < 0) dy = Math.abs(dy) * 0.1;
    if (head.y > bounds.height - padding && dy > 0) dy = -Math.abs(dy) * 0.1;

    let finalMoveX = 0;
    let finalMoveY = 0;

    if (distToTarget > 0.5) {
      const moveSpeed = fishState.swimSpeed * deltaTime * 0.5;
      const moveAmount = Math.min(moveSpeed, distToTarget) * 0.5;
      distToTarget = Math.hypot(dx, dy) || 1;
      const invDist = 1 / distToTarget;
      const dirX = dx * invDist;
      const dirY = dy * invDist;

      // Very subtle undulation - barely perceptible lateral sway
      const waveOffset = Math.sin(fishState.wavePhase) * fishState.bendiness * 0.08;
      const perpX = -dirY * waveOffset;
      const perpY = dirX * waveOffset;

      finalMoveX = dirX * moveAmount + perpX;
      finalMoveY = dirY * moveAmount + perpY;
    }

    // Gentle separation - avoid harsh collision avoidance
    const SEPARATION_RADIUS = fishState.baseSize * 3;
    const SEPARATION_STRENGTH = 0.15;
    let sepX = 0;
    let sepY = 0;
    let neighbors = 0;

    for (const otherFish of allFishStates) {
      if (otherFish.id === fishState.id) continue;
      const otherHead = otherFish.spine[0];
      if (!otherHead) continue;
      const dist = Math.hypot(head.x - otherHead.x, head.y - otherHead.y);
      if (dist > 0 && dist < SEPARATION_RADIUS) {
        const force = (SEPARATION_RADIUS - dist) / SEPARATION_RADIUS;
        sepX += (head.x - otherHead.x) / dist * force;
        sepY += (head.y - otherHead.y) / dist * force;
        neighbors++;
      }
    }

    if (neighbors > 0) {
      sepX /= neighbors;
      sepY /= neighbors;
      const sepMag = Math.hypot(sepX, sepY);
      if (sepMag > 0) {
        finalMoveX += (sepX / sepMag) * SEPARATION_STRENGTH;
        finalMoveY += (sepY / sepMag) * SEPARATION_STRENGTH;
      }
    }

    head.x += finalMoveX;
    head.y += finalMoveY;
    const finalMoveMag = Math.hypot(finalMoveY, finalMoveX);
    if (finalMoveMag > 0.1) {
      // Smooth, gradual turning - zen-like
      head.angle = FluidFishEngine.lerpAngle(head.angle, Math.atan2(finalMoveY, finalMoveX), 0.04);
    }

    // Body follow - gentle, fluid chain
    const bendiness = fishState.bendiness;
    const followBase = 0.15 + bendiness * 0.1;

    for (let i = 1; i < spine.length; i++) {
      const prev = spine[i - 1]!;
      const curr = spine[i]!;

      // Desired position behind prev
      const desiredX = prev.x - Math.cos(prev.angle) * segmentLength;
      const desiredY = prev.y - Math.sin(prev.angle) * segmentLength;

      curr.x += (desiredX - curr.x) * followBase;
      curr.y += (desiredY - curr.y) * followBase;

      // Constrain distance to prevent stretching
      const dxConstrain = curr.x - prev.x;
      const dyConstrain = curr.y - prev.y;
      const distConstrain = Math.hypot(dxConstrain, dyConstrain);
      if (distConstrain > segmentLength) {
        const invDist = 1 / distConstrain;
        curr.x = prev.x + dxConstrain * invDist * segmentLength;
        curr.y = prev.y + dyConstrain * invDist * segmentLength;
      }

      // Angle smoothing with wave component
      const dxSeg = prev.x - curr.x;
      const dySeg = prev.y - curr.y;
      let targetAngle = Math.atan2(dySeg, dxSeg);

      const phaseShift = i * 0.3;
      const waveAngle = Math.sin(fishState.wavePhase - phaseShift) * (bendiness * 0.15);
      const angleBlend = 0.3;
      targetAngle = FluidFishEngine.lerpAngle(targetAngle, prev.angle + waveAngle, angleBlend);

      const angleDiff = FluidFishEngine.normalizeAngle(targetAngle - prev.angle);
      const maxAngle =
        FluidFishEngine.MAX_ANGLE_DIFF * (0.8 + 0.2 * (1 - i / spine.length));
      const clamped = Math.max(-maxAngle, Math.min(maxAngle, angleDiff));
      curr.angle = prev.angle + clamped;
    }

    // --- TAIL SPINE UPDATE ---
    // Initialize tailSpine if it doesn't exist
    if (!fishState.tailSpine) {
      const numTailSegments = 16;
      fishState.tailSpine = new Array(numTailSegments);
      const tailTip = spine[spine.length - 1]!;
      for (let i = 0; i < numTailSegments; i++) {
        fishState.tailSpine[i] = { 
          x: tailTip.x - Math.cos(tailTip.angle) * segmentLength * (i + 1), 
          y: tailTip.y - Math.sin(tailTip.angle) * segmentLength * (i + 1), 
          angle: tailTip.angle 
        };
      }
    }

    // Update tailSpine using kinematic follow-the-leader
    const tailSpine = fishState.tailSpine;
    for (let i = 0; i < tailSpine.length; i++) {
      const prev = i === 0 ? spine[spine.length - 1]! : tailSpine[i - 1]!;
      const curr = tailSpine[i]!;

      // Desired position behind prev
      const desiredX = prev.x - Math.cos(prev.angle) * segmentLength;
      const desiredY = prev.y - Math.sin(prev.angle) * segmentLength;

      // Tail follows loosely for graceful flowy effect
      const tailFollowBase = 0.08;
      curr.x += (desiredX - curr.x) * tailFollowBase;
      curr.y += (desiredY - curr.y) * tailFollowBase;

      // Constrain distance
      const dxConstrain = curr.x - prev.x;
      const dyConstrain = curr.y - prev.y;
      const distConstrain = Math.hypot(dxConstrain, dyConstrain);
      if (distConstrain > segmentLength) {
        const invDist = 1 / distConstrain;
        curr.x = prev.x + dxConstrain * invDist * segmentLength;
        curr.y = prev.y + dyConstrain * invDist * segmentLength;
      }

      // Angle smoothing
      const dxSeg = prev.x - curr.x;
      const dySeg = prev.y - curr.y;
      let targetAngle = Math.atan2(dySeg, dxSeg);

      // Add a slower, more flowy wave to the tail
      const phaseShift = (spine.length + i) * 0.15;
      const waveAngle = Math.sin(fishState.wavePhase * 0.6 - phaseShift) * 0.4;
      targetAngle = FluidFishEngine.lerpAngle(targetAngle, prev.angle + waveAngle, 0.4);

      const angleDiff = FluidFishEngine.normalizeAngle(targetAngle - prev.angle);
      const maxAngle = FluidFishEngine.MAX_ANGLE_DIFF;
      const clamped = Math.max(-maxAngle, Math.min(maxAngle, angleDiff));
      curr.angle = prev.angle + clamped;
    }
  }

  // -------------------------
  // Rendering (instance method - reuses temporary arrays)
  // -------------------------
  renderFluidFish(
    ctx: CanvasRenderingContext2D,
    fishState: FluidFishState,
    alpha = 1,
    options?: {
      clipRect?: { x: number; y: number; w: number; h: number };
      shadow?: { color: string; blur: number; offsetX: number; offsetY: number };
      parallax?: { x: number; y: number; layerSpeed: number };
      time?: number;
    }
  ): void {
    const spine = fishState.spine;
    if (!spine || spine.length === 0) return;

    // Quick offscreen cull
    if (options?.clipRect) {
      const head = spine[0]!;
      const tail = spine[spine.length - 1]!;
      const padding = fishState.baseSize * 3;
      const minX = Math.min(head.x, tail.x) - padding;
      const maxX = Math.max(head.x, tail.x) + padding;
      const minY = Math.min(head.y, tail.y) - padding;
      const maxY = Math.max(head.y, tail.y) + padding;
      const rect = options.clipRect;
      if (maxX < rect.x || minX > rect.x + rect.w || maxY < rect.y || minY > rect.y + rect.h) {
        return;
      }
    }

    const parallaxX = options?.parallax ? options.parallax.x * options.parallax.layerSpeed : 0;
    const parallaxY = options?.parallax ? options.parallax.y * options.parallax.layerSpeed : 0;

    // Aliases & prepack locals
    const bodyWidths = fishState.bodyWidths;
    const baseSize = fishState.baseSize;
    const wavePhase = fishState.wavePhase;
    const cached = fishState._cachedColors!;
    const colorStops = cached?.bodyGradientStops ?? [
      FluidFishEngine.adjustColor(fishState.color, 30),
      fishState.color,
      FluidFishEngine.adjustColor(fishState.color, -20),
    ];

    const cos = this._cos;
    const sin = this._sin;
    const PI = this._PI;

    // Reuse preallocated arrays (avoid new each frame)
    const rightX = this.rightSideX;
    const rightY = this.rightSideY;
    const leftX = this.leftSideX;
    const leftY = this.leftSideY;

    // Compute body offsets
    for (let i = 0; i < spine.length; i++) {
      const j = spine[i]!;
      const w = bodyWidths[i] || 0;
      const rx = j.x + cos(j.angle + PI / 2) * w;
      const ry = j.y + sin(j.angle + PI / 2) * w;
      rightX[i] = rx;
      rightY[i] = ry;
      leftX[i] = j.x + cos(j.angle - PI / 2) * w;
      leftY[i] = j.y + sin(j.angle - PI / 2) * w;
    }

    // Grouped canvas ops
    ctx.save();
    ctx.translate(parallaxX, parallaxY);
    ctx.globalAlpha = alpha;

    // Render glow aura BEFORE the fish body (so it appears behind)
    if (fishState.hasGlow) {
      this.renderGlowAura(ctx, fishState, spine, bodyWidths, alpha, wavePhase, options?.time || 0);
    }

    // --- FINS ---
    const baseIndex = 2;
    const baseJoint = spine[baseIndex];
    const bodyWave = wavePhase;

    if (baseJoint) {
      const bodyRadius = bodyWidths[baseIndex] || 0;
      const rightFinX = baseJoint.x + cos(baseJoint.angle + PI / 2) * bodyRadius * 0.5;
      const rightFinY = baseJoint.y + sin(baseJoint.angle + PI / 2) * bodyRadius * 0.5;
      const leftFinX = baseJoint.x + cos(baseJoint.angle - PI / 2) * bodyRadius * 0.5;
      const leftFinY = baseJoint.y + sin(baseJoint.angle - PI / 2) * bodyRadius * 0.5;

      const finLength = baseSize * 1.6;
      const finWidth = baseSize * 0.8;
      const backwardAngle = Math.PI * 0.75;
      // Asynchronous flapping for pectoral fins
      const rightFlapScale = 0.4 + 0.6 * Math.abs(Math.sin(bodyWave));
      const leftFlapScale = 0.4 + 0.6 * Math.abs(Math.sin(bodyWave - 0.4));

      const drawOrganicFin = () => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(finLength * 0.5, -finWidth * 1.2, finLength * 1.2, -finWidth * 0.8, finLength * 1.8, finWidth * 0.2);
        ctx.bezierCurveTo(finLength * 1.2, finWidth * 1.5, finLength * 0.5, finWidth * 1.0, 0, 0);
        ctx.fill();
        ctx.save();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(finLength * 0.8, 0, finLength * 1.6, finWidth * 0.1);
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(finLength * 0.6, finWidth * 0.5, finLength * 1.2, finWidth * 0.8);
        ctx.stroke();
        ctx.restore();
      };

      ctx.fillStyle = cached?.finColor ?? fishState.finColor;

      // Right Pectoral Fin
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(baseJoint.angle + backwardAngle + Math.sin(bodyWave) * 0.05);
      ctx.scale(rightFlapScale, 1);
      drawOrganicFin();
      ctx.restore();

      // Left Pectoral Fin
      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(baseJoint.angle - backwardAngle - Math.sin(bodyWave - 0.4) * 0.05);
      ctx.scale(leftFlapScale, -1);
      drawOrganicFin();
      ctx.restore();

      // Mid fins (small) - Anal fins
      const midIndex = Math.min(Math.floor(spine.length * 0.55), spine.length - 1);
      const midJoint = spine[midIndex];
      if (midJoint) {
        const midRadius = bodyWidths[midIndex] || 0;
        const rightMidX = midJoint.x + cos(midJoint.angle + PI / 2) * midRadius * 0.6;
        const rightMidY = midJoint.y + sin(midJoint.angle + PI / 2) * midRadius * 0.6;
        const leftMidX = midJoint.x + cos(midJoint.angle - PI / 2) * midRadius * 0.6;
        const leftMidY = midJoint.y + sin(midJoint.angle - PI / 2) * midRadius * 0.6;

        // Asynchronous flapping for anal fins, offset from pectoral fins
        const rightMidFlapScale = 0.4 + 0.6 * Math.abs(Math.sin(bodyWave - 1.2));
        const leftMidFlapScale = 0.4 + 0.6 * Math.abs(Math.sin(bodyWave - 1.7));

        ctx.fillStyle = FluidFishEngine.adjustColor(cached?.finColor ?? fishState.finColor, 20);

        ctx.save();
        ctx.translate(rightMidX, rightMidY);
        ctx.rotate(midJoint.angle + backwardAngle * 0.9 + Math.sin(bodyWave - 1.2) * 0.05);
        ctx.scale(rightMidFlapScale * 0.6, 0.6);
        drawOrganicFin();
        ctx.restore();

        ctx.save();
        ctx.translate(leftMidX, leftMidY);
        ctx.rotate(midJoint.angle - backwardAngle * 0.9 - Math.sin(bodyWave - 1.7) * 0.05);
        ctx.scale(leftMidFlapScale * 0.6, -0.6);
        drawOrganicFin();
        ctx.restore();
      }
    }

    // --- HEAD ---
    if (spine[0] && spine[1]) {
      const head = spine[0];
      const headRadius = bodyWidths[0] || baseSize * 0.9;
      const headX = head.x;
      const headY = head.y;

      ctx.fillStyle = colorStops[0];
      ctx.beginPath();
      ctx.arc(headX, headY, Math.max(0, headRadius), 0, PI * 2);
      ctx.fill();

      // highlight
      ctx.globalAlpha = alpha * 0.6;
      ctx.fillStyle = colorStops[1];
      ctx.beginPath();
      ctx.arc(
        headX + headRadius * 0.2,
        headY - headRadius * 0.2,
        Math.max(0, headRadius * 0.4),
        0,
        PI * 1.5
      );
      ctx.fill();
      ctx.globalAlpha = alpha;
    }

    // --- TAIL (Flowy, 3D Vertical Ribbon) ---
    if (spine.length > 4 && fishState.tailSpine) {
      const tailStartIndex = Math.floor(spine.length * 0.6);
      const extendedSpine: { x: number; y: number; angle: number; i: number }[] = [];
      for (let i = tailStartIndex; i < spine.length; i++) {
        extendedSpine.push({
          x: spine[i]!.x,
          y: spine[i]!.y,
          angle: spine[i]!.angle,
          i: i - tailStartIndex
        });
      }
      for (let i = 0; i < fishState.tailSpine.length; i++) {
        const pt = fishState.tailSpine[i]!;
        extendedSpine.push({
          x: pt.x,
          y: pt.y,
          angle: pt.angle,
          i: spine.length - tailStartIndex + i
        });
      }

      ctx.save();

      const drawTailLayer = (heightMultiplier: number, phaseOffset: number, colorAlpha: number, forkAngle: number = 0, lengthMultiplier: number = 1.0) => {
        const drawHalf = (isTop: boolean) => {
          ctx.beginPath();
          const tailBase = extendedSpine[0]!;
          const cosF = Math.cos(forkAngle);
          const sinF = Math.sin(forkAngle);

          const getEffectivePt = (pt: any) => {
            const dx_base = pt.x - tailBase.x;
            const dy_base = pt.y - tailBase.y;
            const rx = dx_base * cosF - dy_base * sinF;
            const ry = dx_base * sinF + dy_base * cosF;
            return {
              x: tailBase.x + rx * lengthMultiplier,
              y: tailBase.y + ry * lengthMultiplier,
              angle: pt.angle + forkAngle,
              i: pt.i
            };
          };

          for (let j = 0; j < extendedSpine.length; j++) {
            const pt = getEffectivePt(extendedSpine[j]!);
            if (j === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          }
          for (let j = extendedSpine.length - 1; j >= 0; j--) {
            const pt = getEffectivePt(extendedSpine[j]!);
            const progress = j / (extendedSpine.length - 1);
            const profile = Math.sin(Math.pow(progress, 0.7) * Math.PI);
            const finHeight = baseSize * 3.5 * heightMultiplier * profile;
            const twistAmount = finHeight * 0.5;
            const wavePhaseAtPt = bodyWave * 0.6 - pt.i * 0.15 + phaseOffset;
            const twistSway = Math.cos(wavePhaseAtPt) * twistAmount;
            const sway = isTop ? twistSway : -twistSway;
            const dx = pt.x + Math.cos(pt.angle + Math.PI/2) * sway;
            const dy = pt.y + Math.sin(pt.angle + Math.PI/2) * sway;
            ctx.lineTo(dx, dy);
          }
          ctx.closePath();
          const endPt = getEffectivePt(extendedSpine[extendedSpine.length-1]!);
          const tailGradient = ctx.createLinearGradient(
            tailBase.x, tailBase.y,
            endPt.x, endPt.y
          );
          if (isTop) {
            tailGradient.addColorStop(0, FluidFishEngine.adjustColor(colorStops[1], 30));
            tailGradient.addColorStop(1, FluidFishEngine.adjustColor(fishState.color, 40) + '00');
          } else {
            tailGradient.addColorStop(0, FluidFishEngine.adjustColor(colorStops[1], -30));
            tailGradient.addColorStop(1, FluidFishEngine.adjustColor(fishState.color, -10) + '00');
          }
          ctx.fillStyle = tailGradient;
          ctx.globalAlpha = colorAlpha * alpha * (isTop ? 0.9 : 0.7);
          ctx.fill();
          // Rays
          ctx.lineWidth = 1.0;
          ctx.strokeStyle = `rgba(255,255,255,${0.25 * colorAlpha * alpha})`;
          for (let j = 1; j < extendedSpine.length; j += 2) {
            const pt = getEffectivePt(extendedSpine[j]!);
            const progress = j / (extendedSpine.length - 1);
            const profile = Math.sin(Math.pow(progress, 0.7) * Math.PI);
            const finHeight = baseSize * 3.5 * heightMultiplier * profile;
            const twistAmount = finHeight * 0.5;
            const wavePhaseAtPt = bodyWave * 0.6 - pt.i * 0.15 + phaseOffset;
            const twistSway = Math.cos(wavePhaseAtPt) * twistAmount;
            const sway = isTop ? twistSway : -twistSway;
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(
              pt.x + Math.cos(pt.angle + Math.PI/2) * sway,
              pt.y + Math.sin(pt.angle + Math.PI/2) * sway
            );
            ctx.stroke();
          }
        };

        drawHalf(false);
        drawHalf(true);
      };

      // Main top lobe
      drawTailLayer(1.0, 0, 0.85, -0.15, 1.0);
      drawTailLayer(0.75, Math.PI * 0.6, 0.6, -0.15, 0.8);
      drawTailLayer(0.5, Math.PI * 1.2, 0.4, -0.15, 0.6);

      // Shorter bottom lobe
      drawTailLayer(0.8, 0, 0.85, 0.28, 0.55);
      drawTailLayer(0.55, Math.PI * 0.6, 0.6, 0.28, 0.45);
      drawTailLayer(0.35, Math.PI * 1.2, 0.4, 0.28, 0.35);

      ctx.restore();
    }

    // --- BODY SHAPE (single gradient + fill) ---
    const g = ctx.createLinearGradient(spine[0]!.x, spine[0]!.y, spine[spine.length - 1]!.x, spine[spine.length - 1]!.y);
    g.addColorStop(0, colorStops[0]);
    g.addColorStop(0.5, colorStops[1]);
    g.addColorStop(1, colorStops[2]);
    ctx.fillStyle = g;

    if (options?.shadow) {
      ctx.shadowColor = options.shadow.color;
      ctx.shadowBlur = options.shadow.blur;
      ctx.shadowOffsetX = options.shadow.offsetX;
      ctx.shadowOffsetY = options.shadow.offsetY;
    }

    ctx.beginPath();
    ctx.moveTo(rightX[0]!, rightY[0]!);
    for (let i = 1; i < spine.length; i++) ctx.lineTo(rightX[i]!, rightY[i]!);
    for (let i = spine.length - 1; i >= 0; i--) ctx.lineTo(leftX[i]!, leftY[i]!);
    ctx.closePath();
    ctx.fill();

    // Reset shadow
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // --- BODY HIGHLIGHT (3D effect) ---
    if (spine.length > 2) {
      ctx.beginPath();
      ctx.moveTo(spine[0]!.x, spine[0]!.y);
      for (let i = 1; i < spine.length - 1; i++) {
        ctx.lineTo(spine[i]!.x, spine[i]!.y);
      }
      ctx.lineWidth = baseSize * 0.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.stroke();
      ctx.lineWidth = baseSize * 0.3;
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.stroke();
    }

    // --- PATTERN OVERLAY ---
    this.renderPattern(ctx, fishState, spine, bodyWidths, alpha, wavePhase);

    // --- SHIMMER & PATCHES ---
    const shimmerOffset = Math.sin(wavePhase * 3) * 0.25;
    const bodyOffset = Math.sin(wavePhase) * 1.5;
    if (spine.length >= 2) {
      const head = spine[0]!;
      const shimmerX = head.x + cos(head.angle) * bodyOffset + shimmerOffset * 3;
      const shimmerY = head.y + sin(head.angle) * bodyOffset - baseSize * 0.2;
      ctx.fillStyle = FluidFishEngine.adjustColor(fishState.color, 80);
      ctx.shadowBlur = 5;
      ctx.shadowColor = fishState.color;
      ctx.globalAlpha = alpha * 0.8;
      ctx.beginPath();
      ctx.ellipse(
        shimmerX,
        shimmerY,
        Math.max(0, baseSize * 0.1),
        Math.max(0, baseSize * 0.18),
        head.angle,
        0,
        PI * 2
      );
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = alpha;
    }

    if (fishState.patchColor) {
      ctx.globalAlpha = alpha * 0.7;
      ctx.fillStyle = fishState.patchColor;
      for (let i = 1; i < spine.length - 1; i += 2) {
        const joint = spine[i]!;
        const w = bodyWidths[i] || 0;
        const patchSize = w * 0.4;
        const side = Math.cos(wavePhase + i) > 0 ? 1 : -1;
        const px = joint.x + cos(joint.angle + PI / 2 * side) * w * 0.3;
        const py = joint.y + sin(joint.angle + PI / 2 * side) * w * 0.3;
        ctx.beginPath();
        const rot = joint.angle + Math.sin(wavePhase + i) * 0.15;
        ctx.ellipse(px, py, Math.max(0, patchSize * 1.2), Math.max(0, patchSize * 0.6), rot, 0, PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha;
    }

    // --- DORSAL FIN ---
    if (spine.length > 4) {
      const startIndex = 2;
      const endIndex = spine.length - 3;
      ctx.save();
      ctx.fillStyle = cached?.finColor ?? fishState.finColor;
      ctx.globalAlpha = alpha * 0.6;
      ctx.beginPath();
      for (let i = startIndex; i <= endIndex; i++) {
        const joint = spine[i]!;
        if (i === startIndex) ctx.moveTo(joint.x, joint.y);
        else ctx.lineTo(joint.x, joint.y);
      }
      for (let i = endIndex; i >= startIndex; i--) {
        const joint = spine[i]!;
        const finHeightFactor = Math.sin(((i - startIndex) / (endIndex - startIndex)) * PI);
        const finHeight = baseSize * 1.2 * finHeightFactor;
        const sway = Math.sin(wavePhase * 1.5 - i * 0.4) * finHeight;
        const dx = joint.x + cos(joint.angle + PI/2) * sway;
        const dy = joint.y + sin(joint.angle + PI/2) * sway;
        ctx.lineTo(dx, dy);
      }
      ctx.closePath();
      ctx.fill();

      // Fin rays
      ctx.globalAlpha = alpha * 0.9;
      ctx.lineWidth = 1.0;
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      for (let i = startIndex + 1; i < endIndex; i += 1) {
        const joint = spine[i]!;
        const finHeightFactor = Math.sin(((i - startIndex) / (endIndex - startIndex)) * PI);
        const finHeight = baseSize * 1.2 * finHeightFactor;
        const sway = Math.sin(wavePhase * 1.5 - i * 0.4) * finHeight;
        ctx.beginPath();
        ctx.moveTo(joint.x, joint.y);
        ctx.lineTo(
          joint.x + cos(joint.angle + PI/2) * sway,
          joint.y + sin(joint.angle + PI/2) * sway
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // --- EYES & GILLS ---
    if (spine[0]) {
      const head = spine[0];
      const headRadius = bodyWidths[0] || baseSize * 0.9;
      const eyeOffsetForward = -baseSize * 0.3;
      const headAngle = head.angle;
      const headX = head.x;
      const headY = head.y;

      const eyeRadius = baseSize * 0.18;
      const rightEyeX = headX + cos(headAngle) * eyeOffsetForward + cos(headAngle + PI / 2) * (headRadius * 0.85);
      const rightEyeY = headY + sin(headAngle) * eyeOffsetForward + sin(headAngle + PI / 2) * (headRadius * 0.85);
      const leftEyeX = headX + cos(headAngle) * eyeOffsetForward + cos(headAngle - PI / 2) * (headRadius * 0.85);
      const leftEyeY = headY + sin(headAngle) * eyeOffsetForward + sin(headAngle - PI / 2) * (headRadius * 0.85);

      // Animated look offset
      const t = (options?.time || 0) * 0.0015;
      const dartT = Math.floor(t) + Math.pow(t % 1, 0.15);
      const dartX = Math.sin(dartT * 3.4) * 0.5;
      const dartY = Math.cos(dartT * 2.1) * 0.5;
      const lookOffsetX = dartX * eyeRadius * 0.1;
      const lookOffsetY = dartY * eyeRadius * 0.1;

      const drawFishEye = (x: number, y: number, isRight: boolean) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(headAngle);
        ctx.scale(1.1, 0.9);

        // Dark outer rim
        ctx.fillStyle = '#1a1a1a';
        ctx.beginPath();
        ctx.arc(0, 0, eyeRadius, 0, PI * 2);
        ctx.fill();
        // Metallic/Gold Iris ring
        ctx.fillStyle = '#c4a747';
        ctx.beginPath();
        ctx.arc(0, 0, eyeRadius * 0.9, 0, PI * 2);
        ctx.fill();

        // Inner iris
        ctx.fillStyle = fishState.eyeColor;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(0, 0, eyeRadius * 0.9, 0, PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
        // Massive Pupil
        const pupilYOffset = isRight ? lookOffsetY : -lookOffsetY;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.arc(lookOffsetX, pupilYOffset, eyeRadius * 0.75, 0, PI * 2);
        ctx.fill();

        // Catchlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(eyeRadius * 0.25, isRight ? eyeRadius * 0.3 : -eyeRadius * 0.3, eyeRadius * 0.15, 0, PI * 2);
        ctx.fill();
        ctx.restore();
      };

      drawFishEye(rightEyeX, rightEyeY, true);
      drawFishEye(leftEyeX, leftEyeY, false);

      // --- GILLS ---
      ctx.strokeStyle = 'rgba(0,0,0,0.2)';
      ctx.lineWidth = 1.5;
      for (let g = 0; g < 2; g++) {
        const gillOffset = baseSize * (1.2 + g * 0.3);
        const rightGillX = headX - cos(headAngle) * gillOffset + cos(headAngle + PI/2) * headRadius * 0.8;
        const rightGillY = headY - sin(headAngle) * gillOffset + sin(headAngle + PI/2) * headRadius * 0.8;
        const leftGillX = headX - cos(headAngle) * gillOffset + cos(headAngle - PI/2) * headRadius * 0.8;
        const leftGillY = headY - sin(headAngle) * gillOffset + sin(headAngle - PI/2) * headRadius * 0.8;
        ctx.beginPath();
        ctx.arc(rightGillX, rightGillY, baseSize * 0.5, headAngle - PI*0.8, headAngle - PI*0.2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(leftGillX, leftGillY, baseSize * 0.5, headAngle + PI*0.2, headAngle + PI*0.8);
        ctx.stroke();
      }
    }

    // finalize
    ctx.restore();
  }

  // Pattern rendering method
  private renderPattern(
    ctx: CanvasRenderingContext2D,
    fishState: FluidFishState,
    spine: FishSpineJoint[],
    bodyWidths: number[],
    alpha: number,
    wavePhase: number
  ): void {
    const patternType = fishState.patternType || 'none';
    if (patternType === 'none') return;

    const cos = this._cos;
    const sin = this._sin;
    const PI = this._PI;
    const baseSize = fishState.baseSize;

    ctx.save();
    ctx.globalAlpha = alpha * 0.9;

    switch (patternType) {
      case 'stripes':
        ctx.strokeStyle = 'rgba(30, 30, 50, 0.85)';
        ctx.lineWidth = baseSize * 0.22;
        ctx.lineCap = 'round';
        for (let i = 1; i < spine.length - 2; i += 2) {
          const joint = spine[i]!;
          const w = bodyWidths[i] || 0;
          const perpAngle = joint.angle + PI / 2;
          ctx.beginPath();
          ctx.moveTo(
            joint.x + cos(perpAngle) * w * 0.85,
            joint.y + sin(perpAngle) * w * 0.85
          );
          ctx.lineTo(
            joint.x - cos(perpAngle) * w * 0.85,
            joint.y - sin(perpAngle) * w * 0.85
          );
          ctx.stroke();
        }
        break;

      case 'spots':
        ctx.fillStyle = 'rgba(20, 20, 40, 0.8)';
        for (let i = 1; i < spine.length - 2; i++) {
          const joint = spine[i]!;
          const w = bodyWidths[i] || 0;
          const offsetX = sin(i * 1.7) * w * 0.5;
          const offsetY = cos(i * 2.3) * w * 0.3;
          const spotSize = w * 0.35 * (0.7 + sin(i) * 0.3);
          ctx.beginPath();
          ctx.arc(joint.x + offsetX, joint.y + offsetY, Math.max(2, spotSize), 0, PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(joint.x - offsetX * 0.7, joint.y - offsetY * 0.7, Math.max(1.5, spotSize * 0.6), 0, PI * 2);
          ctx.fill();
        }
        break;

      case 'gradient':
        const gradHead = spine[0];
        const gradTail = spine[spine.length - 1];
        if (gradHead && gradTail) {
          const grad = ctx.createLinearGradient(gradHead.x, gradHead.y, gradTail.x, gradTail.y);
          grad.addColorStop(0, 'rgba(255,200,150,0.3)');
          grad.addColorStop(0.5, 'rgba(255,100,100,0.2)');
          grad.addColorStop(1, 'rgba(200,50,100,0.3)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(this.rightSideX[0]!, this.rightSideY[0]!);
          for (let i = 1; i < spine.length; i++) ctx.lineTo(this.rightSideX[i]!, this.rightSideY[i]!);
          for (let i = spine.length - 1; i >= 0; i--) ctx.lineTo(this.leftSideX[i]!, this.leftSideY[i]!);
          ctx.closePath();
          ctx.fill();
        }
        break;

      case 'scales':
        ctx.strokeStyle = 'rgba(25, 25, 45, 0.7)';
        ctx.lineWidth = 1.5;
        for (let i = 1; i < spine.length - 2; i++) {
          const joint = spine[i]!;
          const w = bodyWidths[i] || 0;
          const scaleSize = w * 0.25;
          for (let j = -2; j <= 2; j++) {
            const perpAngle = joint.angle + PI / 2;
            const offsetX = cos(perpAngle) * j * scaleSize * 0.8;
            const offsetY = sin(perpAngle) * j * scaleSize * 0.8;
            ctx.beginPath();
            ctx.arc(joint.x + offsetX, joint.y + offsetY, Math.max(1, scaleSize * 0.5), PI * 0.8, PI * 2.2);
            ctx.stroke();
          }
        }
        break;

      case 'marble':
        ctx.strokeStyle = 'rgba(40, 30, 60, 0.75)';
        ctx.lineWidth = baseSize * 0.12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < spine.length; i++) {
          const joint = spine[i]!;
          const w = bodyWidths[i] || 0;
          const wave = sin(wavePhase * 2 + i * 0.8) * w * 0.4;
          const x = joint.x + cos(joint.angle + PI / 2) * wave;
          const y = joint.y + sin(joint.angle + PI / 2) * wave;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(20, 15, 35, 0.65)';
        ctx.lineWidth = baseSize * 0.08;
        ctx.beginPath();
        for (let i = 0; i < spine.length; i++) {
          const joint = spine[i]!;
          const w = bodyWidths[i] || 0;
          const wave = sin(wavePhase * 2 + i * 0.8 + PI) * w * 0.35;
          const x = joint.x + cos(joint.angle + PI / 2) * wave;
          const y = joint.y + sin(joint.angle + PI / 2) * wave;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        break;

      case 'koi_classic':
        ctx.fillStyle = '#b91c1c';
        ctx.globalAlpha = alpha * 0.85;
        if (spine[1]) {
          const headJoint = spine[1];
          const hw = bodyWidths[1] || 0;
          ctx.beginPath();
          ctx.ellipse(headJoint.x, headJoint.y, hw * 0.8, hw * 0.6, headJoint.angle, 0, PI * 2);
          ctx.fill();
        }
        for (let i = 4; i < spine.length - 3; i += 3) {
          const joint = spine[i]!;
          const w = bodyWidths[i] || 0;
          const side = (i % 2 === 0) ? 1 : -1;
          ctx.beginPath();
          ctx.ellipse(
            joint.x + cos(joint.angle + PI / 2 * side) * w * 0.3,
            joint.y + sin(joint.angle + PI / 2 * side) * w * 0.3,
            w * 0.6, w * 0.4, joint.angle + sin(i) * 0.3, 0, PI * 2
          );
          ctx.fill();
        }
        break;

      case 'sakura':
        ctx.fillStyle = '#db2777';
        ctx.globalAlpha = alpha * 0.75;
        for (let i = 2; i < spine.length - 2; i += 2) {
          const joint = spine[i]!;
          const w = bodyWidths[i] || 0;
          const petalSize = w * 0.3;
          for (let p = 0; p < 5; p++) {
            const petalAngle = (p / 5) * PI * 2 + wavePhase * 0.5;
            const px = joint.x + cos(petalAngle) * petalSize;
            const py = joint.y + sin(petalAngle) * petalSize;
            ctx.beginPath();
            ctx.ellipse(px, py, petalSize * 0.4, petalSize * 0.2, petalAngle, 0, PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(joint.x, joint.y, petalSize * 0.2, 0, PI * 2);
          ctx.fill();
          ctx.fillStyle = '#db2777';
        }
        break;
    }

    ctx.restore();
  }

  // Separate glow effect that renders BEFORE the fish body (aura effect like orbs)
  private renderGlowAura(
    ctx: CanvasRenderingContext2D,
    fishState: FluidFishState,
    spine: FishSpineJoint[],
    bodyWidths: number[],
    alpha: number,
    wavePhase: number,
    time: number
  ): void {
    if (!fishState.hasGlow) return;

    const cos = this._cos;
    const sin = this._sin;
    const PI = this._PI;
    const baseSize = fishState.baseSize;
    const seconds = time * 0.001;

    const fishColor = fishState.color || '#ff6b35';
    let hue = 30;
    if (fishColor.startsWith('#')) {
      const r = parseInt(fishColor.slice(1, 3), 16);
      const g = parseInt(fishColor.slice(3, 5), 16);
      const b = parseInt(fishColor.slice(5, 7), 16);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      if (max === min) hue = 0;
      else if (max === r) hue = ((g - b) / (max - min)) * 60;
      else if (max === g) hue = ((b - r) / (max - min)) * 60 + 120;
      else hue = ((r - g) / (max - min)) * 60 + 240;
      hue = ((hue % 360) + 360) % 360;
    }

    const glowPulse = 0.7 + sin(wavePhase * 3 + seconds) * 0.3;
    const shimmerHue = hue + sin(seconds * 2) * 15;

    ctx.save();

    const midIndex = Math.floor(spine.length / 2);
    const centerJoint = spine[midIndex] || spine[0];
    const centerX = centerJoint?.x || 0;
    const centerY = centerJoint?.y || 0;
    const maxWidth = Math.max(...bodyWidths) * 1.5;

    // 1. Large Ambient Halo
    const ambientGlow = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, maxWidth * 4
    );
    ambientGlow.addColorStop(0, `hsla(${shimmerHue}, 85%, 70%, ${alpha * 0.25 * glowPulse})`);
    ambientGlow.addColorStop(1, `hsla(${shimmerHue}, 85%, 70%, 0)`);
    ctx.fillStyle = ambientGlow;
    ctx.beginPath();
    ctx.arc(centerX, centerY, maxWidth * 4, 0, PI * 2);
    ctx.fill();

    // 2. Body-following glow trail
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < spine.length; i++) {
      const joint = spine[i]!;
      const w = (bodyWidths[i] || 0) * 1.8;
      const innerGlow = ctx.createRadialGradient(
        joint.x, joint.y, w * 0.2,
        joint.x, joint.y, w * 1.5
      );
      innerGlow.addColorStop(0, `hsla(${shimmerHue}, 85%, 90%, ${alpha * 0.5 * glowPulse})`);
      innerGlow.addColorStop(0.5, `hsla(${shimmerHue}, 85%, 70%, ${alpha * 0.25 * glowPulse})`);
      innerGlow.addColorStop(1, `hsla(${shimmerHue}, 85%, 70%, 0)`);
      ctx.fillStyle = innerGlow;
      ctx.beginPath();
      ctx.arc(joint.x, joint.y, w * 1.5, 0, PI * 2);
      ctx.fill();
    }

    // 3. Bright core along body
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowColor = `hsla(${shimmerHue}, 100%, 50%, 1)`;
    ctx.shadowBlur = 15 * glowPulse;
    ctx.fillStyle = `hsla(${shimmerHue}, 100%, 95%, ${alpha * 0.4 * glowPulse})`;
    ctx.beginPath();
    ctx.moveTo(this.rightSideX[0]!, this.rightSideY[0]!);
    for (let i = 1; i < spine.length; i++) {
      ctx.lineTo(this.rightSideX[i]!, this.rightSideY[i]!);
    }
    for (let i = spine.length - 1; i >= 0; i--) {
      ctx.lineTo(this.leftSideX[i]!, this.leftSideY[i]!);
    }
    ctx.closePath();
    ctx.fill();

    // 4. Tiny orbiting motes
    ctx.shadowBlur = 0;
    ctx.fillStyle = `hsla(${shimmerHue}, 100%, 90%, ${alpha * 0.6 * glowPulse})`;
    for (let j = 0; j < 4; j++) {
      const orbitAngle = seconds * (1.5 + j * 0.5) + j * 1.5;
      const orbitDist = maxWidth * 1.5;
      const mx = centerX + cos(orbitAngle) * orbitDist;
      const my = centerY + sin(orbitAngle) * orbitDist;
      ctx.beginPath();
      ctx.arc(mx, my, 2, 0, PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
