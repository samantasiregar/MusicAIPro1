// MusicAI Pro - Manual Mode JavaScript
// Kontrol penuh produksi musik manual

// Global Variables
let currentStep = 1;
let selectedMood = null;
let selectedColorPalette = null;
let manualWaveform = null;
let isPlaying = false;
let currentProject = {
    genre: 'pop',
    tempo: 120,
    key: 'C',
    mood: null,
    instruments: ['piano', 'guitar', 'bass', 'drums'],
    lyrics: null,
    artwork: null,
    title: '',
    artist: ''
};

// Initialize Manual Mode
document.addEventListener('DOMContentLoaded', function() {
    initializeManualMode();
});

function initializeManualMode() {
    // Initialize waveform visualization
    initManualWaveform();
    
    // Initialize event listeners
    initEventListeners();
    
    // Initialize step indicators
    updateStepIndicators();
    
    // Load saved project if exists
    loadSavedProject();
    
    // Start real-time parameter updates
    startParameterUpdates();
}

// Waveform Visualization for Manual Mode
function initManualWaveform() {
    const waveformSketch = function(p) {
        let bars = [];
        let time = 0;
        let isAnimating = false;
        
        p.setup = function() {
            const container = document.getElementById('manual-waveform');
            const canvas = p.createCanvas(container.offsetWidth, 100);
            canvas.parent('manual-waveform');
            
            // Initialize bars
            for (let i = 0; i < 50; i++) {
                bars.push({
                    height: p.random(10, 80),
                    targetHeight: p.random(10, 80),
                    speed: p.random(0.02, 0.05)
                });
            }
        };
        
        p.draw = function() {
            p.clear();
            
            if (isAnimating) {
                time += 0.1;
                
                // Draw animated bars
                for (let i = 0; i < bars.length; i++) {
                    const bar = bars[i];
                    
                    // Smooth height transitions
                    bar.height = p.lerp(bar.height, bar.targetHeight, bar.speed);
                    
                    // Change target occasionally
                    if (p.random() < 0.01) {
                        bar.targetHeight = p.random(10, 80);
                    }
                    
                    // Color based on height
                    const intensity = bar.height / 80;
                    const r = p.lerp(100, 255, intensity);
                    const g = p.lerp(150, 255, intensity);
                    const b = 255;
                    
                    p.fill(r, g, b, 200);
                    p.noStroke();
                    
                    const barWidth = p.width / bars.length;
                    const x = i * barWidth;
                    const y = p.height - bar.height;
                    
                    p.rect(x, y, barWidth - 2, bar.height, 2);
                }
            } else {
                // Static display
                p.fill(100, 150, 255, 100);
                p.noStroke();
                
                for (let i = 0; i < 30; i++) {
                    const x = (p.width / 30) * i;
                    const height = 20 + p.sin(time + i * 0.1) * 10;
                    const y = p.height - height;
                    
                    p.rect(x, y, 8, height, 2);
                }
            }
        };
        
        p.windowResized = function() {
            const container = document.getElementById('manual-waveform');
            p.resizeCanvas(container.offsetWidth, 100);
        };
        
        // Public methods
        p.startAnimation = function() {
            isAnimating = true;
        };
        
        p.stopAnimation = function() {
            isAnimating = false;
        };
    };
    
    manualWaveform = new p5(waveformSketch);
}

