import roverStyles from "./rover-companion.css?inline";
import roverIllustration from "./rover-illustration.svg?raw";

class RoverCompanion extends HTMLElement {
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
  }
}

customElements.define("rover-companion", RoverCompanion);