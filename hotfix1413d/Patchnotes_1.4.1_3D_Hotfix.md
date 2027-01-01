# Aeternum Imperium – 1.4.1 / 3D-Hotfix
## Planetenübersicht
- Direktes Öffnen der 3D-Ansicht über das große Planetenbild der aktiven Kolonie oder des aktuell ausgewählten Mondes. Bildfläche ohne unnötige Innenabstände, ohne Verzerrung; Rechtsbereich mit Planetendaten bleibt.
- Separate 3D-Schaltfläche entfällt in beiden Designs. Die normale Kolonieauswahl bleibt eine normale Navigation zur Übersicht und ist kein separater 3D-Einstieg.
- Bedienbar mit Maus, Touch und Tastatur; zurück führt zur Übersicht.

## 3D
- Perspektivkamera bewegt sich um das feste Modell. Oberfläche, Textur, Gebäude und Lichtquelle bleiben im Weltkoordinatensystem; Orbitflotten bewegen sich weiterhin unabhängig.
- Anfangsbildgröße (früher orthografisch, nun perspektivisch) bleibt gleich. Manueller Nahzoom deutlich erweitert, dynamischer Sicherheitsabstand anhand der tatsächlich aufgebauten Geometrie, auch beim Mond.
- Verfeinerte Kugelgeometrie, feinere Bewegung beim Nahzoom, Mausrad, Pinch, Pfeiltasten und Zoomtasten; automatische Kamerafahrt pausierbar.
- Keine Änderung an Spielwerten, Beständen, Baufortschritt oder Missionslogik. Vorhandene 3D-Modelle bleiben vereinfachte Repräsentationen, bisherige Bilder sind angenäherte Rundumtexturen. Statischer Fallback ohne WebGL.

## Windows
- Vollständiger grafischer Installer mit bisheriger App-ID, Logo, eigenem App-Modus-Fenster und unverändertem Dateinamen für existierende Standardinstallationen.
- Registrierten alten Pfad und Browser beibehalten, versehentliche parallele Installation verhindern. Alte HTML einmal sichern; beim ersten Laden des Hotfixes bisherigen Spielstand im vorhandenen Autosicherungsplatz sichern, manuelle Sicherung und Einstellungen erhalten. Zusätzlich JSON-Export vor dem Update.
- Vollständige Neuinstallation weiterhin möglich ohne zusätzlichen Compiler. Änderungen am regulären Programmordner erst später.
- Einzelne echte Geräte (Android/Windows) und Malwarebytes-Prüfung werden nicht durch die automatisierten Tests ersetzt. Tatsächlicher Buildnachweis: BUILD_REPORT.txt.
