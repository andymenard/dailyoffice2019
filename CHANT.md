# Daily Office · Chant Edition

The chant-edition branch serves GitHub Pages from its root. The original application is in app/. To work on the chant client, extract Chant-Source.zip into an empty directory and overlay the contents of chant-updates/ on that directory. The updates include the Kyrie underlay, typeface selector, and punctuation fallback.

Before building, set VITE_API_URL to https://api.dailyoffice2019.com/, VITE_FETCH_AUDIO_ON to true and VITE_BUGSNAG_ENABLED to false in a local .env.production file. Install dependencies with npm ci and run npm run build:pages. The build assumes a /dailyoffice2019/ project path. Publish the generated top-level files of dist including .nojekyll.

OpenDyslexic is by Abbie Gonzalez, distributed under the SIL Open Font License. See OpenDyslexic-OFL.txt. The original OTF files come from https://github.com/antijingoist/opendyslexic/tree/master/compiled. The Kyrie uses the existing twenty-one notes of the Chant Edition with the English prayer text underlaid.

Piano recordings from Salamander Grand Piano v3 by Alexander Holm. See [credits and license](Piano-Credits.txt).


## Music and printing

Goodson 609 follows the [1940 directions, p. 698](https://hymnary.org/page/fetch/HPEC1940/698/high) and [Venite, p. 705](https://hymnary.org/page/fetch/HPEC1940/705/high). The upper line is G | C B | A ‖ A | D C | C B | C. “Un-to” shares C, “the” takes B and “Lord” takes A. The second cadence begins at “our” on D. “Sal” takes the first C, “va” takes the second C and B, and “tion” takes the final C. Both Cs remain distinct on the staff and in playback. Compare [1916 C6](https://hymnary.org/page/fetch/EH1916/802/high), where the fifth verse leaves the recitation at “made.”

The two sets of suffrages share a public-domain Anglican formula from John Merbecke, [The Book of Common Prayer Noted, Matins, 1550](https://justus.anglican.org/resources/bcp/Merbecke/Merbecke_Matins5.htm), “O Lord save the King” and its answer. At the printed pitch, in C with the Preces. Recite on C, then A and B on the last two syllables. Reuse across petitions, the new engraving and 2019 pointing are editorial. The fixed simple tone remains for appointed psalms. The Easter dismissal extends the existing tone with recited Alleluias. The Creed uses unison recitation.

Piano pitch is local to the device and applies on the next play. Print legal booklet uses the selected office as displayed, including its current canticles and seasonal choices. For a reusable ordinary, choose fixed canticles and responses before printing. Select Daily insert for the opening sentence, psalms, readings and collects where available. Select legal landscape, actual size, no headers, duplex short edge. The preview already arranges pages for folding. The older standalone Morning Prayer kit and singing guide remain separate.

## Evening canticles and alternate songs

Soprano reductions with independent pointing for the 2019 text. Each half starts on a reciting pitch. A dashed slur applies where the syllable is italic. The two repeated notes in a cadence are intentional.

* Magnificat — Elvey, Episcopal Hymnal 1916, [C30, p. 744](https://hymnary.org/page/fetch/EH1916/819/high). B♭ | D C B♭ || G | A B♭ B♭ A B♭.
* Nunc Dimittis — anonymous, [C54, p. 755](https://hymnary.org/page/fetch/EH1916/830/high). F | A B♭ C || B♭ | G F F E F. The Compline antiphon uses the same chant with a division at the semicolon.
* Phos Hilaron — John Stainer, Sebaste, [1917, no. 241](https://hymnary.org/page/fetch/MHTB1917/264/high). G | A♭ B♭ G || C | B♭ E♭ G F F. The opening two phrases are repeated for the three verses. This is a chant adaptation of the original longer setting of Keble’s text.
* Jubilate — Champneys, Jubilate Deo, [C26, p. 742](https://hymnary.org/page/fetch/EH1916/817/high). B | G C A || D | C A G F♯ G. These use dictionary-assisted placement of the three- and five-note cadences. Check unfamiliar words before printing.

## Canticle books and psalm tones

Turn on Chant, open Music and choose a collection. A book selects the canticle melodies across the offices. The canticle book leaves the separately chosen responses and the liturgical text unchanged. To customize the collection use Mix and match canticles after selecting the book. Changing books clears individual overrides. Preferences are local to this browser.

* Gregorian uses the cadences from the [St. Bernard Psalter](https://sttims.squarespace.com/s/Bernard-PSALTER-2-3.pdf), starting directly on the reciting pitch. Automatic uses the thirty-day division containing the first psalm and keeps that tone for the office. VII.7 for Psalm 104 is inferred from the repeating sequence. Choose any of the twelve tones manually to override the assignment.

* Anglican sings each psalm to a single Anglican chant with its printed four-part harmony: the seventeen harmonized canticle chants above (Goodson, Elvey, C54, Champneys, Jones, Humphreys, Woodward, Medley, Farrant, Monk 613A, Novello, Brown, Turton, Monk 651, Corfe, Aldrich, Goss). Automatic gives each psalm the next chant in that list by psalm number; or choose one chant for every psalm. Turn on Four-part chant to see and hear all voices. The psalms are pointed to the chants automatically, as with unpointed canticles, so the pointing is editorial. Printed St. Bernard cues are not used.

Pointing is matched separately for each half-verse. In endings.json and the traditional variants in music.js, + joins syllables on one note and * assigns two notes to one syllable. Bold indicates departure from recitation, a solid underline marks a shared note, and italics identify the applicable dashed slur. The same melody may have different slurs in different verses. Only take a dashed slur on an italic syllable. Where the 2019 wording changes, the pointing is editorial. Goodson verses 8–11 follow Psalm 95 rather than the different conclusion in the hymnal. Unmatched lines use syllable-based pointing. The simplified plainsong settings retain their existing abbreviations.

## Canticle sources

Each menu lists music for that particular canticle. A book is a preference. Where its music has not been established, the app credits a setting of the same text from a different collection. Earlier saved selections of unrelated chants are ignored. A short overline at the opening of a line means to continue reciting. The words and their pointing are editorial adaptations to the 2019 office.

* [The Hymnal 1940](https://hymnary.org/hymnal/HPEC1940) — Venite 609, Te Deum 613A, Benedictus es 623, Benedictus 640, Jubilate 643, Magnificat 651, Cantate Domino 660, Nunc dimittis 667, Deus misereatur 675 and Pascha nostrum 680. Monk 651 and 613A share a melodic contour. Goss 660 follows the 1940 printing in G, alternating strains and closing with II. Novello is shown in its printed A♭ (1940, p. 717). Each chant formula is shown and sounded in its written key. See the scan checks below.
* [Phos hilaron 176](https://hymnary.org/hymn/HPEC1940/176) — the [Bourgeois melody](https://hymnary.org/tune/nunc_dimittis_bourgeois) begins 565432 and 431221. All six melodic phrases are used over the three pairs of prose half-verses, with the first pitch of each phrase prolonged. The remaining four follow [The English Hymnal (1906), no. 269, p. 389](https://s9.imslp.org/files/imglnks/usimg/9/9a/IMSLP68305-PMLP137912-English_Hymnal_1E_1906%2C_3_Times_and_Seasons.pdf#page=18). The underlying melody is retained and the 2019 text is editorially pointed. Stainer remains a separate choice.
* [The Hymnal 1916](https://hymnary.org/hymnal/EH1916) — C6 Venite, C14 Te Deum, C18 Benedicite, C24 Benedictus, C26 Jubilate, C30 Magnificat, C44 Cantate Domino, C54 Nunc dimittis, C58 Deus misereatur and C65 Easter anthem. C14, C18 and C44 use the corresponding psalm-tone models.
* [The Book of Common Praise (revised 1938)](https://archive.org/details/bookofcommonprai0000comm_h1x2), the Anglican Church of Canada's hymn book, chants on pp. 886–913. Venite no. 1 (Richard Woodward, 1744–77) in B♭, Jubilate no. 83 (John Medley, 1804–92) in G, Magnificat no. 45 (Richard Farrant, d. 1580) in F, and Nunc dimittis no. 52, Tonus peregrinus, which 1938 prints in unison; the app uses its existing Tonus peregrinus. The 1938 scan is a lending copy that could only be read at page size, so the notes and harmony of the three harmonised chants come from the same chants in [The Book of Common Praise (1909)](https://archive.org/details/bookofcommonprai00unse), nos. 7, 54 and 67 (pp. 1008, 1021, 1023). The 1938 harmony may differ. Medley's tenor passes from D through C before the last chord, drawn as a small slurred note and played in the second half of the chord. The 1938 book's own first choices for the Jubilate (Elvey, no. 79) and Magnificat (Elvey, no. 40) are not in the 1909 book. Its other public-domain chants, double chants among them, have not yet been added. This book replaces the earlier "Canada 1962" adaptations from Pryor's guide.
* [Hymnal 1982](https://hymnary.org/hymnal/EH1982) for the 1979 office — simplified tone adaptations for Venite S3, Jubilate S11, Pascha nostrum S46, Benedicite S177, Magnificat S185 or S242, Benedictus S190, Te Deum S205, Cantemus S208, Ecce S213, Quaerite S217, Surge S223, Benedictus es S231, Kyrie Pantokrator S237, Nunc S254, Dignus S261 and Magna S267. The app uses one historical tone per song, even where the published music changes tones or uses a different termination. Gloria in excelsis uses the [old Scottish melody](https://hymnary.org/tune/chant_scottish_17123) in F, adapted in the tradition of S204.

To check coverage, save https://api.dailyoffice2019.com/api/v1/canticles as canticles.json and run CANTICLE_FIXTURE=canticles.json npx vitest run src/chant/. This checks cue placement and slur counts mechanically. Local pronunciation and musical stress still require editorial review.

### Choosing what to sing

Open **Chant → Music → What to chant**. Choose **All off** and check the parts you want. Expand **Canticles** to select individual songs. The app keeps the text and your saved melodies. The Officiant view includes music for the leader. People can follow the leader’s words and sing their own responses. Standalone Amens have their own switch.

**Preces and responses** selects melodies separately. The Hopkins option follows the printed changes of pitch. The centred version is a transposition. Set playback to **As written** to hear the displayed key. The synthesized voice follows the displayed concert pitch. The plainsong adaptations use practical reciting pitches.

### Source checks for the short prayers

* **Kyrie.** The upper part in Concordia’s [Evangelical Lutheran Hymn Book with Tunes, 1912, p. 20](https://hymnary.org/page/fetch/ELHB1912/20/high) matches all 21 pitches. B A G G G F♯ G, then B C B A G A B, then the opening again. The default now uses that G setting. The rhythm and underlay are simplified. See also [The Lutheran Hymnal, 1941, p. 44](https://hymnary.org/page/fetch/LH1941/44/high).
* **Dismissal.** [1912, p. 21](https://hymnary.org/page/fetch/ELHB1912/21/high) gives G E D C for “Thanks be to God.” Compare [1941, p. 45](https://hymnary.org/page/fetch/LH1941/45/high). Only the reply is sourced to these pages. The 1912 page gives words alone for the minister’s call and the Grace, and music for the congregation’s Amen. The project’s A F A call, recited Easter Alleluias and G B A G Grace remain editorial. The [1982 Easter conclusion, S55](https://s3.amazonaws.com/mychurchwebsite/c6357/hymnal-1982.pdf#page=50) has a different, more elaborate cadence.
* **Collects.** The [2019 Altar Book, printed p. 188](https://bcp2019.anglicanchurch.net/wp-content/uploads/2022/10/BCP-2019-ALTAR-BOOK-PDF-for-Seminarians.pdf#page=200) illustrates the traditional metrum and flex. See also [Common Tones for the Sung Mass](https://media.churchmusicassociation.org/pdf/sungmass.pdf#page=2). This reduction recites on B♭, moves through A G B♭ at the end of the address, drops from B♭ to A at the petition and returns to the reciting note for the conclusion. An additional metrum can occur before the final doxology. The default collect Amen follows the recitation. The app estimates phrasing from punctuation, common endings and its syllable dictionary. Short or unusual texts may need a singer’s adjustment. Repeated syllables at one pitch share a note. The flex moves from B♭ to A without an extra B♭ note. The previous simple rise and a monotone remain available.

### The Hymnal 1940 pitch checks

The upper voice is read directly from the service pages. The two Monk settings share a contour in different keys. A vertical division separates the half-verses.

* [643 Brown, p. 721](https://hymnary.org/page/fetch/HPEC1940/721/high) in F. A G C B♭ | F A G F E F.
* [651 Monk, p. 722](https://hymnary.org/page/fetch/HPEC1940/722/high) in C. C E F G | A B C C B C. [613A, p. 708](https://hymnary.org/page/fetch/HPEC1940/708/high) stays in B♭.
* [660 Goss, p. 727](https://hymnary.org/page/fetch/HPEC1940/727/high) in G. Two strains with a passing C♯ in the first.
* [667 Corfe, p. 729](https://hymnary.org/page/fetch/HPEC1940/729/high) in F. A G F G | A B♭ A G G F.
* [675 Aldrich, p. 731](https://hymnary.org/page/fetch/HPEC1940/731/high) in G. B A B C | B A G G F♯ G.
* [680 Goss, p. 733](https://hymnary.org/page/fetch/HPEC1940/733/high) in G. G B A C | B A G G F♯ G.

### Preces and responses

Open **Music → Preces and responses** to choose settings independently of the canticle collection. Choices stay in this browser. Reset responses restores the original office settings. The two editions of the app have different defaults. The following source notes describe the selectable alternatives.

| Part | Evidence and treatment |
| --- | --- |
| Opening Preces | Edward J. Hopkins, [The Temple Church Choral Service Book, second edition, ferial responses, pp. 43–44](https://static1.squarespace.com/static/5b11858da2772cf01402ee6e/t/5bede0f94fa51a364a12b788/1542316307618/Hopkins-TempleChurch-1869-2ndEd.pdf#page=58), preface dated Christmas 1869. The printed priest line is in bass clef and the upper answer is in treble clef. The first exchange begins C3 / C4 D4 D4 C4 in the key of G. Subsequent priest recitations are on G3 and answers on G4. The app displays the priest’s part one octave higher in treble clef for singers who may take the lower octave. Repeated recitation pitches are compressed. The final two syllables of the older “prais-ed” share a pitch and become one in “praised.” The C option raises the first exchange an octave and exchanges 2–4 a fourth, so all four recite on the C above middle C. This accounts for the pitch contours of all four opening exchanges on the original Pages site. It does not establish a particular Canadian edition as their immediate source. |
| Salutation and invitation | [Hopkins, p. 45](https://static1.squarespace.com/static/5b11858da2772cf01402ee6e/t/5bede0f94fa51a364a12b788/1542316307618/Hopkins-TempleChurch-1869-2ndEd.pdf#page=60) recites on G. John Merbecke, [The Book of Common Prayer Noted, Mattins, 1550](https://justus.anglican.org/resources/bcp/Merbecke/Merbecke_Matins5.htm), [first leaf of the exchange](https://justus.anglican.org/resources/bcp/Merbecke/Merbecke_Mattins22.gif) and [continuation](https://justus.anglican.org/resources/bcp/Merbecke/Merbecke_Mattins23.gif), starts both lines A to C and recites the invitation on C. |
| Kyrie | [Merbecke, Mattins, leaf 19 of the online sequence](https://justus.anglican.org/resources/bcp/Merbecke/Merbecke_Mattins19.gif). Outer petitions descend from C to A and finish on B. The middle stays on C. The opening “O” is omitted for the seven syllables of the 2019 text. This is a separate setting from the earlier Kyrie. |
| Suffrages | [Hopkins, p. 46](https://static1.squarespace.com/static/5b11858da2772cf01402ee6e/t/5bede0f94fa51a364a12b788/1542316307618/Hopkins-TempleChurch-1869-2ndEd.pdf#page=61), first petition and answer. G E F♯ / G E becomes C A B / C A when centred on C. The reciting block includes repeated pitches. On p. 47, “inheritance” drops on “ri” and holds through “tance.” Reusing this pair for other petitions in both sets is editorial. The default uses Merbecke’s C A B cadence on both sides. |
| Amen | [Hopkins, p. 47](https://static1.squarespace.com/static/5b11858da2772cf01402ee6e/t/5bede0f94fa51a364a12b788/1542316307618/Hopkins-TempleChurch-1869-2ndEd.pdf#page=62), F♯ G after the collects, transposed to B C in the C option. [Merbecke, end of Mattins](https://justus.anglican.org/resources/bcp/Merbecke/Merbecke_Mattins24.gif), C C in the simplified reduction. Applies to standalone responses. |

These are melody reductions with fresh 2019 pointing. Octave placement is for a single voice. The monotone option is an editorial recitation on C. The short Midday and Compline versicle remains an independent adaptation.

### Common reciting note

**Music → Common reciting note** is off by default. Every canticle and psalm tone moves by whole scale steps so its first recitation falls on C, keeping its shape, and is shown in the key that puts that recitation on C. A chant that would then climb above the F at the top of the staff (the Goodson Venite in both collections, the anonymous Nunc dimittis and the first Goss 660 strain) recites on middle C instead. Where a printed natural would become a flat, the neighbouring signature is used, so tone V.3 appears with one flat. Enable the setting to share the reciting note; leave it off for the printed pitches below. The preces, responses and collects follow their own settings.

### Canticle reciting pitches

With the common reciting note off, the simplified canticles follow the pitch of the verse recitation in each book. In the following cases a St. Bernard psalm in the same mode begins its recitation elsewhere. The psalter has its own settings. The first note of an intonation or antiphon can also differ from the recitation.

| Print | Verse recitation | Signature |
| --- | --- | --- |
| [1916 C14 Te Deum](https://hymnary.org/page/fetch/EH1916/807/high) | A | Three sharps |
| [1916 C18 Benedicite](https://hymnary.org/page/fetch/EH1916/811/high) | A | No sharps or flats |
| 1982 S11 Jubilate and S254 Nunc dimittis | A | One sharp |
| 1982 S185 Magnificat, S237 Kyrie Pantokrator and S261 Dignus es | A | Three sharps |
| 1982 S213 Ecce, Deus | B♭ | Two flats |

These are still adaptations. They retain the simplified endings and one mode per canticle. For S190, S242 and S267 the simplified signature carries B♭ where the print uses local flats. Playback at zero transposition follows the staff. The organ and on-device singer use the displayed octave.

### Printed psalter and historical suffrages

Under Chant → Music, select Gregorian psalms and choose the text-based St. Bernard Psalter PDF (second edition 2.3). The reader indexes the embedded bold and italic cues and printed tone headings on the device. It matches the full half-verse within its psalm, applies compatible cue patterns including repeated passing notes, and uses the printed tone in Automatic mode. A custom tone only accepts matching printed cues for that tone. Unmatched, ambiguous or incompatible lines continue to use automatic pointing. The file is processed locally, and the searchable index remains in browser storage until cleared. The PDF parser's worker is included in the offline app shell.

Aldrich 675 verse 7 follows [The Hymnal 1940, p. 731](https://hymnary.org/page/fetch/HPEC1940/731/high): two pitches on the first syllable of the mediation, with the remaining syllables held on its final pitch. Hopkins [pp. 46–47](https://static1.squarespace.com/static/5b11858da2772cf01402ee6e/t/5bede0f94fa51a364a12b788/1542316307618/Hopkins-TempleChurch-1869-2ndEd.pdf#page=61) now has distinct upper-part cadences for the recognizable petitions, including both notes of the inheritance ending and the two repeated pitches at Spirit before the closing E–F♯. The modern suffrages retain their adapted wording.

The current organ and synthesized voice are tested together across all four offices, and the imported-PDF integration test accepts PSALTER_INDEX and PSALMS pointing to local JSON fixtures.

### Reading pitch and rhythm

All app response staves use treble clef. The Hopkins officiant’s line is raised one octave from the historical bass clef, so the written opening is C4 and the officiant may sing C3. The people’s upper line follows the printed octave. Both playback voices sound the displayed concert pitch with As written selected. Filled heads use a consistent pulse, hollow final heads receive two pulses, and the reciting block follows the syllables. A printed repeated note receives a new organ attack even if its pitch is identical. A shared written note holds across its assigned syllables. Voice consonants fit within each note's duration. The separate psalm player uses its printed/server pulse values and sustains the recitation only.

### Four-part chant

In Chant → Music, enable Four-part chant (SATB) to show the available harmonized settings on two staves: soprano and alto in treble clef, tenor and bass in bass clef. Organ, piano and synthesized voice play each written chord with the same pointed syllables, slurs and note timing used in single-line mode. Common recitation, if selected, transposes all four parts together. Single-line sources are retained in unison. A voice that moves within one melody note is written `D4>C4` in `printedHarmony.js`. The staff draws the later pitch as a small slurred note beside the first, and organ and piano divide the note between them.

Timing: the recitation moves at speech speed. Each sung note after it takes 1.5 pulses (about a minim's weight, 0.54 s), and a long (open) note, such as the last of a phrase, is held for 3 pulses (1.08 s). A sung note before a printed barline, or before a comma, colon or semicolon where a new recitation follows, is held 2.25 pulses and followed by a short breath (`BAR`, `BREATH`). The Gloria answer has the barline after “shall be” in every setting. In Barnby's, as printed in 1938, “world without” is recited and “end” is held on its own D-major chord before the Amen. A reciting note that carries only one or two syllables (“ac-cording”) still lasts at least as long as a cadence note. An antiphon said before and after a canticle, such as the O Antiphons at the Magnificat, set off by a blank line and unpointed, is left unsung; Compline’s “Guide us waking” and the Invitatory keep their own settings. `CADENCE` and `HELD` are in `localSinger.js`, and they apply to organ, piano and the on-device voice alike.

The officiant's lines (versicles, collects, the dismissal and lesson endings) are written in treble clef with an 8 below and sound an octave lower on organ, piano and the on-device voice, as for a male voice.

Barnby · Canada 1938 suffrages: The Book of Common Praise (1938), p. 884, prints each answer as a breve recitation followed by two whole notes. In “sal-va-tion” and “joy-ful” the second-last syllable repeats the reciting chord before falling to E. In “call up-on thee” it falls to E and rises to F♯ over B. The app gives the last two syllables their own open (long) notes. The 1938 versions of “inheritance” and “Holy Spirit” have not been seen yet, so those two follow Hopkins.

Harmonized responses: the Hopkins suffrage answers ([1869, pp. 46–47](https://static1.squarespace.com/static/5b11858da2772cf01402ee6e/t/5bede0f94fa51a364a12b788/1542316307618/Hopkins-TempleChurch-1869-2ndEd.pdf#page=61)), the 1912 *Evangelical Lutheran Hymn-Book with Tunes* Kyrie ([p. 20](https://hymnary.org/page/fetch/ELHB1912/20/high)) and its “Thanks be to God” ([p. 21](https://hymnary.org/page/fetch/ELHB1912/21/high)), and the Hopkins preces and Amen. Merbecke’s suffrages, salutation and Amen are printed in unison and stay single-line; with four-part chant on and no suffrage setting chosen, the suffrages switch to Hopkins automatically. An explicit choice under Preces and responses, including After Merbecke, still applies. The priest’s versicles remain single-line, as printed.

**Barnby · Canada 1938** is the ferial responses of Joseph Barnby (1838–1896), as printed in [*The Canticles, with appropriate chants… together with music for the responses*](https://archive.org/details/canticleswithapp00unse_0) (Diocese of Toronto; Rowsell & Hutchison, 1899), no. 209, pp. 53–57, headed “Arr. by Joseph Barnby”. It is given here in the form printed in *The Book of Common Praise* (revised 1938), pp. 882–884, in G. That form keeps “O Lord, open thou our lips” on the reciting G, where Barnby drops the priest to C, and evens a few rhythms, such as the equal half notes on “forth thy”. It is the setting sung by the choir of Grace Church on-the-Hill, Toronto, on the [1963–64 LP *Music of the Anglican Liturgy – Canada*](https://prayerbook.ca/musical-settings-for-prayer-book-services/), in A♭. The notes were transcribed from the Embassy Singers, Berlin, [ferial preces](https://www.embassysingers.de/scores/sacred/ferial_preces.pdf) and [responses](https://www.embassysingers.de/scores/sacred/ferial_responses.pdf), credited “Anonymous” and engraved by Andrew Sims (2020) in A♭, and moved down a semitone to G. Barnby’s melodies follow Hopkins except the first exchange and the Amen (G G over a plagal cadence). The suffrage answers, as printed in 1938, match Hopkins pp. 46–47. The salutation is sung in unison, as printed. The Gloria’s suspension on “end” is not reproduced.

### Playback

Chant → Music → Playback offers Organ (default), Piano and On-device voice. The piano uses the Salamander samples credited above.

The available harmony reductions follow the 1940 Anglican chants Goodson 609, Monk 613A and 651, Novello 640, Turton 623, Brown 643, Goss 660 and 680, Corfe 667, and Aldrich 675; the 1916 Goodson C6, Champneys C26, Elvey C30, Anonymous C54, Jones C58 and Humphreys C65; Stainer’s Sebaste opening formulas; and Hopkins’s opening responses and Amen. See the cited scans above. Where an inner voice moves between the soprano notes, the harmonized prose reduction retains the chord at the corresponding written onset. Other adaptations, including the plainsong repertoire and the Bourgeois prose hymn, remain single-line pending verified harmony.
