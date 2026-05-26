let sequence = []; // holds all input (individual notes and groups)



/********************  Melody Keyboard Logic  ********************/
const notes = document.querySelectorAll('.key.note');
const up = document.getElementById('up');
const down = document.getElementById('down');
const backspace = document.getElementById('backspace');
const display = document.getElementById('display');

// Possible values: 'none', 'upper', 'lower'
let current = 'none';

function clearDots() {
  notes.forEach((n) => n.classList.remove('dot-upper', 'dot-lower'));
}

// Toggle logic for dot placement on keys
up.addEventListener('click', () => {
  if (current === 'upper' || current === 'lower') {
    clearDots();
    current = 'none';
    updateNoteAvailability();
  } else {
    clearDots();
    notes.forEach((n) => {
      if (n.textContent !== '-') {
        n.classList.add('dot-upper');
      }
    });
    current = 'upper';
    updateNoteAvailability();
  }
});

down.addEventListener('click', () => {
  if (current === 'lower' || current === 'upper') {
    clearDots();
    current = 'none';
    updateNoteAvailability();
  } else {
    clearDots();
    notes.forEach((n) => {
      if (n.textContent !== '-') {
        n.classList.add('dot-lower');
      }
    });
    current = 'lower';
    updateNoteAvailability();
  }
});

// Create span with or without dot based on current mode
function createCharSpan(char) {
  const span = document.createElement('span');
  span.classList.add('char');
  span.textContent = char;

  // Prevent dot styling on pause character
  if (char !== '-') {
    if (current === 'upper') span.classList.add('dot-upper');
    if (current === 'lower') span.classList.add('dot-lower');
  }

  return span;
}

/********************  Delete / Backspace ********************/
backspace.addEventListener('click', () => {
  // Case 1: In-progress group
  if (currentGroup && currentGroup.length > 0) {
    currentGroup.pop();
    remainingInThisGroup++;
    refreshDisplayFromSequence(sequence, currentGroup);
    return;
  }

  // Case 2: Nothing to delete
  if (sequence.length === 0) return;

  const last = sequence[sequence.length - 1];

  // Case 3: Grouped notes (curve)
  if (last.isGroup) {
    const groupNotes = last.group.map(note => ({
      note: note.note,
      dotUpper: note.dotUpper,
      dotLower: note.dotLower
    }));
 // clone to edit
    groupNotes.pop(); // remove last note

      if (groupNotes.length === 0) {
        sequence.pop(); // remove empty group

        // IMMEDIATE reset to 1 instead of null
        currentGroup = null;
        remainingInThisGroup = 0;
        sursPerBeat = 1;
        activeSursCount = 0;
        sursSelect.selectedIndex = 0;

        refreshDisplayFromSequence(sequence);
        return;
      }

 else {
      // Reopen the group
      sequence.pop(); // temporarily remove group
      currentGroup = groupNotes;
      activeSursCount = last.originalLength;
      remainingInThisGroup = activeSursCount - groupNotes.length;

      // Visually restore sursSelect
      sursSelect.value = activeSursCount.toString();

      refreshDisplayFromSequence(sequence, currentGroup);
    }

    return;
  }

  // Case 4: Single note
  sequence.pop();
  // Reset to 1 instead of null for single notes too
  sursPerBeat = 1;
  currentGroup = null;
  remainingInThisGroup = 0;
  sursSelect.selectedIndex = 0;

  refreshDisplayFromSequence(sequence);
});








let beatCount = 0;

function getTaalBeatCount() {
  const taalDropdown = document.getElementById('taalSelect');
  const selectedOption = taalDropdown.options[taalDropdown.selectedIndex].text;
  const match = selectedOption.match(/\((\d+)\)/);
  return match ? parseInt(match[1]) : 8; // fallback to 8
}


function refreshDisplayFromSequence(seq, pendingGroup = null) {
  const maxBeatsPerLine = getTaalBeatCount();
  const vibhagPositions = getVibhagPositions();
  display.innerHTML = '';

  let beatCounter = 0;
  let currentBeatLine = null;

  const fullSequence = [...seq];
  if (pendingGroup && pendingGroup.length > 0) {
    fullSequence.push({ group: pendingGroup, isGroup: true, isIncomplete: true });
  }

  // Helper function to create a new beat line
  function createNewBeatLine() {
    const beatLine = document.createElement('div');
    beatLine.classList.add('beat-line');

    // Add vibhag bars for this line
    vibhagPositions.forEach(vibhagBeat => {
      if (vibhagBeat <= maxBeatsPerLine) {
        const bar = document.createElement('div');
        bar.classList.add('vibhag-bar');
        const leftPosition = (vibhagBeat * 38) - 1; 
        bar.style.left = `${leftPosition}px`;
        beatLine.appendChild(bar);
      }
    });

    display.appendChild(beatLine);
    return beatLine;
  }

  // Create initial beat line
  currentBeatLine = createNewBeatLine();

  fullSequence.forEach(item => {
    // Start new line if we've reached the beat limit
    if (beatCounter === maxBeatsPerLine) {
      currentBeatLine = createNewBeatLine();
      beatCounter = 0;
    }

    if (item.isGroup) {
      const groupSpan = document.createElement('span');
      groupSpan.classList.add('grouped-notes');
      
     
      groupSpan.setAttribute('data-surs', item.group.length);

      if (item.isIncomplete) {
        groupSpan.style.opacity = '0.5';
      }

      item.group.forEach(note => {
        const span = document.createElement('span');
        span.classList.add('char');
        span.textContent = note.note;

        if (note.note !== '-') {
          if (note.dotUpper) span.classList.add('dot-upper');
          if (note.dotLower) span.classList.add('dot-lower');
        }

        groupSpan.appendChild(span);
      });

      // Check if this beat position has a vibhag bar after it
      const nextBeat = beatCounter + 1;
      if (vibhagPositions.includes(nextBeat)) {
        // Use smaller margin for specific taals
        const taalDropdown = document.getElementById('taalSelect');
        const selectedOption = taalDropdown.options[taalDropdown.selectedIndex].text;
        const isSpecialTaal = selectedOption.includes("Jhaptaal") || 
                             selectedOption.includes("Chartaal ki Swari") || 
                             selectedOption.includes("Ektaal") || 
                             selectedOption.includes("Jai Taal") ||
                             selectedOption.includes("Maat Taal");

        groupSpan.style.marginRight = isSpecialTaal ? '10px' : '16px';
      }

      currentBeatLine.appendChild(groupSpan);
      if (!item.isIncomplete) beatCounter++;
    } else {
      const span = document.createElement('span');
      span.classList.add('char');
      span.textContent = item.note;

      if (item.note !== '-') {
        if (item.dotUpper) span.classList.add('dot-upper');
        if (item.dotLower) span.classList.add('dot-lower');
      }

      // Check if this beat position has a vibhag bar after it
      const nextBeat = beatCounter + 1;
      if (vibhagPositions.includes(nextBeat)) {
        // Use smaller margin for specific taals
        const taalDropdown = document.getElementById('taalSelect');
        const selectedOption = taalDropdown.options[taalDropdown.selectedIndex].text;
        const isSpecialTaal = selectedOption.includes("Jhaptaal") || 
                             selectedOption.includes("Chartaal ki Swari") || 
                             selectedOption.includes("Ektaal") || 
                             selectedOption.includes("Jai Taal") ||
                             selectedOption.includes("Maat Taal");

        span.style.marginRight = isSpecialTaal ? '10px' : '16px';
      }

      currentBeatLine.appendChild(span);
      beatCounter++;
    }
  });
}



