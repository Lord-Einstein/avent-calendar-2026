import "./rover-companion";
import { FallScene } from "./fall-scene";

const HOME_URL = "https://codadvent.fr/";
const MESSAGE =
  "Vous avez perdu votre chemin… mais j’ai trouvé une faille dans la matrice pour vous ramener dans la bonne dimension. Vous me faites confiance ?";

const experience = document.querySelector<HTMLElement>("#experience");
const fallCanvas = document.querySelector<HTMLCanvasElement>("#fall-field");
const rover = document.querySelector<HTMLElement>("#rover");
const messageText = document.querySelector<HTMLElement>("#rover-message-text");
const accessibleMessage = document.querySelector<HTMLElement>(
  "#rover-message-accessible",
);
const choicePrompt = document.querySelector<HTMLButtonElement>("#choice-prompt");
const choiceOverlay = document.querySelector<HTMLElement>("#choice-overlay");
const acceptButton = document.querySelector<HTMLButtonElement>("#accept-choice");
const refuseButton = document.querySelector<HTMLButtonElement>("#refuse-choice");
const fleeLink = document.querySelector<HTMLAnchorElement>("#flee-cta");

if (
  !experience ||
  !fallCanvas ||
  !rover ||
  !messageText ||
  !accessibleMessage ||
  !choicePrompt ||
  !choiceOverlay ||
  !acceptButton ||
  !refuseButton ||
  !fleeLink
) {
  throw new Error("La scène de rencontre du rover est incomplète.");
}

const fallScene = new FallScene(fallCanvas);

type Choice = "accept" | "refuse";
type ExperiencePhase =
  | "boot"
  | "signal-breakup"
  | "fall"
  | "impact"
  | "reveal"
  | "dialogue"
  | "choice"
  | "endless-fall"
  | "exit";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let phase: ExperiencePhase = "boot";

const setPhase = (nextPhase: ExperiencePhase): void => {
  phase = nextPhase;
  experience.dataset.phase = nextPhase;
};

const isParallaxPhase = (): boolean =>
  phase === "dialogue" || phase === "choice";

let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let animationFrame: number | null = null;
let previousFrameTime: number | null = null;

const setParallax = (x: number, y: number): void => {
  experience.style.setProperty("--parallax-far-x", `${(x * 0.22).toFixed(2)}px`);
  experience.style.setProperty("--parallax-far-y", `${(y * 0.22).toFixed(2)}px`);
  experience.style.setProperty("--parallax-mid-x", `${(x * 0.52).toFixed(2)}px`);
  experience.style.setProperty("--parallax-mid-y", `${(y * 0.52).toFixed(2)}px`);
  experience.style.setProperty("--parallax-near-x", `${(x * 0.88).toFixed(2)}px`);
  experience.style.setProperty("--parallax-near-y", `${(y * 0.88).toFixed(2)}px`);
  experience.style.setProperty("--parallax-rover-x", `${(x * 0.42).toFixed(2)}px`);
  experience.style.setProperty("--parallax-rover-y", `${(y * 0.42).toFixed(2)}px`);
};

const animateParallax = (time: number): void => {
  animationFrame = null;
  const elapsed =
    previousFrameTime === null ? 16 : time - previousFrameTime;
  previousFrameTime = time;
  const easing = 1 - Math.exp(-elapsed / 170);

  currentX += (targetX - currentX) * easing;
  currentY += (targetY - currentY) * easing;

  const settled = Math.hypot(targetX - currentX, targetY - currentY) < 0.04;
  if (settled) {
    currentX = targetX;
    currentY = targetY;
    previousFrameTime = null;
  }

  setParallax(currentX, currentY);

  if (!settled) {
    animationFrame = requestAnimationFrame(animateParallax);
  }
};

const scheduleParallax = (): void => {
  if (animationFrame !== null) return;
  previousFrameTime = null;
  animationFrame = requestAnimationFrame(animateParallax);
};

