# Nacrtna geometrija — Transformacija, rotacija i vidljivost (3D i crtež uporedo)

Interaktivna stranica za učenje **transformacije** (uvođenja novih ravni projekcije $\pi_3, \pi_4$), **pravila vidljivosti ivica** (šta je bliže a šta dalje, puna ili isprekidana linija) i **rotacije sa obaranjem ravni (`1→5`)** u nacrtnoj geometriji. Levo je predmet u 3D prostoru sa ravnima projekcije, desno isti predmet u Monžovom crtežu. Sve se menja uporedo, korak po korak, bez spoljnih zavisnosti.

- **Otvori (Transformacija i vidljivost):** https://3esign.github.io/nacrtna-3d/
- **Sekcija Rotacija (`1→5`):** https://3esign.github.io/nacrtna-3d/#sec=rot
- **Ispitni zadaci:** [R1 · Kocka na β(7; 5; 6)](https://3esign.github.io/nacrtna-3d/#sec=rot&obj=r1&k=7) · [R2 · Kupa na β(12; 7; 7)](https://3esign.github.io/nacrtna-3d/#sec=rot&obj=r2&k=7)

![Zadatak sa trećom i četvrtom projekcijom](docs/zadatak.png)

## Pravila koja stranica uči

### 1. Transformacija — pravilo prenošenja tačke u novu projekciju

> Udaljenost nove projekcije od nove ose jednaka je udaljenosti zamenjene projekcije od stare ose.

- **Pravac ordinale:** iz projekcije koja ostaje, upravno na novu osu.
- **Udaljenost:** iz projekcije koja se zamenjuje, merena od stare ose (preskače se jedan korak unazad).
- **Strana ose:** tačke koje su bile s iste strane stare ose ostaju s iste strane nove.

### 2. Pravila vidljivosti — kako znamo šta je bliže, a šta dalje (puna ili isprekidana)

Dubina za posmatranu projekciju ($\pi_1, \pi_2, \pi_3$ ili $\pi_4$) čita se u **susednoj projekciji preko zajedničke ose**, gledajući **ka osi**:

1. **Zlatno pravilo („dalje od ose = bliže oku“):** tačka koja je u susednoj projekciji **dalja od zajedničke ose** u prostoru je **bliža posmatraču** (vidi se → **puna**); tačka **bliža zajedničkoj osi** je **dalja, iza tela** (**isprekidana**).
2. **Kontura je uvek puna:** spoljni obris projekcije nikad nije zaklonjen.
3. **Najbliže i najdalje teme:** iz najisturenijeg temena (najdaljeg od ose u susednoj projekciji) kreću vidljive ivice; u zaklonjeno teme uz samu osu ulaze isprekidane.
4. **Presek mimoilaznih ivica (konkurentne tačke):** gde se dve unutrašnje ivice na crtežu seku, vrati ordinalu u susednu projekciju — ivica **dalja od ose** je bliža oku (**puna**), a bliža osi je iza nje (**isprekidana**).

### 3. Rotacija i obaranje ravni — kada ravni $\pi_1, \pi_2$ miruju

Za razliku od transformacije (predmet miruje, uvodimo $\pi_3, \pi_4$), kod **rotacije** projekcijske ravni $\pi_1$ i $\pi_2$ miruju, a tačka, duž ili cela ravan okreću se oko zadate ose do specijalnog položaja gde čitamo **pravu veličinu (PV)**:

- **Osa $o \perp \pi_1$ ili $o \perp \pi_2$:** u projekciji na koju je osa upravna putanja tačke je **kružni luk** sa centrom u tački-projekciji ose; u susednoj projekciji putanja je **prava paralelna sa `1x2`** ($z = \text{const}$ ili $y = \text{const}$).
- **Obaranje kose ravni $\beta$ oko traga $t_1$:** rotacija cele ravni u $\pi_1$ oko šarke $t_1$ — tačke se u $\pi_1$ kreću upravno na $t_1$, u polju $\beta_0$ između $t_1$ i $(t_2)_0$ crtaju se prave dužine i pravi uglovi, a podizanje nazad u $\pi_1, \pi_2$ ide preko horizontala ravni.

## Šta ima

### Sekcija 0 · Tačka u prostoru (`tacke.html`)

Tačke A–G sa table (i tvoja tačka T) zadate koordinatama, i negativnim. 3D prostor sa ravnima $\pi_1, \pi_2, \pi_3$ i crtež su uporedo, u 7 koraka: tačka i kutija koordinata → $P'$ → $P''$ → $P'''$ → obaranje $\pi_1$ oko ose $x$ → obaranje $\pi_3$ oko ose $z$ → crtež i prenos $y$ lukom ($Y_1$, $Y_3$). Boje $x$, $y$ i $z$ su iste u prostoru i na crtežu, a polu-ose nose oznake kao na tabli: $z(-y)$, $y(-z)$, $x(-y)$, $y(-x)$. Ima i vežbu: ucrtaš $P'$, $P''$ i $P'''$ slučajne tačke klikom, a stranica objašnjava svaku grešku.

### Sekcija 0b · Prodori prave (`prodor.html`)

Prava zadata tačkama A i B (sa table A(2; 5; 8), B(7; 2; 1), ili tvoje) i njeni prodori kroz ravni projekcija: $P_1$ kroz $\pi_1$ (H, $z=0$), $P_2$ kroz $\pi_2$ (F, $y=0$), $P_3$ kroz $\pi_3$ (P, $x=0$). U 8 koraka 3D i crtež idu uporedo: prava i projekcije → $P_1$ (produži $a''$ do ose $x$, ordinala do $a'$) → $P_2$ (produži $a'$ do ose $x$, ordinala do $a''$) → $P_3$ (obe projekcije do uspravne ose kroz O, $P_3'''$ lukom) → provera u $a'''$ → tabela prodora (dijagonala je sam prodor, ostalo na osama) → kvadranti duž prave → obaranje u crtež. Ima i vežbu: slučajna prava, a ti klikom nalaziš $P_1'', P_1', P_2', P_2'', P_3', P_3''$, dok stranica objašnjava svaku grešku.

### Sekcija 1 · Transformacija i vidljivost (`#sec=tr`)

| Deo | Opis |
|---|---|
| Osnove | tačka, duž, kocka, zakrenuta kocka (30° u π1) i piramida (tabela prenosa svih temena za π3 i π4; u 3D je preneto rastojanje ispisano na projektoru i u obe ravni; sa punom 3D vidljivošću ivica i klizačima za položaj i uglove osa) |
| Zadaci (`Z1–Z5`) | pet tela sa numerisanim temenima (`Z1` prizma s otvorom, `Z2` stepenasti profil, `Z3` zakrenut profil, `Z4` L-profil s kosinom, `Z5` telo sa žlebom i klinom), lanci `1→3→4` i `2→3→4` |
| Koraci | zadato → osa → ordinale → prenesi → spoji i vidljivost, za $\pi_3$ i $\pi_4$ |
| Inspektor vidljivosti | klik na bilo koju ivicu prikazuje strelicu pogleda, zrak zaklanjanja („ispred / iza“) i tačno pravilo zašto je puna, isprekidana ili delimično vidljiva |
| Vežba prenosa i vidljivosti | 1) sam klikneš gde ide tačka; 2) sam određuješ da li je ivica puna ili isprekidana (uz dugme „Reši konturu“ i dijagnostiku svake greške) |
| Obaranje i šestar | kontinualno 3D obaranje ravni u crtež i animacija prenosa rastojanja šestarom |

