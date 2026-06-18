import { afficherPage, sessionEstAdmin } from "./yonouYallah.js";
import { attacherModals } from "./modals.js";
export function construirePageAccueil() {
    const page = document.getElementById("pageAccueil");
    page.className = "principale";

    const maintenant = new Date();
    const jours = ["Dimanche","Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi"];
    const mois = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
    const dateGreg = jours[maintenant.getDay()] + " " + maintenant.getDate() + " " + mois[maintenant.getMonth()] + " " + maintenant.getFullYear();

    page.innerHTML = `
        <header class="entete">
            <div class="entete-logo" id="btnLogoDesc" style="cursor:pointer">
                <img src="images/logoM.png" alt="logo">
            </div>
            <div class="avatar-cercle" id="btnAvatarProfil" style="cursor:pointer">
                <i class="fa-solid fa-user"></i>
            </div>
        </header>

        <div class="corps">
            <aside class="sidebar">
                <div>
                    
                    <nav class="sidebar-nav">
                        <div class="nav-item actif">
                            <span class="nav-icone">🕌</span> Prières
                        </div>
                        <div class="nav-item" id="navVersCoran">
                            <span class="nav-icone">📖</span> Coran
                        </div>
                        <div class="nav-item" id="navVersHadith">
                            <span class="nav-icone">📜</span> Hadith
                        </div>
                        <div class="nav-item" id="navVersNoms">
                            <span class="nav-icone">✨</span> Noms d'Allah
                        </div>
                        <div class="nav-item" id="navVersInv">
                            <span class="nav-icone">🤲</span> Invocations
                        </div>
                        ${sessionEstAdmin ? `<div class="nav-item" id="navVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                    </nav>
                </div>
                <button class="btn-deconnexion" id="btnDeconnexion">
                    <span>↩</span> Se déconnecter
                </button>
            </aside>

            <main class="contenu">
                <div class="bandeau-prieres">
                    <div class="bandeau-info">
                        <p class="label">Horaires du jour</p>
                        <h1>Dakar, Sénégal</h1>
                        <p>Que la paix soit sur vous</p>
                    </div>
                    <div class="bandeau-date">
                        <p class="date-greg">${dateGreg}</p>
                        <p class="date-hijri">Calendrier hégirien</p>
                    </div>
                </div>

                <div>
                    <p class="section-label">HEURES DE PRIERES</p>
                    <div class="grille-prieres">
                        <div class="carte-priere">
                            <div class="priere-nom-ar">الفجر</div>
                            <div class="priere-nom">Fajr</div>
                            <div class="priere-heure">05:40</div>
                        </div>
                        <div class="carte-priere">
                            <div class="priere-nom-ar">الظهر</div>
                            <div class="priere-nom">Tisbar</div>
                            <div class="priere-heure">14:15</div>
                        </div>
                        <div class="carte-priere prochaine">
                            <div class="priere-nom-ar">العصر</div>
                            <div class="priere-nom">Takussan</div>
                            <div class="priere-heure">17:00</div>
                        </div>
                        <div class="carte-priere">
                            <div class="priere-nom-ar">المغرب</div>
                            <div class="priere-nom">Timis</div>
                            <div class="priere-heure">19:45</div>
                        </div>
                        <div class="carte-priere">
                            <div class="priere-nom-ar">العشاء</div>
                            <div class="priere-nom">Guée</div>
                            <div class="priere-heure">20:45</div>
                        </div>
                    </div>
                </div>

                <div>
                    <p class="section-label">RESSOURCES ISLAMIQUES</p>
                    <div class="grille-ressources">
                        <div class="carte-ressource" id="carteVersCoran">
                            <div class="carte-ressource-image cr-coran">
                                <span class="cr-label">القرآن</span>
                            </div>
                            <div class="carte-ressource-body">
                                <h3>Le Coran</h3>
                                <p>Lire et écouter le Saint Coran</p>
                            </div>
                        </div>
                        <div class="carte-ressource" id="carteVersHadith">
                            <div class="carte-ressource-image cr-hadith">
                                <span class="cr-label">الحديث</span>
                            </div>
                            <div class="carte-ressource-body">
                                <h3>Hadith</h3>
                                <p>Les paroles du Prophète ﷺ</p>
                            </div>
                        </div>
                        <div class="carte-ressource" id="carteVersNoms">
                            <div class="carte-ressource-image cr-noms">
                                <span class="cr-label">الأسماء</span>
                            </div>
                            <div class="carte-ressource-body">
                                <h3>Noms d'Allah</h3>
                                <p>Les 99 noms et leurs significations</p>
                            </div>
                        </div>
                        <div class="carte-ressource" id="carteVersInv">
                            <div class="carte-ressource-image cr-invoc">
                                <span class="cr-label">الدعاء</span>
                            </div>
                            <div class="carte-ressource-body">
                                <h3>Invocations</h3>
                                <p>Duas du quotidien</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    `;

    document.getElementById("btnDeconnexion").addEventListener("click", () => {
        afficherPage("pageConnexion");
        document.getElementById("loginEmail").value = "";
        document.getElementById("loginPassword").value = "";
    });

    document.getElementById("navVersCoran").addEventListener("click", () => {
        afficherPage("pageCoran");
    });

    document.getElementById("carteVersCoran").addEventListener("click", () => {
        afficherPage("pageCoran");
    });
    document.getElementById("navVersHadith").addEventListener("click", () => {
        afficherPage("pageHadith");
    });
    document.getElementById("navVersNoms").addEventListener("click", () => {
        afficherPage("pageNomsAllah");
    });
    document.getElementById("navVersInv").addEventListener("click", () => {
        afficherPage("pageInvocations");
    });
    if (sessionEstAdmin) {
        document.getElementById("navVersAdmin")?.addEventListener("click", () => afficherPage("pageAdmin"));
    }
  
    attacherModals("btnLogoDesc", "btnAvatarProfil");
  
    document.getElementById("carteVersHadith").addEventListener("click", () => afficherPage("pageHadith"));
    document.getElementById("carteVersNoms").addEventListener("click",   () => afficherPage("pageNomsAllah"));
    document.getElementById("carteVersInv").addEventListener("click",    () => afficherPage("pageInvocations"));
}

