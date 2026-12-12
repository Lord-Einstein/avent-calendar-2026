class RoverCompanion extends HTMLElement {
    constructor() {
        super();

        const shadow = this.attachShadow({mode: "open"});
        shadow.innerHTML = `
            <style>
                :host {
                display: block;
                }

                .unit {
                padding: 1rem 1.25rem;
                border: 1px solid #bdff37;
                border-radius: 1rem;
                background: #141427;
                color: #f5f7ff;
                font: inherit;
                }

                .unit p {
                margin: 0;
                }
            </style>

            <div class="unit">
                <p>Rover de secours : signal détecté.</p>
            </div>
        `;
    }
}

customElements.define('rover-companion', RoverCompanion);