function rebuildDisplay() {
  const sequence = getNoteSequence();
  refreshDisplayFromSequence(sequence);
}




//HELPER FUNCTION
function reflowDisplayForNewTaal() {
  const sequence = getNoteSequence(); // already handles groups + dot info
  const maxBeatsPerLine = getTaalBeatCount();

  display.innerHTML = ''; // Clear old display
  let beatCounter = 0;

  sequence.forEach((item, index) => {
    // Insert a <br> BEFORE this note if current beatCounter == max
    if (beatCounter === maxBeatsPerLine) {
      display.appendChild(document.createElement('br'));
      beatCounter = 0;
    }

    if (item.isGroup) {
      const groupSpan = document.createElement('span');
      groupSpan.classList.add('grouped-notes');
      
      // Add data attribute for the number of surs in this group
      groupSpan.setAttribute('data-surs', item.group.length);

      if (item.isIncomplete) {
        groupSpan.style.opacity = '0.5'; // grayed-out effect
      }

      item.group.forEach(note => {
        const span = document.createElement('span');
        span.classList.add('char');
        span.textContent = note.note;

        if (note.dotUpper) span.classList.add('dot-upper');
        if (note.dotLower) span.classList.add('dot-lower');

        groupSpan.appendChild(span);
      });

      display.appendChild(groupSpan);
      display.appendChild(document.createTextNode('\u2006'));

      beatCounter += 1; // whole group = 1 beat
    } else {
      const char = createCharSpan(item.note);
      if (item.dotUpper) char.classList.add('dot-upper');
      if (item.dotLower) char.classList.add('dot-lower');
      display.appendChild(char);
      beatCounter += 1;
    }
  });
}

//tempo help
function bpmToMs(bpm) {
  return 60000 / bpm;
}

function getVibhagPositions() {
  const taalDropdown = document.getElementById('taalSelect');
  const selectedOption = taalDropdown.options[taalDropdown.selectedIndex].text;

  if (selectedOption.includes("Dadra")) return [3];
  if (selectedOption.includes("Rupak")) return [3, 5];
  if (selectedOption.includes("Kehrva")) return [4];
  if (selectedOption.includes("Maat Taal")) return [2, 4, 6];
  if (selectedOption.includes("Jhaptaal")) return [2, 5, 7];
  if (selectedOption.includes("Chartaal ki Swari")) return [2, 4, 6, 8];
  if (selectedOption.includes("Ektaal")) return [2, 4, 6, 8, 10];
  if (selectedOption.includes("Jai Taal")) return [2, 4, 6, 8, 10, 11];
  if (selectedOption.includes("Deepchandi")) return [3, 7, 10];
  if (selectedOption.includes("Panj Taal ki Swari")) return [3, 7, 11, 13];
  if (selectedOption.includes("Teentaal")) return [4, 8, 12];

  return [3]; // Default: dadra
}


taalSelect.addEventListener('change', () => {
  refreshDisplayFromSequence(sequence);
});





/********************  Dropdown Logic  ********************/
function toggleDropdown() {
  document.getElementById('myDropdown').classList.toggle('show');
  document.getElementById('myInput').value = '';
  filterFunction();
}

function filterFunction() {
  const input = document.getElementById('myInput');
  const filter = input.value.toUpperCase();
  const div = document.getElementById('myDropdown');
  const aTags = div.getElementsByTagName('a');
  for (let i = 0; i < aTags.length; i++) {
    const txtValue = aTags[i].textContent || aTags[i].innerText;
    aTags[i].style.display = txtValue.toUpperCase().indexOf(filter) > -1 ? '' : 'none';
  }
}

// Make functions globally accessible
window.toggleDropdown = toggleDropdown;
window.filterFunction = filterFunction;

// Close dropdown if user clicks outside of it
window.addEventListener('click', (event) => {
  if (!event.target.matches('.dropbtn') && !event.target.matches('#myInput')) {
    const dropdowns = document.getElementsByClassName('dropdown-content');
    for (let i = 0; i < dropdowns.length; i++) {
      dropdowns[i].classList.remove('show');
    }
  }
});

/********************  Scale Changer Logic  ********************/
const scaleDisplay = document.getElementById('currentScale');
const scaleDown = document.getElementById('scaleDown');
const scaleUp = document.getElementById('scaleUp');

const scales = ['G#', 'A', 'A#', 'B', 'C', 'C#'];
let currentScaleIndex = 0;

// Transposition map: how many semitones to shift for each scale
const scaleTransposition = {
  'G#': 0,   // Base scale (no transposition)
  'A': 1,    // Up 1 semitone
  'A#': 2,   // Up 2 semitones
  'B': 3,    // Up 3 semitones
  'C': 4,    // Up 4 semitones
  'C#': 5    // Up 5 semitones
};

// Note mapping for transposition (chromatic scale)
const noteMap = ['S', 'r', 'R', 'g', 'G', 'M', 'm', 'P', 'd', 'D', 'n', 'N'];

function transposeNote(note, semitones) {
  const baseIndex = noteMap.indexOf(note);
  if (baseIndex === -1) return note; // Return original if not found

  const newIndex = (baseIndex + semitones) % 12;
  return noteMap[newIndex];
}

function updateScaleDisplay() {
  scaleDisplay.textContent = `Scale: ${scales[currentScaleIndex]}`;
  updateNoteAvailability(); // Update note availability when scale changes
}

function updateNoteAvailability() {
  const currentScale = scales[currentScaleIndex];
  const transpositionAmount = scaleTransposition[currentScale];

  // Define disallowed lower-octave notes per scale
  const restrictedLowerNotes = {
    'G#': ['S', 'r', 'R', 'g'],
    'A':  ['S', 'r', 'R'],
    'A#': ['S', 'r'],
    'B':  ['S'],
    'C':  [], // No restrictions for C scale
    'C#': [] // No restrictions for C# scale
  };

  // Get restricted notes for current scale
  const restricted = restrictedLowerNotes[currentScale] || [];

  // Update note button availability
  notes.forEach(noteButton => {
    const noteName = noteButton.textContent;

    // Check if this note should be restricted in lower octave
    const shouldRestrict = restricted.includes(noteName) && current === 'lower';

    if (shouldRestrict) {
      noteButton.classList.add('unavailable');
    } else {
      noteButton.classList.remove('unavailable');
    }
  });
}

