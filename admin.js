import { afficherPage, setSessionAdmin } from "./yonouYallah.js";


let sourates = [];
let hadiths = [];
let nomsAllah = [];
let invocations = [];
let donneesChargees = false;


let sectionActive = "sourates";
let filtreCourant = "";


async function chargerDonnees() {
    if (donneesChargees) return;
    try {
        const [rC, rH, rN, rI] = await Promise.all([
            fetch("./coran.json"),
            fetch("./hadith.json"),
            fetch("./nomsAllah.json"),
            fetch("./invocations.json"),
        ]);
        sourates = (await rC.json())[" const sourates"] || [];
        hadiths = (await rH.json())["const HADITHS"] || [];
        nomsAllah = (await rN.json())[" const NOMS"] || [];
        const cats = (await rI.json())["const CATEGORIES"] || [];
        invocations = cats.flatMap(cat =>
            (cat.duas || []).map(d => ({ ...d, categorie: cat.label, categorieId: cat.id }))
        );
        donneesChargees = true;
    } catch (e) {
        console.warn("Erreur chargement données admin :", e);
    }
}


function sidebarHTML() {
    return `
        <aside class="sidebar">
            <div>
                <nav class="sidebar-nav">
                    <div class="nav-item" id="adminVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                    <div class="nav-item" id="adminVersCoran"><span class="nav-icone">📖</span> Coran</div>
                    <div class="nav-item" id="adminVersHadith"><span class="nav-icone">📜</span> Hadith</div>
                    <div class="nav-item" id="adminVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                    <div class="nav-item" id="adminVersInv"><span class="nav-icone">🤲</span> Invocations</div>
                    <div class="nav-item actif" style="background:rgba(255,255,255,0.18);border-radius:10px;">
                        <span class="nav-icone">🛡️</span> Admin
                    </div>
                </nav>
            </div>
            <button class="btn-deconnexion" id="btnDeconnexionAdmin"><span>↩</span> Se déconnecter</button>
        </aside>`;
}

function attacherSidebarEvents() {
    document.getElementById("adminVersAccueil")?.addEventListener("click", () => afficherPage("pageAccueil"));
    document.getElementById("adminVersCoran")?.addEventListener("click", () => afficherPage("pageCoran"));
    document.getElementById("adminVersHadith")?.addEventListener("click", () => afficherPage("pageHadith"));
    document.getElementById("adminVersNoms")?.addEventListener("click", () => afficherPage("pageNomsAllah"));
    document.getElementById("adminVersInv")?.addEventListener("click", () => afficherPage("pageInvocations"));
    document.getElementById("btnDeconnexionAdmin")?.addEventListener("click", () => {
        setSessionAdmin(false);
        afficherPage("pageConnexion");
        const eml = document.getElementById("loginEmail");
        const pwd = document.getElementById("loginPassword");
        if (eml) eml.value = "";
        if (pwd) pwd.value = "";
    });
}