const handlePointerMove = (event: PointerEvent): void => {
  if (reducedMotion.matches || !isParallaxPhase()) return;

  const bounds = experience.getBoundingClientRect();
  if (bounds.width === 0 || bounds.height === 0) return;

  const horizontal = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
  const vertical = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;

  targetX = horizontal * 25;
  targetY = vertical * 18;
  scheduleParallax();
};

const resetParallax = (): void => {
  targetX = 0;
  targetY = 0;
  scheduleParallax();
};

experience.addEventListener("pointermove", handlePointerMove);
experience.addEventListener("pointerleave", () => {
  if (isParallaxPhase()) resetParallax();
});
reducedMotion.addEventListener("change", (event) => {
  if (!event.matches) return;

  targetX = 0;
  targetY = 0;
  currentX = 0;
  currentY = 0;
  previousFrameTime = null;
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
  setParallax(0, 0);
});

const delay = (duration: number): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, duration));

const showChoices = (): void => {
  if (phase !== "dialogue" || choicePrompt.hidden) return;

  setPhase("choice");
  choicePrompt.hidden = true;
  choiceOverlay.hidden = false;
  choiceOverlay.setAttribute("aria-hidden", "false");
  acceptButton.focus({ preventScroll: true });
};

const typeMessage = async (): Promise<void> => {
  await delay(reducedMotion.matches ? 0 : 650);

  let index = 0;
  for (const character of MESSAGE) {
    messageText.textContent += character;
    index += 1;

    if (reducedMotion.matches) continue;

    const punctuation = /[,.!?…]/u.test(character);
    const rhythm = 28 + ((index * 17) % 23);
    await delay(punctuation ? 145 : rhythm);
  }

  accessibleMessage.textContent = MESSAGE;
  choicePrompt.hidden = false;
  choicePrompt.focus({ preventScroll: true });
};

const handleChoice = (choice: Choice): void => {
  if (phase !== "choice") return;

  if (choice === "accept") {
    setPhase("exit");
    fallScene.stop();
    acceptButton.disabled = true;
    refuseButton.disabled = true;
    window.setTimeout(
      () => window.location.assign(HOME_URL),
      reducedMotion.matches ? 0 : 720,
    );
    return;
  }

  resetParallax();
  setPhase("endless-fall");
  fallScene.start();
  choiceOverlay.hidden = true;
  choiceOverlay.setAttribute("aria-hidden", "true");
  fleeLink.hidden = false;
  fleeLink.focus({ preventScroll: true });
};

acceptButton.addEventListener("click", () => handleChoice("accept"));
refuseButton.addEventListener("click", () => handleChoice("refuse"));
choicePrompt.addEventListener("click", showChoices);

window.addEventListener("keydown", (event) => {
  if (phase === "dialogue" && !choicePrompt.hidden && event.key === "Enter") {
    event.preventDefault();
    showChoices();
    return;
  }

  if (phase !== "choice") return;

  if (event.key === "Tab") {
    if (event.shiftKey && document.activeElement === acceptButton) {
      event.preventDefault();
      refuseButton.focus();
    } else if (!event.shiftKey && document.activeElement === refuseButton) {
      event.preventDefault();
      acceptButton.focus();
    }
  } else if (event.key === "Enter") {
    event.preventDefault();
    handleChoice("accept");
  } else if (event.key === "Escape") {
    event.preventDefault();
    handleChoice("refuse");
  }
});

const runOpeningSequence = async (): Promise<void> => {
  rover.removeAttribute("mood");
  setPhase("boot");
  await delay(reducedMotion.matches ? 0 : 350);

  setPhase("signal-breakup");
  await delay(reducedMotion.matches ? 0 : 900);

  setPhase("fall");
  fallScene.start();
  await delay(reducedMotion.matches ? 0 : 2600);

  setPhase("impact");
  rover.setAttribute("mood", "greeting");
  await delay(reducedMotion.matches ? 0 : 850);
  fallScene.stop();

  setPhase("reveal");
  await delay(reducedMotion.matches ? 0 : 450);

  setPhase("dialogue");
  await typeMessage();
};

void runOpeningSequence();