scaleUp.addEventListener('click', () => {
  if (currentScaleIndex < scales.length - 1) {
    currentScaleIndex++;
    updateScaleDisplay();
  }
});

scaleDown.addEventListener('click', () => {
  if (currentScaleIndex > 0) {
    currentScaleIndex--;
    updateScaleDisplay();
  }
});

/********************  Surs‑per‑Beat Logic  ********************/
const sursSelect = document.getElementById('sursSelect');
let sursPerBeat = 1; // Initialize to 1 instead of NaN
let remainingInThisGroup = 0;
let currentGroup = null;

sursSelect.addEventListener('change', () => {
  const selected = parseInt(sursSelect.value, 10);
  if (!isNaN(selected) && selected > 1) {
    activeSursCount = selected;
    remainingInThisGroup = selected;
    currentGroup = [];
  } else {
    activeSursCount = 0;
    remainingInThisGroup = 0;
    currentGroup = null;
  }
});




/********************  Note clicks  ********************/
notes.forEach((noteButton) => {
  noteButton.addEventListener('click', () => {
    if (noteButton.classList.contains('unavailable')) return;

    const currentNote = {
      note: noteButton.textContent,
      dotUpper: current === 'upper',
      dotLower: current === 'lower',
      isGroup: false
    };

    const sequence = getNoteSequence();

    // Handle grouped input if Surs-per-Beat is active
    if (sursPerBeat && sursPerBeat > 1) {
      if (remainingInThisGroup === 0) {
        currentGroup = [];
        remainingInThisGroup = sursPerBeat;
      }

      currentGroup.push(currentNote);
      remainingInThisGroup--;

      if (remainingInThisGroup === 0) {
        sequence.push({ group: currentGroup, isGroup: true });
        currentGroup = null;
        sursSelect.selectedIndex = 0;
        sursPerBeat = null;
      }

    } else if (sursPerBeat === 1) {
      sequence.push(currentNote);
      sursSelect.selectedIndex = 0;
      sursPerBeat = null;
    } else {
      // Normal single note input
      sequence.push(currentNote);
    }

    refreshDisplayFromSequence(sequence);
  });
});





//------------------ Audio Map + Play Logic ------------------
const noteAudio = {
  lower: {},
  middle: {},
  upper: {},
  upperer: {}
};
const noteNames = ['S','r','R','g','G','M','m','P','d','D','n','N'];

// Track which audio files are available
const audioAvailability = {
  lower: {},
  middle: {},
  upper: {},
  upperer: {}
};

// Load audio files with error handling for each octave
['lower', 'middle', 'upper', 'upperer'].forEach(octave => {
  noteNames.forEach(n => {
    const audio = new Audio(`Harm/${octave}/${n}.mp3`);
    audioAvailability[octave][n] = false; // Initially assume not available

    audio.addEventListener('canplaythrough', () => {
      console.log(`Audio loaded: Harm/${octave}/${n}.mp3`);
      audioAvailability[octave][n] = true;
      updateNoteAvailability(); // Update UI when audio loads
    });
    audio.addEventListener('error', (e) => {
      console.warn(`Failed to load audio: Harm/${octave}/${n}.mp3`, e);
      audioAvailability[octave][n] = false;
      updateNoteAvailability(); // Update UI when audio fails
    });
    noteAudio[octave][n] = audio;

    // Prewarm the audio to eliminate initial lag
    audio.volume = 0;
    audio.play().then(() => audio.pause()).catch(() => {});
    audio.volume = 1;

  });
});

function getNoteSequence() {
  const seq = [];
  const display = document.getElementById('display');

  // Process each beat-line element in the display
  const beatLines = display.querySelectorAll('.beat-line');

  beatLines.forEach(beatLine => {
    // Process each child element in the beat line
    for (let child of beatLine.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        // Skip whitespace/separator text nodes
        continue;
      }

      if (child.classList && child.classList.contains('grouped-notes')) {
        // This is a grouped note container
        const groupNotes = [];
        child.querySelectorAll('.char').forEach(span => {
          groupNotes.push({
            note: span.textContent,
            dotUpper: span.classList.contains('dot-upper'),
            dotLower: span.classList.contains('dot-lower')
          });
        });
        if (groupNotes.length > 0) {
          seq.push({ group: groupNotes, isGroup: true });
        }
      } else if (child.classList && child.classList.contains('char')) {
        // This is an individual note
        seq.push({
          note: child.textContent,
          dotUpper: child.classList.contains('dot-upper'),
          dotLower: child.classList.contains('dot-lower'),
          isGroup: false
        });
      } else if (child.classList && child.classList.contains('vibhag-bar')) {
        // Skip vibhag bars
        continue;
      }
    }
  });

  return seq;
}


const playBtn = document.querySelector('.playButton');

async function playSound() {




    isPlaying = true;
    playBtn.disabled = true;
    playBtn.textContent = "Playing...";

  // Smooth start delay
  await new Promise(res => setTimeout(res, 1200));

  // If already playing, stop everything immediately
  if (isPlaying) {
    // Stop all currently playing audio immediately
    currentlyPlaying.forEach(({ audio }) => {
      if (!audio.paused) {
        const fadeOut = setInterval(() => {
          if (audio.volume > 0.05) {
            audio.volume -= 0.05;
          } else {
            clearInterval(fadeOut);
            audio.pause();
            audio.currentTime = 0;
            audio.volume = 1; // reset for next play
          }
        }, 20);
      }
    });



    currentlyPlaying = [];
    isPlaying = false;

    // Small delay to ensure clean stop
    await new Promise(res => setTimeout(res, 50));
  }

  const sequence = getNoteSequence();
  // Get tempo from slider and convert BPM to milliseconds per beat
  const bpm = parseInt(document.getElementById('tempoSlider').value, 10);
  const baseTempo = bpmToMs(bpm); // Use tempo from slider

  isPlaying = true;

  for (let item of sequence) {
    // Check if we're still supposed to be playing
    if (!isPlaying) {
      break;
    }

    if (item.isGroup) {
      // Play grouped notes with adjusted tempo
      const groupSize = item.group.length;
      const adjustedTempo = baseTempo / groupSize;

      for (let noteItem of item.group) {
        if (!isPlaying) break;
        await playNote(noteItem, adjustedTempo);
      }
    } else {
      // Play single note with full tempo
      await playNote(item, baseTempo);
    }
  }



  isPlaying = false;
    playBtn.disabled = false;
    playBtn.textContent = "Play ---->";
  }


// Keep track of currently playing audio with fade-out timing
let currentlyPlaying = [];
let isPlaying = false;