export async function construirePageAdmin() {
    await chargerDonnees();

    const page = document.getElementById("pageAdmin");
    page.className = "page-coran";

    page.innerHTML = `
        <header class="entete-coran">
            <div class="entete-coran-logo"><img src="images/logoM.png" alt="logo"></div>
            <div style="display:flex;align-items:center;gap:12px;">
                <span style="color:#fff;font-size:0.82rem;font-weight:700;background:rgba(0,0,0,0.2);padding:4px 12px;border-radius:20px;">
                    🛡️ ADMIN
                </span>
                <div class="avatar-cercle-coran"><i class="fa-solid fa-user-shield"></i></div>
            </div>
        </header>

        <div class="corps-coran">
            ${sidebarHTML()}
            <main class="admin-main">

                <div class="admin-hero">
                    <h1 class="admin-titre">Panneau d'administration</h1>
                    <p class="admin-sous-titre">Gérez le contenu islamique de l'application</p>
                </div>

             
                <div class="admin-onglets">
                    <button class="admin-onglet actif-onglet" data-section="sourates">📖 Sourates</button>
                    <button class="admin-onglet" data-section="hadiths">📜 Hadiths</button>
                    <button class="admin-onglet" data-section="noms">✨ Noms d'Allah</button>
                    <button class="admin-onglet" data-section="invocations">🤲 Invocations</button>
                </div>

                <!-- Barre recherche + bouton ajouter (statiques, ne seront JAMAIS reconstruits) -->
                <div class="admin-barre-actions">
                    <div class="admin-search">
                        <i class="fa-solid fa-magnifying-glass" style="color:#7aab96;flex-shrink:0;"></i>
                        <input type="text" id="adminSearchInput" class="admin-search-input" placeholder="Rechercher…">
                    </div>
                    <button id="btnAdminAjouter" class="btn-admin-ajouter">
                        <i class="fa-solid fa-plus"></i> Ajouter
                    </button>
                </div>

                <p id="adminCompteur" class="admin-compteur"></p>

           
                <div id="adminTableZone" class="admin-table-wrapper"></div>

            </main>
        </div>

        <div id="adminModal" class="admin-modal-overlay" style="display:none">
            <div class="admin-modal">
                <div class="admin-modal-header">
                    <h2 id="adminModalTitre">Ajouter</h2>
                    <button id="adminModalFermer" class="admin-modal-fermer">&times;</button>
                </div>
                <div id="adminModalCorps" class="admin-modal-corps"></div>
                <div class="admin-modal-footer">
                    <button id="adminModalAnnuler"     class="btn-admin-annuler">Annuler</button>
                    <button id="adminModalSauvegarder" class="btn-admin-sauvegarder">Sauvegarder</button>
                </div>
            </div>
        </div>

       
        <div id="adminConfirmModal" class="admin-modal-overlay" style="display:none">
            <div class="admin-modal admin-modal-sm">
                <div class="admin-modal-header">
                    <h2>Confirmer la suppression</h2>
                    <button id="confirmFermer" class="admin-modal-fermer">&times;</button>
                </div>
                <div class="admin-modal-corps">
                    <p style="color:#555;font-size:1rem;line-height:1.6;">
                        Êtes-vous sûr de vouloir supprimer cet élément ?<br>
                        <strong>Cette action est irréversible.</strong>
                    </p>
                </div>
                <div class="admin-modal-footer">
                    <button id="confirmAnnuler"   class="btn-admin-annuler">Annuler</button>
                    <button id="confirmSupprimer" class="btn-admin-supprimer">Supprimer</button>
                </div>
            </div>
        </div>
    `;

    attacherSidebarEvents();
    attacherOnglets();
    attacherRecherche();
    attacherBoutonAjouter();
    rafraichirTableau();
}


function attacherOnglets() {
    document.querySelectorAll(".admin-onglet").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".admin-onglet").forEach(b => b.classList.remove("actif-onglet"));
            btn.classList.add("actif-onglet");
            sectionActive = btn.dataset.section;
            filtreCourant = "";
            document.getElementById("adminSearchInput").value = "";
            rafraichirTableau();
        });
    });
}


function attacherRecherche() {
    document.getElementById("adminSearchInput").addEventListener("input", e => {
        filtreCourant = e.target.value;
        rafraichirTableau();
    });
}


function attacherBoutonAjouter() {
    document.getElementById("btnAdminAjouter").addEventListener("click", () => {
        switch (sectionActive) {
            case "sourates": modalSourate(); break;
            case "hadiths": modalHadith(); break;
            case "noms": modalNom(); break;
            case "invocations": modalInvocation(); break;
        }
    });
}


function rafraichirTableau() {
    const f = filtreCourant.toLowerCase().trim();

    switch (sectionActive) {
        case "sourates": renderSourates(f); break;
        case "hadiths": renderHadiths(f); break;
        case "noms": renderNoms(f); break;
        case "invocations": renderInvocations(f); break;
    }
}

function setTableau(html, count, label) {
    document.getElementById("adminCompteur").textContent = `${count} ${label}`;
    const zone = document.getElementById("adminTableZone");
    zone.innerHTML = html;


    zone.querySelectorAll(".btn-edit").forEach(b => b.addEventListener("click", () => {
        const idx = +b.dataset.idx;
        switch (sectionActive) {
            case "sourates": modalSourate(idx); break;
            case "hadiths": modalHadith(idx); break;
            case "noms": modalNom(idx); break;
            case "invocations": modalInvocation(idx); break;
        }
    }));
    zone.querySelectorAll(".btn-del").forEach(b => b.addEventListener("click", () => {
        const idx = +b.dataset.idx;
        ouvrirConfirm(() => {
            switch (sectionActive) {
                case "sourates": sourates.splice(idx, 1); toast("Sourate supprimée."); break;
                case "hadiths": hadiths.splice(idx, 1); toast("Hadith supprimé."); break;
                case "noms": nomsAllah.splice(idx, 1); toast("Nom supprimé."); break;
                case "invocations": invocations.splice(idx, 1); toast("Invocation supprimée."); break;
            }
            rafraichirTableau();
        });
    }));
}


