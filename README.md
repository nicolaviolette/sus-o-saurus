# Sus-o-saurus – Geomatikum 🦖

Ein Among-Us-artiges Browserspiel mit Dinosauriern im Geomatikum (Bundesstraße 55, Universität Hamburg).
Das ganze Spiel steckt in **einer einzigen Datei: `index.html`**.

## Online stellen mit GitHub Pages (kostenlos, ca. 3 Minuten)

1. Auf github.com einloggen → **New repository**, z. B. `sus-o-saurus`, auf **Public** stellen und anlegen.
2. Im Repo **Add file → Upload files** wählen, die `index.html` hineinziehen und **Commit changes** klicken.
3. **Settings → Pages**: bei *Source* „Deploy from a branch“ auswählen, Branch `main`, Ordner `/ (root)` → **Save**.
4. Nach etwa einer Minute ist das Spiel unter `https://DEIN-NAME.github.io/sus-o-saurus/` erreichbar.

Alternativ geht jeder andere Webspace: Netlify Drop (Datei einfach auf app.netlify.com/drop ziehen), Uni-Webspace usw.
Wichtig ist nur, dass die Seite über **https** läuft, sonst funktioniert der Online-Modus nicht.

## Spielen

- **Ansicht:** 2D-Draufsicht oder 3D. Wählbar im Menü und jederzeit im Spiel über den Knopf **3D/2D** oben rechts. Online kann jeder seine eigene Ansicht nutzen.
- **🧭 Karte erkunden (Testmodus):** allein, ohne Impostosaurier, alle 19 Aufgaben freigeschaltet.

- **Allein gegen Bots:** sofort spielen, die KI-Dinos laufen, lösen Aufgaben, fressen, melden und diskutieren.
- **Online-Raum erstellen:** Du bist Host und bekommst einen Raum-Code und einen Einladungslink. Freunde öffnen den Link (oder geben den Code ein) und treten bei. Freie Plätze füllen Bots auf (bis zu 12 Dinos).
- Der Host stellt in der Lobby ein: Mathe-Schwierigkeit (leicht / mittel / schwer / gemischt), Anzahl der Impostosaurier, Abklingzeit, Besprechungszeit, Tempo.

**Steuerung:** WASD/Pfeiltasten · E benutzen · R Fossil melden · Q fressen · V Schacht · M Karte · Esc Aufgabe schließen.
Auf dem Handy: linke Bildschirmhälfte = Joystick, rechts die Knöpfe.

## Die Karte

- **EG (Flachbau)** nach dem offiziellen *Lageplan der Hörsäle, Bundesstraße 55* der Uni Hamburg: Hörsäle H1, H2, H3 nördlich am Hörsaalflur, das **Forum** mit Treppe in der Mitte, H4, H5, H6 südlich davon am zweiten Flur. Dazu der lange **Längsflur** mit Eingängen im Norden und Süden, rechts davon **Pförtner** und die **Aufzugshalle** des Hochhauses, Foyer West mit Treppe zum Museum und Eingang West. Lage von Mensa, Bibliothek und Café ist geschätzt.
- **2. OG (Hochhaus)** nach dem schematischen Regelgeschoss-Grundriss auf Wikimedia Commons (CC BY-SA 4.0, Minderbinder): drei versetzte Scheiben um einen Kern. Jede Scheibe hat einen Mittelflur zwischen den Stützenreihen mit Büros links und rechts, Fensterwände und davor die **Galerien** (Fluchtbalkone). Im Kern liegen WCs, Teeküche, Kopierraum, der Querflur und die **Aufzugshalle**: links die Aufzüge für gerade, rechts die für ungerade Etagen, dazu die Kerntreppe. Vom Aufzug geht es geradeaus in den Hauptgang der Nordscheibe. Die Bürotrennwände sind ergänzt, weil der Plan nur die tragenden Teile zeigt.
- **Aufzüge:** Wie im echten Hochhaus fährt ein Aufzug nur gerade Etagen (EG ↔ 2. OG), der andere nur ungerade (EG ↔ UG −1). Ins 2. OG kommt man auch über die Kerntreppe, ins UG über die Treppe im Foyer West oder die Forumstreppe.
- **Optik nach dem Rundgangsvideo der OE Mathematik (Instagram, 2020):** rotbraune Klinkerfliesen in Foyer und Fluren, grau-grün gerillte Hörsaalwände mit großen „H1“-Schildern und Wegweiser-Band, türkis beleuchtete Glasbrüstung um die Treppe zum Museum vor roter Wand, olivgrüne Treppenhäuser, weiße Büros mit graublauen Stahltüren und ein Fachschaftsraum mit blauen Sofas und Formeltafel.
- **UG:** Geologisch-Paläontologisches Museum mit Saurierskelett, ehemaliger Luftschutzraum, Präparationswerkstatt, Technikraum (Anordnung stilisiert).

## Mathe-Aufgaben

Eulerweg (Tafel H1, Dino-Fährte im Museum, „Haus vom Nikolaus“ in Büro 207) · Graphenfärbung (Klausurplan) ·
Kürzester Weg (Lageplan) · Minimaler Spannbaum (Notstrom/Netzwerk) · Primzahlen · Binär/XOR/Zweierkomplement/Gray-Code ·
Determinante & Eigenwerte · Zahlenfolgen (bis Catalan, Bell, Recamán) · Restklassen & Chinesischer Restsatz ·
Fossil-Datierung mit Halbwertszeiten · Türme von Hanoi (Tortenturm im Café) · Magische Quadrate.

## Technik

- Die 3D-Ansicht nutzt einen eigenen kleinen WebGL-Renderer (keine Bibliothek). Wände, Fenster, Galerien und Möbel sind echte 3D-Körper, die Hörsäle haben ansteigende Sitzreihen, und die Dinos sind 3D-Figuren, die sich in Laufrichtung drehen, und die Wände zwischen Kamera und Dino werden ausgeblendet. Ohne WebGL bleibt automatisch 2D aktiv.

- Online-Modus über **PeerJS** (WebRTC, Peer-to-Peer), geladen von unpkg/jsdelivr. Es gibt keinen eigenen Server, der Browser des Hosts ist der Spielserver.
- Wenn der Host das Spiel verlässt, endet die Runde für alle. Verlässt ein anderer Spieler das Spiel, übernimmt ein Bot.
- In sehr strengen Netzwerken (manche Firmen- oder Uni-WLANs) kann WebRTC blockiert sein. Dann hilft ein Handy-Hotspot.

## Quellcode

Die `index.html` wird aus den Dateien in `src/` erzeugt:

```
python3 build.py
```

Das schreibt eine neue `index.html` ins Hauptverzeichnis.