async function playNote(item, tempo) {
  // Check if we should still be playing
  if (!isPlaying) return;

  let key = item.note;
  if (key === '-') {
    // Treat as pause
    for (let i = 0; i < tempo; i += 10) {
      if (!isPlaying) break;
      await new Promise(res => setTimeout(res, 10));
    }
    return;
  }

  let octave = 'middle';

  // Determine octave based on dot notation
  if (item.dotUpper) {
    octave = 'upper';
  } else if (item.dotLower) {
    octave = 'lower';
  }

  // Apply scale transposition
  const currentScale = scales[currentScaleIndex];
  const transpositionAmount = scaleTransposition[currentScale];
  const transposedNote = transposeNote(key, transpositionAmount);

  // Handle special case for N notes - use scale-specific audio mapping
  let adjustedOctave = octave;
  let finalNote = transposedNote;

  // Handle special cases for N, n, D, d, P notes - use scale-specific mapping
  if (key === 'N' || key === 'n' || key === 'D' || key === 'd' || key === 'P') {
    const currentScale = scales[currentScaleIndex];

    // Define scale-to-note mappings for each special note
    const scaleToNoteMaps = {
      'N': {
        'G#': 'N',  'A': 'S',   'A#': 'r',  'B': 'R',   'C': 'g',   'C#': 'G'
      },
      'n': {
        'G#': 'n',  'A': 'N',   'A#': 'S',  'B': 'r',   'C': 'R',   'C#': 'g'
      },
      'D': {
        'G#': 'D',  'A': 'n',   'A#': 'N',  'B': 'S',   'C': 'r',   'C#': 'R'
      },
      'd': {
        'G#': 'd',  'A': 'D',   'A#': 'n',  'B': 'N',   'C': 'S',   'C#': 'r'
      },
      'P': {
        'G#': 'P',  'A': 'd',   'A#': 'D',  'B': 'n',   'C': 'N',   'C#': 'S'
      }
    };

    finalNote = scaleToNoteMaps[key][currentScale];

    // For G# scale, use same octave; for others, adjust based on note mapping
    if (currentScale === 'G#') {
      adjustedOctave = octave;
    } else {
      // Define note hierarchy for octave calculation
      const noteHierarchy = ['S', 'r', 'R', 'g', 'G', 'M', 'm', 'P', 'd', 'D', 'n', 'N'];
      const originalIndex = noteHierarchy.indexOf(key);
      const targetIndex = noteHierarchy.indexOf(finalNote);

      // Extremely conservative octave adjustment - only for N->S wraparound
      if (targetIndex < originalIndex && (originalIndex - targetIndex) >= 6) {
        // Only move up octave for N->S transition which is a clear wraparound
        if (octave === 'lower') adjustedOctave = 'middle';
        else if (octave === 'middle') adjustedOctave = 'upper';
        else if (octave === 'upper') adjustedOctave = 'upperer';
      } else {
        // Keep the same octave for all other mappings including D, d, P
        adjustedOctave = octave;
      }
    }
  }

  // Force middle D in G# to play from middle folder
  if (key === 'D' && currentScale === 'G#') {
    finalNote = 'D';
    adjustedOctave = 'middle';
  }

  // Check if the audio file exists before trying to play it
  const targetAudio = noteAudio[adjustedOctave] && noteAudio[adjustedOctave][finalNote];

  if (targetAudio && audioAvailability[adjustedOctave] && audioAvailability[adjustedOctave][finalNote]) {
    try {
      // Smoother fade out for currently playing audio
      currentlyPlaying.forEach(audioInfo => {
        if (!audioInfo.audio.paused) {
          // Longer, smoother fade out over 200ms
          const fadeSteps = 20;
          const fadeInterval = 10; // 10ms per step
          const volumeStep = audioInfo.audio.volume / fadeSteps;

          let currentStep = 0;
          const fadeOut = setInterval(() => {
            currentStep++;
            audioInfo.audio.volume = Math.max(0, audioInfo.audio.volume - volumeStep);

            if (currentStep >= fadeSteps || audioInfo.audio.volume <= 0) {
              clearInterval(fadeOut);
              audioInfo.audio.pause();
              audioInfo.audio.currentTime = 0;
              audioInfo.audio.volume = 1; // Reset volume for next use
            }
          }, fadeInterval);
        }
      });
      currentlyPlaying = [];

      // Clone the audio to allow overlapping if needed
      const audioClone = targetAudio.cloneNode();
      audioClone.volume = 0.8; // Slightly lower volume for smoother blend
      audioClone.currentTime = 0;

      await new Promise((res) => {
        const tryReady = () => {
          if (targetAudio.readyState >= 2) {
            res(); // audio is ready to play
          } else {
            setTimeout(tryReady, 10);
          }
        };
        tryReady();
      });

      // Smooth fade in for new note
      audioClone.volume = 0;
      await audioClone.play();

      // Fade in over 50ms
      const fadeInSteps = 5;
      const fadeInInterval = 10;
      const targetVolume = 0.8;
      const volumeIncrease = targetVolume / fadeInSteps;

      let fadeInStep = 0;
      const fadeIn = setInterval(() => {
        fadeInStep++;
        audioClone.volume = Math.min(targetVolume, audioClone.volume + volumeIncrease);

        if (fadeInStep >= fadeInSteps || audioClone.volume >= targetVolume) {
          clearInterval(fadeIn);
          audioClone.volume = targetVolume;
        }
      }, fadeInInterval);

      currentlyPlaying.push({ audio: audioClone, startTime: Date.now() });

      // Better overlap timing - start next note before current ends but with less overlap
      await new Promise(res => setTimeout(res, tempo - 100)); // Less aggressive overlap

    } catch (err) {
      console.warn(`Couldn't play ${adjustedOctave} ${finalNote} (original: ${key}):`, err);
    }
  } else {
    console.warn(`Audio not available: ${adjustedOctave}/${finalNote} for original note ${key} in scale ${scales[currentScaleIndex]}`);
  }

  // Wait for the remaining tempo duration
  await new Promise(res => setTimeout(res, 100)); // Complete the note duration
}

// Make playSound globally accessible
window.playSound = playSound;

/********************  Raag Paragraph Logic  ********************/
const raagContent = document.getElementById('raagContent');

