// MusicAI Pro - Main JavaScript File
// Sistem Otomatisasi Musik dengan AI

// Global Variables
let currentMode = null;
let productionQueue = [];
let isProductionActive = false;
let waveformSketch = null;

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Initialize typewriter effect
    initTypewriter();
    
    // Initialize waveform visualization
    initWaveformVisualization();
    
    // Initialize scroll animations
    initScrollAnimations();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize production system
    initProductionSystem();
    
    // Initialize lyric generator
    initLyricGenerator();
    
    // Start real-time updates
    startRealTimeUpdates();
}

// Typewriter Effect
function initTypewriter() {
    const typed = new Typed('#typed-text', {
        strings: [
            'LAGU VIRAL',
            'MUSIK HITS',
            'KONTEN POPULER',
            'LAGU TRENDING'
        ],
        typeSpeed: 100,
        backSpeed: 50,
        backDelay: 2000,
        loop: true,
        showCursor: true,
        cursorChar: '|'
    });
}

// Waveform Visualization with p5.js
function initWaveformVisualization() {
    waveformSketch = function(p) {
        let waves = [];
        let time = 0;
        
        p.setup = function() {
            const container = document.getElementById('waveform-viz');
            const canvas = p.createCanvas(container.offsetWidth, 200);
            canvas.parent('waveform-viz');
            
            // Initialize wave data
            for (let i = 0; i < 5; i++) {
                waves.push({
                    amplitude: p.random(20, 60),
                    frequency: p.random(0.01, 0.03),
                    phase: p.random(0, p.TWO_PI),
                    color: p.color(p.random(100, 255), p.random(150, 255), 255, 150)
                });
            }
        };
        
        p.draw = function() {
            p.clear();
            
            // Draw animated waveforms
            for (let i = 0; i < waves.length; i++) {
                const wave = waves[i];
                p.stroke(wave.color);
                p.strokeWeight(2);
                p.noFill();
                
                p.beginShape();
                for (let x = 0; x < p.width; x += 5) {
                    const y = p.height/2 + 
                        p.sin(x * wave.frequency + time + wave.phase) * wave.amplitude +
                        p.sin(x * wave.frequency * 2 + time * 1.5 + wave.phase) * wave.amplitude * 0.5;
                    p.vertex(x, y);
                }
                p.endShape();
            }
            
            time += 0.05;
            
            // Add floating musical notes
            drawFloatingNotes(p);
        };
        
        function drawFloatingNotes(p) {
            p.fill(255, 255, 255, 100);
            p.noStroke();
            
            for (let i = 0; i < 3; i++) {
                const x = (p.sin(time * 0.5 + i) * 50) + p.width/2;
                const y = (p.cos(time * 0.3 + i) * 30) + p.height/2;
                p.textSize(20);
                p.text('♪', x, y);
            }
        }
        
        p.windowResized = function() {
            const container = document.getElementById('waveform-viz');
            p.resizeCanvas(container.offsetWidth, 200);
        };
    };
    
    new p5(waveformSketch);
}

// Scroll Animations
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    document.querySelectorAll('.glass-card, .mode-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s ease';
        observer.observe(el);
    });
}

// Mobile Menu
function initMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', toggleMobileMenu);
    }
}

function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobile-menu');
    mobileMenu.classList.toggle('hidden');
}

// Production System
function initProductionSystem() {
    // Initialize production queue
    loadProductionQueue();
    
    // Update production stats
    updateProductionStats();
}

function selectMode(mode) {
    currentMode = mode;
    
    // Animate selection
    anime({
        targets: '.mode-card',
        scale: [1, 0.95, 1],
        duration: 300,
        easing: 'easeInOutQuad'
    });
    
    // Show appropriate interface
    if (mode === 'auto') {
        showAutoModeInterface();
    } else if (mode === 'manual') {
        showManualModeInterface();
    }
}

