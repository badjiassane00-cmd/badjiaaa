import { sessionUtilisateur, sessionEstAdmin } from "./yonouYallah.js";

/**
 * Injecte les modals App Description et Profil dans le DOM
 * et attache les handlers sur les éléments passés en paramètre.
 * @param {string} logoId   - id de l'élément logo cliquable
 * @param {string} avatarId - id de l'élément avatar cliquable
 */
export function attacherModals(logoId, avatarId) {
  
    document.getElementById("modalAppDesc")?.remove();
    document.getElementById("modalProfil")?.remove();

   
    const modalDesc = document.createElement("div");
    modalDesc.id = "modalAppDesc";
    modalDesc.className = "modal-overlay";
    modalDesc.innerHTML = `
        <div class="modal-boite">
            <button class="modal-fermer" id="fermerModalDesc">&times;</button>
            <div class="modal-desc-entete">
                <img src="images/logoM.png" alt="logo" class="modal-logo">
                <div>
                    <h2 class="modal-desc-titre">Yonou Yallah</h2>
                    <p class="modal-desc-sous">Dinné dji, sama yitté</p>
                </div>
            </div>
            <div class="modal-desc-corps">
                <p>
                    <strong>Yonou Yallah</strong> (« Le chemin vers Dieu » en wolof) est une application
                    islamique complète conçue pour accompagner le fidèle dans sa vie quotidienne.
                </p>
                <ul class="modal-desc-liste">
                    <li>🕌 <strong>Prières</strong> — Horaires des 5 prières pour Dakar, Sénégal</li>
                    <li>📖 <strong>Coran</strong> — Les 114 sourates avec écoute audio et lecture</li>
                    <li>📜 <strong>Hadith</strong> — Les 42 hadiths de l'Imam An-Nawawi</li>
                    <li>✨ <strong>Noms d'Allah</strong> — Les 99 noms et leurs significations</li>
                    <li>🤲 <strong>Invocations</strong> — Duas du quotidien du Prophète ﷺ</li>
                </ul>
                <p class="modal-desc-version">Version 2.0 · Fait avec ❤️ à Dakar</p>
            </div>
        </div>
    `;
    document.body.appendChild(modalDesc);

    const u = sessionUtilisateur;
    const initiales = u?.email ? u.email[0].toUpperCase() : "?";
    const email     = u?.email || "—";
    const prenom    = u?.prenom || "";
    const nom       = u?.nom || "";
    const nomComplet = (prenom + " " + nom).trim() || "Utilisateur";
    const role      = sessionEstAdmin ? "Administrateur 🛡️" : "Membre";
    const idCompte  = u?.id || "—";

    const modalProfil = document.createElement("div");
    modalProfil.id = "modalProfil";
    modalProfil.className = "modal-overlay";
    modalProfil.innerHTML = `
        <div class="modal-boite modal-profil-boite">
            <button class="modal-fermer" id="fermerModalProfil">&times;</button>
            <div class="profil-avatar-zone">
                <div class="profil-avatar-grand">${initiales}</div>
                <h2 class="profil-nom">${nomComplet}</h2>
                <span class="profil-role-badge ${sessionEstAdmin ? "admin" : ""}">${role}</span>
            </div>
            <div class="profil-infos">
                <div class="profil-ligne">
                    <span class="profil-icone">📧</span>
                    <div>
                        <div class="profil-label">Email</div>
                        <div class="profil-valeur">${email}</div>
                    </div>
                </div>
                <div class="profil-ligne">
                    <span class="profil-icone">🪪</span>
                    <div>
                        <div class="profil-label">ID compte</div>
                        <div class="profil-valeur">#${idCompte}</div>
                    </div>
                </div>
                <div class="profil-ligne">
                    <span class="profil-icone">📍</span>
                    <div>
                        <div class="profil-label">Localisation</div>
                        <div class="profil-valeur">Dakar, Sénégal</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modalProfil);


    const fermerTout = () => {
        modalDesc.style.display   = "none";
        modalProfil.style.display = "none";
    };

    document.getElementById("fermerModalDesc").addEventListener("click", fermerTout);
    document.getElementById("fermerModalProfil").addEventListener("click", fermerTout);
    modalDesc.addEventListener("click", e => { if (e.target === modalDesc) fermerTout(); });
    modalProfil.addEventListener("click", e => { if (e.target === modalProfil) fermerTout(); });

    document.getElementById(logoId)?.addEventListener("click", () => {
        fermerTout();
        modalDesc.style.display = "flex";
    });
    document.getElementById(avatarId)?.addEventListener("click", () => {
        fermerTout();
        modalProfil.style.display = "flex";
    });
}