// Event Listeners
function initEventListeners() {
    // Parameter controls
    const tempoSlider = document.getElementById('tempo-slider');
    const tempoValue = document.getElementById('tempo-value');
    
    tempoSlider.addEventListener('input', function() {
        tempoValue.textContent = this.value;
        currentProject.tempo = parseInt(this.value);
        updateMusicPreview();
    });
    
    // Genre selection
    const genreSelect = document.getElementById('genre-select');
    genreSelect.addEventListener('change', function() {
        currentProject.genre = this.value;
        updateMusicPreview();
    });
    
    // Key selection
    const keySelect = document.getElementById('key-select');
    keySelect.addEventListener('change', function() {
        currentProject.key = this.value;
        updateMusicPreview();
    });
    
    // Mood buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            // Remove active class from all buttons
            document.querySelectorAll('.mood-btn').forEach(b => {
                b.classList.remove('bg-blue-600', 'border-blue-500');
                b.classList.add('bg-gray-800', 'border-gray-600');
            });
            
            // Add active class to clicked button
            this.classList.remove('bg-gray-800', 'border-gray-600');
            this.classList.add('bg-blue-600', 'border-blue-500');
            
            selectedMood = this.dataset.mood;
            currentProject.mood = selectedMood;
            updateMusicPreview();
        });
    });
    
    // Instrument checkboxes
    document.querySelectorAll('.instrument-checkbox').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                currentProject.instruments.push(this.value);
            } else {
                currentProject.instruments = currentProject.instruments.filter(
                    instrument => instrument !== this.value
                );
            }
            updateMusicPreview();
        });
    });
    
    // Color palette selection
    document.querySelectorAll('.color-palette').forEach(palette => {
        palette.addEventListener('click', function() {
            // Remove selection from all palettes
            document.querySelectorAll('.color-palette').forEach(p => {
                p.classList.remove('border-white');
                p.classList.add('border-transparent');
            });
            
            // Select clicked palette
            this.classList.remove('border-transparent');
            this.classList.add('border-white');
            
            selectedColorPalette = this.dataset.palette;
        });
    });
    
    // Lyric lines slider
    const linesSlider = document.getElementById('lyric-lines');
    const linesValue = document.getElementById('lines-value');
    
    linesSlider.addEventListener('input', function() {
        linesValue.textContent = this.value;
    });
    
    // Play button
    const playBtn = document.getElementById('play-btn');
    playBtn.addEventListener('click', function() {
        togglePlayback();
    });
    
    // Input fields
    document.getElementById('song-title').addEventListener('input', function() {
        currentProject.title = this.value;
    });
    
    document.getElementById('artist-name').addEventListener('input', function() {
        currentProject.artist = this.value;
    });
}

// Step Management
function updateStepIndicators() {
    const steps = document.querySelectorAll('.step-indicator');
    
    steps.forEach((step, index) => {
        const stepNumber = index + 1;
        
        // Reset classes
        step.className = 'step-indicator w-12 h-12 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0';
        
        if (stepNumber < currentStep) {
            // Completed steps
            step.classList.add('step-completed');
            step.innerHTML = '✓';
        } else if (stepNumber === currentStep) {
            // Current step
            step.classList.add('step-active');
            step.textContent = stepNumber;
        } else {
            // Future steps
            step.classList.add('bg-gray-700', 'text-gray-400');
            step.textContent = stepNumber;
        }
    });
}

function goToStep(step) {
    if (step >= 1 && step <= 5) {
        currentStep = step;
        updateStepIndicators();
        
        // Animate step transition
        anime({
            targets: '.glass-card',
            scale: [0.95, 1],
            opacity: [0.7, 1],
            duration: 300,
            easing: 'easeOutQuad',
            delay: anime.stagger(50)
        });
    }
}

// Music Preview Functions
function generateMusicPreview() {
    showNotification('Generating music preview...', 'info');
    
    // Simulate music generation
    setTimeout(() => {
        // Start waveform animation
        if (manualWaveform) {
            manualWaveform.startAnimation();
        }
        
        // Update project status
        currentProject.musicGenerated = true;
        
        // Go to next step
        goToStep(3);
        
        showNotification('Music preview generated successfully!', 'success');
    }, 3000);
    
    // Show loading state
    const previewSection = document.querySelector('.preview-player');
    previewSection.style.opacity = '0.7';
    
    setTimeout(() => {
        previewSection.style.opacity = '1';
    }, 3000);
}

function updateMusicPreview() {
    // Update preview based on current parameters
    if (manualWaveform && isPlaying) {
        // Update waveform animation based on parameters
        const tempo = currentProject.tempo;
        const intensity = currentProject.mood === 'energetic' ? 1.5 : 1;
        
        // This would update the actual audio parameters in a real implementation
        console.log('Updating music preview:', currentProject);
    }
}

