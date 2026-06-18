import { afficherPage, sessionEstAdmin } from "./yonouYallah.js";
import { attacherModals } from "./modals.js";

let _coranData = null;

export async function construirePageCoran() {
    const page = document.getElementById("pageCoran");
    page.className = "page-coran";

    const RECITATEURS = [
        { id: "alafasy",   nom: "Mishary Al-Afasy" },
        { id: "sds",       nom: "Abdurrahman As-Sudais" },
        { id: "husr",      nom: "Mahmoud Khalil Al-Husary" },
        { id: "minsh",     nom: "Mohamed Siddiq Al-Minshawi" },
    ];

    let reciteursSelectionne = RECITATEURS[0].id;
    let audioEnCours  = null;
    let ligneEnCours  = null;
    let sourateLue    = null;
    let vueActuelle   = "liste"; 

 
    if (!_coranData) {
        const response = await fetch("./coran.json");
        _coranData = await response.json();
    }
    const sourates = _coranData[" const sourates"];

   
    const SERVEURS = { sds: 11, husr: 13, minsh: 10 };

    function getAudioUrl(num) {
        const n3 = String(num).padStart(3, "0");
        if (reciteursSelectionne === "alafasy") {
            return `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${num}.mp3`;
        }
        const srv = SERVEURS[reciteursSelectionne] || 8;
        return `https://server${srv}.mp3quran.net/${reciteursSelectionne}/${n3}.mp3`;
    }
    function formatTemps(sec) {
        if (isNaN(sec)) return "0:00";
        return `${Math.floor(sec/60)}:${Math.floor(sec%60).toString().padStart(2,"0")}`;
    }
    function setIcone(ligne, etat) {
        const ic = ligne.querySelector(".icone-ecouter");
        if (!ic) return;
        if (etat==="lecture")    { ic.className="fa-solid fa-pause icone-ecouter icone-active"; ligne.classList.add("sourate-active"); }
        else if (etat==="chargement") { ic.className="fa-solid fa-spinner fa-spin icone-ecouter"; ligne.classList.add("sourate-active"); }
        else                     { ic.className="fa-solid fa-play icone-ecouter"; ligne.classList.remove("sourate-active"); }
    }
    function arreterAudio() {
        if (audioEnCours) { audioEnCours.pause(); audioEnCours = null; }
        if (ligneEnCours) { setIcone(ligneEnCours, "stop"); ligneEnCours = null; }
        sourateLue = null;
        const barre = document.getElementById("lecteurBas");
        if (barre) barre.classList.remove("visible");
    }

    function jouerSourate(s, ligne) {
    
        if (!ligne) ligne = document.querySelector(`[data-num="${s.num}"]`);

        if (sourateLue === s.num && audioEnCours) {
            if (!audioEnCours.paused) {
                audioEnCours.pause();
                if (ligne) setIcone(ligne, "stop");
                const btn = document.getElementById("btnPlayPause");
                if (btn) btn.innerHTML = '<i class="fa-solid fa-play"></i>';
            } else {
                audioEnCours.play();
                if (ligne) setIcone(ligne, "lecture");
                const btn = document.getElementById("btnPlayPause");
                if (btn) btn.innerHTML = '<i class="fa-solid fa-pause"></i>';
            }
            return;
        }
        arreterAudio();
        sourateLue   = s.num;
        ligneEnCours = ligne;
        if (ligne) setIcone(ligne, "chargement");

        const audio = new Audio(getAudioUrl(s.num));
        audioEnCours = audio;

        const barre        = document.getElementById("lecteurBas");
        const titreEl      = document.getElementById("lecteurTitre");
        const tradEl       = document.getElementById("lecteurTrad");
        const numEl        = document.getElementById("lecteurNum");
        const progressEl   = document.getElementById("lecteurProgress");
        const tempsActuelEl= document.getElementById("tempsActuel");
        const tempsTotalEl = document.getElementById("tempsTotal");
        const btnPlay      = document.getElementById("btnPlayPause");

        if (titreEl)   titreEl.textContent  = s.nom;
        if (tradEl)    tradEl.textContent   = s.trad;
        if (numEl)     numEl.textContent    = s.num;
        if (progressEl) progressEl.value   = 0;
        if (tempsActuelEl) tempsActuelEl.textContent = "0:00";
        if (tempsTotalEl)  tempsTotalEl.textContent  = "0:00";
        if (btnPlay)   btnPlay.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
        if (barre)     barre.classList.add("visible");

        audio.addEventListener("canplay", () => {
            if (ligne) setIcone(ligne, "lecture");
            if (btnPlay) btnPlay.innerHTML = '<i class="fa-solid fa-pause"></i>';
            audio.play();
          
            const indic = document.getElementById("lectureAudioIndic");
            if (indic) indic.textContent = "▶ En cours de lecture…";
        });
        audio.addEventListener("loadedmetadata", () => {
            if (tempsTotalEl) tempsTotalEl.textContent = formatTemps(audio.duration);
        });
        audio.addEventListener("timeupdate", () => {
            if (!audio.duration) return;
            if (progressEl)    progressEl.value = (audio.currentTime/audio.duration)*100;
            if (tempsActuelEl) tempsActuelEl.textContent = formatTemps(audio.currentTime);
        });
        audio.addEventListener("ended", () => {
            if (ligne) setIcone(ligne, "stop");
            if (btnPlay)    btnPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
            if (progressEl) progressEl.value = 0;
            const indic = document.getElementById("lectureAudioIndic");
            if (indic) indic.textContent = "";
            const idx = sourates.findIndex(x => x.num === s.num);
            if (idx < sourates.length-1) {
                const suiv = sourates[idx+1];
                const l = document.querySelector(`[data-num="${suiv.num}"]`);
                jouerSourate(suiv, l);
            } else arreterAudio();
        });
        audio.addEventListener("error", () => {
            if (ligne) setIcone(ligne, "stop");
            if (btnPlay) btnPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
        });
      
        if (progressEl) {
            progressEl.oninput = () => {
                if (audio.duration) audio.currentTime = (progressEl.value/100)*audio.duration;
            };
        }
    }

   
    function renderVueListe() {
        vueActuelle = "liste";
        const reciteursOptions = RECITATEURS.map(r =>
            `<option value="${r.id}"${r.id===reciteursSelectionne?" selected":""}>${r.nom}</option>`
        ).join("");
        const lignesHtml = sourates.map(s => `
            <div class="ligne-sourate" data-num="${s.num}">
                <div class="ligne-sourate-gauche">
                    <div class="sourate-num">${s.num}</div>
                    <div>
                        <div class="sourate-nom">${s.nom}</div>
                        <div class="sourate-trad">${s.trad}</div>
                    </div>
                </div>
                <div class="ligne-sourate-actions">
                    <button class="btn-lire-sourate" data-num="${s.num}" title="Lire ${s.nom}">
                        <i class="fa-solid fa-book-open"></i>
                    </button>
                    <i class="fa-solid fa-play icone-ecouter" title="Écouter ${s.nom}"></i>
                </div>
            </div>
        `).join("");

        page.innerHTML = `
            <header class="entete-coran">
                <div class="entete-coran-logo" id="coranLogo" style="cursor:pointer">
                    <img src="images/logoM.png" alt="logo">
                </div>
                <div class="avatar-cercle-coran" id="coranAvatar" style="cursor:pointer"><i class="fa-solid fa-user"></i></div>
            </header>
            <div class="corps-coran">
                <aside class="sidebar">
                    <div>
                        <nav class="sidebar-nav">
                            <div class="nav-item" id="coranVersAccueil"><span class="nav-icone">🕌</span> Prières</div>
                            <div class="nav-item actif"><span class="nav-icone">📖</span> Coran</div>
                            <div class="nav-item" id="coranVersHadith"><span class="nav-icone">📜</span> Hadith</div>
                            <div class="nav-item" id="coranVersNoms"><span class="nav-icone">✨</span> Noms d'Allah</div>
                            <div class="nav-item" id="coranVersInv"><span class="nav-icone">🤲</span> Invocations</div>
                            ${sessionEstAdmin ? `<div class="nav-item" id="coranVersAdmin"><span class="nav-icone">🛡️</span> Admin</div>` : ""}
                        </nav>
                    </div>
                    <button class="btn-deconnexion" id="btnDeconnexionCoran"><span>↩</span> Se déconnecter</button>
                </aside>
                <main class="contenu-coran">
                    <div class="fond-coran"></div>
                    <div class="liste-coran-wrapper">
                        <div class="coran-header-cols">
                            <span class="coran-col-titre">Sourate</span>
                            <div class="recitateur-select-wrapper">
                                <i class="fa-solid fa-microphone recit-icone"></i>
                                <select id="selectRecitateur" class="select-recitateur">${reciteursOptions}</select>
                            </div>
                            <span class="coran-col-ecouter">Actions</span>
                        </div>
                        <div class="barre-recherche-page">
                            <i class="fa-solid fa-magnifying-glass"></i>
                            <input type="text" id="searchCoran" class="input-recherche-page"
                                placeholder="Rechercher une sourate…">
                        </div>
                        <div class="liste-sourates" id="listeSouratesDiv">${lignesHtml}</div>
                    </div>
                </main>
            </div>
            <div id="lecteurBas" class="lecteur-bas">
                <div class="lecteur-info">
                    <div class="lecteur-num-badge" id="lecteurNum">1</div>
                    <div>
                        <div class="lecteur-titre" id="lecteurTitre">Al-Fatiha</div>
                        <div class="lecteur-trad" id="lecteurTrad">L'Ouverture</div>
                    </div>
                </div>
                <div class="lecteur-controles">
                    <button class="btn-lecteur" id="btnPrecedent"><i class="fa-solid fa-backward-step"></i></button>
                    <button class="btn-lecteur btn-play-principal" id="btnPlayPause"><i class="fa-solid fa-play"></i></button>
                    <button class="btn-lecteur" id="btnSuivant"><i class="fa-solid fa-forward-step"></i></button>
                </div>
                <div class="lecteur-progress-zone">
                    <span id="tempsActuel">0:00</span>
                    <input type="range" id="lecteurProgress" class="lecteur-progress" value="0" min="0" max="100" step="0.1">
                    <span id="tempsTotal">0:00</span>
                </div>
                <button class="btn-fermer-lecteur" id="btnFermerLecteur"><i class="fa-solid fa-xmark"></i></button>
            </div>
        `;
      
        if (sourateLue) {
            document.getElementById("lecteurBas").classList.add("visible");
            const s = sourates.find(x => x.num === sourateLue);
            if (s) {
                document.getElementById("lecteurTitre").textContent = s.nom;
                document.getElementById("lecteurTrad").textContent  = s.trad;
                document.getElementById("lecteurNum").textContent   = s.num;
            }
            const btnPlay = document.getElementById("btnPlayPause");
            if (audioEnCours && !audioEnCours.paused)
                btnPlay.innerHTML = '<i class="fa-solid fa-pause"></i>';
        }
        bindVueListe();
    }

    function bindVueListe() {
      
        document.querySelectorAll(".ligne-sourate").forEach(ligne => {
            ligne.addEventListener("click", (e) => {
                if (e.target.closest(".icone-ecouter") || e.target.closest(".btn-lire-sourate")) return;
                const num = parseInt(ligne.dataset.num);
                const s = sourates.find(x => x.num === num);
                ouvrirLecture(s);
            });
        
            if (audioEnCours && !audioEnCours.paused && sourateLue === parseInt(ligne.dataset.num)) {
                ligneEnCours = ligne;
                setIcone(ligne, "lecture");
            }
        });

    
        document.querySelectorAll(".btn-lire-sourate").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                const num = parseInt(btn.dataset.num);
                const s = sourates.find(x => x.num === num);
                ouvrirLecture(s);
            });
        });

     
        document.querySelectorAll(".icone-ecouter").forEach(ic => {
            ic.addEventListener("click", (e) => {
                e.stopPropagation();
                const ligne = ic.closest(".ligne-sourate");
                const num   = parseInt(ligne.dataset.num);
                const s     = sourates.find(x => x.num === num);
                jouerSourate(s, ligne);
            });
        });

     
        document.getElementById("btnPlayPause").addEventListener("click", () => {
            if (!audioEnCours || !sourateLue) return;
            if (audioEnCours.paused) {
                audioEnCours.play();
                document.getElementById("btnPlayPause").innerHTML = '<i class="fa-solid fa-pause"></i>';
                if (ligneEnCours) setIcone(ligneEnCours, "lecture");
            } else {
                audioEnCours.pause();
                document.getElementById("btnPlayPause").innerHTML = '<i class="fa-solid fa-play"></i>';
                if (ligneEnCours) setIcone(ligneEnCours, "stop");
            }
        });
        document.getElementById("btnPrecedent").addEventListener("click", () => {
            if (!sourateLue) return;
            const idx = sourates.findIndex(x => x.num === sourateLue);
            if (idx > 0) {
                const prev = sourates[idx-1];
                jouerSourate(prev, document.querySelector(`[data-num="${prev.num}"]`));
            }
        });
        document.getElementById("btnSuivant").addEventListener("click", () => {
            if (!sourateLue) return;
            const idx = sourates.findIndex(x => x.num === sourateLue);
            if (idx < sourates.length-1) {
                const next = sourates[idx+1];
                jouerSourate(next, document.querySelector(`[data-num="${next.num}"]`));
            }
        });
        document.getElementById("btnFermerLecteur").addEventListener("click", arreterAudio);
        document.getElementById("selectRecitateur").addEventListener("change", (e) => {
            reciteursSelectionne = e.target.value;
            if (sourateLue) {
                const s   = sourates.find(x => x.num === sourateLue);
               
                const num = sourateLue;
                arreterAudio();
                const l = document.querySelector(`[data-num="${num}"]`);
                if (s) jouerSourate(s, l);
            }
        });
        document.getElementById("coranVersAccueil").addEventListener("click", () => {
            arreterAudio(); afficherPage("pageAccueil");
        });
        const hadithBtn = document.getElementById("coranVersHadith");
        if (hadithBtn) hadithBtn.addEventListener("click", () => { arreterAudio(); afficherPage("pageHadith"); });
        const nomsBtn = document.getElementById("coranVersNoms");
        if (nomsBtn) nomsBtn.addEventListener("click", () => { arreterAudio(); afficherPage("pageNomsAllah"); });
        const invBtn = document.getElementById("coranVersInv");
        if (invBtn) invBtn.addEventListener("click", () => { arreterAudio(); afficherPage("pageInvocations"); });
        if (sessionEstAdmin) {
            document.getElementById("coranVersAdmin")?.addEventListener("click", () => { arreterAudio(); afficherPage("pageAdmin"); });
        }
        document.getElementById("btnDeconnexionCoran").addEventListener("click", () => {
            arreterAudio(); afficherPage("pageConnexion");
            document.getElementById("loginEmail").value = "";
            document.getElementById("loginPassword").value = "";
        });

       
        document.getElementById("searchCoran")?.addEventListener("input", e => {
            const f = e.target.value.toLowerCase().trim();
            const divListe = document.getElementById("listeSouratesDiv");
            if (!divListe) return;
            const filtrees = f
                ? sourates.filter(s =>
                    (s.trad || "").toLowerCase().includes(f) ||
                    (s.nom || "").toLowerCase().includes(f) ||
                    (s.ar || "").includes(f) ||
                    String(s.num || "").includes(f))
                : sourates;
            divListe.innerHTML = filtrees.map(s => `
                <div class="ligne-sourate" data-num="${s.num}">
                    <div class="ligne-sourate-gauche">
                        <div class="sourate-num">${s.num}</div>
                        <div>
                            <div class="sourate-nom">${s.nom}</div>
                            <div class="sourate-trad">${s.trad}</div>
                        </div>
                    </div>
                    <div class="ligne-sourate-actions">
                        <button class="btn-lire-sourate" data-num="${s.num}" title="Lire ${s.nom}">
                            <i class="fa-solid fa-book-open"></i>
                        </button>
                        <i class="fa-solid fa-play icone-ecouter" title="Écouter ${s.nom}"></i>
                    </div>
                </div>
            `).join("") || `<p class="aucun-resultat">Aucune sourate trouvée.</p>`;

         
            divListe.querySelectorAll(".ligne-sourate").forEach(ligne => {
                ligne.addEventListener("click", (ev) => {
                    if (ev.target.closest(".icone-ecouter") || ev.target.closest(".btn-lire-sourate")) return;
                    const s = sourates.find(x => x.num === parseInt(ligne.dataset.num));
                    if (s) ouvrirLecture(s);
                });
                ligne.querySelector(".icone-ecouter")?.addEventListener("click", ev => {
                    ev.stopPropagation();
                    const s = sourates.find(x => x.num === parseInt(ligne.dataset.num));
                    if (s) jouerSourate(s, ligne);
                });
                ligne.querySelector(".btn-lire-sourate")?.addEventListener("click", ev => {
                    ev.stopPropagation();
                    const s = sourates.find(x => x.num === parseInt(ligne.dataset.num));
                    if (s) ouvrirLecture(s);
                });
                if (audioEnCours && !audioEnCours.paused && sourateLue === parseInt(ligne.dataset.num)) {
                    ligneEnCours = ligne;
                    setIcone(ligne, "lecture");
                }
            });
        });
        attacherModals("coranLogo", "coranAvatar");
    }

  
    async function ouvrirLecture(s) {
        vueActuelle = "lecture";
       
        page.innerHTML = `
            <header class="entete-coran">
                <div class="entete-coran-logo"><img src="images/logoM.png" alt="logo"></div>
                <div class="avatar-cercle-coran"><i class="fa-solid fa-user"></i></div>
            </header>
            <div class="lecture-page">
                <div class="lecture-topbar">
                    <button class="btn-retour-liste" id="btnRetourListe">
                        <i class="fa-solid fa-arrow-left"></i> Retour
                    </button>
                    <div class="lecture-titre-zone">
                        <div class="lecture-num-badge">${s.num}</div>
                        <div>
                            <div class="lecture-nom-arabe"></div>
                            <div class="lecture-nom-fr">${s.nom} — ${s.trad}</div>
                        </div>
                    </div>
                    <button class="btn-ecouter-lecture" id="btnEcouterLecture">
                        <i class="fa-solid fa-play"></i> Écouter
                    </button>
                </div>
                <div class="lecture-bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
                <div class="lecture-versets" id="lectureVersets">
                    <div class="lecture-chargement">
                        <i class="fa-solid fa-spinner fa-spin"></i>
                        <span>Chargement des versets…</span>
                    </div>
                </div>
                <div id="lectureAudioIndic" class="lecture-audio-indic"></div>
            </div>
            <div id="lecteurBas" class="lecteur-bas${sourateLue ? " visible" : ""}">
                <div class="lecteur-info">
                    <div class="lecteur-num-badge" id="lecteurNum">${sourateLue || 1}</div>
                    <div>
                        <div class="lecteur-titre" id="lecteurTitre">${sourateLue ? sourates.find(x=>x.num===sourateLue)?.nom : "Al-Fatiha"}</div>
                        <div class="lecteur-trad" id="lecteurTrad">${sourateLue ? sourates.find(x=>x.num===sourateLue)?.trad : "L'Ouverture"}</div>
                    </div>
                </div>
                <div class="lecteur-controles">
                    <button class="btn-lecteur" id="btnPrecedent"><i class="fa-solid fa-backward-step"></i></button>
                    <button class="btn-lecteur btn-play-principal" id="btnPlayPause">
                        <i class="fa-solid fa-${audioEnCours && !audioEnCours.paused ? "pause" : "play"}"></i>
                    </button>
                    <button class="btn-lecteur" id="btnSuivant"><i class="fa-solid fa-forward-step"></i></button>
                </div>
                <div class="lecteur-progress-zone">
                    <span id="tempsActuel">0:00</span>
                    <input type="range" id="lecteurProgress" class="lecteur-progress" value="0" min="0" max="100" step="0.1">
                    <span id="tempsTotal">0:00</span>
                </div>
                <button class="btn-fermer-lecteur" id="btnFermerLecteur"><i class="fa-solid fa-xmark"></i></button>
            </div>
        `;

        document.getElementById("btnRetourListe").addEventListener("click", () => {
            renderVueListe();
        });
        const lhBtn = document.getElementById("lectureVersHadith");
        if (lhBtn) lhBtn.addEventListener("click", () => { arreterAudio(); afficherPage("pageHadith"); });

        document.getElementById("btnEcouterLecture").addEventListener("click", () => {
            jouerSourate(s, null);
            document.getElementById("btnEcouterLecture").innerHTML = '<i class="fa-solid fa-pause"></i> Pause';
        });

        bindLecteurBas();
        attacherModals("coranLogo", "coranAvatar");


        try {
            const [resAr, resFr] = await Promise.all([
                fetch(`https://raw.githubusercontent.com/risan/quran-json/main/data/quran.json`),
                fetch(`https://raw.githubusercontent.com/fawazahmed0/quran-api/1/editions/fra-muhammadhamidul/${s.num}.json`)
            ]);
            const dataAr = await resAr.json();
            const dataFr = await resFr.json();

            const versetsAr = dataAr[String(s.num)];   
            const versetsFr = dataFr.chapter;           

            const container = document.getElementById("lectureVersets");
            container.innerHTML = versetsAr.map((v, i) => `
                <div class="verset-bloc">
                    <div class="verset-numero">${v.verse}</div>
                    <div class="verset-contenu">
                        <div class="verset-arabe">${v.text}</div>
                        <div class="verset-traduction">${versetsFr[i]?.text || ""}</div>
                    </div>
                </div>
            `).join("");

        } catch (err) {
            document.getElementById("lectureVersets").innerHTML = `
                <div class="lecture-erreur">
                    <i class="fa-solid fa-wifi"></i>
                    <p>Impossible de charger les versets.<br>Vérifiez votre connexion internet.</p>
                </div>
            `;
        }
    }

    function bindLecteurBas() {
        const btnPlay = document.getElementById("btnPlayPause");
        if (btnPlay) {
            btnPlay.addEventListener("click", () => {
                if (!audioEnCours || !sourateLue) return;
                if (audioEnCours.paused) {
                    audioEnCours.play();
                    btnPlay.innerHTML = '<i class="fa-solid fa-pause"></i>';
                    if (ligneEnCours) setIcone(ligneEnCours, "lecture");
                } else {
                    audioEnCours.pause();
                    btnPlay.innerHTML = '<i class="fa-solid fa-play"></i>';
                    if (ligneEnCours) setIcone(ligneEnCours, "stop");
                }
            });
        }
        document.getElementById("btnPrecedent")?.addEventListener("click", () => {
            if (!sourateLue) return;
            const idx = sourates.findIndex(x => x.num === sourateLue);
            if (idx > 0) jouerSourate(sourates[idx-1], null);
        });
        document.getElementById("btnSuivant")?.addEventListener("click", () => {
            if (!sourateLue) return;
            const idx = sourates.findIndex(x => x.num === sourateLue);
            if (idx < sourates.length-1) jouerSourate(sourates[idx+1], null);
        });
        document.getElementById("btnFermerLecteur")?.addEventListener("click", arreterAudio);
    }

    renderVueListe();
}
