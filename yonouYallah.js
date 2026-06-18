import { construirePageConnexion }   from "./connexion.js";
import { construirePageInscription } from "./inscription.js";
import { construirePageAccueil }     from "./acceuil.js";
import { construirePageCoran }       from "./coran.js";
import { construirePageHadith }      from "./hadith.js";
import { construirePageNomsAllah }   from "./nomsAllah.js";
import { construirePageInvocations } from "./invocations.js";
import { construirePageAdmin }       from "./admin.js";

export const API_URL = "http://localhost:3000";


export const ADMIN_EMAILS = ["badjiassane00@gmail.com"];


export let sessionEstAdmin = false;
export function setSessionAdmin(val) { sessionEstAdmin = val; }

export let sessionUtilisateur = null;
export function setSessionUtilisateur(u) { sessionUtilisateur = u; }

const _comptes = [];

export function comptes() {
    return _comptes;
}

export function ajouterCompte(email, mot_de_passe) {
    if (_comptes.find(c => c.email === email)) {
        throw new Error("Ce compte existe déjà. Connectez-vous.");
    }
    _comptes.push({ id: _comptes.length + 1, email, mot_de_passe });
}

async function chargerComptes() {
    try {
        const res  = await fetch(`${API_URL}/comptes`);
        const data = await res.json();
        data.forEach(c => _comptes.push(c));
    } catch (e) {
        console.warn("json-server inaccessible.");
    }
}

const TOUTES_PAGES = ["pageConnexion", "pageInscription", "pageAccueil", "pageCoran", "pageHadith", "pageNomsAllah", "pageInvocations", "pageAdmin"];

const routes = {
    "/connexion":   () => afficherPageDirect("pageConnexion"),
    "/inscription": () => afficherPageDirect("pageInscription"),
    "/accueil":     () => { afficherPageDirect("pageAccueil");     construirePageAccueil(); },
    "/coran":       () => { afficherPageDirect("pageCoran");       construirePageCoran(); },
    "/hadith":      () => { afficherPageDirect("pageHadith");      construirePageHadith(); },
    "/noms":        () => { afficherPageDirect("pageNomsAllah");   construirePageNomsAllah(); },
    "/invocations": () => { afficherPageDirect("pageInvocations"); construirePageInvocations(); },
    "/admin":       () => { afficherPageDirect("pageAdmin");       construirePageAdmin(); },
};

function afficherPageDirect(id) {
    TOUTES_PAGES.forEach(pageId => {
        const el = document.getElementById(pageId);
        if (el) el.style.display = "none";
    });
    const cible = document.getElementById(id);
    if (cible) cible.style.display = "flex";
}

export function afficherPage(id) {
    const redige = {
        "pageConnexion":   "/connexion",
        "pageInscription": "/inscription",
        "pageAccueil":     "/accueil",
        "pageCoran":       "/coran",
        "pageHadith":      "/hadith",
        "pageNomsAllah":   "/noms",
        "pageInvocations": "/invocations",
        "pageAdmin":       "/admin",
    };
    const route = redige[id];
    if (route) window.location.hash = route;
}

function remplace() {
    const hash = window.location.hash.replace("#", "") || "/connexion";
    const route = routes[hash];
    if (route) route();
    else window.location.hash = "/connexion";
}

window.addEventListener("DOMContentLoaded", async () => {
    document.getElementById("yonou").innerHTML = `
        <div id="pageConnexion"></div>
        <div id="pageInscription"></div>
        <div id="pageAccueil"></div>
        <div id="pageCoran"></div>
        <div id="pageHadith"></div>
        <div id="pageNomsAllah"></div>
        <div id="pageInvocations"></div>
        <div id="pageAdmin"></div>
    `;

    construirePageConnexion();
    construirePageInscription();

    await chargerComptes();

    window.addEventListener("hashchange", remplace);
    remplace();
});
