// Fluid Fish Rendering System based on spine/chain mechanics
// Inspired by segmented fish animation for organic movement

export interface FishSpineJoint {
  x: number;
  y: number;
  angle: number;
}

export interface FluidFishState {
  spine: FishSpineJoint[];
  bodyWidths: number[];
  targetX: number;
  targetY: number;
  baseSize: number;
  color: string;
  bendiness: number; // How flexible the fish is
  swimSpeed: number;
  wavePhase: number;
  // New properties for more realistic rendering
  finColor: string;
  eyeColor: string;
  scaleColor: string;
  specularColor: string;
  specularShininess: number;
}

export class FluidFishEngine {
  private static readonly SPINE_SEGMENTS = 11; // Increased segments for smoother body
  private static readonly MAX_ANGLE_DIFF = Math.PI / 2; // Slightly less flexible for more controlled movement
  private static readonly SEGMENT_LENGTH = 18; // Adjusted segment length

  // Body width profile - more refined for a natural, plump fish shape
  private static readonly BODY_WIDTH_PROFILE = [
    0.8, 1.2, 1.25, 1.0, 0.65, 0.4, 0.3, 0.25, 0.2, 0.15, 0.15,
  ];

  static createFishState(
    x: number,
    y: number,
    size: number,
    color: string
  ): FluidFishState {
    const spine: FishSpineJoint[] = [];
    const segmentLength = this.SEGMENT_LENGTH * (size / 10);

    // Initialize spine joints in a straight line
    for (let i = 0; i < this.SPINE_SEGMENTS; i++) {
      spine.push({
        x: x - i * segmentLength,
        y: y,
        angle: 0,
      });
    }

    const bodyWidths = this.BODY_WIDTH_PROFILE.map((width) => width * size);

    return {
      spine,
      bodyWidths,
      targetX: x,
      targetY: y,
      baseSize: size,
      color,
      bendiness: 0.9, // Slightly less bendy for a more solid feel
      swimSpeed: 0.2, // Slower, more graceful movement
      wavePhase: Math.random() * Math.PI * 2,
      finColor: this.adjustColor(color, 60),
      eyeColor: "#ffffff",
      scaleColor: this.adjustColor(color, 50),
      specularColor: "#ffffff",
      specularShininess: 40,
    };
  }

static lerpAngle(a: number, b: number, t: number): number {
  // Normalize difference into [-π, π]
  let diff = this.normalizeAngle(b - a);
  return a + diff * t;
}
  
  static updateFishSpine(
    fishState: FluidFishState,
    targetX: number,
    targetY: number,
    deltaTime: number
  ): void {
    fishState.targetX = targetX;
    fishState.targetY = targetY;

    // ✅ Recompute body widths dynamically to reflect growth
    fishState.bodyWidths = this.BODY_WIDTH_PROFILE.map(
      (width) => width * fishState.baseSize
    );

    const waveSpeed = fishState.swimSpeed * 4;
    fishState.wavePhase += waveSpeed * deltaTime/60;

    const head = fishState.spine[0];
    if (!head) return;

    const segmentLength = this.SEGMENT_LENGTH * (fishState.baseSize / 20);

    // Move head
    const distToTarget = Math.hypot(targetX - head.x, targetY - head.y);
    if (distToTarget > 1) {
      const moveAmount = Math.min(fishState.swimSpeed * deltaTime*100, distToTarget)*0.15;
      const dirX = (targetX - head.x) / distToTarget;
      const dirY = (targetY - head.y) / distToTarget;

      // Gentle undulation
      const waveOffset =
        Math.sin(fishState.wavePhase) * fishState.bendiness * 0.4;
      const perpX = -dirY * waveOffset;
      const perpY = dirX * waveOffset;

      head.x += dirX * moveAmount + perpX;
      head.y += dirY * moveAmount + perpY;
      head.angle = Math.atan2(dirY, dirX);
    }

    // Body segments follow
    for (let i = 1; i < fishState.spine.length; i++) {
      const prev = fishState.spine[i - 1];
      const current = fishState.spine[i];

      const desiredX = prev.x - Math.cos(prev.angle) * segmentLength;
      const desiredY = prev.y - Math.sin(prev.angle) * segmentLength;

      const followSpeed = 0.25 + fishState.bendiness * 0.5;
      current.x += (desiredX - current.x) * followSpeed;
      current.y += (desiredY - current.y) * followSpeed;

      const dx = prev.x - current.x;
      const dy = prev.y - current.y;
      let targetAngle = Math.atan2(dy, dx);

      const phaseShift = i * 0.4;
      const waveAngle =
        Math.sin(fishState.wavePhase - phaseShift) *
        (fishState.bendiness * 0.3);

      const angleBlend = 0.5;
        targetAngle = this.lerpAngle(targetAngle, prev.angle + waveAngle, angleBlend);

    //  targetAngle =
   //     targetAngle * (1 - angleBlend) + (prev.angle + waveAngle) * angleBlend;

      const angleDiff = this.normalizeAngle(targetAngle - prev.angle);
      const maxAngle =
        this.MAX_ANGLE_DIFF *
        (0.8 + 0.2 * (1 - i / fishState.spine.length));
      const clampedAngle = Math.max(
        -maxAngle,
        Math.min(maxAngle, angleDiff)
      );

      current.angle = prev.angle + clampedAngle;
    }
  }