const raagParagraphs = {
  'Shree Raag': 'Shree Raag is a <u>meend pardhaan</u> raag, where <u>P-r meend</u> defines raag <br><br> <b>Aroh:</b> SrmPNṠ <br> <b>Avroh:</b> ṠNdPmGrS <br> <b>Vadi:</b> r <br> <b>Samvadi:</b> P <br> <b>Anuvadi:</b> SGmdN <br> <b>Varjit Surs:</b> G,d in Aroh <br> <u>Poorvi Thaat</u> <br> <b>Audav Sampooran</b> Jaati <br> <b>Mukh Ang:</b> SrP, mGr, s <br> <b>Common Phrases:</b> mdP, PrGr, mPNdP, SrPmGrGr, mPNṠṙ, NṙNdPr, mdrGrP ',
  'Raag Maajh': '<br> <b>Aroh:</b> SRMPNṠ <br> <b>Avroh:</b> ṠnDP, DMGM, RPgRgSRṆS <br> <b>Vadi:</b> R <br> <b>Samvadi:</b> P <br> <b>Anuvadi:</b> SGMDN <br> <b>Varjit Surs:</b> G,D in Aroh <br> <u>Khamaaj Thaat</u> <br> <b>Audav Sampooran</b> Jaati <br> <b>Mukh Ang:</b> PDMGM, RPgRgSRṆS <br> <b>Common Phrases:</b> PgRgSRṆS, GM(g)RgRP, RnDPGM(g)RP, PNṠṘnDP',
  'Raag Gauri': 'Raag Gujri is an <u>alaap pardhan</u> raag, where the jumps from <u>r-M, P-N, and d-MP</u> define the raag. <br><br> <b>Aroh:</b> Sr, Gr, MP, NṠ <br> <b>Avroh:</b> ṠNdMP, dPMG, rGr, SṆS <br> <b>Vadi:</b> r <br> <b>Samvadi:</b> P <br> <b>Anuvadi:</b> SGMdN <br> <b>Varjit Surs:</b> d in Aroh <br> <u>Bhairav Thaat</u> <br> <b>Shardav Sampooran</b> Jaati <br> <b>Mukh Ang:</b> MdP, dMPMPMGr, GrSṆS <br> <b>Common Phrases:</b>PMGrGSrṆS, GrMP, ṙNdPMP, PNṠṙNdP',
  'Raag Asa' : 'Raag Asa is an <u>alaap pardhan</u> raag, and meends from <u>Ṡ-D and P-G</u> are commonly used in this raag. <br><br> <b>Aroh:</b> SRMPDṠ <br> <b>Avroh:</b> ṠNDPMGRSRGS <br> <b>Vadi:</b> M <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RGPDN <br> <b>Varjit Surs:</b> G,N in Aroh <br> <u>Bilaval Thaat</u> <br> <b>Audav Sampooran</b> Jaati <br> <b>Mukh Ang:</b> RMPDṠNDPM, GSRGS <br> <b>Common Phrases:</b> SRGS, RMPD, ṠDPM, MPDNDPM',
  'Raag Gujri' : 'Raag Asa is an <u>alaap, meend, and taan pardhan</u> raag, and common phrases in this raag are <u>g-d, md-Ṡ, and ḍ-g</u>. <br><br> <b>Aroh:</b> SrgmdNṠ <br> <b>Avroh:</b> ṠNdmgrS <br> <b>Vadi:</b> d <br> <b>Samvadi:</b> r <br> <b>Anuvadi:</b> SgmN <br> <b>Varjit Sur:</b> P <br> <u>Todi Thaat</u> <br> <b>Shaudav</b> Jaati <br> <b>Mukh Ang:</b> d, md, Nd, mdmgr, rgrS <br> <b>Common Phrases:</b> Srgr, gdmgr, dNmdṠ, ṠdNd(mg)r',
  'Raag Dev Gandhari': 'Raag Dev Gandhari is an <u>alaap pardhan</u> raag, and is a combination of Raag Asa and Asavari where alaaps can follow the same chalan as Raag Asa with vakrit d and n, giving the raag a distict identity. <br><br> <b>Aroh:</b> SRMPDṠ <br> <b>Avroh:</b> ṠNDP, MP, dndP, MGRS <br> <b>Vadi:</b> M <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RGDN <br> <b>Varjit Sur:</b> d,D,n,N in Aroh <br> <u>Asavari Thaat</u> <br> <b>Audav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> d, ndp, MG, SRM, GSRGS <br> <b>Common Phrases:</b> MPdndP, MGSRGS, RMPD, ṠNDPMP',
    'Raag Bihagra': 'Raag Bihagra is derived from Raag Bihag, but emphasizes the Bilaval Ang more, making it a distint raag. <br><br> <b>Aroh:</b> SGMPNṠ <br> <b>Avroh:</b> ṠNDPnDPGMGRS <br> <b>Vadi:</b> G <br> <b>Samvadi:</b> N <br> <b>Anuvadi:</b> SRMPD <br> <b>Varjit Sur:</b> R,D in Aroh <br> <u>Bilaval Thaat</u> <br> <b>Audav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> GMP, nDP, DGMG, RS <br> <b>Common Phrases:</b> ṆSGMPGMG, ṠNDPnDP, GMPMGMG, PGMGRSṆS',
    'Raag Vadhans': 'Raag Vadhans is derived from the folk music of Punjab, and contains Alhania and Ghoria. <br><br> <b>Aroh:</b> SRMP, DnP, NṠ <br> <b>Avroh:</b> ṠnPDMGRSṆS <br> <b>Vadi:</b> P <br> <b>Samvadi:</b> R <br> <b>Anuvadi:</b> SGMDN <br> <b>Varjit Sur:</b> G in Aroh <br> <u>Khamaaj Thaat</u> <br> <b>Shaudav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> SRMPnP, DMGR, SṆP̣ṆS <br> <b>Common Phrases:</b>RMPDM, MGRṆP̣, RMPDnP, MPNṠṘnDP',
    'Raag Sorath': 'Raag Sorath is an <u>alaap and taan pardhan</u> raag, and uses Ga only as a meend in avroh. <br><br> <b>Aroh:</b> SRMPNṠ <br> <b>Avroh:</b> ṠnDPMRSRṆS <br> <b>Vadi:</b> R <br> <b>Samvadi:</b> D <br> <b>Anuvadi:</b> SMPN <br> <b>Varjit Sur:</b> G, D in Aroh and G in Avroh <br> <u>Khamaaj Thaat</u> <br> <b>Audav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> SR, MP nD, P, DMP, ̣ṆS <br> <b>Common Phrases:</b>RMPDM, MRSṆ̣S, RMPDnP, MPNṠṘnDP',
    'Raag Dhanasri': 'Raag Dhanasri is an <u>alaap and taan pardhan</u> raag, and is very similar to Raag Bhimplasi and differs only by vadi/samvadi. <br><br> <b>Aroh:</b> ̣nSgMPnṠ <br> <b>Avroh:</b> ṠnDPMgRS <br> <b>Vadi:</b> P <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RgMDn <br> <b>Varjit Sur:</b> RG, D in Aroh <br> <u>Kafi Thaat</u> <br> <b>Audav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> ̣nSg, MP, nDP, MPg, RS <br> <b>Common Phrases:</b>ṇSgMPgSR, gMnPgRṇS, P̣ṇSgRṇS, gMPnDP, MPnPgSRn ',
    'Raag Jaitsri': 'Raag Jaitsri is an <u>alaap and taan pardhan</u> raag, and is very similar to Shree Raag  and differs by the way S-P is sung. <br><br> <b>Aroh:</b> SGmPNṠ <br> <b>Avroh:</b> ṠNdPmGrS <br> <b>Vadi:</b> G <br> <b>Samvadi:</b> N <br> <b>Anuvadi:</b> SrmPd <br> <b>Varjit Sur:</b> r, d in Aroh <br> <u>Poorvi Thaat</u> <br> <b>Audav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> S, G, P, mdP, mG, mG, rS <br> <b>Common Phrases:</b> ̣ṆSGmP, mPNdP, ̣ṆSGrS, GmPmGrS, PmdP, ṠNdPmGPGrS ', 
    'Raag Todi': 'Raag Todi is an <u>alaap and taan pardhan</u> raag, and is very similar to Raag Gujri, but uses the sur P. <br><br> <b>Aroh:</b> Srgm, P, mdNṠ <br> <b>Avroh:</b> ṠNd, P, mdmgrS <br> <b>Vadi:</b> d <br> <b>Samvadi:</b> g <br> <b>Anuvadi:</b> SrmPN <br> <b>Varjit Sur:</b> None <br> <u>Todi Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> ḍNS, rg, mgrg, rS <br> <b>Common Phrases:</b>Srgrg, PmdPmgr, dPmgrgrSṆS, ḍṆSrgrg, mdNṠNdP ',
    'Raag Bairari': 'Raag Bairari is structurally similar to Raag Puria Kalyan, but has a greater emphasis on Pa and has a greater presence of the Marva Ang. <br><br> <b>Aroh:</b> ṆrGP, mG, mDṠ <br> <b>Avroh:</b> ṠNDPmGPGrS <br> <b>Vadi:</b> m <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> rGPDN <br> <b>Varjit Sur:</b> None <br> <u>Marva Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> PDG, mD, mG, rG, mG, rS <br> <b>Common Phrases:</b> ṆrGmP, PDGP, mGPGr, mDṠNDP, ṙNDP, DGP ',
    'Raag Tilang': 'Raag Tilang is an <u>alaap and taan pardhan</u> raag, and has Sufi origins. <br><br> <b>Aroh:</b> SGMPNṠ <br> <b>Avroh:</b> ṠnPMGS <br> <b>Vadi:</b> G <br> <b>Samvadi:</b> N <br> <b>Anuvadi:</b> SMP <br> <b>Varjit Sur:</b> RD <br> <u>Khamaaj Thaat</u> <br> <b>Audav</b> Jaati <br> <b>Mukh Ang:</b> ṆSGMP, nP, GMG, S <br> <b>Common Phrases:</b> ṆSGMPGMG,  ṠPnPMG, GMPnP, GMGṠ, PGMGSṆS, nPMPGMPNṠ',
    'Raag Suhi': 'Raag Suhi is an <u>alaap and taan pardhan</u> raag, and is structurally similar to Raag Khamaaj, but has a greater emphasis of Pa. <br><br> <b>Aroh:</b> SRGMPNṠ <br> <b>Avroh:</b> ṠnDPMGRGRS <br> <b>Vadi:</b> P <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RGMDN <br> <b>Varjit Sur:</b> None <br> <u>Bilaval Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> ṠnP, MGRG, MGRS <br> <b>Common Phrases:</b> PnDP, GRGMP, GMPMGMGRS, PNDNṠnDP, ṠṘnDP',
    'Raag Bilaval': 'Raag Bilaval is a <u>meend, alaap, and taan pardhan</u> raag which can be sung in all 3 saptaks. <br><br> <b>Aroh:</b> SRGMPDNṠ <br> <b>Avroh:</b> ṠNDPMGRS <br> <b>Vadi:</b> P <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RGMDN <br> <b>Varjit Sur:</b> None <br> <u>Bilaval Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> GR, GPDP, MG, MRS <br> <b>Common Phrases:</b> PRGMP, GMRS, DNDNṠNṘṠ, ṠDNṠṘNṠDP',
    'Raag Gond': 'Raag Gond is similar to Raag Bilaval as it uses the same notes, but has a different behavior of the notes. <br><br> <b>Aroh:</b> SRGMPDNDNṠ <br> <b>Avroh:</b> ṠNDNPMGRS <br> <b>Vadi:</b> M <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RGPDN <br> <b>Varjit Sur:</b> None <br> <u>Bilaval Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> RGM, PM, MPNDNP, DMGM, GRS <br> <b>Common Phrases:</b> PRGMP, GMRS, PNDNṠNṘṠ, ṠDNPDMG',
    'Raag Ramkali': 'Raag Gond is a <u>meend, alaap, and taan pardhan</u> raag, where mPdndP is the key defining phrase. <br><br> <b>Aroh:</b> SGMPdNṠ <br> <b>Avroh:</b> ṠNdPmPdndPGMrS <br> <b>Vadi:</b> P <br> <b>Samvadi:</b> r <br> <b>Anuvadi:</b> SGMDN <br> <b>Varjit Sur:</b> r in aroh <br> <u>Bhairav Thaat</u> <br> <b>Shaudav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> dP, mPdndP, GMr, S <br> <b>Common Phrases:</b> mPdndP, GMPGMrS, GMdNṠ, ṠNdPMPmPdndP',
    'Raag Nat Narayan': 'Raag Nat Narayan is an <u>alaap pardhan</u> raag, where GMRmP is the key defining phrase. <br><br> <b>Aroh:</b> SMGMRmPDNṠ <br> <b>Avroh:</b> ṠDP, mDP, GMRS <br> <b>Vadi:</b> P <br> <b>Samvadi:</b> R <br> <b>Anuvadi:</b> SGMDN <br> <b>Varjit Sur:</b> N in avroh <br> <u>Bilaval Thaat</u> <br> <b>Sampooran-Shaudav</b> Jaati <br> <b>Mukh Ang:</b> SGMRP, mDP, MGM, RSRS <br> <b>Common Phrases:</b> GMRMP, mPDNṠ, ṠDPmDPGMRmP, mPDPGMRS',
    'Raag Mali Gaura': 'Raag Mali Gaura is derived from Raag Puria, which allows the Marva Ang to have a predominant presence. <br><br> <b>Aroh:</b> SrS, ṆḌṆrGmP, mDNṠ <br> <b>Avroh:</b> NdP, mNDmGrSS <br> <b>Vadi:</b> r <br> <b>Samvadi:</b> P <br> <b>Anuvadi:</b> SGMDN <br> <b>Varjit Sur:</b> None <br> <u>Marva Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> SḌṆrGmP, GmP, NdP, mDmGrS <br> <b>Common Phrases:</b> ḌṆrGmP, mDNDṠNdP, GmDmGrS, GmPdPmDmGrS',
    'Raag Maru': 'Raag Maru is sung during time of war and deat, but is serves to uplift oneself. <br><br> <b>Aroh:</b> SGMPDNṠ <br> <b>Avroh:</b> ṠnDP, mPdMdP, MGRS <br> <b>Vadi:</b> G <br> <b>Samvadi:</b> N <br> <b>Anuvadi:</b> SRMPD <br> <b>Varjit Sur:</b> R in aroh <br> <u>Khamaaj Thaat</u> <br> <b>Shaudav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> PnDP, mPdNdP, PDPG, R, GRS <br> <b>Common Phrases:</b> GMPDNṠnDP, mPdNdPDPGRS, SMGMPDPdNdP',
    'Raag Tukhari': 'Raag Tukhari is sung during the winter, and the entire bani is written in Chhants. <br><br> <b>Aroh:</b> SgmPNṠ <br> <b>Avroh:</b> ṠNDPnDPmgRS <br> <b>Vadi:</b> g <br> <b>Samvadi:</b> N <br> <b>Anuvadi:</b> SRmPD <br> <b>Varjit Sur:</b> R, D in aroh <br> <u>Todi Thaat</u> <br> <b>Audav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> ṆS, gmP, nDP, PDmD, mgRS <br> <b>Common Phrases:</b> ṆSgmP, mPnDP, ṆSgRS, gmPmgmgRS, PmDP, ṠNDPmgmPgSR',
    'Raag Kedara': 'Raag Kedara is an <u>alaap and taan pardhan</u> raag, where mPDPM is the key defining phrase. <br><br> <b>Aroh:</b> SMP, DP, NDṠ <br> <b>Avroh:</b> ṠNDP, mPDPMSRS <br> <b>Vadi:</b> R <br> <b>Samvadi:</b> D <br> <b>Anuvadi:</b> SMPN <br> <b>Varjit Sur:</b> G, R in aroh; G in avroh <br> <u>Kalyan Thaat</u> <br> <b>Audav-Shaudav</b> Jaati <br> <b>Mukh Ang:</b> SM, MP, mPDPM, PM, SRS <br> <b>Common Phrases:</b> SMPmPDPM, mPṠDPmPDPM, mPDPMSRS',
    'Raag Bhairo': 'Raag Bhairo is a <u>meend, taan, and alaap pardhan</u> raag, where andolan on r & d separates it from other raags. <br><br> <b>Aroh:</b> SrGMPdNṠ <br> <b>Avroh:</b> ṠNdPMGrS <br> <b>Vadi:</b> d <br> <b>Samvadi:</b> r <br> <b>Anuvadi:</b> SGMPN <br> <b>Varjit Sur:</b> None <br> <u>Bhairo Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> GMdPM, GMrS <br> <b>Common Phrases:</b> SrGrGM, PdPMD, dPMDrDrSṆḍS, ḍṆSrGM, PdNṠNdP',
    'Raag Basant': 'Raag Basant is an <u>alaap pardhan</u> raag, where the Bilaval Ang Basant is the accepted form in Gurmat Sangeet as opposed to Purvi or Puriya Basant. <br><br> <b>Aroh:</b> SGMDNṠ <br> <b>Avroh:</b> ṠNDPMGRS <br> <b>Vadi:</b> S <br> <b>Samvadi:</b> M <br> <b>Anuvadi:</b> GPDN <br> <b>Varjit Sur:</b> None <br> <u>Bilaval Thaat</u> <br> <b>Audav-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> GMDNṠ, ṠNDNDPM, GRS <br> <b>Common Phrases:</b> GMDPM, GMDNṠ, ḌṆSMG, GMRSGMD',
    'Raag Sarang': 'Raag Sarang is an <u>alaap and taan pardhan</u> raag, which can be sung in all three saptaks. <br><br> <b>Aroh:</b> SRMPNṠ <br> <b>Avroh:</b> ṠnPMRS <br> <b>Vadi:</b> R <br> <b>Samvadi:</b> P <br> <b>Anuvadi:</b> SMN <br> <b>Varjit Sur:</b> G & D <br> <u>Kafi Thaat</u> <br> <b>Audav</b> Jaati <br> <b>Mukh Ang:</b> ṆSR, MR, PMR, ṆS <br> <b>Common Phrases:</b> ṆSRMPRMR, ṠPnPMR, RMPnP, RMRS, PRMRSṆS, nPMPRMPNṠ',
    'Raag Malhar': 'Raag Malhar is sung during the Saavan or rainy season, and can be sung in all three saptaks. <br><br> <b>Aroh:</b> S, RGM, RPnDNṠ <br> <b>Avroh:</b> ṠDnP, GMRS <br> <b>Vadi:</b> M <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RGPDn <br> <b>Varjit Sur:</b> None <br> <u>Khamaaj Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> SRGM, MRP, DnP, MRS <br> <b>Common Phrases:</b> SMRP, MPnDnP, MPnDNṠ, ṠDnPGMRP, GMRSR',
    'Raag Raag Kanra': 'Raag Kanra is an <u>alaap, taan, and meend pardhan</u> raag, which can be sung in all three saptaks. <br><br> <b>Aroh:</b> SRgMPNṠ <br> <b>Avroh:</b> ṠnPgMRS <br> <b>Vadi:</b> P <br> <b>Samvadi:</b> S <br> <b>Anuvadi:</b> RgMN <br> <b>Varjit Sur:</b> D <br> <u>Kafi Thaat</u> <br> <b>Shaudav</b> Jaati <br> <b>Mukh Ang:</b> SRg, MRS, RṆS, RPg, MRS <br> <b>Common Phrases:</b> ṆSRgMRS, ṠPnPgMSR, gMPnP, gMRS, PgMRSṆS, nPMPṠnPgMRṆS',
    'Raag Kalyan': 'Raag Kalyan is a very popular evening raag. <br><br> <b>Aroh:</b> SRGmPDNṠ <br> <b>Avroh:</b> ṠNDPmGRS <br> <b>Vadi:</b> G <br> <b>Samvadi:</b> N <br> <b>Anuvadi:</b> SRmPD <br> <b>Varjit Sur:</b> None <br> <u>Kalyan Thaat</u> <br> <b>Sampooran</b> Jaati <br> <b>Mukh Ang:</b> ṆRG, RmG, PmGR, ṆRS <br> <b>Common Phrases:</b> PRGmPRS, ṆRGRS, PNDNṠNṘṠ, GRGmPRS',
    'Raag Prabhati': 'Raag Prabhati is an <u>alaap pardhan</u> raag, which can be cung in all three saptaks. <br><br> <b>Aroh:</b> SRGPDṠ <br> <b>Avroh:</b> ṠNDNPGRS <br> <b>Vadi:</b> S <br> <b>Samvadi:</b> P <br> <b>Anuvadi:</b> RGDN <br> <b>Varjit Sur:</b> M, N in aroh; M in avroh <br> <u>Kalyan Thaat</u> <br> <b>Audav-Shaudav</b> Jaati <br> <b>Mukh Ang:</b> PDṠ, NDN-P, PD-P, GPD-P <br> <b>Common Phrases:</b> SRGPRS, NDNPD, GDPGRGRS, SRGPNDNPD',
    'Raag Jaijavanti': 'Raag Jaijavanti is believed to be created by Guru Tegh Bahadur Ji, and P-R transition is a key feature. <br><br> <b>Aroh:</b> SRGMPNṠ <br> <b>Avroh:</b> ṠnDP, DMGRgRS <br> <b>Vadi:</b> R <br> <b>Samvadi:</b> P <br> <b>Anuvadi:</b> SGMDN <br> <b>Varjit Sur:</b> D in aroh <br> <u>Khamaaj Thaat</u> <br> <b>Shauvad-Sampooran</b> Jaati <br> <b>Mukh Ang:</b> RgRS, ṇḌP̣r <br> <b>Common Phrases:</b>ṆSḌṇR, ṆSḌPR, RGMPMGRgRS, RnDPGMRgRS'
};