function renderSourates(f) {
    const liste = f
        ? sourates.filter(s =>
            (s.trad || "").toLowerCase().includes(f) ||
            (s.ar || "").includes(f) ||
            String(s.num || "").includes(f))
        : sourates;

    setTableau(`
        <table class="admin-table">
            <thead><tr>
                <th>#</th><th>Nom arabe</th><th>Translittération</th>
                <th>Traduction FR</th><th>Versets</th><th>Révélation</th><th>Actions</th>
            </tr></thead>
            <tbody>
                ${liste.map(s => {
        const idx = sourates.indexOf(s);
        return `<tr>
                        <td><span class="badge-num">${s.num || "—"}</span></td>
                        <td class="ar-cell">${s.ar || "—"}</td>
                        <td>${s.trad || "—"}</td>
                        <td>${s.fr || "—"}</td>
                        <td>${s.ayahs ?? "—"}</td>
                        <td>${s.type || "—"}</td>
                        <td class="actions-cell">
                            <button class="btn-edit" data-idx="${idx}" title="Modifier">Modifier</button>
                            <button class="btn-del"  data-idx="${idx}" title="Supprimer">Supprimer</button>
                        </td>
                    </tr>`;
    }).join("")}
            </tbody>
        </table>`, liste.length, "sourate(s)");
}


function renderHadiths(f) {
    const liste = f
        ? hadiths.filter(h =>
            (h.titre || "").toLowerCase().includes(f) ||
            (h.fr || "").toLowerCase().includes(f) ||
            (h.source || "").toLowerCase().includes(f))
        : hadiths;

    setTableau(`
        <table class="admin-table">
            <thead><tr>
                <th>#</th><th>Titre</th><th>Texte arabe</th><th>Traduction FR</th><th>Source</th><th>Actions</th>
            </tr></thead>
            <tbody>
                ${liste.map(h => {
        const idx = hadiths.indexOf(h);
        return `<tr>
                        <td><span class="badge-num">${h.num || "—"}</span></td>
                        <td>${h.titre || "—"}</td>
                        <td class="ar-cell cell-truncate">${h.arabe || "—"}</td>
                        <td class="cell-truncate">${h.fr || "—"}</td>
                        <td>${h.source || "—"}</td>
                        <td class="actions-cell">
                            <button class="btn-edit" data-idx="${idx}">Modifier</button>
                            <button class="btn-del"  data-idx="${idx}">Supprimer</button>
                        </td>
                    </tr>`;
    }).join("")}
            </tbody>
        </table>`, liste.length, "hadith(s)");
}

function renderNoms(f) {
    const liste = f
        ? nomsAllah.filter(n =>
            (n.trad || "").toLowerCase().includes(f) ||
            (n.fr || "").toLowerCase().includes(f) ||
            (n.ar || "").includes(f))
        : nomsAllah;

    setTableau(`
        <table class="admin-table">
            <thead><tr>
                <th>#</th><th>Nom arabe</th><th>Translittération</th><th>Signification FR</th><th>Actions</th>
            </tr></thead>
            <tbody>
                ${liste.map(n => {
        const idx = nomsAllah.indexOf(n);
        return `<tr>
                        <td><span class="badge-num">${n.num || "—"}</span></td>
                        <td class="ar-cell">${n.ar || "—"}</td>
                        <td>${n.trad || "—"}</td>
                        <td>${n.fr || "—"}</td>
                        <td class="actions-cell">
                            <button class="btn-edit" data-idx="${idx}">Modifier</button>
                            <button class="btn-del"  data-idx="${idx}">Supprimer</button>
                        </td>
                    </tr>`;
    }).join("")}
            </tbody>
        </table>`, liste.length, "nom(s)");
}