function refineMusic() {
    showNotification('Refining music with AI...', 'info');
    
    // Simulate refinement process
    setTimeout(() => {
        showNotification('Music refined successfully!', 'success');
        
        // Add some visual feedback
        anime({
            targets: '.preview-player',
            scale: [1, 1.02, 1],
            duration: 500,
            easing: 'easeInOutQuad'
        });
    }, 2000);
}

function togglePlayback() {
    const playBtn = document.getElementById('play-btn');
    
    if (isPlaying) {
        // Stop playback
        isPlaying = false;
        if (manualWaveform) {
            manualWaveform.stopAnimation();
        }
        
        playBtn.innerHTML = `
            <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z"/>
            </svg>
        `;
    } else {
        // Start playback
        isPlaying = true;
        if (manualWaveform) {
            manualWaveform.startAnimation();
        }
        
        playBtn.innerHTML = `
            <svg class="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
            </svg>
        `;
        
        // Simulate time update
        startTimeUpdate();
    }
}

function startTimeUpdate() {
    let currentTime = 0;
    const totalTime = 204; // 3:24 in seconds
    
    const timeInterval = setInterval(() => {
        if (!isPlaying) {
            clearInterval(timeInterval);
            return;
        }
        
        currentTime++;
        const minutes = Math.floor(currentTime / 60);
        const seconds = currentTime % 60;
        
        document.getElementById('current-time').textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
        
        if (currentTime >= totalTime) {
            togglePlayback();
            document.getElementById('current-time').textContent = '0:00';
        }
    }, 1000);
}

// Lyric Functions
function generateManualLyrics() {
    const theme = document.getElementById('lyric-theme-manual').value;
    const style = document.getElementById('lyric-style-manual').value;
    const lines = document.getElementById('lyric-lines').value;
    
    showNotification('Generating lyrics with AI...', 'info');
    
    // Simulate lyric generation
    setTimeout(() => {
        const lyrics = createManualLyrics(theme, style, parseInt(lines));
        displayManualLyrics(lyrics);
        
        // Save to project
        currentProject.lyrics = lyrics;
        
        // Go to next step
        goToStep(4);
        
        showNotification('Lyrics generated successfully!', 'success');
    }, 2500);
}

