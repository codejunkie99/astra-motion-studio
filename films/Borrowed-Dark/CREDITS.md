# Borrowed Dark

A 44-second film about one experiment during the eclipse of 29 May 1919. Original motion, type and a synthesized stereo score. No voice track. The disk of fire at the opening and ending is a graphic interpretation.

## Photographic material

- **Restored photograph, 04.25–09.25.** [A modern view of the 1919 solar eclipse](https://www.eso.org/public/images/1919-solar-eclipse/). Credit **ESO/Landessternwarte Heidelberg-Königstuhl/F. W. Dyson, A. S. Eddington, & C. Davidson**. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) under [ESO’s image policy](https://www.eso.org/public/outreach/copyright/). The supplied JPEG is the unmodified publication file. AI-authored compositing code crops, reframes and shades the photograph beneath typography. The coronal detail in that photograph comes from ESO's restoration of a copy of a photographic plate.
- **Negative, 09.25–14.25.** [Plate I of the 1920 report](https://commons.wikimedia.org/wiki/File:1919_eclipse_negative.jpg), F. W. Dyson, A. S. Eddington and C. Davidson, from the Sobral four-inch instrument. Wikimedia Commons identifies the reproduction as public domain in the United States. A moving loupe and red rings emphasize the marked region. These graphic rings are added annotations.

Keep these credits with the footage. The two image files retain their respective terms. Instrument Serif, IBM Plex Mono and Inter Tight are installed through the pinned Fontsource packages. Their package metadata lists the SIL Open Font License. No stock soundtrack or recorded voice is used.

## Evidence by cut

| Time in seconds | Claim or device | Evidence |
| --- | --- | --- |
| 0–4.25 | Date and totality | [NASA’s account of the two expeditions](https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-gravitational-lenses/) and [the original paper](https://doi.org/10.1098/rsta.1920.0009) |
| 4.25–9.25 | A total eclipse makes stars near the Sun photographable | [NASA’s explanation of starlight and gravity](https://science.nasa.gov/solar-system/10-things-einstein-got-right/) and the [ESO image](https://www.eso.org/public/images/1919-solar-eclipse/) |
| 9.25–14.25 | Seven stars in the Sobral field | Dyson, Eddington and Davidson, [section 16, page 302](https://mctoon.net/wp-content/uploads/2021/02/eddington-1919.pdf#page=13). The study used stars 2, 3, 4, 5, 6, 10 and 11. Seven of eight eclipse exposures yielded measurable images. |
| 14.25–19.25 | Comparisons in July, without the Sun in the field | [Sections 15–17](https://mctoon.net/wp-content/uploads/2021/02/eddington-1919.pdf#page=12) and [Pesquisa FAPESP’s historical account](https://revistapesquisa.fapesp.br/en/when-light-bent-2/). “They” refers to the Sobral observers. |
| 19.25–29.25 | Apparent shift and its direction | [NASA on the experiment](https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-gravitational-lenses/). The drawn plates use schematic positions and deliberately magnified offsets. The dashed line extends the observer’s incoming ray backwards. The curve is illustrative. |
| 29.25–34.50 | Expected limb deflection of 1.75 arcseconds and estimated 1.98 with probable error ±0.12 | [Original results, pages 330–331](https://mctoon.net/wp-content/uploads/2021/02/eddington-1919.pdf#page=42). The latter value is specific to the Sobral four-inch instrument. It is an estimate at the solar limb, so neither the star diagram nor the ticks on the enlarged comparator should be used as raw measurements. |
| 34.50–39 | The stars stayed put | A shorthand for an apparent displacement caused by bending light. Ordinary stellar motion is outside the scope of the demonstration. |

The expedition also used another instrument at Sobral and observed from Príncipe. Those data had different uncertainties. This film follows the four-inch result only. It does not infer general relativity from a single exposure.

## Rebuild

In the source directory run `npm ci --ignore-scripts --no-audit --no-fund`, then `npm run proof` and `npm run render`. The plan lives in `film.json`. The drawing and music are in `eclipse.mjs` and `score.mjs`. The renderer needs Node 20+, FFmpeg 5.1+ with libx264 and AAC, ffprobe and Python 3.10+. The authored cut is 1920 × 960 at 24 fps.
