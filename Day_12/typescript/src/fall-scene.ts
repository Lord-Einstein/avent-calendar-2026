type Particle = {
  x: number;
  y: number;
  speed: number;
  trail: number;
  thickness: number;
  opacity: number;
  accent: boolean;
};

type Star = {
  x: number;
  y: number;
  speed: number;
  radius: number;
  opacity: number;
  phase: number;
};

export class FallScene {
  private readonly context: CanvasRenderingContext2D;
  private readonly reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  private readonly particles: Particle[] = Array.from(
    { length: 96 },
    () => this.createParticle(true),
  );
  private readonly stars: Star[] = Array.from(
    { length: 38 },
    () => this.createStar(true),
  );

  private width = 0;
  private height = 0;
  private pixelRatio = 1;
  private active = false;
  private frameId: number | null = null;
  private previousTime: number | null = null;

  constructor(private readonly canvas: HTMLCanvasElement) {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Impossible de créer le contexte Canvas 2D.");
    }

    this.context = context;
    window.addEventListener("resize", this.resize);
    this.reducedMotion.addEventListener("change", this.handleMotionChange);
    this.resize();
  }

  start(): void {
    this.active = true;
    if (this.frameId !== null) return;

    this.previousTime = null;
    if (this.reducedMotion.matches) {
      this.draw(performance.now());
      return;
    }

    this.frameId = requestAnimationFrame(this.draw);
  }

  pause(): void {
    this.active = false;
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
      this.frameId = null;
    }

    this.previousTime = null;
  }

  stop(): void {
    this.pause();
    this.context.clearRect(0, 0, this.width, this.height);
  }

  destroy(): void {
    this.stop();
    window.removeEventListener("resize", this.resize);
    this.reducedMotion.removeEventListener("change", this.handleMotionChange);
  }

  private createParticle(initial = false): Particle {
    return {
      x: Math.random(),
      y: initial ? Math.random() : -Math.random() * 0.2,
      speed: 680 + Math.random() * 1120,
      trail: 16 + Math.random() * 82,
      thickness: 0.55 + Math.random() * 1.35,
      opacity: 0.36 + Math.random() * 0.5,
      accent: Math.random() < 0.2,
    };
  }

  private createStar(initial = false): Star {
    return {
      x: Math.random(),
      y: initial ? Math.random() : -Math.random() * 0.1,
      speed: 90 + Math.random() * 300,
      radius:
        Math.random() < 0.16
          ? 2.2 + Math.random() * 2
          : 0.6 + Math.random() * 1.2,
      opacity: 0.35 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    };
  }

  private resize = (): void => {
    const bounds = this.canvas.getBoundingClientRect();
    this.width = bounds.width;
    this.height = bounds.height;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.max(1, Math.round(this.width * this.pixelRatio));
    this.canvas.height = Math.max(1, Math.round(this.height * this.pixelRatio));
    this.context.setTransform(this.pixelRatio, 0, 0, this.pixelRatio, 0, 0);
    this.context.lineCap = "round";

    if (this.active && this.reducedMotion.matches) {
      this.draw(performance.now());
    }
  };

  private handleMotionChange = (): void => {
    if (!this.active) return;

    if (this.reducedMotion.matches) {
      if (this.frameId !== null) {
        cancelAnimationFrame(this.frameId);
        this.frameId = null;
      }
      this.previousTime = null;
      this.draw(performance.now());
    } else {
      this.previousTime = null;
      if (this.frameId === null) {
        this.frameId = requestAnimationFrame(this.draw);
      }
    }
  };

  private draw = (time: number): void => {
    this.frameId = null;
    if (!this.active || this.width === 0 || this.height === 0) return;

    const elapsed =
      this.previousTime === null
        ? 0.016
        : Math.min((time - this.previousTime) / 1000, 0.05);
    this.previousTime = time;

    this.context.clearRect(0, 0, this.width, this.height);

    for (const star of this.stars) {
      if (!this.reducedMotion.matches) {
        star.y += (star.speed * elapsed) / this.height;
        if (star.y > 1) {
          Object.assign(star, this.createStar());
        }
      }

      const twinkle = 0.72 + Math.sin(time * 0.0018 + star.phase) * 0.28;
      this.context.globalAlpha = star.opacity * twinkle;
      this.context.fillStyle = "#dcecff";
      this.context.beginPath();
      this.context.arc(
        star.x * this.width,
        star.y * this.height,
        star.radius,
        0,
        Math.PI * 2,
      );
      this.context.fill();
    }

    for (const particle of this.particles) {
      if (!this.reducedMotion.matches) {
        particle.y += (particle.speed * elapsed) / this.height;
        if (particle.y * this.height > this.height + particle.trail) {
          Object.assign(particle, this.createParticle());
        }
      }

      const x = particle.x * this.width;
      const y = particle.y * this.height;
      this.context.globalAlpha = particle.opacity;
      this.context.strokeStyle = particle.accent ? "#bdff37" : "#dcecff";
      this.context.lineWidth = particle.thickness;
      this.context.beginPath();
      this.context.moveTo(x, y - particle.trail);
      this.context.lineTo(x, y);
      this.context.stroke();
    }

    this.context.globalAlpha = 1;
    if (this.active && !this.reducedMotion.matches) {
      this.frameId = requestAnimationFrame(this.draw);
    }
  };
}