function renderInvocations(f) {
    const liste = f
        ? invocations.filter(i =>
            (i.titre || "").toLowerCase().includes(f) ||
            (i.categorie || "").toLowerCase().includes(f) ||
            (i.fr || "").toLowerCase().includes(f))
        : invocations;

    setTableau(`
        <table class="admin-table">
            <thead><tr>
                <th>#</th><th>Catégorie</th><th>Titre</th>
                <th>Texte arabe</th><th>Traduction FR</th><th>Source</th><th>Actions</th>
            </tr></thead>
            <tbody>
                ${liste.map(inv => {
        const idx = invocations.indexOf(inv);
        return `<tr>
                        <td><span class="badge-num">${inv.num || "—"}</span></td>
                        <td><span class="badge-cat">${inv.categorie || "—"}</span></td>
                        <td>${inv.titre || "—"}</td>
                        <td class="ar-cell cell-truncate">${inv.arabe || "—"}</td>
                        <td class="cell-truncate">${inv.fr || "—"}</td>
                        <td>${inv.source || "—"}</td>
                        <td class="actions-cell">
                            <button class="btn-edit" data-idx="${idx}">Modifier</button>
                            <button class="btn-del"  data-idx="${idx}">Supprimer</button>
                        </td>
                    </tr>`;
    }).join("")}
            </tbody>
        </table>`, liste.length, "invocation(s)");
}


let _onSave = null;
let _onDel = null;

function ouvrirModal(titre, corpsHTML, onSave) {
    _onSave = onSave;
    document.getElementById("adminModalTitre").textContent = titre;
    document.getElementById("adminModalCorps").innerHTML = corpsHTML;
    document.getElementById("adminModal").style.display = "flex";
    document.getElementById("adminModalFermer").onclick = fermerModal;
    document.getElementById("adminModalAnnuler").onclick = fermerModal;
    document.getElementById("adminModalSauvegarder").onclick = () => {
        if (_onSave && _onSave()) fermerModal();
    };
}
function fermerModal() { document.getElementById("adminModal").style.display = "none"; }

function ouvrirConfirm(onDel) {
    _onDel = onDel;
    document.getElementById("adminConfirmModal").style.display = "flex";
    document.getElementById("confirmFermer").onclick = fermerConfirm;
    document.getElementById("confirmAnnuler").onclick = fermerConfirm;
    document.getElementById("confirmSupprimer").onclick = () => { if (_onDel) _onDel(); fermerConfirm(); };
}
function fermerConfirm() { document.getElementById("adminConfirmModal").style.display = "none"; }

function toast(msg, type = "success") {
    const el = document.createElement("div");
    el.className = `admin-toast admin-toast-${type}`;
    el.textContent = msg;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("visible"));
    setTimeout(() => { el.classList.remove("visible"); setTimeout(() => el.remove(), 300); }, 2800);
}


function modalSourate(idx = null) {
    const s = idx !== null ? sourates[idx] : {};
    ouvrirModal(idx !== null ? "Modifier la sourate" : "Ajouter une sourate", `
        <div class="admin-form-grid">
            <label>Numéro<input id="f-num"   type="number" value="${s.num || ""}" class="admin-input"></label>
            <label>Nom arabe<input id="f-ar" type="text"   value="${s.ar || ""}" class="admin-input" dir="rtl"></label>
            <label>Translittération<input id="f-trad" type="text" value="${s.trad || ""}" class="admin-input"></label>
            <label>Traduction FR<input    id="f-fr"   type="text" value="${s.fr || ""}" class="admin-input"></label>
            <label>Nombre de versets<input id="f-ayahs" type="number" value="${s.ayahs || ""}" class="admin-input"></label>
            <label>Révélation<input id="f-type" type="text" value="${s.type || ""}" class="admin-input" placeholder="Makkiyya / Madaniyya"></label>
        </div>`, () => {
        const ar = document.getElementById("f-ar").value.trim();
        if (!ar) { toast("Le nom arabe est obligatoire.", "error"); return false; }
        const obj = {
            num: parseInt(document.getElementById("f-num").value) || sourates.length + 1,
            ar,
            trad: document.getElementById("f-trad").value.trim(),
            fr: document.getElementById("f-fr").value.trim(),
            ayahs: parseInt(document.getElementById("f-ayahs").value) || 0,
            type: document.getElementById("f-type").value.trim(),
        };
        if (idx !== null) { sourates[idx] = { ...sourates[idx], ...obj }; toast("Sourate modifiée ✓"); }
        else { sourates.push(obj); toast("Sourate ajoutée ✓"); }
        rafraichirTableau(); return true;
    });
}