document.querySelectorAll('#myDropdown a').forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const raagName = link.textContent.trim();
    const paragraph = raagParagraphs[raagName] || `A detailed description for <strong>${raagName}</strong> has not been added yet.`;
    raagContent.innerHTML = `
      <div class="centered-title">${raagName}</div>
      <div>${paragraph}</div>
    `;
    document.getElementById('myDropdown').classList.remove('show');
  });
});

// Attach playSound to your button:
document.querySelector('.playButton').addEventListener('click', playSound);

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  updateScaleDisplay();
  // Initial check for note availability
  updateNoteAvailability();
});

notes.forEach(noteButton => {
  noteButton.addEventListener('click', () => {
    if (noteButton.classList.contains('unavailable')) return;

    const newNote = {
      note: noteButton.textContent,
      dotUpper: current === 'upper',
      dotLower: current === 'lower',
      isGroup: false
    };

    if (remainingInThisGroup > 0) {
      currentGroup.push(newNote);
      remainingInThisGroup--;

        if (remainingInThisGroup === 0) {
          const copiedGroup = currentGroup.map(note => ({
            note: note.note,
            dotUpper: note.dotUpper,
            dotLower: note.dotLower
          }));

          sequence.push({
            group: copiedGroup,
            isGroup: true,
            originalLength: activeSursCount
          });

          currentGroup = null;
          sursSelect.selectedIndex = 0;
          activeSursCount = 0;
          refreshDisplayFromSequence(sequence);
        }

 else {
        refreshDisplayFromSequence(sequence, currentGroup);
      }
    }
 else {
      sequence.push(newNote);
      refreshDisplayFromSequence(sequence);
    }
  });

});


