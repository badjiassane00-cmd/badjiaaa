import { afficherPage, sessionEstAdmin } from "./yonouYallah.js";
import { attacherModals } from "./modals.js";

let _nomsData = null;

export async function construirePageNomsAllah() {
    const page = document.getElementById("pageNomsAllah");
    page.className = "page-coran";

    if (!_nomsData) {
        const response = await fetch("./nomsAllah.json");
        _nomsData = await response.json();
    }
    const NOMS = _nomsData[" const NOMS"];

  
    page.innerHTML = `
        <header class="entete-coran">
            <div class="entete-coran-logo" id="nomsLogo" style="cursor:pointer">
                <img src="images/logoM.png" alt="logo">
            </div>
            <div class="avatar-cercle-coran" id="nomsAvatar" style="cursor:pointer">
                <i class="fa-solid fa-user"></i>
            </div>
        </header>
        <div class="corps-coran">
            <aside class="sidebar">
                <div>
                    <nav class="sidebar-nav">
                        <div class="nav-item" id="nomsVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                        <div class="nav-item" id="nomsVersCoran"><span class="nav-icone">📖</span> Coran</div>
                        <div class="nav-item" id="nomsVersHadith"><span class="nav-icone">📜</span> Hadith</div>
                        <div class="nav-item actif"><span class="nav-icone">✨</span> Noms d'Allah</div>
                        <div class="nav-item" id="nomsVersInv"><span class="nav-icone">🤲</span> Invocations</div>
                        ${sessionEstAdmin ? `<div class="nav-item" id="nomsVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                    </nav>
                </div>
                <button class="btn-deconnexion" id="btnDeconnexionNoms"><span>↩</span> Se déconnecter</button>
            </aside>
            <main class="noms-main">
                <div class="noms-bg-image"></div>
                <div class="noms-barre-zone">
                    <div class="barre-recherche-page">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <input type="text" id="searchNoms" class="input-recherche-page" placeholder="Rechercher un nom…">
                        <span id="nomsCompteur" style="color:#7aab96;font-size:0.8rem;white-space:nowrap;">${NOMS.length}</span>
                    </div>
                </div>
                <div class="noms-liste" id="nomsResultats"></div>
            </main>
        </div>
    `;


    function renderResultats(filtre = "") {
        const f = filtre.toLowerCase().trim();
        const liste = f
            ? NOMS.filter(n =>
                (n.trad || "").toLowerCase().includes(f) ||
                (n.fr   || "").toLowerCase().includes(f) ||
                (n.ar   || "").includes(f))
            : NOMS;

        document.getElementById("nomsCompteur").textContent = f ? `${liste.length}/${NOMS.length}` : `${NOMS.length}`;

        document.getElementById("nomsResultats").innerHTML = liste.length === 0
            ? `<p class="aucun-resultat">Aucun nom trouvé.</p>`
            : liste.map(n => `
                <div class="noms-ligne">
                    <div class="noms-gauche">
                        <div class="noms-num">${n.num}</div>
                        <div class="noms-texte">
                            <span class="noms-trad">${n.trad}</span>
                            <span class="noms-arabe">${n.ar}</span>
                        </div>
                    </div>
                    <div class="noms-fr">${n.fr}</div>
                </div>
            `).join("");
    }


    document.getElementById("nomsVersAccueil").addEventListener("click", () => afficherPage("pageAccueil"));
    document.getElementById("nomsVersCoran").addEventListener("click",   () => afficherPage("pageCoran"));
    document.getElementById("nomsVersHadith").addEventListener("click",  () => afficherPage("pageHadith"));
    document.getElementById("nomsVersInv").addEventListener("click",     () => afficherPage("pageInvocations"));
    if (sessionEstAdmin) {
        document.getElementById("nomsVersAdmin")?.addEventListener("click", () => afficherPage("pageAdmin"));
    }
    document.getElementById("btnDeconnexionNoms").addEventListener("click", () => {
        afficherPage("pageConnexion");
        document.getElementById("loginEmail").value = "";
        document.getElementById("loginPassword").value = "";
    });
    document.getElementById("searchNoms").addEventListener("input", e => {
        renderResultats(e.target.value);
    });

    attacherModals("nomsLogo", "nomsAvatar");
    renderResultats();
}
