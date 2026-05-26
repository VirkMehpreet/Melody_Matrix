# Melody Matrix

A web-based musical notation editor for Indian classical music. Melody Matrix lets you compose and visualize melodic sequences using the Sargam (Indian solfège) notation system, with support for multiple Raags, Taals, and scales.

## Features

- **Sargam Keyboard** — Input notes using the traditional Indian notation: S, r, R, g, G, M, m, P, d, D, n, N
- **Octave Control** — Toggle upper (upper dot) and lower (lower dot) octave markers for each note
- **Scale Selector** — Shift the base scale up or down (e.g., G#, A, A#, etc.)
- **Surs per Beat** — Choose how many notes fall within a single beat (1–4)
- **Taal Support** — Select from 11 classical Taals including Teentaal, Ektaal, Dadra, Rupak, and more
- **Tempo Control** — Adjust BPM with a slider (25–300 BPM)
- **Raag Reference** — Browse and search a list of 31 Raags from the Sikh Gurbani tradition
- **Playback** — Play back your composed sequence
- **Export** — Export your notation as a printable page or as an Excel (.xlsx) file

## Getting Started

No installation required. Just open `index.html` in any modern web browser.

```
git clone https://github.com/VirkMehpreet/Melody_Matrix.git
cd melody-matrix
open index.html
```

## How to Use

1. **Select your Taal and Surs per Beat** from the dropdowns at the top
2. **Set your tempo** using the BPM slider
3. **Press note buttons** (S, r, R, g, G, M, m, P, d, D, n, N) to build your sequence
4. Use the **up/down arrows** to toggle upper or lower octave dots before pressing a note
5. Use **backspace** to delete the last entered note
6. Press **Play** to hear your sequence
7. Use the **Export** button to print or download your notation as Excel

## Raags Included

Shree Raag, Raag Maajh, Raag Gauri, Raag Asa, Raag Gujri, Raag Dev Gandhari, Raag Bihagra, Raag Vadhans, Raag Sorath, Raag Dhanasri, Raag Jaitsri, Raag Todi, Raag Bairari, Raag Tilang, Raag Suhi, Raag Bilaval, Raag Gond, Raag Ramkali, Raag Nat Narayan, Raag Mali Gaura, Shree Maru, Raag Tukhari, Raag Kedara, Raag Bhairo, Raag Basant, Raag Sarang, Raag Malhar, Raag Kanra, Raag Kalyan, Raag Prabhati, Raag Jaijavanti

## Tech Stack

- HTML, CSS, JavaScript (vanilla — no frameworks)
- [SheetJS](https://sheetjs.com/) for Excel export

## License

This project is open source. Feel free to use, modify, and share.
