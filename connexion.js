import { afficherPage, API_URL, ADMIN_EMAILS, setSessionAdmin, setSessionUtilisateur } from "./yonouYallah.js";

export function construirePageConnexion() {
    const page = document.getElementById("pageConnexion");
    page.className = "page1";
    page.innerHTML = `
        <div class="container">
            <div class="avatar">
                <img src="images/avatar.png" alt="avatar">
            </div>
            <div class="connexion">
                <div class="centre">
                    <div class="logo">
                        <img src="images/logo.png" alt="logo" width="90px" height="90px">
                    </div>
                    <div>Yonnu Yallah</div>
                    <div>Dinné dji , sama yitté</div>
                    <div class="bord">
                        <div>Login</div>
                        <input id="loginEmail" type="email" placeholder="🖂 Email"
                            style="width:500px; height:40px; font-size:1.2rem;border-radius:10px;border:1px solid rgb(200,200,200);padding-left:10px; opacity:0.6;">
                    </div>
                    <div class="bord">
                        <div>Mot de passe</div>
                        <input id="loginPassword" type="password" placeholder="Mot de passe"
                            style="width:500px; height:40px; font-size:1rem;border-radius:10px;border:1px solid rgb(255,255,255);padding-left:10px; opacity:0.6;">
                        <div style="text-align:end;cursor:pointer;">Mot de passe oublié ?</div>
                    </div>
                    <div id="loginErreur" style="color:#ffcccc;font-size:1rem;display:none;">
                        Email ou mot de passe incorrect.
                    </div>
                </div>
                <button id="btnConnexion"
                    style="width:500px; height:40px; font-size:1.8rem;border-radius:10px;border:1px solid rgb(255, 248, 248);padding-left:10px;color: green;cursor:pointer;">
                    Se connecter
                </button>
                <div style="color:#ffffff;">
                    <span style="font-size:1.2rem;">Pas encore de compte ?</span>
                    <span id="allerInscription" style="font-size:2.5rem;cursor:pointer;text-decoration:underline;">
                        S'inscrire
                    </span>
                </div>
            </div>
        </div>
    `;

    document.getElementById("btnConnexion").addEventListener("click", async () => {
        const email    = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value.trim();
        const erreur   = document.getElementById("loginErreur");

        erreur.style.display = "none";

        if (!email || !password) {
            erreur.textContent = "Veuillez remplir tous les champs.";
            erreur.style.display = "block";
            return;
        }

        try {
            const res = await fetch(
                `${API_URL}/comptes?email=${encodeURIComponent(email)}`
            );
            const resultats = await res.json();
            const utilisateur = resultats.find(c => c.mot_de_passe === password);

            if (utilisateur) {
                setSessionUtilisateur(utilisateur);
                if (ADMIN_EMAILS.includes(email)) {
                    setSessionAdmin(true);
                    afficherPage("pageAdmin");
                } else {
                    setSessionAdmin(false);
                    afficherPage("pageAccueil");
                }
            } else {
                erreur.textContent = "Email ou mot de passe incorrect.";
                erreur.style.display = "block";
            }
        } catch (e) {
        
            erreur.textContent = "Impossible de contacter le serveur.";
            erreur.style.display = "block";
        }
    });

    document.getElementById("allerInscription").addEventListener("click", () => {
        afficherPage("pageInscription");
    });
}
