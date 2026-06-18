import { afficherPage, sessionEstAdmin } from "./yonouYallah.js";
import { attacherModals } from "./modals.js";

let _hadithData = null;

export async function construirePageHadith() {
    const page = document.getElementById("pageHadith");
    page.className = "page-coran";

    if (!_hadithData) {
        const response = await fetch("./hadith.json");
        _hadithData = await response.json();
    }
    const HADITHS = _hadithData["const HADITHS"];

  
    page.innerHTML = `
        <header class="entete-coran">
            <div class="entete-coran-logo" id="hadithLogo" style="cursor:pointer">
                <img src="images/logoM.png" alt="logo">
            </div>
            <div class="avatar-cercle-coran" id="hadithAvatar" style="cursor:pointer">
                <i class="fa-solid fa-user"></i>
            </div>
        </header>
        <div class="corps-coran">
            <aside class="sidebar">
                <div>
                    <nav class="sidebar-nav">
                        <div class="nav-item" id="hadithVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                        <div class="nav-item" id="hadithVersCoran"><span class="nav-icone">📖</span> Coran</div>
                        <div class="nav-item actif"><span class="nav-icone">📜</span> Hadith</div>
                        <div class="nav-item" id="hadithVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                        <div class="nav-item" id="hadithVersInv"><span class="nav-icone">🤲</span> Invocations</div>
                        ${sessionEstAdmin ? `<div class="nav-item" id="hadithVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                    </nav>
                </div>
                <button class="btn-deconnexion" id="btnDeconnexionHadith"><span>↩</span> Se déconnecter</button>
            </aside>
            <main class="contenu-coran">
                <div class="fond-coran"></div>
                <div class="liste-coran-wrapper">
                    <div class="hadith-liste-header">
                        <div>
                            <h2 class="hadith-liste-titre">Hadith</h2>
                            <p class="hadith-liste-sous">Les 42 hadiths de l'Imam An-Nawawi</p>
                        </div>
                        <span class="hadith-badge-total" id="hadithCompteur">42 hadiths</span>
                    </div>
                    <div class="barre-recherche-page">
                        <i class="fa-solid fa-magnifying-glass"></i>
                        <input type="text" id="searchHadith" class="input-recherche-page" placeholder="Rechercher un hadith…">
                    </div>
                    <div class="scroll-zone" id="hadithResultats"></div>
                </div>
            </main>
        </div>
    `;

  
    function renderResultats(filtre = "") {
        const f = filtre.toLowerCase().trim();
        const liste = f
            ? HADITHS.filter(h =>
                (h.titre || "").toLowerCase().includes(f) ||
                (h.fr    || "").toLowerCase().includes(f) ||
                String(h.num || "").includes(f))
            : HADITHS;

        document.getElementById("hadithCompteur").textContent = f ? `${liste.length}/42 hadiths` : "42 hadiths";

        const zone = document.getElementById("hadithResultats");
        zone.innerHTML = liste.length === 0
            ? `<p class="aucun-resultat">Aucun hadith trouvé.</p>`
            : liste.map(h => `
                <div class="ligne-hadith" data-num="${h.num}">
                    <div class="ligne-hadith-gauche">
                        <div class="hadith-num">${h.num}</div>
                        <div class="hadith-titre">${h.titre}</div>
                    </div>
                    <i class="fa-solid fa-book-open icone-lire-hadith"></i>
                </div>
            `).join("");

        zone.querySelectorAll(".ligne-hadith").forEach(ligne => {
            ligne.addEventListener("click", () => {
                const h = HADITHS.find(x => x.num === parseInt(ligne.dataset.num));
                if (h) ouvrirDetail(h);
            });
        });
    }

    document.getElementById("hadithVersAccueil").addEventListener("click", () => afficherPage("pageAccueil"));
    document.getElementById("hadithVersCoran").addEventListener("click",   () => afficherPage("pageCoran"));
    document.getElementById("hadithVersNoms")?.addEventListener("click",   () => afficherPage("pageNomsAllah"));
    document.getElementById("hadithVersInv")?.addEventListener("click",    () => afficherPage("pageInvocations"));
    if (sessionEstAdmin) {
        document.getElementById("hadithVersAdmin")?.addEventListener("click", () => afficherPage("pageAdmin"));
    }
    document.getElementById("btnDeconnexionHadith").addEventListener("click", () => {
        afficherPage("pageConnexion");
        document.getElementById("loginEmail").value = "";
        document.getElementById("loginPassword").value = "";
    });
    document.getElementById("searchHadith").addEventListener("input", e => {
        renderResultats(e.target.value);
    });

    attacherModals("hadithLogo", "hadithAvatar");
    renderResultats();

  
    function ouvrirDetail(h) {
        let audioEnCours = null;
        let joue = false;
        let fileAudio = [];
        let fileIdx = 0;

        const idx = HADITHS.findIndex(x => x.num === h.num);
        const hasPrev = idx > 0;
        const hasNext = idx < HADITHS.length - 1;

        page.innerHTML = `
            <header class="entete-coran">
                <div class="entete-coran-logo" id="hadithDLogo" style="cursor:pointer"><img src="images/logoM.png" alt="logo"></div>
                <div class="avatar-cercle-coran" id="hadithDAvatar" style="cursor:pointer"><i class="fa-solid fa-user"></i></div>
            </header>
            <div class="corps-coran">
                <aside class="sidebar">
                    <div>
                        <nav class="sidebar-nav">
                            <div class="nav-item" id="detailVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                            <div class="nav-item" id="detailVersCoran"><span class="nav-icone">📖</span> Coran</div>
                            <div class="nav-item actif"><span class="nav-icone">📜</span> Hadith</div>
                            <div class="nav-item" id="detailVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                            <div class="nav-item" id="detailVersInv"><span class="nav-icone">🤲</span> Invocations</div>
                            ${sessionEstAdmin ? `<div class="nav-item" id="hadithDVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                        </nav>
                    </div>
                    <button class="btn-deconnexion" id="btnDeconnexionDetail"><span>↩</span> Se déconnecter</button>
                </aside>
                <main class="contenu-coran">
                    <div class="fond-coran"></div>
                    <div class="hadith-detail-wrapper">
                        <div class="hadith-detail-topbar">
                            <button class="btn-retour-liste" id="btnRetourHadiths">
                                <i class="fa-solid fa-arrow-left"></i> Retour
                            </button>
                            <div class="hadith-detail-titre-zone">
                                <div class="lecture-num-badge">${h.num}</div>
                                <div>
                                    <div class="hadith-detail-titre">${h.titre}</div>
                                    <div class="hadith-detail-source">${h.source}</div>
                                </div>
                            </div>
                            <button class="btn-ecouter-lecture" id="btnEcouterHadith">
                                <i class="fa-solid fa-play"></i> Écouter
                            </button>
                        </div>
                        <div class="hadith-audio-zone" id="hadithAudioZone" style="display:none">
                            <div class="hadith-audio-info">
                                <i class="fa-solid fa-microphone hadith-audio-icone"></i>
                                <span id="hadithAudioStatus">Chargement...</span>
                            </div>
                            <div class="lecteur-progress-zone" style="flex:1;padding:0 16px">
                                <span id="hadithTempsActuel">0:00</span>
                                <input type="range" class="lecteur-progress" id="hadithProgress" value="0" min="0" max="100" step="0.1">
                                <span id="hadithTempsTotal">0:00</span>
                            </div>
                            <button class="btn-lecteur btn-play-principal" id="hadithBtnPlay">
                                <i class="fa-solid fa-spinner fa-spin"></i>
                            </button>
                        </div>
                        <div class="hadith-detail-corps">
                            <div class="hadith-arabe-bloc">
                                <div class="hadith-arabe-texte">${h.arabe}</div>
                            </div>
                            <div class="hadith-fr-bloc">
                                <div class="hadith-fr-label">Traduction</div>
                                <div class="hadith-fr-texte">${h.fr}</div>
                            </div>
                            <div class="hadith-source-bloc">
                                <i class="fa-solid fa-book"></i> ${h.source}
                            </div>
                        </div>
                        <div class="hadith-nav-bas">
                            <button class="btn-hadith-nav ${hasPrev ? "" : "disabled"}" id="btnHadithPrev">
                                <i class="fa-solid fa-arrow-left"></i> Précédent
                            </button>
                            <span class="hadith-nav-compteur">${h.num} / 42</span>
                            <button class="btn-hadith-nav ${hasNext ? "" : "disabled"}" id="btnHadithNext">
                                Suivant <i class="fa-solid fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        `;

        const setStatus   = t  => { const e = document.getElementById("hadithAudioStatus"); if (e) e.textContent = t; };
        const setBtnPlay  = ic => { const e = document.getElementById("hadithBtnPlay"); if (e) e.innerHTML = `<i class="fa-solid fa-${ic}"></i>`; };
        const setEcouterBtn=(ic,l)=>{ const e = document.getElementById("btnEcouterHadith"); if (e) e.innerHTML=`<i class="fa-solid fa-${ic}"></i> ${l}`; };

        function gTTS(texte, langue) {
            return new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(texte)}&tl=${langue}&client=tw-ob`);
        }
        function decouper(texte, max = 180) {
            if (texte.length <= max) return [texte];
            const segs = []; let buf = "";
            texte.split(/([،,؛;.!?])/).forEach((p, i, arr) => {
                buf += p;
                if (buf.length >= max || i === arr.length - 1) { if (buf.trim()) segs.push(buf.trim()); buf = ""; }
            });
            return segs.filter(s => s.length > 1);
        }
        function stopFile() {
            fileAudio.forEach(a => { try { a.pause(); a.src = ""; } catch(e){} });
            fileAudio = []; fileIdx = 0; joue = false;
        }
        function jouerFichierSuivant() {
            if (fileIdx >= fileAudio.length) {
                setStatus("▶ Traduction française...");
                window.speechSynthesis.cancel();
                const utt = new SpeechSynthesisUtterance(h.fr);
                utt.lang = "fr-FR"; utt.rate = 0.88;
                const voixFr = window.speechSynthesis.getVoices().find(v => v.lang.startsWith("fr"));
                if (voixFr) utt.voice = voixFr;
                utt.onend  = () => { joue=false; audioEnCours=null; setStatus("✓ Lecture terminée"); setBtnPlay("play"); setEcouterBtn("play","Écouter"); };
                utt.onerror= () => { joue=false; setStatus("✓ Arabe lu"); setBtnPlay("play"); setEcouterBtn("play","Écouter"); };
                window.speechSynthesis.speak(utt);
                return;
            }
            const audio = fileAudio[fileIdx]; audioEnCours = audio;
            audio.oncanplay = () => { setStatus(`▶ Lecture arabe (${fileIdx+1}/${fileAudio.length})...`); setBtnPlay("pause"); setEcouterBtn("pause","Pause"); audio.play().catch(()=>{ fileIdx++; jouerFichierSuivant(); }); };
            audio.onended  = () => { fileIdx++; jouerFichierSuivant(); };
            audio.onerror  = () => { fileIdx++; jouerFichierSuivant(); };
            audio.load();
        }
        function jouerSequence() {
            document.getElementById("hadithAudioZone").style.display = "flex";
            window.speechSynthesis.cancel(); stopFile();
            setStatus("Préparation..."); setBtnPlay("spinner fa-spin"); setEcouterBtn("spinner fa-spin","Chargement...");
            joue = true;
            fileAudio = decouper(h.arabe, 180).map(seg => gTTS(seg, "ar"));
            fileIdx = 0;
            jouerFichierSuivant();
        }

     
        function retourListe() {
            stopFile(); window.speechSynthesis.cancel();
            construirePageHadith_vue();
        }

        function construirePageHadith_vue() {
            page.innerHTML = `
                <header class="entete-coran">
                    <div class="entete-coran-logo" id="hadithLogo" style="cursor:pointer"><img src="images/logoM.png" alt="logo"></div>
                    <div class="avatar-cercle-coran" id="hadithAvatar" style="cursor:pointer"><i class="fa-solid fa-user"></i></div>
                </header>
                <div class="corps-coran">
                    <aside class="sidebar">
                        <div>
                            <nav class="sidebar-nav">
                                <div class="nav-item" id="hadithVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                                <div class="nav-item" id="hadithVersCoran"><span class="nav-icone">📖</span> Coran</div>
                                <div class="nav-item actif"><span class="nav-icone">📜</span> Hadith</div>
                                <div class="nav-item" id="hadithVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                                <div class="nav-item" id="hadithVersInv"><span class="nav-icone">🤲</span> Invocations</div>
                                ${sessionEstAdmin ? `<div class="nav-item" id="hadithVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                            </nav>
                        </div>
                        <button class="btn-deconnexion" id="btnDeconnexionHadith"><span>↩</span> Se déconnecter</button>
                    </aside>
                    <main class="contenu-coran">
                        <div class="fond-coran"></div>
                        <div class="liste-coran-wrapper">
                            <div class="hadith-liste-header">
                                <div>
                                    <h2 class="hadith-liste-titre">Hadith</h2>
                                    <p class="hadith-liste-sous">Les 42 hadiths de l'Imam An-Nawawi</p>
                                </div>
                                <span class="hadith-badge-total" id="hadithCompteur">42 hadiths</span>
                            </div>
                            <div class="barre-recherche-page">
                                <i class="fa-solid fa-magnifying-glass"></i>
                                <input type="text" id="searchHadith" class="input-recherche-page" placeholder="Rechercher un hadith…">
                            </div>
                            <div class="scroll-zone" id="hadithResultats"></div>
                        </div>
                    </main>
                </div>
            `;
            document.getElementById("hadithVersAccueil").addEventListener("click", () => afficherPage("pageAccueil"));
            document.getElementById("hadithVersCoran").addEventListener("click",   () => afficherPage("pageCoran"));
            document.getElementById("hadithVersNoms")?.addEventListener("click",   () => afficherPage("pageNomsAllah"));
            document.getElementById("hadithVersInv")?.addEventListener("click",    () => afficherPage("pageInvocations"));
            if (sessionEstAdmin) document.getElementById("hadithVersAdmin")?.addEventListener("click", () => afficherPage("pageAdmin"));
            document.getElementById("btnDeconnexionHadith").addEventListener("click", () => {
                afficherPage("pageConnexion");
                document.getElementById("loginEmail").value = "";
                document.getElementById("loginPassword").value = "";
            });
            document.getElementById("searchHadith").addEventListener("input", e => renderResultats(e.target.value));
            attacherModals("hadithLogo", "hadithAvatar");
            renderResultats();
        }

        document.getElementById("btnRetourHadiths").addEventListener("click", retourListe);
        document.getElementById("detailVersAccueil").addEventListener("click", () => { stopFile(); window.speechSynthesis.cancel(); afficherPage("pageAccueil"); });
        document.getElementById("detailVersCoran").addEventListener("click",   () => { stopFile(); window.speechSynthesis.cancel(); afficherPage("pageCoran"); });
        document.getElementById("detailVersNoms")?.addEventListener("click",   () => { stopFile(); window.speechSynthesis.cancel(); afficherPage("pageNomsAllah"); });
        document.getElementById("detailVersInv")?.addEventListener("click",    () => { stopFile(); window.speechSynthesis.cancel(); afficherPage("pageInvocations"); });
        if (sessionEstAdmin) document.getElementById("hadithDVersAdmin")?.addEventListener("click", () => { stopFile(); window.speechSynthesis.cancel(); afficherPage("pageAdmin"); });
        document.getElementById("btnDeconnexionDetail").addEventListener("click", () => {
            stopFile(); window.speechSynthesis.cancel(); afficherPage("pageConnexion");
            document.getElementById("loginEmail").value = "";
            document.getElementById("loginPassword").value = "";
        });

        if (hasPrev) document.getElementById("btnHadithPrev").addEventListener("click", () => { stopFile(); window.speechSynthesis.cancel(); ouvrirDetail(HADITHS[idx-1]); });
        if (hasNext) document.getElementById("btnHadithNext").addEventListener("click", () => { stopFile(); window.speechSynthesis.cancel(); ouvrirDetail(HADITHS[idx+1]); });

        document.getElementById("btnEcouterHadith").addEventListener("click", () => {
            if (joue) { if (audioEnCours && !audioEnCours.paused) audioEnCours.pause(); window.speechSynthesis.pause(); joue=false; setBtnPlay("play"); setEcouterBtn("play","Reprendre"); setStatus("⏸ En pause"); }
            else if (fileAudio.length > 0 || window.speechSynthesis.paused) { if (audioEnCours && audioEnCours.paused) audioEnCours.play(); window.speechSynthesis.resume(); joue=true; setBtnPlay("pause"); setEcouterBtn("pause","Pause"); setStatus("▶ Lecture en cours..."); }
            else { jouerSequence(); }
        });
        document.getElementById("hadithBtnPlay").addEventListener("click", () => {
            if (joue && audioEnCours) {
                if (!audioEnCours.paused) { audioEnCours.pause(); joue=false; setBtnPlay("play"); setEcouterBtn("play","Reprendre"); setStatus("⏸ En pause"); }
                else { audioEnCours.play(); joue=true; setBtnPlay("pause"); setEcouterBtn("pause","Pause"); setStatus("▶ Lecture en cours..."); }
            } else { jouerSequence(); }
        });

        attacherModals("hadithDLogo", "hadithDAvatar");
    }
}