![Tačka: prenos visine na osu 1x3](docs/tacka.png)

![Obaranje ravni u crtež](docs/obaranje.png)

### Sekcija 2 · Rotacija i obaranje (`1→5`, `#sec=rot`)

Pedagoška lestvica od osnovnih zakona do punih ispitnih zadataka sa živim 3D okretanjem (`↻ Okreni u 3D`):

| Nivo | Zadatak (`#obj=...`) | Šta student uči |
|---|---|---|
| **1** | `rot_tacka` — **1 · Tačka** | dva osnovna zakona rotacije oko $o \perp \pi_1 / \pi_2$ (kružni luk + prava $z=\text{const}$ ili $y=\text{const}$) i vežba određivanja projekcije |
| **2** | `rot_duz` — **2 · Duž** | dvoetapna rotacija: 1) prava veličina $|AB|$, nagibni ugao ($\alpha/\beta$) i nanošenje zadate dužine $L$; 2) duž upravna na ravan (kao tačka) |
| **3** | `rot_ravan` — **3 · Ravan (obaranje)** | obaranje kose ravni $\beta(x_\beta; y_\beta; z_\beta)$ oko $t_1$ do $(t_2)_0$, konstrukcija lika prave veličine u $\beta_0$ i vraćanje u $\pi_1, \pi_2$ preko horizontala |
| **4** | `r1` — **4 · R1 Kocka na $\beta(7; 5; 6)$** | ispitni zadatak ($a = 3{,}5\text{ cm}$, $A \in t_2$, $B \in t_1$): kvadrat u $\beta_0$, podizanje baze, visina duž normale preko $\pi_3 \perp t_1$, inspektor i vežba vidljivosti u $\pi_1$ i $\pi_2$ |
| **5** | `r2` — **5 · R2 Kupa na $\beta(12; 7; 7)$** | ispitni zadatak ($r = 3{,}5\text{ cm}$, $h = 8\text{ cm}$, baza dodiruje $t_1$ i $t_2$): krug na simetrali u $\beta_0$, elipse preko konjugovanih prečnika, rotacija normale $SP$ za pravu visinu $h=8$, kontrolni trougao u $\pi_3$, egzaktne konturne tangente i vidljivost lukova elipse |

