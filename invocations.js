import { afficherPage, sessionEstAdmin } from "./yonouYallah.js";
import { attacherModals } from "./modals.js";

let _invData = null;

export async function construirePageInvocations() {
    const page = document.getElementById("pageInvocations");
    page.className = "page-coran";

    if (!_invData) {
        const response = await fetch("./invocations.json");
        _invData = await response.json();
    }
    const CATEGORIES = _invData["const CATEGORIES"];

  
    page.innerHTML = `
        <header class="entete-coran">
            <div class="entete-coran-logo" id="invLogo" style="cursor:pointer">
                <img src="images/logoM.png" alt="logo">
            </div>
            <div class="avatar-cercle-coran" id="invAvatar" style="cursor:pointer">
                <i class="fa-solid fa-user"></i>
            </div>
        </header>
        <div class="corps-coran">
            <aside class="sidebar">
                <div>
                    <nav class="sidebar-nav">
                        <div class="nav-item" id="invVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                        <div class="nav-item" id="invVersCoran"><span class="nav-icone">📖</span> Coran</div>
                        <div class="nav-item" id="invVersHadith"><span class="nav-icone">📜</span> Hadith</div>
                        <div class="nav-item" id="invVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                        <div class="nav-item actif"><span class="nav-icone">🤲</span> Invocations</div>
                        ${sessionEstAdmin ? `<div class="nav-item" id="invVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                    </nav>
                </div>
                <button class="btn-deconnexion" id="btnDeconnexionInv"><span>↩</span> Se déconnecter</button>
            </aside>
            <main class="contenu-coran">
                <div class="fond-coran"></div>
                <div class="liste-coran-wrapper">
                    <div class="inv-liste-header">
                        <div>
                            <h2 class="inv-liste-titre">Invocations</h2>
                            <p class="inv-liste-sous">Duas du quotidien du Prophète ﷺ</p>
                        </div>
                        <span class="hadith-badge-total" id="invCompteur">${CATEGORIES.reduce((s,c)=>s+c.duas.length,0)} duas</span>
                    </div>
                    <div class="barre-recherche-page">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <input type="text" id="searchInvocations" class="input-recherche-page" placeholder="Rechercher une invocation…">
                    </div>
                    <div class="scroll-zone" id="invResultats"></div>
                </div>
            </main>
        </div>
    `;

    const totalDuas = CATEGORIES.reduce((s, c) => s + c.duas.length, 0);

    function renderResultats(filtre = "") {
        const f = filtre.toLowerCase().trim();
        let cats = CATEGORIES;
        if (f) {
            cats = CATEGORIES.map(cat => ({
                ...cat,
                duas: cat.duas.filter(d =>
                    (d.titre || "").toLowerCase().includes(f) ||
                    (d.fr   || "").toLowerCase().includes(f) ||
                    (cat.label || "").toLowerCase().includes(f)
                )
            })).filter(cat => cat.duas.length > 0);
        }
        const total = cats.reduce((s, c) => s + c.duas.length, 0);
        document.getElementById("invCompteur").textContent = f ? `${total}/${totalDuas} duas` : `${totalDuas} duas`;

        const zone = document.getElementById("invResultats");
        zone.innerHTML = cats.length === 0
            ? `<p class="aucun-resultat">Aucune invocation trouvée.</p>`
            : cats.map(cat => `
                <div class="inv-categorie">
                    <div class="inv-cat-header">
                        <span class="inv-cat-icone">${cat.icone}</span>
                        <span class="inv-cat-label">${cat.label}</span>
                        <span class="inv-cat-count">${cat.duas.length}</span>
                    </div>
                    ${cat.duas.map(d => `
                        <div class="ligne-hadith inv-ligne" data-cat="${cat.id}" data-num="${d.num}">
                            <div class="ligne-hadith-gauche">
                                <div class="hadith-num inv-num">${cat.icone}</div>
                                <div class="hadith-titre">${d.titre}</div>
                            </div>
                            <i class="fa-solid fa-book-open icone-lire-hadith"></i>
                        </div>
                    `).join("")}
                </div>
            `).join("");

        // Rebind clics sur les lignes
        zone.querySelectorAll(".inv-ligne").forEach(ligne => {
            ligne.addEventListener("click", () => {
                const cat = CATEGORIES.find(c => c.id === ligne.dataset.cat);
                if (!cat) return;
                const dua = cat.duas.find(d => d.num === parseInt(ligne.dataset.num));
                if (dua) ouvrirDetail(cat, dua);
            });
        });
    }

  
    document.getElementById("invVersAccueil").addEventListener("click", () => afficherPage("pageAccueil"));
    document.getElementById("invVersCoran").addEventListener("click",   () => afficherPage("pageCoran"));
    document.getElementById("invVersHadith").addEventListener("click",  () => afficherPage("pageHadith"));
    document.getElementById("invVersNoms").addEventListener("click",    () => afficherPage("pageNomsAllah"));
    if (sessionEstAdmin) {
        document.getElementById("invVersAdmin")?.addEventListener("click", () => afficherPage("pageAdmin"));
    }
    document.getElementById("btnDeconnexionInv").addEventListener("click", () => {
        afficherPage("pageConnexion");
        document.getElementById("loginEmail").value = "";
        document.getElementById("loginPassword").value = "";
    });
    document.getElementById("searchInvocations").addEventListener("input", e => {
        renderResultats(e.target.value);
    });

    attacherModals("invLogo", "invAvatar");
    renderResultats();

  
    function ouvrirDetail(cat, dua) {
        const toutesLesDuas = CATEGORIES.flatMap(c => c.duas.map(d => ({ cat: c, dua: d })));
        const idxGlobal = toutesLesDuas.findIndex(x => x.cat.id === cat.id && x.dua.num === dua.num);
        const hasPrev = idxGlobal > 0;
        const hasNext = idxGlobal < toutesLesDuas.length - 1;

        let audioEnCours = null;
        let joue = false;
        let fileAudio = [];
        let fileIdx = 0;

        page.innerHTML = `
            <header class="entete-coran">
                <div class="entete-coran-logo" id="invDLogo" style="cursor:pointer"><img src="images/logoM.png" alt="logo"></div>
                <div class="avatar-cercle-coran" id="invDAvatar" style="cursor:pointer"><i class="fa-solid fa-user"></i></div>
            </header>
            <div class="corps-coran">
                <aside class="sidebar">
                    <div>
                        <nav class="sidebar-nav">
                            <div class="nav-item" id="invDVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                            <div class="nav-item" id="invDVersCoran"><span class="nav-icone">📖</span> Coran</div>
                            <div class="nav-item" id="invDVersHadith"><span class="nav-icone">📜</span> Hadith</div>
                            <div class="nav-item" id="invDVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                            <div class="nav-item actif"><span class="nav-icone">🤲</span> Invocations</div>
                            ${sessionEstAdmin ? `<div class="nav-item" id="invDVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                        </nav>
                    </div>
                    <button class="btn-deconnexion" id="btnDeconnexionInvD"><span>↩</span> Se déconnecter</button>
                </aside>
                <main class="contenu-coran">
                    <div class="fond-coran"></div>
                    <div class="hadith-detail-wrapper">
                        <div class="hadith-detail-topbar">
                            <button class="btn-retour-liste" id="btnRetourInv">
                                <i class="fa-solid fa-arrow-left"></i> Retour
                            </button>
                            <div class="hadith-detail-titre-zone">
                                <div class="lecture-num-badge inv-cat-badge">${cat.icone}</div>
                                <div>
                                    <div class="hadith-detail-titre">${dua.titre}</div>
                                    <div class="hadith-detail-source">${cat.label}</div>
                                </div>
                            </div>
                            <button class="btn-ecouter-lecture" id="btnEcouterInv">
                                <i class="fa-solid fa-play"></i> Écouter
                            </button>
                        </div>
                        <div class="hadith-audio-zone" id="invAudioZone" style="display:none">
                            <div class="hadith-audio-info">
                                <i class="fa-solid fa-microphone hadith-audio-icone"></i>
                                <span id="invAudioStatus">Chargement...</span>
                            </div>
                            <button class="btn-lecteur btn-play-principal" id="invBtnPlay">
                                <i class="fa-solid fa-play"></i>
                            </button>
                        </div>
                        <div class="hadith-detail-corps">
                            <div class="hadith-arabe-bloc">
                                <div class="hadith-arabe-texte">${dua.arabe}</div>
                            </div>
                            <div class="hadith-fr-bloc">
                                <div class="hadith-fr-label">Traduction</div>
                                <div class="hadith-fr-texte">${dua.fr}</div>
                            </div>
                            <div class="hadith-source-bloc">
                                <i class="fa-solid fa-book"></i> ${dua.source}
                            </div>
                        </div>
                        <div class="hadith-nav-bas">
                            <button class="btn-hadith-nav${hasPrev ? "" : " disabled"}" id="btnInvPrev">
                                <i class="fa-solid fa-arrow-left"></i> Précédent
                            </button>
                            <span class="hadith-nav-compteur">${idxGlobal + 1} / ${toutesLesDuas.length}</span>
                            <button class="btn-hadith-nav${hasNext ? "" : " disabled"}" id="btnInvNext">
                                Suivant <i class="fa-solid fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        `;

        const setStatus  = t  => { const e = document.getElementById("invAudioStatus"); if (e) e.textContent = t; };
        const setBtnPlay = ic => { const e = document.getElementById("invBtnPlay"); if (e) e.innerHTML = `<i class="fa-solid fa-${ic}"></i>`; };
        const setBtnEco  = (ic, l) => { const e = document.getElementById("btnEcouterInv"); if (e) e.innerHTML = `<i class="fa-solid fa-${ic}"></i> ${l}`; };

        function gTTS(texte, lang) {
            return new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(texte)}&tl=${lang}&client=tw-ob&ttsspeed=0.8`);
        }
        function decouper(texte, max) {
            if (texte.length <= max) return [texte];
            const segs = []; let buf = "";
            texte.split(/([،,؛;.!?])/).forEach((p, i, arr) => {
                buf += p;
                if (buf.length >= max || i === arr.length - 1) { if (buf.trim()) segs.push(buf.trim()); buf = ""; }
            });
            return segs.filter(s => s.length > 1);
        }
        function stopAudio() {
            fileAudio.forEach(a => { try { a.pause(); a.src = ""; } catch(e){} });
            fileAudio = []; fileIdx = 0; joue = false; audioEnCours = null;
            window.speechSynthesis.cancel();
        }
        function jouerSuivant() {
            if (fileIdx >= fileAudio.length) {
                setStatus("▶ Traduction française...");
                window.speechSynthesis.cancel();
                const utt = new SpeechSynthesisUtterance(dua.fr);
                utt.lang = "fr-FR"; utt.rate = 0.88;
                const vFr = window.speechSynthesis.getVoices().find(v => v.lang.startsWith("fr"));
                if (vFr) utt.voice = vFr;
                utt.onend  = () => { joue = false; setStatus("✓ Terminé"); setBtnPlay("play"); setBtnEco("play","Écouter"); };
                utt.onerror= () => { joue = false; setStatus("✓ Arabe lu"); setBtnPlay("play"); setBtnEco("play","Écouter"); };
                window.speechSynthesis.speak(utt);
                return;
            }
            const audio = fileAudio[fileIdx]; audioEnCours = audio;
            audio.oncanplay = () => { setStatus(`▶ Arabe (${fileIdx+1}/${fileAudio.length})...`); setBtnPlay("pause"); setBtnEco("pause","Pause"); audio.play().catch(()=>{ fileIdx++; jouerSuivant(); }); };
            audio.onended  = () => { fileIdx++; jouerSuivant(); };
            audio.onerror  = () => { fileIdx++; jouerSuivant(); };
            audio.load();
        }
        function demarrer() {
            document.getElementById("invAudioZone").style.display = "flex";
            stopAudio();
            setStatus("Préparation..."); setBtnPlay("spinner fa-spin"); setBtnEco("spinner fa-spin","Chargement...");
            joue = true;
            fileAudio = decouper(dua.arabe, 180).map(s => gTTS(s, "ar"));
            fileIdx = 0;
            jouerSuivant();
        }

        function retourListe() { stopAudio(); construirePageInvocations_vue(); }

  
        function construirePageInvocations_vue() {
            page.innerHTML = `
                <header class="entete-coran">
                    <div class="entete-coran-logo" id="invLogo" style="cursor:pointer"><img src="images/logoM.png" alt="logo"></div>
                    <div class="avatar-cercle-coran" id="invAvatar" style="cursor:pointer"><i class="fa-solid fa-user"></i></div>
                </header>
                <div class="corps-coran">
                    <aside class="sidebar">
                        <div>
                            <nav class="sidebar-nav">
                                <div class="nav-item" id="invVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                                <div class="nav-item" id="invVersCoran"><span class="nav-icone">📖</span> Coran</div>
                                <div class="nav-item" id="invVersHadith"><span class="nav-icone">📜</span> Hadith</div>
                                <div class="nav-item" id="invVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                                <div class="nav-item actif"><span class="nav-icone">🤲</span> Invocations</div>
                                ${sessionEstAdmin ? `<div class="nav-item" id="invVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                            </nav>
                        </div>
                        <button class="btn-deconnexion" id="btnDeconnexionInv"><span>↩</span> Se déconnecter</button>
                    </aside>
                    <main class="contenu-coran">
                        <div class="fond-coran"></div>
                        <div class="liste-coran-wrapper">
                            <div class="inv-liste-header">
                                <div>
                                    <h2 class="inv-liste-titre">Invocations</h2>
                                    <p class="inv-liste-sous">Duas du quotidien du Prophète ﷺ</p>
                                </div>
                                <span class="hadith-badge-total" id="invCompteur">${totalDuas} duas</span>
                            </div>
                            <div class="barre-recherche-page">
                                <i class="fa-solid fa-magnifying-glass"></i>
                                <input type="text" id="searchInvocations" class="input-recherche-page" placeholder="Rechercher une invocation…">
                            </div>
                            <div class="scroll-zone" id="invResultats"></div>
                        </div>
                    </main>
                </div>
            `;
            document.getElementById("invVersAccueil").addEventListener("click", () => afficherPage("pageAccueil"));
            document.getElementById("invVersCoran").addEventListener("click",   () => afficherPage("pageCoran"));
            document.getElementById("invVersHadith").addEventListener("click",  () => afficherPage("pageHadith"));
            document.getElementById("invVersNoms").addEventListener("click",    () => afficherPage("pageNomsAllah"));
            if (sessionEstAdmin) document.getElementById("invVersAdmin")?.addEventListener("click", () => afficherPage("pageAdmin"));
            document.getElementById("btnDeconnexionInv").addEventListener("click", () => {
                afficherPage("pageConnexion");
                document.getElementById("loginEmail").value = "";
                document.getElementById("loginPassword").value = "";
            });
            document.getElementById("searchInvocations").addEventListener("input", e => renderResultats(e.target.value));
            attacherModals("invLogo", "invAvatar");
            renderResultats();
        }

        document.getElementById("btnRetourInv").addEventListener("click", retourListe);
        document.getElementById("invDVersAccueil").addEventListener("click", () => { stopAudio(); afficherPage("pageAccueil"); });
        document.getElementById("invDVersCoran").addEventListener("click",   () => { stopAudio(); afficherPage("pageCoran"); });
        document.getElementById("invDVersHadith").addEventListener("click",  () => { stopAudio(); afficherPage("pageHadith"); });
        document.getElementById("invDVersNoms").addEventListener("click",    () => { stopAudio(); afficherPage("pageNomsAllah"); });
        if (sessionEstAdmin) document.getElementById("invDVersAdmin")?.addEventListener("click", () => { stopAudio(); afficherPage("pageAdmin"); });
        document.getElementById("btnDeconnexionInvD").addEventListener("click", () => {
            stopAudio(); afficherPage("pageConnexion");
            document.getElementById("loginEmail").value = "";
            document.getElementById("loginPassword").value = "";
        });
        if (hasPrev) document.getElementById("btnInvPrev").addEventListener("click", () => { stopAudio(); const p = toutesLesDuas[idxGlobal-1]; ouvrirDetail(p.cat, p.dua); });
        if (hasNext) document.getElementById("btnInvNext").addEventListener("click", () => { stopAudio(); const n = toutesLesDuas[idxGlobal+1]; ouvrirDetail(n.cat, n.dua); });

        document.getElementById("btnEcouterInv").addEventListener("click", () => {
            if (joue) { if (audioEnCours && !audioEnCours.paused) audioEnCours.pause(); window.speechSynthesis.pause(); joue = false; setBtnPlay("play"); setBtnEco("play","Reprendre"); setStatus("⏸ En pause"); }
            else if (fileAudio.length > 0 || window.speechSynthesis.paused) { if (audioEnCours && audioEnCours.paused) audioEnCours.play(); window.speechSynthesis.resume(); joue = true; setBtnPlay("pause"); setBtnEco("pause","Pause"); setStatus("▶ Lecture..."); }
            else { demarrer(); }
        });
        document.getElementById("invBtnPlay").addEventListener("click", () => {
            if (joue) { if (audioEnCours && !audioEnCours.paused) audioEnCours.pause(); window.speechSynthesis.pause(); joue = false; setBtnPlay("play"); setStatus("⏸ En pause"); }
            else if (fileAudio.length > 0 || window.speechSynthesis.paused) { if (audioEnCours && audioEnCours.paused) audioEnCours.play(); window.speechSynthesis.resume(); joue = true; setBtnPlay("pause"); setStatus("▶ Lecture..."); }
            else { demarrer(); }
        });

        attacherModals("invDLogo", "invDAvatar");
    }
}