function modalHadith(idx = null) {
    const h = idx !== null ? hadiths[idx] : {};
    ouvrirModal(idx !== null ? "Modifier le hadith" : "Ajouter un hadith", `
        <div class="admin-form-grid admin-form-col1">
            <label>Numéro<input id="f-num" type="number" value="${h.num || ""}" class="admin-input"></label>
            <label>Titre<input id="f-titre" type="text" value="${h.titre || ""}" class="admin-input"></label>
            <label>Texte arabe<textarea id="f-arabe" class="admin-textarea" dir="rtl">${h.arabe || ""}</textarea></label>
            <label>Traduction FR<textarea id="f-fr" class="admin-textarea">${h.fr || ""}</textarea></label>
            <label>Source<input id="f-source" type="text" value="${h.source || ""}" class="admin-input"></label>
        </div>`, () => {
        const titre = document.getElementById("f-titre").value.trim();
        if (!titre) { toast("Le titre est obligatoire.", "error"); return false; }
        const obj = {
            num: parseInt(document.getElementById("f-num").value) || hadiths.length + 1,
            titre,
            arabe: document.getElementById("f-arabe").value.trim(),
            fr: document.getElementById("f-fr").value.trim(),
            source: document.getElementById("f-source").value.trim(),
        };
        if (idx !== null) { hadiths[idx] = { ...hadiths[idx], ...obj }; toast("Hadith modifié ✓"); }
        else { hadiths.push(obj); toast("Hadith ajouté ✓"); }
        rafraichirTableau(); return true;
    });
}

function modalNom(idx = null) {
    const n = idx !== null ? nomsAllah[idx] : {};
    ouvrirModal(idx !== null ? "Modifier le nom" : "Ajouter un nom d'Allah", `
        <div class="admin-form-grid">
            <label>Numéro<input id="f-num"  type="number" value="${n.num || ""}" class="admin-input"></label>
            <label>Nom arabe<input id="f-ar" type="text"  value="${n.ar || ""}" class="admin-input" dir="rtl"></label>
            <label>Translittération<input id="f-trad" type="text" value="${n.trad || ""}" class="admin-input"></label>
            <label>Signification FR<input  id="f-fr"  type="text" value="${n.fr || ""}" class="admin-input"></label>
        </div>`, () => {
        const ar = document.getElementById("f-ar").value.trim();
        if (!ar) { toast("Le nom arabe est obligatoire.", "error"); return false; }
        const obj = {
            num: parseInt(document.getElementById("f-num").value) || nomsAllah.length + 1,
            ar,
            trad: document.getElementById("f-trad").value.trim(),
            fr: document.getElementById("f-fr").value.trim(),
        };
        if (idx !== null) { nomsAllah[idx] = { ...nomsAllah[idx], ...obj }; toast("Nom modifié ✓"); }
        else { nomsAllah.push(obj); toast("Nom ajouté ✓"); }
        rafraichirTableau(); return true;
    });
}

const CATS_INV = ["Matin", "Soir", "Repas", "Voyage", "Sommeil", "Générale"];

function modalInvocation(idx = null) {
    const inv = idx !== null ? invocations[idx] : {};
    ouvrirModal(idx !== null ? "Modifier l'invocation" : "Ajouter une invocation", `
        <div class="admin-form-grid admin-form-col1">
            <label>Numéro<input id="f-num" type="number" value="${inv.num || ""}" class="admin-input"></label>
            <label>Catégorie
                <select id="f-cat" class="admin-input">
                    ${CATS_INV.map(c => `<option value="${c}" ${inv.categorie === c ? "selected" : ""}>${c}</option>`).join("")}
                </select>
            </label>
            <label>Titre<input id="f-titre" type="text" value="${inv.titre || ""}" class="admin-input"></label>
            <label>Texte arabe<textarea id="f-arabe" class="admin-textarea" dir="rtl">${inv.arabe || ""}</textarea></label>
            <label>Traduction FR<textarea id="f-fr" class="admin-textarea">${inv.fr || ""}</textarea></label>
            <label>Source<input id="f-source" type="text" value="${inv.source || ""}" class="admin-input"></label>
        </div>`, () => {
        const titre = document.getElementById("f-titre").value.trim();
        if (!titre) { toast("Le titre est obligatoire.", "error"); return false; }
        const obj = {
            num: parseInt(document.getElementById("f-num").value) || invocations.length + 1,
            categorie: document.getElementById("f-cat").value,
            titre,
            arabe: document.getElementById("f-arabe").value.trim(),
            fr: document.getElementById("f-fr").value.trim(),
            source: document.getElementById("f-source").value.trim(),
        };
        if (idx !== null) { invocations[idx] = { ...invocations[idx], ...obj }; toast("Invocation modifiée ✓"); }
        else { invocations.push(obj); toast("Invocation ajoutée ✓"); }
        rafraichirTableau(); return true;
    });
}