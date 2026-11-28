# Relevé des prix de caméras industrielles (Vision Path)

Relevé du **28 novembre 2026**. Ce fichier est la source du prix indicatif affiché par le calculateur (`CAMERA_PRICES` dans `app/src/core.js`). Les noms de fabricants et de distributeurs n'apparaissent qu'ici, jamais dans l'interface.

## Méthode

- **Quoi** : prix public unitaire d'une caméra matricielle **monochrome**, boîtier standard (pas de carte nue, de version polarisée, de kit, de reconditionné), interface **USB3 ou GigE**. Une interface plus rapide (2,5 GigE, 10 GigE) n'est retenue que lorsqu'aucun modèle USB3/GigE du fabricant n'a de prix public ; elle est signalée.
- **Un prix par fabricant et par capteur** : pour une paire de capteurs de même géométrie (version rapide / version lente, ex. IMX250 / IMX264), on garde le modèle le moins cher du fabricant, quel que soit le capteur de la paire.
- **Source** : boutique officielle du fabricant quand elle affiche un prix public ; sinon un distributeur agréé à boutique publique (Europe d'abord). Pages publiques seulement : aucun compte, formulaire ni panier.
- **Prix retenu par capteur** : **moyenne arithmétique** des fabricants, arrondie à 10 €. Fourchette affichée : du prix le plus bas au plus haut. Un seul fabricant : fourchette ±25 %. Capteur sans prix public : « sur devis ». Un capteur absent de la table mais dans la plage relevée est interpolé selon les mégapixels entre capteurs relevés chez au moins deux fabricants (même type d'obturateur), fourchette ±25 %.
- **Devise** : tout est ramené en **euros hors TVA**. Les prix en dollars (site officiel Teledyne FLIR) sont convertis au **cours de référence BCE du 27/11/2026 : 1 € = 1,0957 USD** (https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml). Aucun prix TTC n'a été retenu, donc aucune TVA n'a été retirée.
- **Médiane** donnée pour information : là où elle s'écarte de la moyenne, des fabricants plus chers (Teledyne DALSA, Pixelink, Hikrobot via distributeur, Omron Sentech) tirent la moyenne vers le haut.

## Résumé (valeurs du calculateur)

| Capteur(s) | Prix moyen HT | Fourchette | Fabricants | Médiane | Remarque |
|---|---:|---:|---:|---:|---|
| IMX174 / IMX249 | 780 € | 370 – 1 620 € | 9 | 700 € |  |
| IMX421 / IMX429 | 940 € | 430 – 1 620 € | 6 | 790 € |  |
| IMX420 / IMX428 | 2 250 € | 1 900 – 2 860 € | 4 | 2 110 € |  |
| IMX252 / IMX265 | 740 € | 370 – 1 240 € | 8 | 720 € |  |
| IMX250 / IMX264 | 1 020 € | 520 – 1 620 € | 9 | 910 € |  |
| IMX255 / IMX267 | 2 100 € | 1 400 – 3 080 € | 10 | 1 950 € |  |
| IMX253 / IMX304 | 2 410 € | 1 130 – 3 750 € | 11 | 2 060 € |  |
| IMX537 / IMX547 | 670 € | 470 – 820 € | 6 | 680 € |  |
| IMX536 / IMX546 | 870 € | 640 – 1 100 € | 6 | 900 € |  |
| IMX535 / IMX545 | 1 300 € | 920 – 1 560 € | 6 | 1 340 € |  |
| IMX532 / IMX542 | 1 560 € | 1 120 – 1 990 € | 6 | 1 510 € |  |
| IMX531 / IMX541 | 1 970 € | 1 340 – 2 540 € | 6 | 1 900 € |  |
| IMX530 / IMX540 | 2 310 € | 1 410 – 3 120 € | 6 | 2 170 € |  |
| IMX492 | 3 860 € | 2 890 – 4 820 € | 1 | 3 860 € | **une seule source**, ±25 %, 10 GigE |
| IMX455 | 5 110 € | 3 830 – 6 390 € | 1 | 5 110 € | **une seule source**, ±25 %, 10 GigE |
| IMX290 / IMX291 | 480 € | 380 – 580 € | 2 | 480 € | deux sources seulement |
| IMX296 | 420 € | 310 – 520 € | 1 | 420 € | **une seule source**, ±25 % |
| IMX273 | 480 € | 240 – 760 € | 9 | 530 € |  |
| IMX392 | 530 € | 340 – 920 € | 6 | 460 € |  |
| IMX927 / IMX937 | sur devis | – | 0 | – | aucun prix public trouvé (capteur 105 Mpx) |
| IMX585, IMX533, IMX571 | sur devis | – | 0 | – | aucune caméra industrielle à prix public trouvée (caméras d’astronomie seulement, non retenues) |
| IMX990, IMX991 (SWIR) | sur devis | – | – | – | règle du calculateur : SWIR toujours sur devis (prix relevés chez Daheng/VA Imaging : 5 616 à 10 950 € HT) |

## Détail par capteur

### IMX174 / IMX249

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | acA1920-40um | IMX249 | USB3 | 489,00 € | HT (« prix catalogue net ») | 489,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/aca1920-40um/) |
| Daheng Imaging | MER2-231-41U3M | IMX249 | USB3 | 367,00 € | HT (TVA ajoutée à la commande, voir note) | 367,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/usb-camera-3-0-2-3mp-monochrome-sony-imx249-mer2-231-41u3m) |
| Teledyne FLIR | BFS-U3-23S6M-C | IMX249 | USB3 | 580,00 $ | hors taxes (prix catalogue US) | 529,34 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-23S6M-C) |
| Allied Vision | Alvium G1-234m | IMX249 | GigE | 560,00 € | HT (« Prices shown are exclusive of VAT ») | 560,00 | [Edmund Optics Europe (distributeur), réf. #23-541](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX249) |
| IDS | U3-3260CP-M-GL | IMX249 | USB3 | 695,00 € | HT (« Prices shown are exclusive of VAT ») | 695,00 | [Edmund Optics Europe (distributeur), réf. #16-525](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX249) |
| Teledyne DALSA | Genie Nano M1920 | IMX249 | GigE | 847,50 € | HT (« Prices shown are exclusive of VAT ») | 847,50 | [Edmund Optics Europe (distributeur), réf. #34-954](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX249) |
| Pixelink | PL-D752MU-T | IMX174 | USB3 | 1 615,00 € | HT (« Prices shown are exclusive of VAT ») | 1 615,00 | [Edmund Optics Europe (distributeur), réf. #33-346](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX174) |
| Hikrobot | MV-CS023-10GM | IMX249 | GigE | 986,70 € | HT (« eksklusiv moms ») | 986,70 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306301946-hikrobot-mv-cs023-10gm-41485) |
| Omron Sentech | STC-MBS231POE | IMX249 | GigE | 911,25 € | HT | 911,25 | [RS Components France (distributeur)](https://fr.rs-online.com/web/p/cameras-d-inspection/2655073) |

### IMX421 / IMX429

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Daheng Imaging | MER2-280-139U3M | IMX421 | USB3 | 429,00 € | HT (TVA ajoutée à la commande, voir note) | 429,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/mer2-280-139u3m-imx421-1936x1464-139fps-2-3-global-shutter-cmos-mono) |
| Teledyne FLIR | BFS-U3-27S5M-C | IMX429 | USB3 | 715,00 $ | hors taxes (prix catalogue US) | 652,55 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-27S5M-C) |
| Allied Vision | Alvium 1800 U-291m | IMX421 | USB3 | 760,00 € | HT (« Prices shown are exclusive of VAT ») | 760,00 | [Edmund Optics Europe (distributeur), réf. #23-166](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX421) |
| LUCID Vision Labs | Triton TRI028S-MC | IMX429 | GigE | 825,00 € | HT (« Prices shown are exclusive of VAT ») | 825,00 | [Edmund Optics Europe (distributeur), réf. #17-097](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX429) |
| Pixelink | PL-D753MU-T | IMX421 | USB3 | 1 615,00 € | HT (« Prices shown are exclusive of VAT ») | 1 615,00 | [Edmund Optics Europe (distributeur), réf. #14-159](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX421) |
| Hikrobot | MV-CS028-10UM | IMX421 | USB3 | 1 381,35 € | HT (« eksklusiv moms ») | 1 381,35 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306301666-hikrobot-mv-cs028-10um-41487) |

### IMX420 / IMX428

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Teledyne FLIR | BFS-U3-70S7M-C | IMX428 | USB3 | 2 150,00 $ | hors taxes (prix catalogue US) | 1 962,22 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-70S7M-C) |
| LUCID Vision Labs | Triton TRI071S-MC | IMX428 | GigE | 1 897,50 € | HT (« Prices shown are exclusive of VAT ») | 1 897,50 | [Edmund Optics Europe (distributeur), réf. #17-099](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX428) |
| Pixelink | PL-D797MU-T | IMX428 | USB3 | 2 265,00 € | HT (« Prices shown are exclusive of VAT ») | 2 265,00 | [Edmund Optics Europe (distributeur), réf. #14-167](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX428) |
| Omron Sentech | STC-MBS70BU3V | IMX428 (déduit : 7,1 Mpx, pixel 4,5 µm) | USB3 | 2 859,64 € | HT | 2 859,64 | [RS Components France (distributeur)](https://fr.rs-online.com/web/p/cameras-d-inspection/2641687) |

### IMX252 / IMX265

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | acA2040-55um | IMX265 | USB3 | 609,00 € | HT (« prix catalogue net ») | 609,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/aca2040-55um/) |
| Daheng Imaging | MER2-302-56U3M | IMX265 | USB3 | 371,00 € | HT (TVA ajoutée à la commande, voir note) | 371,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/usb-camera-3-0-3mp-monochrome-sony-imx265-mer2-302-56u3m) |
| Teledyne FLIR | BFS-U3-31S4M-C | IMX265 | USB3 | 567,00 $ | hors taxes (prix catalogue US) | 517,48 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-31S4M-C) |
| Allied Vision | Mako G-319 | IMX265 | GigE | 840,00 € | HT (« Prices shown are exclusive of VAT ») | 840,00 | [Edmund Optics Europe (distributeur), réf. #36-174](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX265) |
| IDS | U3-3270CP-M-GL | IMX265 | USB3 | 670,00 € | HT (« Prices shown are exclusive of VAT ») | 670,00 | [Edmund Optics Europe (distributeur), réf. #16-529](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX265) |
| LUCID Vision Labs | Triton TRI032S-MC | IMX265 | GigE | 780,00 € | HT (« Prices shown are exclusive of VAT ») | 780,00 | [Edmund Optics Europe (distributeur), réf. #13-715](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX265) |
| Teledyne DALSA | Genie Nano M2020 | IMX265 | GigE | 906,00 € | HT (« Prices shown are exclusive of VAT ») | 906,00 | [Edmund Optics Europe (distributeur), réf. #92-100](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX265) |
| Omron Sentech | STC-MBS312POE | IMX265 | GigE | 1 245,00 € | HT | 1 245,00 | [RS Components France (distributeur)](https://fr.rs-online.com/web/p/cameras-d-inspection/2655074) |

### IMX250 / IMX264

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | acA2440-35um | IMX264 | USB3 | 909,00 € | HT (« prix catalogue net ») | 909,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/aca2440-35um/) |
| Daheng Imaging | MER2-503-36U3M | IMX264 | USB3 | 524,00 € | HT (TVA ajoutée à la commande, voir note) | 524,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/usb-camera-3-0-5mp-monochrome-sony-imx264-mer2-503-36u3m) |
| Teledyne FLIR | BFS-U3-50S5M-C | IMX264 | USB3 | 878,00 $ | hors taxes (prix catalogue US) | 801,31 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-50S5M-C) |
| Allied Vision | Alvium 1800 U-507m | IMX264 | USB3 | 810,00 € | HT (« Prices shown are exclusive of VAT ») | 810,00 | [Edmund Optics Europe (distributeur), réf. #14-877](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX264) |
| IDS | U3-3280CP-M-GL | IMX264 | USB3 | 1 010,00 € | HT (« Prices shown are exclusive of VAT ») | 1 010,00 | [Edmund Optics Europe (distributeur), réf. #16-533](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX264) |
| LUCID Vision Labs | Triton TRI050S-MC | IMX264 | GigE | 825,00 € | HT (« Prices shown are exclusive of VAT ») | 825,00 | [Edmund Optics Europe (distributeur), réf. #12-757](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX264) |
| Teledyne DALSA | Genie Nano M2420 | IMX264 | GigE | 1 537,50 € | HT (« Prices shown are exclusive of VAT ») | 1 537,50 | [Edmund Optics Europe (distributeur), réf. #34-962](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX264) |
| Pixelink | PL-D795MU-T | IMX264 | USB3 | 1 615,00 € | HT (« Prices shown are exclusive of VAT ») | 1 615,00 | [Edmund Optics Europe (distributeur), réf. #38-005](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX264) |
| Hikrobot | MV-CS050-10GM | IMX264 | GigE | 1 105,10 € | HT (« eksklusiv moms ») | 1 105,10 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306301395-hikrobot-mv-cs050-10gm-41491) |

### IMX255 / IMX267

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | acA4096-30um | IMX267 | USB3 | 1 589,00 € | HT (« prix catalogue net ») | 1 589,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/aca4096-30um/) |
| Teledyne FLIR | BFS-U3-88S6M-C | IMX267 | USB3 | 1 637,00 $ | hors taxes (prix catalogue US) | 1 494,02 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-88S6M-C) |
| Allied Vision | Manta G-895 | IMX267 | GigE | 1 960,00 € | HT (« Prices shown are exclusive of VAT ») | 1 960,00 | [Edmund Optics Europe (distributeur), réf. #36-178](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX267) |
| IDS | U3-3290SE-M-GL | IMX267 | USB3 | 1 945,00 € | HT (« Prices shown are exclusive of VAT ») | 1 945,00 | [Edmund Optics Europe (distributeur), réf. #24-135](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX267) |
| LUCID Vision Labs | Triton TRI089S-MC | IMX267 | GigE | 1 402,50 € | HT (« Prices shown are exclusive of VAT ») | 1 402,50 | [Edmund Optics Europe (distributeur), réf. #13-725](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX267) |
| Teledyne DALSA | Genie Nano M4030 | IMX267 | GigE | 3 084,00 € | HT (« Prices shown are exclusive of VAT ») | 3 084,00 | [Edmund Optics Europe (distributeur), réf. #92-126](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX267) |
| Pixelink | PL-D799MU-T | IMX267 | USB3 | 2 480,00 € | HT (« Prices shown are exclusive of VAT ») | 2 480,00 | [Edmund Optics Europe (distributeur), réf. #38-007](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX267) |
| JAI | Go-X GO-8901M-PGE | IMX267 | GigE | 1 680,00 € | HT (« Prices shown are exclusive of VAT ») | 1 680,00 | [Edmund Optics Europe (distributeur), réf. #29-150](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX267) |
| Hikrobot | MV-CH089-10GM | IMX267 | GigE | 2 762,75 € | HT (« eksklusiv moms ») | 2 762,75 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306300253-hikrobot-mv-ch089-10gm-41343) |
| Omron Sentech | STC-MBS881POE | IMX267 | GigE | 2 642,14 € | HT | 2 642,14 | [RS Components France (distributeur)](https://fr.rs-online.com/web/p/cameras-d-inspection/2655080) |

### IMX253 / IMX304

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | acA4112-20um | IMX304 | USB3 | 1 969,00 € | HT (« prix catalogue net ») | 1 969,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/aca4112-20um/) |
| Daheng Imaging | ME2P-1230-23U3M | IMX304 | USB3 | 1 127,00 € | HT (TVA ajoutée à la commande, voir note) | 1 127,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/usb3-camera-industrial-12-3mp-monochrome-sony-imx304-me2p-1230-23u3m) |
| Teledyne FLIR | BFS-U3-122S6M-C | IMX304 | USB3 | 2 019,00 $ | hors taxes (prix catalogue US) | 1 842,66 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-122S6M-C) |
| Allied Vision | Alvium G1-1236m | IMX304 | GigE | 1 600,00 € | HT (« Prices shown are exclusive of VAT ») | 1 600,00 | [Edmund Optics Europe (distributeur), réf. #23-563](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX304) |
| IDS | U3-3200SE-M-GL | IMX304 | USB3 | 2 415,00 € | HT (« Prices shown are exclusive of VAT ») | 2 415,00 | [Edmund Optics Europe (distributeur), réf. #24-133](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX304) |
| LUCID Vision Labs | Triton TRI120S-MC | IMX304 | GigE | 1 627,50 € | HT (« Prices shown are exclusive of VAT ») | 1 627,50 | [Edmund Optics Europe (distributeur), réf. #12-759](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX304) |
| Teledyne DALSA | Genie Nano M4020 | IMX304 | GigE | 3 652,50 € | HT (« Prices shown are exclusive of VAT ») | 3 652,50 | [Edmund Optics Europe (distributeur), réf. #35-911](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX304) |
| Pixelink | PL-D7912MU-T | IMX304 | USB3 | 2 915,00 € | HT (« Prices shown are exclusive of VAT ») | 2 915,00 | [Edmund Optics Europe (distributeur), réf. #38-009](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX304) |
| JAI | Go-X GO-12401M-PGE | IMX304 | GigE | 2 055,00 € | HT (« Prices shown are exclusive of VAT ») | 2 055,00 | [Edmund Optics Europe (distributeur), réf. #29-152](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX304) |
| Hikrobot | MV-CH120-11UM | IMX304 | USB3 | 3 749,45 € | HT (« eksklusiv moms ») | 3 749,45 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306301747-hikrobot-mv-ch120-11um-41363) |
| Omron Sentech | STC-MBS122BPOE | IMX304 | GigE | 3 598,72 € | HT | 3 598,72 | [RS Components France (distributeur)](https://fr.rs-online.com/web/p/cameras-d-inspection/2655068) |

### IMX537 / IMX547

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | a2A2448-75umBAS | IMX547 | USB3 | 619,00 € | HT (« prix catalogue net ») | 619,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/a2a2448-75umbas/) |
| Daheng Imaging | MER3-506-58G3M-P | IMX547 | 2,5 GigE | 473,00 € | HT (TVA ajoutée à la commande, voir note) | 473,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/2-5gige-vision-camera-5mp-monochroom-sony-imx547-mer3-506-58g3m-p) |
| Teledyne FLIR | BFS-U3-50S4M-C | IMX547 | USB3 | 740,00 $ | hors taxes (prix catalogue US) | 675,37 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-50S4M-C) |
| Allied Vision | Alvium 1800 U-511m | IMX547 | USB3 | 680,00 € | HT (« Prices shown are exclusive of VAT ») | 680,00 | [Edmund Optics Europe (distributeur), réf. #19-559](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX547) |
| IDS | GV-51F0CP-M-GL | IMX547 | GigE | 765,00 € | HT (« Prices shown are exclusive of VAT ») | 765,00 | [Edmund Optics Europe (distributeur), réf. #78-097](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX547) |
| LUCID Vision Labs | Triton TRI051S-MC | IMX547 | GigE | 817,50 € | HT (« Prices shown are exclusive of VAT ») | 817,50 | [Edmund Optics Europe (distributeur), réf. #18-484](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX547) |

### IMX536 / IMX546

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | a2A2840-48umBAS | IMX546 | USB3 | 759,00 € | HT (« prix catalogue net ») | 759,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/a2a2840-48umbas/) |
| Daheng Imaging | MER3-800-36G3M-P | IMX546 | 2,5 GigE | 636,00 € | HT (TVA ajoutée à la commande, voir note) | 636,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/gige-vision-camera-8mp-monochrome-sony-imx546-mer3-800-36g3m-p) |
| Teledyne FLIR | BFS-U3-80S5M-C | IMX546 | USB3 | 980,00 $ | hors taxes (prix catalogue US) | 894,41 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-80S5M-C) |
| Allied Vision | Alvium 1800 U-811m | IMX546 | USB3 | 900,00 € | HT (« Prices shown are exclusive of VAT ») | 900,00 | [Edmund Optics Europe (distributeur), réf. #19-583](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX546) |
| IDS | U3-31J0CP-M-GL | IMX546 | USB3 | 960,00 € | HT (« Prices shown are exclusive of VAT ») | 960,00 | [Edmund Optics Europe (distributeur), réf. #78-108](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX546) |
| LUCID Vision Labs | Triton TRI081S-MC | IMX546 | GigE | 1 095,00 € | HT (« Prices shown are exclusive of VAT ») | 1 095,00 | [Edmund Optics Europe (distributeur), réf. #18-482](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX546) |

### IMX535 / IMX545

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | a2A4096-30umBAS | IMX545 | USB3 | 1 139,00 € | HT (« prix catalogue net ») | 1 139,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/a2a4096-30umbas/) |
| Daheng Imaging | MER3-1221-24G3M-P | IMX545 | 2,5 GigE | 923,00 € | HT (TVA ajoutée à la commande, voir note) | 923,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/gige-vision-camera-12mp-monochrome-sony-imx545-mer3-1221-24g3m-p) |
| Teledyne FLIR | BFS-U3-120S6M-C | IMX545 | USB3 | 1 425,00 $ | hors taxes (prix catalogue US) | 1 300,54 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-120S6M-C) |
| Allied Vision | Alvium 1800 U-1242m | IMX545 | USB3 | 1 380,00 € | HT (« Prices shown are exclusive of VAT ») | 1 380,00 | [Edmund Optics Europe (distributeur), réf. #19-591](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX545) |
| IDS | U3-31L0CP-M-GL | IMX545 | USB3 | 1 555,00 € | HT (« Prices shown are exclusive of VAT ») | 1 555,00 | [Edmund Optics Europe (distributeur), réf. #78-106](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX545) |
| LUCID Vision Labs | Triton TRI124S-MC | IMX545 | GigE | 1 507,50 € | HT (« Prices shown are exclusive of VAT ») | 1 507,50 | [Edmund Optics Europe (distributeur), réf. #18-480](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX545) |

### IMX532 / IMX542

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | a2A5320-23umBAS | IMX542 | USB3 | 1 459,00 € | HT (« prix catalogue net ») | 1 459,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/a2a5320-23umbas/) |
| Daheng Imaging | MER3-1610-18G3M-P | IMX542 | 2,5 GigE | 1 117,00 € | HT (TVA ajoutée à la commande, voir note) | 1 117,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/gige-vision-poe-camera-16mp-monochrome-sony-imx542-mer3-1610-18g3m-p) |
| Teledyne FLIR | BFS-U3-161S7M-C | IMX542 | USB3 | 1 530,00 $ | hors taxes (prix catalogue US) | 1 396,37 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-161S7M-C) |
| Allied Vision | Alvium 1800 U-1620m | IMX542 | USB3 | 1 570,00 € | HT (« Prices shown are exclusive of VAT ») | 1 570,00 | [Edmund Optics Europe (distributeur), réf. #19-599](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX542) |
| IDS | U3-31N0CP-M-GL | IMX542 | USB3 | 1 840,00 € | HT (« Prices shown are exclusive of VAT ») | 1 840,00 | [Edmund Optics Europe (distributeur), réf. #78-114](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX542) |
| LUCID Vision Labs | Triton TRI0162S-MC | IMX542 | GigE | 1 987,50 € | HT (« Prices shown are exclusive of VAT ») | 1 987,50 | [Edmund Optics Europe (distributeur), réf. #17-102](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX542) |

### IMX531 / IMX541

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | a2A4504-18umBAS | IMX541 | USB3 | 1 849,00 € | HT (« prix catalogue net ») | 1 849,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/a2a4504-18umbas/) |
| Daheng Imaging | MER3-2020-14G3M-P | IMX541 | 2,5 GigE | 1 340,00 € | HT (TVA ajoutée à la commande, voir note) | 1 340,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/gige-vision-poe-camera-20mp-monochrome-sony-imx541-mer3-2020-14g3m-p) |
| Teledyne FLIR | BFS-U3-200S7M-C | IMX541 | USB3 | 1 950,00 $ | hors taxes (prix catalogue US) | 1 779,68 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-200S7M-C) |
| Allied Vision | Alvium G1-2040m | IMX541 | GigE | 1 960,00 € | HT (« Prices shown are exclusive of VAT ») | 1 960,00 | [Edmund Optics Europe (distributeur), réf. #23-571](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX541) |
| IDS | U3-3990CP-M-GL | IMX541 | USB3 | 2 335,00 € | HT (« Prices shown are exclusive of VAT ») | 2 335,00 | [Edmund Optics Europe (distributeur), réf. #78-119](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX541) |
| LUCID Vision Labs | Triton TRI0204S-MC | IMX541 | GigE | 2 542,50 € | HT (« Prices shown are exclusive of VAT ») | 2 542,50 | [Edmund Optics Europe (distributeur), réf. #17-104](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX541) |

### IMX530 / IMX540

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | a2A5328-4gmBAS | IMX540 | GigE | 1 899,00 € | HT (« prix catalogue net ») | 1 899,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/a2a5328-4gmbas/) |
| Daheng Imaging | MER3-2440-12G3M-P | IMX540 | 2,5 GigE | 1 409,00 € | HT (TVA ajoutée à la commande, voir note) | 1 409,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/gige-vision-poe-camera-24mp-monochrome-sony-imx540-mer3-2440-12g3m-p) |
| Teledyne FLIR | BFS-U3-244S8M-C | IMX540 | USB3 | 2 225,00 $ | hors taxes (prix catalogue US) | 2 030,67 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-244S8M-C) |
| Allied Vision | Alvium G1-2460m | IMX540 | GigE | 2 300,00 € | HT (« Prices shown are exclusive of VAT ») | 2 300,00 | [Edmund Optics Europe (distributeur), réf. #23-573](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX540) |
| IDS | U3-31R0CP-M-GL | IMX540 | USB3 | 3 115,00 € | HT (« Prices shown are exclusive of VAT ») | 3 115,00 | [Edmund Optics Europe (distributeur), réf. #78-112](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX540) |
| LUCID Vision Labs | Triton TRI0245S-MC | IMX540 | GigE | 3 112,50 € | HT (« Prices shown are exclusive of VAT ») | 3 112,50 | [Edmund Optics Europe (distributeur), réf. #17-106](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX540) |

### IMX492

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| LUCID Vision Labs | Atlas10 ATX470S-MT | IMX492 | 10 GigE | 3 855,00 € | HT (« Prices shown are exclusive of VAT ») | 3 855,00 | [Edmund Optics Europe (distributeur), réf. #25-125](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX492) |

### IMX455

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Daheng Imaging | MARS-6100-18GTM-TF F | IMX455 | 10 GigE | 5 113,00 € | HT (TVA ajoutée à la commande, voir note) | 5 113,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/10gige-vision-camera-61mp-monochrome-sony-imx455-mars-6100-18gtm-tf-f) |

### IMX290 / IMX291

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| IDS | U3-3860CP-M-GL | IMX290 | USB3 | 585,00 € | HT (« Prices shown are exclusive of VAT ») | 585,00 | [Edmund Optics Europe (distributeur), réf. #16-541](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX290) |
| Hikrobot | MV-CU020-19GM | IMX290 | GigE | 376,75 € | HT (« eksklusiv moms ») | 376,75 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306301878-hikrobot-mv-cu020-19gm-41532) |

### IMX296

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Hikrobot | MV-CU016-10GM | IMX296 | GigE | 416,20 € | HT (« eksklusiv moms ») | 416,20 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306301791-hikrobot-mv-cu016-10gm-41529) |

### IMX273

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | acA1440-220um | IMX273 | USB3 | 399,00 € | HT (« prix catalogue net ») | 399,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/aca1440-220um/) |
| Daheng Imaging | MER2-160-227U3M | IMX273 | USB3 | 240,00 € | HT (TVA ajoutée à la commande, voir note) | 240,00 | [VA Imaging (distributeur Daheng)](https://va-imaging.com/products/usb-camera-3-0-1-6mp-monochrome-sony-imx273-mer2-160-227u3m) |
| Teledyne FLIR | Blackfly S BFS-U3-16S2M-CS | IMX273 | USB3 | 371,00 € | HT (« Prices shown are exclusive of VAT ») | 371,00 | [Edmund Optics Europe (distributeur), réf. #11-507](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX273) |
| Allied Vision | Alvium 1800 U-158m | IMX273 | USB3 | 360,00 € | HT (« Prices shown are exclusive of VAT ») | 360,00 | [Edmund Optics Europe (distributeur), réf. #17-083](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX273) |
| IDS | U3-3040CP-M-GL | IMX273 | USB3 | 540,00 € | HT (« Prices shown are exclusive of VAT ») | 540,00 | [Edmund Optics Europe (distributeur), réf. #16-505](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX273) |
| LUCID Vision Labs | Triton TRI016S-MC | IMX273 | GigE | 579,00 € | HT (« Prices shown are exclusive of VAT ») | 579,00 | [Edmund Optics Europe (distributeur), réf. #13-711](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX273) |
| Teledyne DALSA | Genie Nano M1450 | IMX273 | GigE | 763,50 € | HT (« Prices shown are exclusive of VAT ») | 763,50 | [Edmund Optics Europe (distributeur), réf. #92-069](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX273) |
| Hikrobot | MV-CS016-10UM | IMX273 | USB3 | 534,60 € | HT (« eksklusiv moms ») | 534,60 | [ZTEC (partenaire officiel Hikrobot, DK)](https://www.ztec.dk/en/shop/hikrobot-306301893-hikrobot-mv-cs016-10um-41478) |
| Omron Sentech | STC-MBS163POE | IMX273 | GigE | 539,14 € | HT | 539,14 | [RS Components France (distributeur)](https://fr.rs-online.com/web/p/cameras-d-inspection/2655070) |

### IMX392

| Fabricant | Modèle | Capteur | Interface | Prix relevé | TVA | Prix retenu (€ HT) | Source |
|---|---|---|---|---:|---|---:|---|
| Basler | a2A1920-160umBAS | IMX392 | USB3 | 339,00 € | HT (« prix catalogue net ») | 339,00 | [Basler (boutique officielle)](https://www.baslerweb.com/fr-fr/shop/a2a1920-160umbas/) |
| Teledyne FLIR | BFS-U3-23S3M-C | IMX392 | USB3 | 421,00 $ | hors taxes (prix catalogue US) | 384,23 | [Teledyne Vision Solutions (site officiel)](https://www.teledynevisionsolutions.com/products/blackfly-s-usb3/?model=BFS-U3-23S3M-C) |
| Allied Vision | Alvium 1800 U-240m | IMX392 | USB3 | 380,00 € | HT (« Prices shown are exclusive of VAT ») | 380,00 | [Edmund Optics Europe (distributeur), réf. #17-085](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX392) |
| IDS | U3-30C0CP-M-GL | IMX392 | USB3 | 545,00 € | HT (« Prices shown are exclusive of VAT ») | 545,00 | [Edmund Optics Europe (distributeur), réf. #78-117](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX392) |
| LUCID Vision Labs | Triton TRI023S-MC | IMX392 | GigE | 633,00 € | HT (« Prices shown are exclusive of VAT ») | 633,00 | [Edmund Optics Europe (distributeur), réf. #13-713](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX392) |
| Teledyne DALSA | Genie Nano M1950 | IMX392 | GigE | 919,50 € | HT (« Prices shown are exclusive of VAT ») | 919,50 | [Edmund Optics Europe (distributeur), réf. #92-094](https://www.edmundoptics.eu/c/cameras/1012/#27802=27802_s%3ASony%2BIMX392) |

## Autres prix relevés, non retenus (version rapide plus chère du même fabricant)

| Fabricant | Modèle | Capteur | Prix | Source |
|---|---|---|---:|---|
| Basler | acA1920-155um | IMX174 | 919 € HT | https://www.baslerweb.com/fr-fr/shop/aca1920-155um/ |
| Basler | acA2040-120um | IMX252 | 869 € HT | https://www.baslerweb.com/fr-fr/shop/aca2040-120um/ |
| Basler | acA2440-75um | IMX250 | 1 309 € HT | https://www.baslerweb.com/fr-fr/shop/aca2440-75um/ |
| Basler | acA4096-40um | IMX255 | 2 729 € HT | https://www.baslerweb.com/fr-fr/shop/aca4096-40um/ |
| Basler | acA4112-30um | IMX253 | 3 099 € HT | https://www.baslerweb.com/fr-fr/shop/aca4112-30um/ |
| Basler | a2A5328-15umBAS (USB3) | IMX540 | 2 239 € HT | https://www.baslerweb.com/fr-fr/shop/a2a5328-15umbas/ |
| Teledyne FLIR | GS3-U3-23S6M-C | IMX174 | 1 179 $ | site officiel |
| Teledyne FLIR | BFS-U3-28S5M-C | IMX421 | 982 $ | site officiel |
| Teledyne FLIR | BFS-U3-32S4M-C | IMX252 | 906 $ | site officiel |
| Teledyne FLIR | BFS-U3-51S5M-C | IMX250 | 1 304 $ | site officiel |
| Teledyne FLIR | BFS-U3-89S6M-C | IMX255 | 2 931 $ | site officiel |
| Teledyne FLIR | BFS-U3-123S6M-C | IMX253 | 3 269 $ | site officiel |
| Daheng (VA Imaging) | MER2-230-168U3M | IMX174 | 507 € | va-imaging.com |
| Daheng (VA Imaging) | MER2-301-125U3M | IMX252 | 524 € | va-imaging.com |
| Daheng (VA Imaging) | MER2-502-79U3M | IMX250 | 745 € | va-imaging.com |

## Fabricants sans prix public exploitable

| Fabricant | Constat (28/11/2026) |
|---|---|
| LUCID Vision Labs | Site officiel : prix visibles seulement après inscription (« Register or login for pricing ») ; prix pris chez Edmund Optics Europe. |
| IDS | Boutique officielle protégée par une vérification anti-robot, non contournée ; prix pris chez Edmund Optics Europe. |
| Allied Vision | Pas de prix sur le site officiel ; prix pris chez Edmund Optics Europe. |
| Teledyne DALSA, JAI, Pixelink | Pas de prix sur les sites officiels ; prix pris chez Edmund Optics Europe. |
| Hikrobot | Pas de prix sur le site officiel ; prix pris chez ZTEC (Danemark, partenaire officiel). Les modèles à 0,00 € (« contactez-nous ») sont ignorés, ainsi que les modèles à capteur non Sony. |
| Omron Sentech | Pas de prix sur le site officiel ; prix pris chez RS Components France (prix HT affiché). |
| Daheng Imaging | Pas de prix sur le site officiel ; prix pris chez VA Imaging (Pays-Bas, distributeur exclusif Daheng dans plusieurs régions). |
| The Imaging Source | Site officiel : « Get Quotation » seulement ; aucun distributeur européen à prix public trouvé. Non retenu. |
| Baumer | Aucun prix public chez Baumer ni chez les distributeurs consultés (Pyramid Imaging, Eltra-Trade : sur demande). Un tableau de Lambda Photometrics (Royaume-Uni) affiche « 1,057.00 » pour une VCXU.2-51M (IMX264) sans devise ni statut TVA explicites : non retenu. |

## Statut TVA et remarques

- **Basler** : « Prix catalogue net » (boutique pour clients professionnels), identique sur les sites France et Royaume-Uni (EUR).
- **VA Imaging** : la fiche produit n'indique pas « HT » ; la FAQ précise que la TVA est retirée à la commande pour une entreprise européenne hors Pays-Bas et que le récapitulatif s'affiche alors hors TVA. Prix considérés **hors TVA** ; à reconfirmer.
- **Teledyne FLIR** : prix catalogue en dollars du site officiel (sans taxe). Un prix en euros existe chez Edmund Optics Europe pour une partie des modèles (ex. BFS-U3-50S5M-C : 880 € HT contre 878 $ ≈ 801 €) ; on garde le prix du fabricant, sauf pour l'IMX273 (modèle absent du site, prix Edmund).
- **Edmund Optics Europe** : « Prices shown are exclusive of VAT/local taxes ». Les prix d'un distributeur incluent sa marge : pour Basler, Edmund affiche environ 10 à 20 % de plus que la boutique Basler.
- **ZTEC** : « eksklusiv moms » (hors TVA).
- **RS Components France** : prix « HT » et « TTC » affichés ; le prix HT est retenu.
- **Interfaces** : « 2,5 GigE » pour les MER3-…G3M-P de Daheng, seul modèle Pregius S de ce fabricant avec prix public hors CoaXPress/10 GigE.
- Les prix changent souvent : refaire le relevé au moins une fois par an et mettre à jour `CAMERA_PRICES`, `PRICE_DATE` et `PRICE_MAKERS` dans `app/src/core.js`.