function showAutoModeInterface() {
    // Create auto mode dashboard
    const modal = createModal('auto-mode-dashboard');
    modal.innerHTML = `
        <div class="glass-card p-8 rounded-2xl max-w-4xl mx-auto">
            <div class="flex items-center justify-between mb-8">
                <h2 class="orbitron text-3xl font-bold">Mode Otomatis</h2>
                <button onclick="closeModal()" class="text-gray-400 hover:text-white">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
            
            <div class="grid md:grid-cols-2 gap-8">
                <div class="space-y-6">
                    <div class="glass-card p-6 rounded-xl">
                        <h3 class="orbitron text-xl font-bold mb-4">Pengaturan Produksi</h3>
                        <div class="space-y-4">
                            <div>
                                <label class="block text-gray-400 mb-2">Target Lagu per Hari</label>
                                <input type="range" id="songs-per-day" min="3" max="11" value="7" class="w-full">
                                <div class="flex justify-between text-sm text-gray-500 mt-1">
                                    <span>3</span>
                                    <span id="songs-value">7</span>
                                    <span>11</span>
                                </div>
                            </div>
                            
                            <div>
                                <label class="block text-gray-400 mb-2">Genre Utama</label>
                                <select id="primary-genre" class="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white">
                                    <option value="pop">Pop Indonesia</option>
                                    <option value="dangdut">Dangdut</option>
                                    <option value="hiphop">Hip-Hop/Rap</option>
                                    <option value="rock">Rock</option>
                                    <option value="electronic">Electronic</option>
                                </select>
                            </div>
                            
                            <div>
                                <label class="block text-gray-400 mb-2">Mood Dominan</label>
                                <select id="primary-mood" class="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 text-white">
                                    <option value="happy">Happy/Energetic</option>
                                    <option value="romantic">Romantic</option>
                                    <option value="sad">Sad/Melancholic</option>
                                    <option value="motivational">Motivational</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    
                    <button onclick="startAutoProduction()" class="w-full glow-button py-4 rounded-xl font-semibold text-lg">
                        🚀 Mulai Produksi Otomatis
                    </button>
                </div>
                
                <div class="space-y-6">
                    <div class="glass-card p-6 rounded-xl">
                        <h3 class="orbitron text-xl font-bold mb-4">Status Produksi</h3>
                        <div class="space-y-4">
                            <div class="flex items-center justify-between">
                                <span class="text-gray-400">Status</span>
                                <span id="production-status" class="text-red-400 font-semibold">● Berhenti</span>
                            </div>
                            
                            <div class="flex items-center justify-between">
                                <span class="text-gray-400">Lagu Dihasilkan Hari Ini</span>
                                <span id="daily-count" class="orbitron font-bold text-blue-400">0</span>
                            </div>
                            
                            <div class="flex items-center justify-between">
                                <span class="text-gray-400">Dalam Antrian</span>
                                <span id="queue-count" class="orbitron font-bold text-yellow-400">0</span>
                            </div>
                            
                            <div class="flex items-center justify-between">
                                <span class="text-gray-400">Terkirim ke Platform</span>
                                <span id="distributed-count" class="orbitron font-bold text-green-400">0</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="glass-card p-6 rounded-xl">
                        <h3 class="orbitron text-xl font-bold mb-4">Estimasi Penghasilan</h3>
                        <div class="text-center">
                            <div class="orbitron text-3xl font-bold text-yellow-400 mb-2" id="estimated-earnings">Rp 0</div>
                            <div class="text-gray-400 text-sm">Perkiraan harian berdasarkan target</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add event listener for slider
    const slider = document.getElementById('songs-per-day');
    const valueDisplay = document.getElementById('songs-value');
    
    slider.addEventListener('input', function() {
        valueDisplay.textContent = this.value;
        updateEstimatedEarnings(this.value);
    });
}

function showManualModeInterface() {
    window.location.href = 'manual-mode.html';
}

function startAutoProduction() {
    const songsPerDay = document.getElementById('songs-per-day').value;
    const genre = document.getElementById('primary-genre').value;
    const mood = document.getElementById('primary-mood').value;
    
    isProductionActive = true;
    
    // Update status
    document.getElementById('production-status').innerHTML = '<span class="text-green-400">● Berjalan</span>';
    
    // Start production simulation
    simulateProduction(songsPerDay, genre, mood);
    
    // Show success message
    showNotification('Produksi otomatis dimulai!', 'success');
}

function simulateProduction(targetCount, genre, mood) {
    let currentCount = 0;
    const interval = 3000; // 3 seconds per song for demo
    
    const productionInterval = setInterval(() => {
        if (currentCount >= targetCount || !isProductionActive) {
            clearInterval(productionInterval);
            if (currentCount >= targetCount) {
                isProductionActive = false;
                document.getElementById('production-status').innerHTML = '<span class="text-blue-400">● Selesai</span>';
            }
            return;
        }
        
        currentCount++;
        
        // Add to queue
        const song = generateSong(genre, mood);
        productionQueue.push(song);
        
        // Update UI
        updateProductionStats();
        
        // Simulate distribution after 5 seconds
        setTimeout(() => {
            distributeSong(song);
        }, 5000);
        
    }, interval);
}

function generateSong(genre, mood) {
    const songTypes = {
        pop: ['Pop Ballad', 'Dance Pop', 'Indie Pop', 'Electropop'],
        dangdut: ['Dangdut Modern', 'Dangdut Koplo', 'Dangdut House', 'Dangdut Remix'],
        hiphop: ['Trap', 'Boom Bap', 'Cloud Rap', 'Mumble Rap'],
        rock: ['Alternative Rock', 'Pop Rock', 'Indie Rock', 'Electronic Rock'],
        electronic: ['EDM', 'House', 'Techno', 'Future Bass']
    };
    
    const moods = {
        happy: ['Ceria', 'Enerjik', 'Optimis', 'Penuh Semangat'],
        romantic: ['Romantis', 'Mesra', 'Cinta', 'Sayang'],
        sad: ['Sedih', 'Pilu', 'Mengenang', 'Kecewa'],
        motivational: ['Semangat', 'Inspiratif', 'Percaya Diri', 'Berkarya']
    };
    
    const types = songTypes[genre] || songTypes.pop;
    const moodWords = moods[mood] || moods.happy;
    
    return {
        id: Date.now() + Math.random(),
        title: `${moodWords[Math.floor(Math.random() * moodWords.length)]} ${types[Math.floor(Math.random() * types.length)]}`,
        genre: genre,
        mood: mood,
        status: 'generating',
        createdAt: new Date(),
        estimatedEarnings: Math.floor(Math.random() * 50000) + 10000
    };
}

function distributeSong(song) {
    // Simulate distribution process
    setTimeout(() => {
        song.status = 'distributed';
        updateProductionStats();
        showNotification(`Lagu "${song.title}" berhasil didistribusikan!`, 'success');
    }, 3000);
}

function updateProductionStats() {
    const dailyCount = productionQueue.filter(song => 
        song.createdAt.toDateString() === new Date().toDateString()
    ).length;
    
    const queueCount = productionQueue.filter(song => song.status === 'generating').length;
    const distributedCount = productionQueue.filter(song => song.status === 'distributed').length;
    
    // Update main page stats
    const songsTodayElement = document.getElementById('songs-today');
    if (songsTodayElement) {
        songsTodayElement.textContent = dailyCount;
    }
    
    // Update modal stats
    const dailyCountElement = document.getElementById('daily-count');
    const queueCountElement = document.getElementById('queue-count');
    const distributedCountElement = document.getElementById('distributed-count');
    
    if (dailyCountElement) dailyCountElement.textContent = dailyCount;
    if (queueCountElement) queueCountElement.textContent = queueCount;
    if (distributedCountElement) distributedCountElement.textContent = distributedCount;
}

function updateEstimatedEarnings(songCount) {
    const estimatedEarnings = songCount * 35000; // Rp 35k per song estimate
    const earningsElement = document.getElementById('estimated-earnings');
    if (earningsElement) {
        earningsElement.textContent = `Rp ${estimatedEarnings.toLocaleString('id-ID')}`;
    }
}

// Lyric Generator
function initLyricGenerator() {
    // Initialize lyric generation system
}

function generateLyrics() {
    const theme = document.getElementById('lyric-theme').value;
    const style = document.getElementById('lyric-style').value;
    const intensity = document.getElementById('emotion-intensity').value;
    
    showLyricLoading();
    
    // Simulate AI lyric generation
    setTimeout(() => {
        const lyrics = createLyrics(theme, style, intensity);
        displayLyrics(lyrics);
    }, 2000);
}

function showLyricLoading() {
    const resultContainer = document.getElementById('lyrics-result');
    resultContainer.innerHTML = `
        <div class="text-center py-12">
            <div class="animate-spin w-12 h-12 border-4 border-blue-400 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p class="text-gray-400">AI sedang menciptakan lirik untuk Anda...</p>
        </div>
    `;
}

function createLyrics(theme, style, intensity) {
    const lyricThemes = {
        love: {
            verses: [
                ['Di setiap langkah ku melangkah', 'Kau selalu ada di hatiku', 'Tak pernah lelah ku menunggu', 'Cinta sejati dari dirimu'],
                ['Bintang-bintang pun menari', 'Melihat indahnya cinta kita', 'Tak ada yang bisa memisahkan', 'Dua hati yang saling mencinta'],
                ['Dalam hening malam ini', 'Kurasakan hangat cintamu', 'Seperti mentari pagi', 'Menyinari hatiku yang sepi']
            ],
            chorus: ['Kaulah cinta sejatiku', 'Tak akan pernah ku lupakan', 'Sampai akhir hayatku', 'Kau tetap di hatiku']
        },
        motivation: {
            verses: [
                ['Bangkitlah dari keterpurukan', 'Jangan pernah menyerah', 'Impianmu pasti terwujud', 'Dengan usaha dan doa'],
                ['Tangislah lalu tertawa', 'Fall and rise again', 'Setiap kegagalan adalah', 'Awal dari kesuksesan'],
                ['Percayalah pada dirimu', 'Kau lebih kuat dari yang kau tahu', 'Langkah kecil setiap hari', 'Menuju masa depan gemilang']
            ],
            chorus: ['Semangat tak pernah padam', 'Api cita-cita menyala', 'Menggapai bintang-bintang', 'Mewujudkan impian indah']
        },
        heartbreak: {
            verses: [
                ['Kenangan indah bersamamu', 'Kini tinggal sejarah', 'Hatiku hancur berkeping-keping', 'Ditinggalkan cinta yang tulus'],
                ['Air mata mengalir deras', 'Mengingat kebersamaan kita', 'Tak ada lagi kata bahagia', 'Setelah kau pergi menjauh'],
                ['Malam ini sunyi senyap', 'Seperti hatiku yang sepi', 'Menanti kepulanganmu', 'Yang mungkin takkan tiba']
            ],
            chorus: ['Mengapa kau pergi tinggalkan aku', 'Dalam kesedihan yang mendalam', 'Cinta kita tlah berakhir', 'Menjadi kenangan yang pahit']
        }
    };
    
    const selectedTheme = lyricThemes[theme] || lyricThemes.love;
    const verse = selectedTheme.verses[Math.floor(Math.random() * selectedTheme.verses.length)];
    const chorus = selectedTheme.chorus;
    
    return {
        verse: verse,
        chorus: chorus,
        theme: theme,
        style: style,
        intensity: intensity
    };
}

function displayLyrics(lyrics) {
    const resultContainer = document.getElementById('lyrics-result');
    
    resultContainer.innerHTML = `
        <div class="space-y-6">
            <div class="text-center mb-6">
                <div class="text-2xl font-bold text-blue-400 mb-2">Judul: "${getRandomTitle(lyrics.theme)}"</div>
                <div class="text-sm text-gray-400">
                    Tema: ${lyrics.theme} | Gaya: ${lyrics.style} | Intensitas: ${lyrics.intensity}/10
                </div>
            </div>
            
            <div class="space-y-4">
                <div>
                    <h4 class="text-lg font-bold text-yellow-400 mb-2">Verse:</h4>
                    ${lyrics.verse.map(line => `<div class="text-gray-300">${line}</div>`).join('')}
                </div>
                
                <div>
                    <h4 class="text-lg font-bold text-yellow-400 mb-2">Chorus:</h4>
                    ${lyrics.chorus.map(line => `<div class="text-gray-300">${line}</div>`).join('')}
                </div>
            </div>
            
            <div class="flex space-x-4 mt-6">
                <button onclick="regenerateLyrics()" class="flex-1 glow-button py-2 rounded-lg font-semibold">
                    🔄 Generate Ulang
                </button>
                <button onclick="useThisLyric()" class="flex-1 bg-green-600 hover:bg-green-700 py-2 rounded-lg font-semibold transition-colors">
                    ✓ Gunakan Lirik Ini
                </button>
            </div>
        </div>
    `;
}

function getRandomTitle(theme) {
    const titles = {
        love: ['Cinta Sejati', 'Hatiku Milikmu', 'Bintang Cinta', 'Sampai Akhir Waktu'],
        motivation: ['Semangat Juang', 'Mimpi Besar', 'Bangkit dan Bersinar', 'Langkah Perjuangan'],
        heartbreak: ['Kenangan Pahit', 'Air Mata Sedih', 'Hati yang Terluka', 'Akhir Cinta Kita']
    };
    
    const themeTitles = titles[theme] || titles.love;
    return themeTitles[Math.floor(Math.random() * themeTitles.length)];
}

function regenerateLyrics() {
    generateLyrics();
}

function useThisLyric() {
    showNotification('Lirik berhasil disimpan dan akan digunakan untuk produksi!', 'success');
}

// Utility Functions
function createModal(id) {
    const modal = document.createElement('div');
    modal.id = id;
    modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50';
    modal.onclick = function(e) {
        if (e.target === modal) closeModal();
    };
    
    document.body.appendChild(modal);
    return modal;
}

function closeModal() {
    const modals = document.querySelectorAll('[id$="-dashboard"]');
    modals.forEach(modal => modal.remove());
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-20 right-4 z-50 glass-card p-4 rounded-lg max-w-sm transform translate-x-full transition-transform duration-300`;
    
    const colors = {
        success: 'border-green-500 text-green-400',
        error: 'border-red-500 text-red-400',
        info: 'border-blue-500 text-blue-400'
    };
    
    notification.className += ` ${colors[type]}`;
    notification.innerHTML = `
        <div class="flex items-center space-x-3">
            <div class="text-2xl">
                ${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}
            </div>
            <div class="flex-1">${message}</div>
            <button onclick="this.parentElement.parentElement.remove()" class="text-gray-400 hover:text-white">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function loadProductionQueue() {
    // Load from localStorage or initialize empty
    const saved = localStorage.getItem('musicai-production-queue');
    if (saved) {
        productionQueue = JSON.parse(saved);
    }
}

function saveProductionQueue() {
    localStorage.setItem('musicai-production-queue', JSON.stringify(productionQueue));
}

// Real-time Updates
function startRealTimeUpdates() {
    setInterval(() => {
        updateProductionStats();
        updateEarningsDisplay();
    }, 5000);
}

function updateEarningsDisplay() {
    const totalEarnings = productionQueue
        .filter(song => song.status === 'distributed')
        .reduce((total, song) => total + (song.estimatedEarnings || 0), 0);
    
    // Update earnings display if element exists
    const earningsElement = document.getElementById('total-earnings');
    if (earningsElement) {
        earningsElement.textContent = `Rp ${totalEarnings.toLocaleString('id-ID')}`;
    }
}

// Export functions for global access
window.selectMode = selectMode;
window.startProduction = () => selectMode('auto');
window.openManualMode = () => selectMode('manual');
window.generateLyrics = generateLyrics;
window.regenerateLyrics = regenerateLyrics;
window.useThisLyric = useThisLyric;
window.toggleMobileMenu = toggleMobileMenu;
window.closeModal = closeModal;
window.startAutoProduction = startAutoProduction;