function createManualLyrics(theme, style, lineCount) {
    const lyricThemes = {
        love: {
            words: ['cinta', 'hati', 'sayang', 'rindu', 'kasih', 'bahagia', 'indah', 'mesra', 'cium', 'peluk'],
            phrases: ['kau dan aku', 'cinta sejati', 'hati yang terluka', 'bahagia bersamamu', 'rindu yang mendalam']
        },
        motivation: {
            words: ['semangat', 'impian', 'harapan', 'perjuangan', 'sukses', 'bangkit', 'gagah', 'kuat', 'berani', 'juang'],
            phrases: ['jangan menyerah', 'gapai impian', 'bangkit dari kegagalan', 'sukses dimasa depan', 'semangat tak pernah padam']
        },
        heartbreak: {
            words: ['sakit', 'pilu', 'tangis', 'sedih', 'kecewa', 'pahit', 'pedih', 'luka', 'air mata', 'kenangan'],
            phrases: ['hati yang terluka', 'air mata mengalir', 'rasa sakit ini', 'cinta yang hilang', 'kenangan pahit bersamamu']
        },
        friendship: {
            words: ['sahabat', 'persahabatan', 'teman', 'bersama', 'dukungan', 'loyal', 'setia', 'kebersamaan', 'tawa', 'ceria'],
            phrases: ['sahabat sejati', 'teman dalam suka duka', 'persahabatan abadi', 'bersama melangkah', 'tawa dan tangis bersama']
        },
        dreams: {
            words: ['mimpi', 'cita-cita', 'harapan', 'masa depan', 'ambisi', 'target', 'tujuan', 'visi', 'misi', 'berkarya'],
            phrases: ['mimpi yang menjadi kenyataan', 'cita-cita tinggi', 'menggapai bintang-bintang', 'masa depan yang cerah', 'jalan menuju sukses']
        },
        nature: {
            words: ['alam', 'lingkungan', 'hijau', 'udara', 'sungai', 'gunung', 'pohon', 'bunga', 'matahari', 'bulan'],
            phrases: ['indahnya alam', 'suasana pedesaan', 'udara segar', 'warna-warni alam', 'pesona indonesia']
        }
    };
    
    const selectedTheme = lyricThemes[theme] || lyricThemes.love;
    const lines = [];
    
    // Generate verses and chorus
    const verses = Math.floor(lineCount * 0.6); // 60% verses
    const chorus = Math.floor(lineCount * 0.3); // 30% chorus
    const bridge = lineCount - verses - chorus; // 10% bridge
    
    // Generate verses
    for (let i = 0; i < verses; i++) {
        const word = selectedTheme.words[Math.floor(Math.random() * selectedTheme.words.length)];
        const phrase = selectedTheme.phrases[Math.floor(Math.random() * selectedTheme.phrases.length)];
        
        if (i % 2 === 0) {
            lines.push(`Di setiap langkah ku ${word}`);
        } else {
            lines.push(`${phrase} di hatiku`);
        }
    }
    
    // Generate chorus
    for (let i = 0; i < chorus; i++) {
        const word = selectedTheme.words[Math.floor(Math.random() * selectedTheme.words.length)];
        lines.push(`Kaulah ${word} sejatiku`);
    }
    
    // Generate bridge
    for (let i = 0; i < bridge; i++) {
        lines.push(`Tak akan pernah ku lupakan`);
    }
    
    return {
        lines: lines,
        theme: theme,
        style: style,
        title: getRandomTitle(theme)
    };
}

function displayManualLyrics(lyrics) {
    const display = document.getElementById('lyrics-display');
    
    display.innerHTML = `
        <div class="space-y-4">
            <div class="text-center mb-4">
                <div class="text-lg font-bold text-blue-400">${lyrics.title}</div>
                <div class="text-sm text-gray-400">Tema: ${lyrics.theme} | Gaya: ${lyrics.style}</div>
            </div>
            
            ${lyrics.lines.map((line, index) => {
                const isChorus = index >= Math.floor(lyrics.lines.length * 0.6);
                const isBridge = index >= Math.floor(lyrics.lines.length * 0.9);
                
                let className = 'text-gray-300';
                if (isChorus && !isBridge) className = 'text-yellow-400 font-semibold';
                if (isBridge) className = 'text-purple-400 italic';
                
                return `<div class="${className}">${line}</div>`;
            }).join('')}
        </div>
    `;
}

function editLyrics() {
    showNotification('Fitur edit lirik akan segera tersedia!', 'info');
}

function regenerateLyricsSection() {
    generateManualLyrics();
}

// Artwork Functions
function generateArtwork() {
    const theme = document.getElementById('artwork-theme').value;
    
    if (!selectedColorPalette) {
        showNotification('Pilih color palette terlebih dahulu!', 'error');
        return;
    }
    
    showNotification('Generating artwork with AI...', 'info');
    
    // Simulate artwork generation
    setTimeout(() => {
        const artwork = createArtwork(theme, selectedColorPalette);
        displayArtwork(artwork);
        
        // Save to project
        currentProject.artwork = artwork;
        
        // Go to final step
        goToStep(5);
        
        showNotification('Artwork generated successfully!', 'success');
    }, 3000);
    
    // Show loading state
    const canvas = document.getElementById('artwork-canvas');
    canvas.innerHTML = `
        <div class="text-center">
            <div class="animate-spin w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p class="text-gray-400">AI sedang menciptakan artwork...</p>
        </div>
    `;
}