// Printing and exporting notes logic!!!
function handleExport() {
  const option = document.getElementById('exportOption').value;
  const sequence = getNoteSequence(); // already supports dots + groups
  const beatCount = getTaalBeatCount();
  const table = [];

  // Rebuild note rows split by taal length
  let currentRow = [];
  let beatCounter = 0;

  sequence.forEach(item => {
    let cell = '';
    if (item.isGroup) {
      cell = item.group.map(n => formatNote(n)).join(' ');
    } else {
      cell = formatNote(item);
    }

    currentRow.push(cell);
    beatCounter++;

    if (beatCounter === beatCount) {
      table.push(currentRow);
      currentRow = [];
      beatCounter = 0;
    }
  });

  // Add any remaining notes
  if (currentRow.length > 0) table.push(currentRow);

  const headers = Array.from({ length: beatCount }, (_, i) => `Beat ${i + 1}`);

  if (option === 'print') {
    exportToPrint(table, headers);
  } else if (option === 'excel') {
    exportToExcel(table, headers);
  } else if (option === 'csv') {
    exportToCSV(table, headers);
  }
}

function formatNote(note) {
  let base = note.note;
  if (note.dotUpper) return base + `'`;   // High octave: S'
  if (note.dotLower) return base + `.`;   // Low octave: S.
  return base;                            // Middle octave: S
}


