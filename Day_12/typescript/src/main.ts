import "./rover-companion";


const statusElement = document.querySelector<HTMLElement>("#status");

if(!statusElement) {
    throw new Error("Élément 'status' introuvable dans le DOM...");
}

statusElement.textContent = "Signal détecté. Le rover arrive !";