function createArtwork(theme, palette) {
    const colorPalettes = {
        cool: ['#00d4ff', '#0099cc', '#0066ff', '#0033cc', '#ffffff'],
        warm: ['#ff6b35', '#f7931e', '#ffb347', '#ffd700', '#ffffff'],
        nature: ['#22c55e', '#16a34a', '#15803d', '#0d9488', '#f0f9ff'],
        monochrome: ['#374151', '#6b7280', '#9ca3af', '#d1d5db', '#f9fafb']
    };
    
    const colors = colorPalettes[palette] || colorPalettes.cool;
    
    const patterns = {
        abstract: ['geometric shapes', 'flowing lines', 'gradient waves', 'particle effects'],
        nature: ['mountain silhouettes', 'forest trees', 'ocean waves', 'sunset sky'],
        urban: ['city skyline', 'neon lights', 'street art', 'modern architecture'],
        fantasy: ['magical particles', 'ethereal glow', 'mystical symbols', 'dreamy landscape'],
        minimalist: ['clean lines', 'simple shapes', 'negative space', 'subtle textures'],
        vintage: ['retro patterns', 'aged textures', 'classic typography', 'nostalgic colors']
    };
    
    const selectedPatterns = patterns[theme] || patterns.abstract;
    
    return {
        theme: theme,
        palette: palette,
        colors: colors,
        patterns: selectedPatterns,
        style: getArtworkStyle(theme)
    };
}

function getArtworkStyle(theme) {
    const styles = {
        abstract: 'Modern abstract dengan bentuk geometris yang mengalir',
        nature: 'Pemandangan alam dengan sentuhan artistik',
        urban: 'Gaya metropolitan dengan elemen modern',
        fantasy: 'Dunia fantasi dengan efek magis',
        minimalist: 'Desain minimal dengan fokus pada kesederhanaan',
        vintage: 'Gaya retro dengan nuansa nostalgic'
    };
    
    return styles[theme] || styles.abstract;
}

function displayArtwork(artwork) {
    const canvas = document.getElementById('artwork-canvas');
    
    // Create gradient background
    const gradient = `linear-gradient(135deg, ${artwork.colors[0]}, ${artwork.colors[1]}, ${artwork.colors[2]})`;
    
    canvas.innerHTML = `
        <div class="absolute inset-0" style="background: ${gradient}; opacity: 0.8;"></div>
        <div class="relative z-10 text-center text-white">
            <div class="text-6xl mb-4">🎨</div>
            <div class="text-xl font-bold mb-2">${artwork.theme.toUpperCase()}</div>
            <div class="text-sm opacity-80">${artwork.style}</div>
            <div class="mt-4 flex justify-center space-x-2">
                ${artwork.colors.map(color => `<div class="w-4 h-4 rounded-full border border-white/30" style="background: ${color};"></div>`).join('')}
            </div>
        </div>
        
        <!-- Floating elements -->
        <div class="absolute top-4 right-4 text-4xl opacity-30 floating-element">♪</div>
        <div class="absolute bottom-4 left-4 text-3xl opacity-30 floating-element" style="animation-delay: -2s;">🎵</div>
        <div class="absolute top-1/2 left-1/4 text-2xl opacity-30 floating-element" style="animation-delay: -4s;">🎶</div>
    `;
}

// Export Functions
function exportAudio() {
    if (!currentProject.title || !currentProject.artist) {
        showNotification('Lengkapi judul dan nama artis terlebih dahulu!', 'error');
        return;
    }
    
    showNotification('Mengekspor file audio...', 'info');
    
    // Simulate export process
    setTimeout(() => {
        // Create download link
        const link = document.createElement('a');
        link.href = '#';
        link.download = `${currentProject.title} - ${currentProject.artist}.mp3`;
        
        showNotification(`File audio "${currentProject.title}" berhasil diekspor!`, 'success');
        
        // Show export success modal
        showExportSuccessModal();
    }, 2000);
}

