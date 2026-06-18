import { afficherPage, API_URL } from "./yonouYallah.js";

export function construirePageInscription() {
    const page = document.getElementById("pageInscription");
    page.className = "inscription";
    page.innerHTML = `
        <div class="container">
            <div class="connexion">
                <div class="centre">
                    <div class="logo">
                        <img src="images/logo.png" alt="logo" width="90px" height="90px">
                    </div>
                    <div>Yonnu Yallah</div>
                    <div>Dinné dji , sama yitté</div>
                    <div class="bord">
                        <div>Email</div>
                        <input id="inscEmail" type="email" placeholder="🖂 Email"
                            style="width:500px;height:40px;font-size:1.2rem;border-radius:10px;border:1px solid rgb(200,200,200);padding-left:10px; opacity:0.6;">
                    </div>
                    <div class="bord">
                        <div>Mot de passe</div>
                        <input id="inscPassword" type="password" placeholder="Mot de passe"
                            style="width:500px; height:40px;font-size:1.2rem;border-radius:10px;border:1px solid rgb(255,255,255);padding-left:10px; opacity:0.6;">
                        <div>Confirmez mot de passe</div>
                        <input id="inscConfirm" type="password" placeholder="Confirmez mot de passe"
                            style="width:500px; height:40px;font-size:1.2rem;border-radius:10px;border:1px solid rgb(255,255,255);padding-left:10px; opacity:0.6;">
                    </div>
                    <div id="inscErreur" style="color:#ffcccc;font-size:1.2rem;display:none;"></div>
                    <div id="inscSucces" style="color:#ccffcc;font-size:1.2rem;display:none;">
                        ✅ Compte créé ! Redirection en cours...
                    </div>
                </div>
                <button id="btnInscrire"
                    style="width:500px;height:40px;font-size:1.2rem;border-radius:10px;border:1px solid rgb(200,200,200);padding-left:10px;color:#0d4733;cursor:pointer;">
                    S'inscrire
                </button>
                <div style="color:#ffffff;">
                    <span style="font-size:1.2rem;">Déjà un compte ?</span>
                    <span id="allerConnexion" style="font-size:1.5rem;cursor:pointer;text-decoration:underline;">
                        Se connecter
                    </span>
                </div>
            </div>
            <div class="avatar">
                <img src="images/inscription.png" alt="inscription">
            </div>
        </div>
    `;

    document.getElementById("btnInscrire").addEventListener("click", async () => {
        const email = document.getElementById("inscEmail").value.trim();
        const password = document.getElementById("inscPassword").value.trim();
        const confirm = document.getElementById("inscConfirm").value.trim();
        const erreur = document.getElementById("inscErreur");
        const succes = document.getElementById("inscSucces");

        erreur.style.display = "none";
        succes.style.display = "none";


        if (!email || !password || !confirm) {
            erreur.textContent = "Veuillez remplir tous les champs.";
            erreur.style.display = "block";
            return;
        }
        if (password !== confirm) {
            erreur.textContent = "Les mots de passe ne correspondent pas.";
            erreur.style.display = "block";
            return;
        }

        try {
            const checkRes = await fetch(`${API_URL}/comptes?email=${encodeURIComponent(email)}`);
            const existing = await checkRes.json();
            if (existing.length > 0) {
                erreur.textContent = "Ce compte existe déjà. Connectez-vous.";
                erreur.style.display = "block";
                return;
            }
        } catch (e) {
            erreur.textContent = "Impossible de contacter le serveur. Lancez json-server.";
            erreur.style.display = "block";
            return;
        }


        try {
            const res = await fetch(`${API_URL}/comptes`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, mot_de_passe: password })
            });

            if (!res.ok) throw new Error();


            succes.style.display = "block";
            setTimeout(() => {

                document.querySelectorAll("#pageConnexion, #pageInscription, #pageAccueil, #pageCoran")
                    .forEach(p => p.style.display = "none");
                document.getElementById("pageConnexion").style.display = "flex";
                window.location.hash = "/connexion";
            }, 1500);

        } catch (err) {
            erreur.textContent = "Erreur lors de l'inscription. Réessayez.";
            erreur.style.display = "block";
        }
    });

    document.getElementById("allerConnexion").addEventListener("click", () => {
        afficherPage("pageConnexion");
    });
}