![Rotacija R1: Kocka na kosoj ravni β(7; 5; 6)](docs/rotacija_r1.png)

![Rotacija R2: Uspravna kupa na ravni β(12; 7; 7)](docs/rotacija_r2.png)

## Upravljanje

- **Miš / dodir:** vučenje okreće 3D prikaz (dva prsta zumiraju), klik na tačku ili ivicu u crtežu je bira; na telefonu je donja traka `Nazad / Dalje` stalno dostupna.
- **Animacije:** `▶ Obori ravni u crtež` kontinualno obara 3D ravni u Monžov crtež; `↻ Okreni u 3D` u sekciji Rotacija prikazuje prostorno okretanje i obaranje ravni $\beta$.
- **Tastatura:** `← →` menja korak, `↑ ↓` menja tačku ili ivicu.
- **Adresa (direktni linkovi):** stanje se zadaje u hash-u, npr.:
  - `#obj=z3&k=5&edge=3-8`, `#obj=z3&k=9&vquiz=1`, `#obj=z1&k=9`
  - `#sec=rot`, `#sec=rot&obj=rot_duz&k=3`, `#sec=rot&obj=r1&k=7&vpl=1`, `#sec=rot&obj=r2&k=7&vpl=2`

## Pokretanje i provera

Stranica je jedan samostalan fajl (`index.html`), bez spoljnih zavisnosti i bez gradnje.

```bash
node test/provera.cjs
```

Skripta čita račun direktno iz `index.html` i deterministički proverava svih 7 celina:
1. Na 4.000 slučajnih položaja (lanci `1→3→4` i `2→3→4`) pravilo prenošenja poklapa se sa 3D projekcijom (greška $< 10^{-9}$, strana ose `0` grešaka).
2. Kod svih zadataka transformacije (`Z1–Z5`) temena i ivice leže na površini tela, a poklapanja odgovaraju listovima.
3. Egzaktna vidljivost, detekcija spoljne konture, poredak dubine („dalje od ose = bliže oku“) i konkurentni preseci važe u sve četiri projekcije (`π1–π4`, uključujući piramidu i pun list `Z3`).
4. Na 2.000 slučajnih rotacija tačke i duži i 1.000 obaranja ravni proveravaju se izometrija, stalna koordinata duž ose, prava veličina i 3D rotacija u $\beta_0$.
5. Ispitni zadatak `R1` (kocka na $\beta(7;5;6)$): uslovi za $A \in t_2$ i $B \in t_1$, sve ivice $3{,}5\text{ cm}$ i međusobno upravne, baza na pravoj $t_3$ u $\pi_3$ i vidljivost u $\pi_1/\pi_2$.
6. Ispitni zadatak `R2` (kupa na $\beta(12;7;7)$): dodir baze $r = 3{,}5\text{ cm}$ sa $t_1$ i $t_2$, rotacija normale $SP$ za $h = 8\text{ cm}$, kontrolni trougao $7 \times 8$ u $\pi_3$, egzaktna tangentnost konturnih izvodnica i vidljivost lukova elipsi.
7. `tacke.html`: na 3.000 slučajnih tačaka projekcije pre obaranja su prave ortogonalne projekcije, obaranje $\pi_1$ i $\pi_3$ je kruto (osa miruje), posle obaranja sve leži u $\pi_2$ i poklapa se sa crtežom (ordinale i luk $Y_1Y_3$); zakrenuta kocka ima ivice 2 i prave uglove, a osa je ne seče.

## Autor i licenca

© 2026 **dr Poturak Semir**. Kod je pod licencom [MIT](LICENSE).

Predlog navođenja: Poturak, S. (2026). *Nacrtna geometrija — Transformacija, rotacija i vidljivost (3D i crtež uporedo)*. https://github.com/3esign/nacrtna-3d