function distributeToPlatforms() {
    const selectedPlatforms = Array.from(document.querySelectorAll('.platform-checkbox:checked'))
        .map(checkbox => checkbox.value);
    
    if (selectedPlatforms.length === 0) {
        showNotification('Pilih minimal satu platform untuk distribusi!', 'error');
        return;
    }
    
    if (!currentProject.title || !currentProject.artist) {
        showNotification('Lengkapi judul dan nama artis terlebih dahulu!', 'error');
        return;
    }
    
    showNotification('Mengirim ke platform streaming...', 'info');
    
    // Simulate distribution process
    setTimeout(() => {
        const platformNames = selectedPlatforms.map(platform => {
            const names = {
                spotify: 'Spotify',
                apple: 'Apple Music',
                youtube: 'YouTube Music',
                local: 'Platform Lokal'
            };
            return names[platform];
        }).join(', ');
        
        showNotification(`Lagu berhasil didistribusikan ke: ${platformNames}`, 'success');
        
        // Show distribution success modal
        showDistributionSuccessModal(selectedPlatforms);
    }, 3000);
}

function saveProject() {
    const projectData = JSON.stringify(currentProject, null, 2);
    localStorage.setItem('musicai-manual-project', projectData);
    showNotification('Proyek berhasil disimpan!', 'success');
}

function loadSavedProject() {
    const saved = localStorage.getItem('musicai-manual-project');
    if (saved) {
        currentProject = JSON.parse(saved);
        
        // Update UI with saved data
        document.getElementById('song-title').value = currentProject.title || '';
        document.getElementById('artist-name').value = currentProject.artist || '';
        document.getElementById('genre-select').value = currentProject.genre || 'pop';
        document.getElementById('tempo-slider').value = currentProject.tempo || 120;
        document.getElementById('tempo-value').textContent = currentProject.tempo || 120;
        
        showNotification('Proyek sebelumnya dimuat kembali', 'info');
    }
}

// Utility Functions
function showExportSuccessModal() {
    const modal = createModal('export-success');
    modal.innerHTML = `
        <div class="glass-card p-8 rounded-2xl max-w-md mx-auto text-center">
            <div class="text-6xl mb-4">🎵</div>
            <h2 class="orbitron text-2xl font-bold mb-4">Export Berhasil!</h2>
            <p class="text-gray-400 mb-6">
                File audio "${currentProject.title}" telah berhasil diekspor dan siap untuk didistribusikan.
            </p>
            <button onclick="closeModal()" class="glow-button px-6 py-3 rounded-lg font-semibold">
                Lanjutkan
            </button>
        </div>
    `;
}

function showDistributionSuccessModal(platforms) {
    const platformNames = platforms.map(platform => {
        const names = {
            spotify: 'Spotify',
            apple: 'Apple Music',
            youtube: 'YouTube Music',
            local: 'Platform Lokal'
        };
        return names[platform];
    }).join(', ');
    
    const modal = createModal('distribution-success');
    modal.innerHTML = `
        <div class="glass-card p-8 rounded-2xl max-w-md mx-auto text-center">
            <div class="text-6xl mb-4">🚀</div>
            <h2 class="orbitron text-2xl font-bold mb-4">Distribusi Berhasil!</h2>
            <p class="text-gray-400 mb-6">
                Lagu Anda akan tersedia di ${platformNames} dalam 24-48 jam mendatang.
            </p>
            <div class="text-sm text-gray-500 mb-6">
                Anda akan menerima notifikasi ketika lagu sudah live.
            </div>
            <button onclick="closeModal()" class="glow-button px-6 py-3 rounded-lg font-semibold">
                Selesai
            </button>
        </div>
    `;
}

function startParameterUpdates() {
    // Update parameters every 2 seconds
    setInterval(() => {
        if (currentProject.musicGenerated) {
            updateMusicPreview();
        }
    }, 2000);
}

// Export functions for global access
window.generateManualLyrics = generateManualLyrics;
window.editLyrics = editLyrics;
window.regenerateLyricsSection = regenerateLyricsSection;
window.generateMusicPreview = generateMusicPreview;
window.refineMusic = refineMusic;
window.generateArtwork = generateArtwork;
window.exportAudio = exportAudio;
window.distributeToPlatforms = distributeToPlatforms;
window.saveProject = saveProject;
window.exportProject = exportAudio;