# Le meilleur kebab : l'appli iPhone et Android

Ce dossier emballe le jeu dans une vraie application. Le code du jeu reste au même endroit : ici, on le copie.

## Une seule fois
1. Installer Node 22 (ou plus récent) et Xcode, depuis l'App Store du Mac.
2. Créer un compte développeur Apple sur developer.apple.com (99 $ par an).
3. Dans ce dossier : `npm install`

## Mettre l'appli sur ton iPhone
1. `npm run ios` : copie le jeu et ouvre Xcode. Pour la version de test : `TEST=1 npm run ios`
2. Dans Xcode, onglet « Signing & Capabilities » : choisis ton équipe. L'identifiant `fr.brochigny.meilleurkebab` doit être libre. Il ne se change plus après la première publication.
3. Branche l'iPhone, choisis-le en haut, puis touche ▶.

## L'envoyer sur TestFlight
1. Sur appstoreconnect.apple.com, crée l'appli avec le même identifiant.
2. Dans Xcode : Product, Archive, puis Distribute App.
3. Dans TestFlight, invite tes potes avec leur adresse mail.

À chaque nouvel envoi, augmente « Build » dans Xcode (1, 2, 3…).

## Android
`npm run android` ouvre Android Studio. Le compte Google Play coûte 25 $, une seule fois.

## À remplir dans App Store Connect
- Page de confidentialité : https://bayyk.github.io/lemeilleurkebabdesavigny/confidentialite.html (en ligne dès que la version 93 passe sur l'officiel)
- Données collectées : identifiant, contenu de jeu, messages d'aide, diagnostics. Liées au compte, jamais pour du suivi.
- Un pseudo et un code de démonstration pour l'équipe de vérification.
- Suppression du compte : dans le jeu, Paramètres.

## Les fichiers
- `copie.mjs` copie le jeu dans `www/`
- `habille.py` refait les icônes et les réglages, seulement si l'icône change
