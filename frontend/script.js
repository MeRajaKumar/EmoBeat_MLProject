class EmotionMusicApp {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000';
        this.currentSongs = [];
        this.currentSongIndex = -1;
        this.isPlaying = false;
        
        this.initializeElements();
        this.attachEventListeners();
    }

    initializeElements() {
        this.emotionInput = document.getElementById('emotionInput');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.resultSection = document.getElementById('resultSection');
        this.loading = document.getElementById('loading');
        this.emotionDisplay = document.getElementById('emotionDisplay');
        this.songsList = document.getElementById('songsList');
        this.audioPlayer = document.getElementById('audioPlayer');
        this.currentSongTitle = document.getElementById('currentSongTitle');
        this.currentSongArtist = document.getElementById('currentSongArtist');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
    }

    attachEventListeners() {
        this.analyzeBtn.addEventListener('click', () => this.analyzeEmotion());
        this.emotionInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.analyzeEmotion();
            }
        });

        this.playBtn.addEventListener('click', () => this.togglePlay());
        this.prevBtn.addEventListener('click', () => this.previousSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());

        this.audioPlayer.addEventListener('ended', () => this.nextSong());
        this.audioPlayer.addEventListener('play', () => this.updatePlayState(true));
        this.audioPlayer.addEventListener('pause', () => this.updatePlayState(false));
    }

    async analyzeEmotion() {
        const text = this.emotionInput.value.trim();
        
        if (!text) {
            alert('Please tell us how you are feeling!');
            return;
        }

        this.showLoading();
        
        try {
            const response = await fetch(`${this.apiBaseUrl}/analyze`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ text })
            });

            if (!response.ok) {
                throw new Error('Failed to analyze emotion');
            }

            const data = await response.json();
            this.displayResults(data);
            
        } catch (error) {
            console.error('Error:', error);
            alert('Sorry, there was an error analyzing your emotion. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    displayResults(data) {
        this.currentSongs = data.songs;
        this.currentSongIndex = -1;

        // Display emotion
        this.emotionDisplay.innerHTML = `
            <span style="font-size: 1.5em; margin-right: 0.5em;">${data.emoji}</span>
            ${this.capitalizeFirstLetter(data.emotion)}
        `;

        // Display songs
        this.renderSongsList(data.songs);

        // Show result section
        this.resultSection.classList.remove('hidden');
        
        // Scroll to results
        this.resultSection.scrollIntoView({ behavior: 'smooth' });
    }

    renderSongsList(songs) {
        this.songsList.innerHTML = songs.map(song => `
            <div class="song-card" data-song-id="${song.id}">
                <div class="song-emoji">${song.emoji}</div>
                <div class="song-info-small">
                    <div class="song-title">${song.title}</div>
                    <div class="song-artist">${song.artist}</div>
                </div>
                <div class="play-icon">
                    <i class="fas fa-play"></i>
                </div>
            </div>
        `).join('');

        // Add click listeners to song cards
        this.songsList.querySelectorAll('.song-card').forEach((card, index) => {
            card.addEventListener('click', () => this.playSong(index));
        });
    }

    playSong(index) {
        if (index < 0 || index >= this.currentSongs.length) return;

        const song = this.currentSongs[index];
        this.currentSongIndex = index;

        // Update now playing info
        this.currentSongTitle.textContent = song.title;
        this.currentSongArtist.textContent = song.artist;

        // Set audio source
        this.audioPlayer.src = song.url;
        
        // Play the song
        this.audioPlayer.play().catch(error => {
            console.error('Error playing audio:', error);
            alert('Error playing the song. Please try another one.');
        });

        // Update active song card
        this.updateActiveSongCard();
    }

    togglePlay() {
        if (!this.audioPlayer.src) {
            if (this.currentSongs.length > 0) {
                this.playSong(0);
            }
            return;
        }

        if (this.isPlaying) {
            this.audioPlayer.pause();
        } else {
            this.audioPlayer.play().catch(error => {
                console.error('Error playing audio:', error);
            });
        }
    }

    previousSong() {
        if (this.currentSongs.length === 0) return;
        
        let newIndex = this.currentSongIndex - 1;
        if (newIndex < 0) {
            newIndex = this.currentSongs.length - 1;
        }
        this.playSong(newIndex);
    }

    nextSong() {
        if (this.currentSongs.length === 0) return;
        
        let newIndex = this.currentSongIndex + 1;
        if (newIndex >= this.currentSongs.length) {
            newIndex = 0;
        }
        this.playSong(newIndex);
    }

    updatePlayState(playing) {
        this.isPlaying = playing;
        const playIcon = this.playBtn.querySelector('i');
        
        if (playing) {
            playIcon.className = 'fas fa-pause';
            this.playBtn.style.background = 'var(--error)';
        } else {
            playIcon.className = 'fas fa-play';
            this.playBtn.style.background = 'var(--accent-primary)';
        }
    }

    updateActiveSongCard() {
        // Remove active class from all cards
        this.songsList.querySelectorAll('.song-card').forEach(card => {
            card.classList.remove('active');
        });

        // Add active class to current song card
        if (this.currentSongIndex >= 0) {
            const currentCard = this.songsList.querySelectorAll('.song-card')[this.currentSongIndex];
            if (currentCard) {
                currentCard.classList.add('active');
            }
        }
    }

    showLoading() {
        this.loading.classList.remove('hidden');
        this.analyzeBtn.disabled = true;
        this.analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    }

    hideLoading() {
        this.loading.classList.add('hidden');
        this.analyzeBtn.disabled = false;
        this.analyzeBtn.innerHTML = '<i class="fas fa-magic"></i> Find My Music';
    }

    capitalizeFirstLetter(string) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EmotionMusicApp();
});