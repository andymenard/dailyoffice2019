# Daily Office · Chant Edition

The chant-edition branch serves GitHub Pages from its root. The original application is in app/. To work on the chant client, extract Chant-Source.zip into an empty directory and overlay the contents of chant-updates/ on that directory. The updates include the Kyrie underlay, typeface selector, and punctuation fallback.

Before building, set VITE_API_URL to https://api.dailyoffice2019.com/, VITE_FETCH_AUDIO_ON to true and VITE_BUGSNAG_ENABLED to false in a local .env.production file. Install dependencies with npm ci and run npm run build:pages. The build assumes a /dailyoffice2019/ project path. Publish the generated top-level files of dist including .nojekyll.

OpenDyslexic is by Abbie Gonzalez, distributed under the SIL Open Font License. See OpenDyslexic-OFL.txt. The original OTF files come from https://github.com/antijingoist/opendyslexic/tree/master/compiled. The Kyrie uses the existing twenty-one notes of the Chant Edition with the English prayer text underlaid.

Piano recordings from Salamander Grand Piano v3 by Alexander Holm. See [credits and license](Piano-Credits.txt).


## Music and printing

Goodson 609, soprano, from the supplied Hymnal 1940 image. G | C B | A || A | D C | C B | C. Both Cs sound in the second cadence. The optional parenthesized B allows the first verse’s underlined “to the” on one pitch. The editorial text assignments in endings.json are for the 2019 translation. Bold marks the move away from recitation, italics mark slurs. The piano gives a pitch model, with speech rhythm and optional repeated syllables left to the singers.

The two sets of suffrages share a public-domain Anglican formula from John Merbecke, [The Book of Common Prayer Noted, Matins, 1550](https://justus.anglican.org/resources/bcp/Merbecke/Merbecke_Matins5.htm), “O Lord save the King” and its answer. Transposed down a perfect fourth to match the Preces. Recite on G, then E and F♯ on the last two syllables. Reuse across petitions, the new engraving and 2019 pointing are editorial. The fixed simple tone remains for appointed psalms. The Easter dismissal extends the existing tone with recited Alleluias. The Creed uses unison recitation.

Piano pitch is local to the device and applies on the next play. Print legal booklet uses the selected office as displayed, including its current canticles and seasonal choices. For a reusable ordinary, choose fixed canticles and responses before printing. Select Daily insert for the opening sentence, psalms, readings and collects where available. Select legal landscape, actual size, no headers, duplex short edge. The preview already arranges pages for folding. The older standalone Morning Prayer kit and singing guide remain separate.

## Evening canticles and alternate songs

Soprano reductions with independent pointing for the 2019 text. Each half starts on a reciting pitch. A dashed slur applies where the syllable is italic. The two repeated notes in a cadence are intentional.

* Magnificat — Elvey, Episcopal Hymnal 1916, [C30, p. 744](https://hymnary.org/page/fetch/EH1916/819/high). B♭ | D C B♭ || G | A B♭ B♭ A B♭.
* Nunc Dimittis — anonymous, [C54, p. 755](https://hymnary.org/page/fetch/EH1916/830/high). F | A B♭ C || B♭ | G F F E F. The Compline antiphon uses the same chant with a division at the semicolon.
* Phos Hilaron — John Stainer, Sebaste, [1917, no. 241](https://hymnary.org/page/fetch/MHTB1917/264/high). G | A B♭ G || C | B♭ E♭ G F F. The opening two phrases are repeated for the three verses. This is a chant adaptation of the original longer setting of Keble’s text.
* Jubilate and alternate songs without a dedicated setting — Champneys, Jubilate Deo, [C26, p. 742](https://hymnary.org/page/fetch/EH1916/817/high). B | G C A || D | C A G F♯ G. These use dictionary-assisted placement of the three- and five-note cadences. Check unfamiliar words before printing.