function exportToPrint(table, headers) {
  const area = document.getElementById('exportPrintArea');
  area.innerHTML = ''; // Clear previous

  const tbl = document.createElement('table');
  tbl.style.borderCollapse = 'collapse';
  tbl.style.width = '100%';
  tbl.style.tableLayout = 'fixed'; // Prevents overflow
  tbl.style.fontSize = '14px';

  // Header row once
  const headRow = document.createElement('tr');
  headers.forEach((_, i) => {
    const th = document.createElement('th');
    th.textContent = i + 1;
    th.style.border = '1px solid black';
    th.style.padding = '6px';
    th.style.wordBreak = 'break-word';
    headRow.appendChild(th);
  });
  tbl.appendChild(headRow);

  // Rows
  table.forEach(row => {
    const tr = document.createElement('tr');
    headers.forEach((_, i) => {
      const td = document.createElement('td');
      td.textContent = row[i] || '';
      td.style.border = '1px solid black';
      td.style.padding = '6px';
      td.style.wordBreak = 'break-word';
      tr.appendChild(td);
    });
    tbl.appendChild(tr);
  });

  area.appendChild(tbl);
  area.style.display = 'block';

  // Delay print until layout settles
  setTimeout(() => {
    window.print();
    area.style.display = 'none';
  }, 100);
}



function exportToExcel(table, headers) {
  const numberHeaders = headers.map((_, i) => `${i + 1}`);
  const data = [numberHeaders, ...table];
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Melody");
  XLSX.writeFile(wb, "melody_matrix.xlsx");
}


//Tempo
const tempoSlider = document.getElementById('tempoSlider');
const tempoValue = document.getElementById('tempoValue');

tempoSlider.addEventListener('input', () => {
  tempoValue.textContent = tempoSlider.value;
});


function playSequence() {
  const bpm = parseInt(document.getElementById('tempoSlider').value, 10);
  const beatDuration = bpmToMs(bpm);

  let i = 0;

  function playNext() {
    if (i >= sequence.length) return;

    const item = sequence[i];

    if (Array.isArray(item)) {
      // Grouped notes
      let j = 0;
      const groupLength = item.length;
      const groupInterval = beatDuration / groupLength;

      function playGroupNote() {
        if (j >= groupLength) {
          i++;
          setTimeout(playNext, 0);
          return;
        }

        playNote(item[j]);
        j++;
        setTimeout(playGroupNote, groupInterval);
      }

      playGroupNote();
    } else {
      // Single note
      playNote(item);
      i++;
      setTimeout(playNext, beatDuration);
    }
  }

  playNext();
}