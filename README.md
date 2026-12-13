# Maestro

Logiciel Windows pour apprendre **Ableton Live 12**, le **clavier et la théorie**, et **composer**, avec un Novation Launchkey 37 MK4.

- 100 % local, aucune donnée en ligne.
- Trois espaces : Ableton & Live, Clavier & théorie, Atelier de composition.
- Construit avec Tauri 2, Preact et TypeScript ; MIDI natif (midir) ; piano Salamander Grand Piano (CC-BY 3.0, Alexander Holm).

## Installer
Chaque version produit un installeur `.exe` dans l'onglet **Actions** (artefact « Maestro-installeur-windows ») ou dans **Releases**.

## Développer
```bash
npm install
npm run dev        # interface seule dans le navigateur (Chrome/Edge : Web MIDI en secours)
npm run tauri dev  # logiciel complet (nécessite Rust)
npm test
```