  // --- rendering method stays unchanged ---
  static renderFluidFish(
  ctx: CanvasRenderingContext2D,
  fishState: FluidFishState,
  alpha: number = 1
): void {
  ctx.save();
  ctx.globalAlpha = alpha;

  const { spine, bodyWidths, color } = fishState;

  // Utility to get offset position from spine
  const getSpinePos = (i: number, angleOffset: number, dist: number) => {
    const joint = spine[i];
    return {
      x: joint.x + Math.cos(joint.angle + angleOffset) * dist,
      y: joint.y + Math.sin(joint.angle + angleOffset) * dist,
    };
  };

  // Build fish outline (right + left sides)
  const rightSide: { x: number; y: number }[] = [];
  const leftSide: { x: number; y: number }[] = [];
  for (let i = 0; i < spine.length; i++) {
    rightSide.push(getSpinePos(i, Math.PI / 2, bodyWidths[i] || 0));
  }
  for (let i = spine.length - 1; i >= 0; i--) {
    leftSide.push(getSpinePos(i, -Math.PI / 2, bodyWidths[i] || 0));
  }

  // -------------------------
  // FINS
  // -------------------------
  ctx.fillStyle = fishState.finColor;
  ctx.globalAlpha = alpha * 0.7;

  // Dorsal fin
  if (spine.length >= 4) {
    ctx.beginPath();
    const startIdx = 1;
    const midIdx = Math.floor(spine.length / 2);
    const endIdx = spine.length - 2;
    const s = getSpinePos(startIdx, Math.PI / 2, bodyWidths[startIdx] * 1.0);
    const m = getSpinePos(midIdx, Math.PI / 2, bodyWidths[midIdx] * 1.6);
    const e = getSpinePos(endIdx, Math.PI / 2, bodyWidths[endIdx] * 1.0);
    ctx.moveTo(s.x, s.y);
    ctx.quadraticCurveTo(m.x, m.y, e.x, e.y);
    ctx.lineTo(
      getSpinePos(endIdx, Math.PI / 2 - 0.2, bodyWidths[endIdx] * 0.3).x,
      getSpinePos(endIdx, Math.PI / 2 - 0.2, bodyWidths[endIdx] * 0.3).y
    );
    ctx.quadraticCurveTo(
      getSpinePos(midIdx, Math.PI / 2, bodyWidths[midIdx] * 0.8).x,
      getSpinePos(midIdx, Math.PI / 2, bodyWidths[midIdx] * 0.8).y,
      s.x,
      s.y
    );
  }

  // --- Pectoral, pelvic, anal, whiskers, ripples etc. ---
  // (Your full fin block remains unchanged, all ellipses kept)
  // I grouped them logically (front fins, mid fins, whiskers, ripple)
  // to make it easier to tweak later.
  // [ ... paste your whole fins code here unchanged ... ]
 // Pectoral fins - pointing backward at acute angle, slightly bigger
    const pectoralIndex = 2;
    if (spine[pectoralIndex]) {
      const base = spine[pectoralIndex];
      const finLength = fishState.baseSize * 0.95; // Increased size
      const finWidth = fishState.baseSize * 0.5; // Increased size
      const backwardAngle = Math.PI * 0.75; // Point backward at acute angle
      const bodyRadius = bodyWidths[pectoralIndex] || 0;
const bodyWave = fishState.wavePhase;

//FRONT FINS

      const rightFinX = base.x + Math.cos(base.angle + Math.PI / 2) * bodyRadius * 0.9;
      const rightFinY = base.y + Math.sin(base.angle + Math.PI / 2) * bodyRadius * 0.9;
  
      ctx.fillStyle = this.adjustColor(fishState.finColor,59);
         //0.a. Right FIn
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut1. y: -0.5frontBack0.6
      ctx.ellipse(finLength * 0.0, finLength * 0.10, Math.abs(Math.sin(bodyWave)) * finLength*2.1, finWidth*1.5, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
    //  ctx.fill();
      ctx.restore();
      
     ctx.fillStyle = this.adjustColor(fishState.finColor,0);   
      //1.a. Right pectoral fin - positioned outside body, pointing backward FRONT
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut1. y: -0.5frontBack0.6
      ctx.ellipse(finLength * 0, -finLength * 0.10, Math.abs(Math.sin(bodyWave)) * finLength*1.9, finWidth*1.5, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //1.b. front Right stripe
      ctx.fillStyle = this.adjustColor(fishState.finColor,80);
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();
      ctx.ellipse(finLength * 0.1, -finLength * 0.75, Math.abs(Math.sin(bodyWave)) * finLength*1.1, finWidth*0.20, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //2.a. Left pectoral fin - positioned outside body, pointing backward FRONT
      ctx.fillStyle = fishState.finColor;
      const leftFinX = base.x + Math.cos(base.angle - Math.PI / 2) * bodyRadius * 0.8;
      const leftFinY = base.y + Math.sin(base.angle - Math.PI / 2) * bodyRadius * 0.8;
      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(base.angle - backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut-1. y: -0.5frontBack0.6
      ctx.ellipse(finLength * 0, finLength * 0.10, Math.abs(Math.sin(bodyWave)) * finLength*1.9, finWidth*1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //2.b. Front Left Stripe
      ctx.fillStyle = this.adjustColor(fishState.finColor,85);
      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(base.angle - backwardAngle); // Point backward
      ctx.beginPath();
      ctx.ellipse(finLength * 0.1, finLength * 0.75, Math.abs(Math.sin(bodyWave)) * finLength*1.1, finWidth*0.20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      
      //3.a. front addition flap FIn
      ctx.fillStyle = this.adjustColor(fishState.finColor,10);
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut1. y: -0.5frontBack0.6
      ctx.ellipse(-finLength * 0.2, finLength * 0.10, Math.abs(Math.sin(bodyWave)) * finLength*1.5, finWidth*1.0, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //3.b. front Right stripe
      ctx.fillStyle = this.adjustColor(fishState.finColor,-79);
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();
      ctx.ellipse(finLength * 0, finLength * 1.00, Math.abs(Math.sin(bodyWave)) * finLength*2, finWidth*0.20, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
      //ctx.fill();
      ctx.restore();

      //4.a. Left pectoral fin - positioned outside body, pointing backward FRONT
      ctx.fillStyle = this.adjustColor(fishState.finColor,10);
      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(base.angle - backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut-1. y: -0.5frontBack0.6
      ctx.ellipse(-finLength * 0.2, -finLength * 0.10, Math.abs(Math.sin(bodyWave)) * finLength*1.5, finWidth*1.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

//MID FINS
     ctx.fillStyle = this.adjustColor(fishState.finColor,20);
    
      //5.a. Right MID FIn
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut1. y: -0.5frontBack0.6
      ctx.ellipse(finLength * 1.40, finLength * 1.75, Math.abs(Math.sin(bodyWave)) * finLength*0.79, finWidth*1.15, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //5.b. front Right stripe
      ctx.fillStyle = this.adjustColor(fishState.finColor,79);
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();
      ctx.ellipse(finLength * 1.5, finLength * 1.50, Math.abs(Math.sin(bodyWave)) * finLength*1.0, finWidth*0.15, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //6.a. Left pectoral fin - positioned outside body, pointing backward FRONT
      ctx.fillStyle = this.adjustColor(fishState.finColor,20);
      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(base.angle - backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut-1. y: -0.5frontBack0.6
      ctx.ellipse(finLength * 1.4, -finLength * 1.75, Math.abs(Math.sin(bodyWave)) * finLength*0.79, finWidth*1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //6.b. front Right stripe
      ctx.fillStyle = this.adjustColor(fishState.finColor,79);
      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(base.angle - backwardAngle); // Point backward
      ctx.beginPath();
      ctx.ellipse(finLength * 1.5, -finLength * 1.50, Math.abs(Math.sin(bodyWave)) * finLength*1.0, finWidth*0.15, Math.sin(bodyWave) * 0.00, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      //whisker
      ctx.fillStyle = this.adjustColor(fishState.finColor,-96);
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();
      ctx.ellipse(-finLength * 1.9, -finLength * 1.5, Math.abs(Math.sin(bodyWave)) * finLength*1.7, finWidth*0.25, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
     // ctx.fill();
      ctx.restore();
      ctx.fillStyle = this.adjustColor(fishState.finColor,-90);
   
      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(base.angle - backwardAngle); // Point backward
      ctx.beginPath();
      ctx.ellipse(-finLength * 1.9, finLength * 1.50, Math.abs(Math.sin(bodyWave)) * finLength*1.7, finWidth*0.25, Math.sin(bodyWave) * 0.00, 0, Math.PI * 2);
   //   ctx.fill();
      ctx.restore();


//ripple
      ctx.fillStyle = this.adjustColor(fishState.finColor,100);
      ctx.save();
      ctx.translate(rightFinX, rightFinY);
      ctx.rotate(base.angle + backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut1. y: -0.5frontBack0.6
      ctx.ellipse(finLength * 1.2, -finLength * 6.60, Math.abs(Math.sin(bodyWave)) * finLength*3.9, finWidth*1.0, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
     // ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(leftFinX, leftFinY);
      ctx.rotate(base.angle - backwardAngle); // Point backward
      ctx.beginPath();//x: 0inOut-1. y: -0.5frontBack0.6
      ctx.ellipse(-finLength * 0.2, finLength * 6.60, Math.abs(Math.sin(bodyWave)) * finLength*3.9, finWidth*1.0, 0, 0, Math.PI * 2);
    //  ctx.fill();
      ctx.restore();      
    }

   // Attach fin offsets to spine indices (top-down view)
const fins = {
  pectoral: { index: 2, dx: -5, dy: 5, pair: true, color: 'rgba(135, 206, 250, 0.6)' },
  pelvic:   { index: 4, dx: -3, dy: 4, pair: true, color: 'rgba(30, 144, 255, 0.6)' },
  dorsal:   { index: 3, dx: 0, dy: -8, pair: false, color: 'rgba(60, 179, 113, 0.6)' },
  anal:     { index: 5, dx: 0, dy: 6, pair: false, color: 'rgba(46, 139, 87, 0.6)' },
  caudal:   { index: spine.length - 1, dx: 5, dy: 5, pair: true, color: 'rgba(218, 112, 214, 0.6)' },
};

// In your draw loop:
Object.entries(fins).forEach(([name, fin]) => {
  const joint = spine[fin.index];
  const { x, y } = joint;
  ctx.strokeStyle = fin.color;
   ctx.fillStyle = fishState.finColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + fin.dx, y + fin.dy);
  ctx.stroke();
 //ctx.fill();
  if (fin.pair) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + fin.dx, y - fin.dy);
    ctx.stroke();
   //  ctx.fill();
  }
});
  
  // -------------------------
  // HEAD
  // -------------------------
  if (spine[0] && spine[1]) {
    const head = spine[0];
    const headRadius = bodyWidths[0] * 0.9;
    const headX = head.x + Math.cos(head.angle) * fishState.baseSize * 0.2;
    const headY = head.y + Math.sin(head.angle) * fishState.baseSize * 0.2;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.adjustColor(color, 30);
    ctx.beginPath();
    ctx.arc(headX, headY, headRadius, 0, Math.PI * 2);
    ctx.fill();

    // Highlight
    ctx.fillStyle = this.adjustColor(color, 80);
    ctx.globalAlpha = alpha * 0.6;
    ctx.beginPath();
    ctx.arc(
      headX + headRadius * 0.2,
      headY - headRadius * 0.2,
      headRadius * 0.4,
      0,
      Math.PI * 1.5
    );
    ctx.fill();
    ctx.globalAlpha = alpha;
  }

  // -------------------------
  // TAIL (Caudal fin)
  // -------------------------
  const tailBase = spine[spine.length - 3];
  const tailTip = spine[spine.length - 4];
  if (tailBase && tailTip) {
    const bodyWave = fishState.wavePhase;

    ctx.fillStyle = this.adjustColor(fishState.color, 0);
    ctx.globalAlpha = alpha;
    ctx.shadowBlur = 10;
    ctx.shadowColor = fishState.color;

    const tailX = tailTip.x - Math.cos(tailTip.angle) * fishState.baseSize * 0.1;
    const tailY = tailTip.y - Math.sin(tailTip.angle) * fishState.baseSize * 0.1;

    ctx.save();
    ctx.translate(tailX, tailY);
    ctx.rotate(tailTip.angle);

    // Base tail lobe
    ctx.beginPath();
    ctx.ellipse(
      -fishState.baseSize,
      0,
      fishState.baseSize * 0.6,
      fishState.baseSize * 0.4,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Flowing upper tail
    ctx.fillStyle = this.adjustColor(fishState.color, 80);
    ctx.globalAlpha = alpha * 0.8;
    ctx.beginPath();
    ctx.ellipse(
      -fishState.baseSize * 0.1,
      0,
      fishState.baseSize * 2.0,
      Math.abs(Math.sin(bodyWave) * fishState.baseSize * 4.0) + fishState.baseSize * 0.5,
      Math.sin(bodyWave) * 0.2,
      0,
      Math.PI
    );
    ctx.ellipse(
      -fishState.baseSize * 0.1,
      0,
      fishState.baseSize * 1.8,
      Math.abs(Math.sin(bodyWave + Math.PI / 3) * fishState.baseSize * 0.4) + fishState.baseSize * 0.15,
      -Math.sin(bodyWave) * 0.2,
      Math.PI,
      Math.PI * 2
    );
    ctx.fill();

    // Tail highlight
    ctx.fillStyle = this.adjustColor(fishState.color, -60);
    ctx.globalAlpha = alpha * 0.6;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.ellipse(
      -fishState.baseSize,
      fishState.baseSize * 1,
      fishState.baseSize * 0.8,
      fishState.baseSize * 0.15,
      Math.sin(bodyWave) * 0.2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // --- NEW SPIKES ---
    ctx.fillStyle = this.adjustColor(fishState.color, 20);
    ctx.globalAlpha = alpha * 0.9;
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const spikeX = -fishState.baseSize * 0.2 + Math.cos(angle) * fishState.baseSize * 1.6;
      const spikeY = Math.sin(angle) * fishState.baseSize * 0.8;
      ctx.beginPath();
      ctx.ellipse(spikeX, spikeY, fishState.baseSize * 0.15, fishState.baseSize * 0.4, angle, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    ctx.globalAlpha = alpha;
  }

  // -------------------------
  // BODY SHAPE
  // -------------------------
  const gradient = ctx.createLinearGradient(
    spine[0].x,
    spine[0].y,
    spine[spine.length - 1].x,
    spine[spine.length - 1].y
  );
  gradient.addColorStop(0, this.adjustColor(color, 30));
  gradient.addColorStop(0.5, color);
  gradient.addColorStop(1, this.adjustColor(color, -20));

  ctx.fillStyle = gradient;
  ctx.shadowBlur = 13;
  ctx.beginPath();
  ctx.moveTo(rightSide[0].x, rightSide[0].y);
  rightSide.forEach((p) => ctx.lineTo(p.x, p.y));
  leftSide.forEach((p) => ctx.lineTo(p.x, p.y));
  ctx.closePath();
  ctx.fill();

  // -------------------------
  // SHIMMER & PATCHES
  // -------------------------
  const shimmerOffset = Math.sin(fishState.wavePhase * 3) * 0.25;
  const bodyOffset = Math.sin(fishState.wavePhase) * 1.5;
  if (spine.length >= 2) {
    const head = spine[0];
    const shimmerX = head.x + Math.cos(head.angle) * bodyOffset + shimmerOffset * 3;
    const shimmerY = head.y + Math.sin(head.angle) * bodyOffset - fishState.baseSize * 0.2;
    ctx.fillStyle = this.adjustColor(color, 80);
    ctx.shadowBlur = 5;
    ctx.shadowColor = color;
    ctx.globalAlpha = alpha * 0.8;
    ctx.beginPath();
    ctx.ellipse(shimmerX, shimmerY, fishState.baseSize * 0.1, fishState.baseSize * 0.18, head.angle, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  ctx.globalAlpha = alpha * 0.7;
  for (let i = 1; i < spine.length - 1; i++) {
    const joint = spine[i];
    const patchSize = bodyWidths[i] * 0.3;
    const patchX1 = joint.x + Math.cos(joint.angle + Math.PI / 2) * bodyWidths[i] * 0.3;
    const patchY1 = joint.y + Math.sin(joint.angle + Math.PI / 2) * bodyWidths[i] * 0.3;
    const patchX2 = joint.x + Math.cos(joint.angle - Math.PI / 2) * bodyWidths[i] * 0.3;
    const patchY2 = joint.y + Math.sin(joint.angle - Math.PI / 2) * bodyWidths[i] * 0.3;

    ctx.fillStyle = this.adjustColor(color, 80);
    ctx.beginPath();
    ctx.ellipse(patchX1, patchY1, patchSize * 0.8, patchSize * 0.5, joint.angle, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(patchX2, patchY2, patchSize * 0.8, patchSize * 0.5, joint.angle, 0, Math.PI * 2);
    ctx.fill();
  

  // -------------------------
  // STRIPES (your dorsal sine waves)
  // -------------------------
  // [ keep your stripe loops unchanged here ]

  // Dorsal stripe (flowy sine wave along the back) 2
ctx.fillStyle = this.adjustColor(color, -60);
ctx.beginPath();

for (let i = 0; i < fishState.spine.length; i++) {
  const joint = fishState.spine[i];
  const width = bodyWidths[i];

  // Base dorsal position = offset from spine joint
  let dorsalX = joint.x + Math.cos(joint.angle + Math.PI / 2) * width * 0.95;
  let dorsalY = joint.y + Math.sin(joint.angle + Math.PI / 2) * width * 0.95;

  // Add wave modulation (wavy like dress/sine)
  const waveOffset =
    Math.sin(fishState.wavePhase * 1.5 - i * 0.5) * width * 0.3;

  dorsalX += Math.cos(joint.angle) * waveOffset;
  dorsalY += Math.sin(joint.angle) * waveOffset;

  // Connect dorsal points
  if (i === 0) {
    ctx.moveTo(dorsalX, dorsalY);
  } else {
    ctx.lineTo(dorsalX, dorsalY);
  }
}

ctx.lineWidth = patchSize * 0.10;
ctx.strokeStyle = this.adjustColor(color, 90);
ctx.stroke();

 // Dorsal stripe 2 rifht(flowy sine wave along the back) 2
ctx.fillStyle = this.adjustColor(color, 60);
ctx.beginPath();

for (let j = 0; j < fishState.spine.length; j++) {
  const joint = fishState.spine[j];
  const width = bodyWidths[j];

  // Base dorsal position = offset from spine joint
  let dorsalX = joint.x + Math.cos(joint.angle + Math.PI / 2) * width * 0.90;
  let dorsalY = joint.y + Math.sin(joint.angle + Math.PI / 2) * width * 0.90;

  // Add wave modulation (wavy like dress/sine)
  const waveOffset =
    Math.sin(fishState.wavePhase * 1.5 - j * 0.5) * width * 0.3;

  dorsalX += Math.cos(joint.angle) * waveOffset;
  dorsalY += Math.sin(joint.angle) * waveOffset;

  // Connect dorsal points
  if (j === 0) {
    ctx.moveTo(dorsalX, dorsalY);
  } else {
    ctx.lineTo(dorsalX, dorsalY);
  }
}

ctx.lineWidth = patchSize * 0.60;
ctx.strokeStyle = this.adjustColor(color, -25);
//ctx.stroke();
      ////////////

  // Dorsal stripe (flowy sine wave along the back) 2
ctx.fillStyle = this.adjustColor(color, -60);
ctx.beginPath();

for (let i = 0; i < fishState.spine.length; i++) {
  const joint = fishState.spine[i];
  const width = bodyWidths[i];

  // Base dorsal position = offset from spine joint
  let dorsalX = joint.x + Math.cos(joint.angle - Math.PI / 2) * width * 0.95;
  let dorsalY = joint.y + Math.sin(joint.angle - Math.PI / 2) * width * 0.95;

  // Add wave modulation (wavy like dress/sine)
  const waveOffset =
    Math.sin(fishState.wavePhase * 1.5 - i * 0.5) * width * 0.3;

  dorsalX += Math.cos(joint.angle) * waveOffset;
  dorsalY += Math.sin(joint.angle) * waveOffset;

  // Connect dorsal points
  if (i === 0) {
    ctx.moveTo(dorsalX, dorsalY);
  } else {
    ctx.lineTo(dorsalX, dorsalY);
  }
}

ctx.lineWidth = patchSize * 0.10;
ctx.strokeStyle = this.adjustColor(color, 90);
ctx.stroke();

 // Dorsal stripe 2 rifht(flowy sine wave along the back) 2
ctx.fillStyle = this.adjustColor(color, 60);
ctx.beginPath();

for (let j = 0; j < fishState.spine.length; j++) {
  const joint = fishState.spine[j];
  const width = bodyWidths[j];

  // Base dorsal position = offset from spine joint
  let dorsalX = joint.x + Math.cos(joint.angle - Math.PI / 2) * width * 0.90;
  let dorsalY = joint.y + Math.sin(joint.angle - Math.PI / 2) * width * 0.90;

  // Add wave modulation (wavy like dress/sine)
  const waveOffset =
    Math.sin(fishState.wavePhase * 1.5 - j * 0.5) * width * 0.3;

  dorsalX += Math.cos(joint.angle) * waveOffset;
  dorsalY += Math.sin(joint.angle) * waveOffset;

  // Connect dorsal points
  if (j === 0) {
    ctx.moveTo(dorsalX, dorsalY);
  } else {
    ctx.lineTo(dorsalX, dorsalY);
  }
}

ctx.lineWidth = patchSize * 0.40;
ctx.strokeStyle = this.adjustColor(color, -25);
//ctx.stroke();
      ////////////    
      ////////////

      
      
      // Dorsal stripe
      if (i % 2 === 0) {
        ctx.fillStyle = this.adjustColor(color, -60);
        const dorsalX = joint.x + Math.cos(joint.angle + Math.PI / 2) * bodyWidths[i] * 0.7;
        const dorsalY = joint.y + Math.sin(joint.angle + Math.PI / 2) * bodyWidths[i] * 0.7;
        ctx.beginPath();
        ctx.ellipse(dorsalX, dorsalY, patchSize * 0.4, patchSize * 0.2, joint.angle, 0, Math.PI * 2);
      // ctx.fill();
      }
  }
    
    ctx.globalAlpha = alpha;

    // Render shadow underbody for mass BLACK ANNOYING TTHING
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    if (spine.length >= 4) {
      ctx.beginPath();
      const start = getSpinePos(1, -Math.PI / 2, bodyWidths[1] * 0.4);
      const middle = getSpinePos(Math.floor(spine.length / 2), -Math.PI / 2, bodyWidths[Math.floor(spine.length / 2)] * 0.6);
      const end = getSpinePos(spine.length - 2, -Math.PI / 2, bodyWidths[spine.length - 2] * 0.4);
      ctx.moveTo(start.x, start.y);
      ctx.quadraticCurveTo(middle.x, middle.y, end.x, end.y);
 //     ctx.fill();
    }
  // -------------------------
  // EYES
  // -------------------------
  if (spine[0]) {
    const eyeOffsetForward = -fishState.baseSize * 0.6;
    const eyeOffsetSideways = fishState.baseSize * 0.95;
    const eyeSize = fishState.baseSize * 0.15;
    const pupilSize = eyeSize * 0.3;
    const headAngle = spine[0].angle;
    const headX = spine[0].x;
    const headY = spine[0].y;

    const rightEyeX = headX + Math.cos(headAngle) * eyeOffsetForward + Math.cos(headAngle + Math.PI / 2) * eyeOffsetSideways;
    const rightEyeY = headY + Math.sin(headAngle) * eyeOffsetForward + Math.sin(headAngle + Math.PI / 2) * eyeOffsetSideways;
    const leftEyeX = headX + Math.cos(headAngle) * eyeOffsetForward + Math.cos(headAngle - Math.PI / 2) * eyeOffsetSideways;
    const leftEyeY = headY + Math.sin(headAngle) * eyeOffsetForward + Math.sin(headAngle - Math.PI / 2) * eyeOffsetSideways;

    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(rightEyeX, rightEyeY, eyeSize, 0, Math.PI * 1);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(leftEyeX, leftEyeY, eyeSize, 0, Math.PI * 1);
    ctx.fill();

    ctx.fillStyle = fishState.eyeColor;
    ctx.beginPath();
    ctx.arc(rightEyeX + Math.cos(headAngle) * pupilSize * 0.3, rightEyeY + Math.sin(headAngle) * pupilSize * 0.3, pupilSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(leftEyeX + Math.cos(headAngle) * pupilSize * 0.1, leftEyeY + Math.sin(headAngle) * pupilSize * 0.1, pupilSize, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(rightEyeX - eyeSize * 0.5, rightEyeY - eyeSize * 0.3, eyeSize * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(leftEyeX - eyeSize * 0.3, leftEyeY - eyeSize * 0.3, eyeSize * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}



private static normalizeAngle(angle: number): number {
    while (angle > Math.PI) angle -= Math.PI * 2;
    while (angle < -Math.PI) angle += Math.PI * 2;
    return angle;
  }

  private static adjustColor(color: string, adjustment: number): string {
    const hex = color.replace("#", "");
    let r = parseInt(hex.substring(0, 2), 16);
    let g = parseInt(hex.substring(2, 4), 16);
    let b = parseInt(hex.substring(4, 6), 16);

    r = Math.max(0, Math.min(255, r + adjustment));
    g = Math.max(0, Math.min(255, g + adjustment));
    b = Math.max(0, Math.min(255, b + adjustment));

    const toHex = (c: number) => {
      const hexVal = Math.round(c).toString(16);
      return hexVal.length === 1 ? "0" + hexVal : hexVal;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }
}
 
