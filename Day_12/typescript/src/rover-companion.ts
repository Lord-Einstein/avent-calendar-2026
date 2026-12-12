import roverStyles from "./rover-companion.css?inline";
import roverIllustration from "./rover-illustration.svg?raw";

const MAX_GAZE_OFFSET = 18;
const MAX_GLINT_LAG = 3;
const GAZE_RESPONSE_MS = 90;
const GLINT_RESPONSE_MS = 160;
const SETTLED_DISTANCE = 0.03;

class RoverCompanion extends HTMLElement {

  private readonly svg: SVGSVGElement;
  private readonly lens: SVGCircleElement;
  private readonly gaze: SVGGElement;
  private readonly glint: SVGGElement;

  private targetX = 0;
  private targetY = 0;
  private currentX = 0;
  private currentY = 0;
  private glintX = 0;
  private glintY = 0;
  private animationFrame: number | null = null;
  private previousFrameTime: number | null = null;


  constructor() {
    super();

    const shadow = this.attachShadow({ mode: "open" });
    shadow.innerHTML = `
        <style>${roverStyles}</style>

        <figure class="scene">
            ${roverIllustration}

            <a class="return-link" href="https://codadvent.fr/">
            <span>RETOUR À LA BASE</span>
            <span aria-hidden="true">↗</span>
            </a>

            <figcaption>
            <span class="signal">ROVER // SIGNAL RÉTABLI</span><br />
            « J’ai trouvé la sortie. Enfin, je crois. »
            </figcaption>
        </figure>
        `;

    const svg = shadow.querySelector<SVGSVGElement>("svg");
    const lens = shadow.querySelector<SVGCircleElement>(".lens");
    const gaze = shadow.querySelector<SVGGElement>(".gaze");
    const glint = shadow.querySelector<SVGGElement>(".glint");

    if (!svg || !lens || !gaze || !glint) {
      throw new Error( "Certains éléments de l'oeil du rover sont introuvables o.O !");
    }

    this.svg = svg;
    this.lens = lens;
    this.gaze = gaze;
    this.glint = glint;

    this.addEventListener("pointermove", this.handlePointerMove);
    this.addEventListener("pointerleave", this.resetRegard);
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const bounds = this.svg.getBoundingClientRect();
    const viewBox = this.svg.viewBox.baseVal;

    if (bounds.width === 0 || bounds.height === 0) return;

    const pointerX =
      ((event.clientX - bounds.left) / bounds.width) * viewBox.width;
    const pointerY =
      ((event.clientY - bounds.top) / bounds.height) * viewBox.height;

    const deltaX = pointerX - this.lens.cx.baseVal.value;
    const deltaY = pointerY - this.lens.cy.baseVal.value;
    const distance = Math.hypot(deltaX, deltaY);
    const scale =
      distance > MAX_GAZE_OFFSET ? MAX_GAZE_OFFSET / distance : 1;

    this.targetX = deltaX * scale;
    this.targetY = deltaY * scale;
    this.scheduleGazeAnimation();

  };

  private readonly resetRegard = (): void => {
    this.targetX = 0;
    this.targetY = 0;
    this.scheduleGazeAnimation();
  };

  private scheduleGazeAnimation(): void {
    if (this.animationFrame !== null) return;

    this.previousFrameTime = null;
    this.animationFrame = requestAnimationFrame(this.animateGaze);
  }

  private readonly animateGaze = (time: number): void => {
    this.animationFrame = null;

    const elapsed =
      this.previousFrameTime === null ? 0 : time - this.previousFrameTime;
    this.previousFrameTime = time;

    const gazeEasing = 1 - Math.exp(-elapsed / GAZE_RESPONSE_MS);
    const glintEasing = 1 - Math.exp(-elapsed / GLINT_RESPONSE_MS);

    this.currentX += (this.targetX - this.currentX) * gazeEasing;
    this.currentY += (this.targetY - this.currentY) * gazeEasing;
    this.glintX += (this.targetX - this.glintX) * glintEasing;
    this.glintY += (this.targetY - this.glintY) * glintEasing;

    const gazeSettled = Math.hypot(this.targetX - this.currentX, this.targetY - this.currentY) < SETTLED_DISTANCE;
    const glintSettled = Math.hypot(this.targetX - this.glintX, this.targetY - this.glintY) < SETTLED_DISTANCE;
    const settled = gazeSettled && glintSettled;

    if (settled) {
      this.currentX = this.targetX;
      this.currentY = this.targetY;
      this.glintX = this.targetX;
      this.glintY = this.targetY;
      this.previousFrameTime = null;
    }

    const horizontalLook = this.currentX / MAX_GAZE_OFFSET;
    const verticalLook = this.currentY / MAX_GAZE_OFFSET;

    this.style.setProperty(
      "--head-turn",
      `${(horizontalLook * 3.5).toFixed(2)}deg`,
    );
    this.style.setProperty(
      "--chassis-tilt",
      `${(-horizontalLook * 1.2).toFixed(2)}deg`,
    );
    this.style.setProperty(
      "--chassis-lift",
      `${(verticalLook * 1.5).toFixed(2)}px`,
    );
    this.style.setProperty(
      "--arm-sway",
      `${(-verticalLook * 2).toFixed(2)}deg`,
    );

    this.gaze.setAttribute(
      "transform",
      `translate(${this.currentX.toFixed(2)} ${this.currentY.toFixed(2)})`,
    );

    const lagX = this.glintX - this.currentX;
    const lagY = this.glintY - this.currentY;
    const lagDistance = Math.hypot(lagX, lagY);
    const lagScale =
      lagDistance > MAX_GLINT_LAG ? MAX_GLINT_LAG / lagDistance : 1;

    this.glint.setAttribute(
      "transform",
      `translate(${(lagX * lagScale).toFixed(2)} ${(lagY * lagScale).toFixed(2)})`,
    );

    if (!settled) {
      this.animationFrame = requestAnimationFrame(this.animateGaze);
    }
  };
}

customElements.define("rover-companion", RoverCompanion);