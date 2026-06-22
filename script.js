/* ==========================================================================
   INTERACTIVE LOGIC - WEBSITE CINTA CIPAW
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ---------------------------------------------------------
    // 1. MUSIC PLAYER LOGIC
    // ---------------------------------------------------------
    const bgMusic = document.getElementById('bgMusic');
    const musicControl = document.getElementById('musicControl');
    const musicText = document.querySelector('.music-text');
    let hasInteracted = false;

    // Toggle Music Play/Pause
    function toggleMusic() {
        if (bgMusic.paused) {
            bgMusic.play()
                .then(() => {
                    musicControl.classList.add('playing');
                    musicText.textContent = 'Pause Musik ⏸️';
                })
                .catch(err => {
                    console.log("Autoplay blocked by browser. Click to start.");
                });
        } else {
            bgMusic.pause();
            musicControl.classList.remove('playing');
            musicText.textContent = 'Mulai Musik 🎵';
        }
    }

    musicControl.addEventListener('click', toggleMusic);

    // Volume Control Logic
    const volumeSlider = document.getElementById('volumeSlider');
    const volumeContainer = document.getElementById('volumeContainer');

    // Prevent clicking or dragging the volume slider from pausing/playing the music
    volumeContainer.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    // Set initial volume
    bgMusic.volume = volumeSlider.value;

    // Listen to volume level changes
    volumeSlider.addEventListener('input', () => {
        bgMusic.volume = volumeSlider.value;
    });


    const scrollContainer = document.querySelector('.scroll-container');

    // Clean up event listeners once music plays
    function cleanListeners() {
        window.removeEventListener('click', startMusicOnInteraction);
        window.removeEventListener('touchstart', startMusicOnInteraction);
        window.removeEventListener('keydown', startMusicOnInteraction);
        window.removeEventListener('mousemove', startMusicOnInteraction);
        window.removeEventListener('wheel', startMusicOnInteraction);
        if (scrollContainer) {
            scrollContainer.removeEventListener('scroll', startMusicOnInteraction);
        }
    }

    // Auto-start music on first user interaction
    function startMusicOnInteraction() {
        if (!hasInteracted) {
            bgMusic.play()
                .then(() => {
                    hasInteracted = true;
                    musicControl.classList.add('playing');
                    musicText.textContent = 'Pause Musik ⏸️';
                    cleanListeners();
                })
                .catch(err => {
                    console.log("Audio play failed on non-gesture interaction, will retry on next action.", err);
                });
        }
    }

    // Attempt to play music automatically (without user click if browser allows it)
    function attemptPlay() {
        if (hasInteracted) return;
        bgMusic.play()
            .then(() => {
                hasInteracted = true;
                musicControl.classList.add('playing');
                musicText.textContent = 'Pause Musik ⏸️';
                cleanListeners();
            })
            .catch(err => {
                console.log("Autoplay blocked. Setting up gesture event listeners.");
                setupListeners();
            });
    }

    // Bind interaction event listeners
    function setupListeners() {
        window.addEventListener('click', startMusicOnInteraction);
        window.addEventListener('touchstart', startMusicOnInteraction, { passive: true });
        window.addEventListener('keydown', startMusicOnInteraction);
        window.addEventListener('mousemove', startMusicOnInteraction, { passive: true });
        window.addEventListener('wheel', startMusicOnInteraction, { passive: true });
        if (scrollContainer) {
            scrollContainer.addEventListener('scroll', startMusicOnInteraction, { passive: true });
        }
    }

    // Try playing immediately at script execution
    attemptPlay();

    // Try playing when window is fully loaded (audio buffers are loaded)
    window.addEventListener('load', attemptPlay);

    // Try playing when page is shown (handles history navigation and refreshes)
    window.addEventListener('pageshow', attemptPlay);




    // ---------------------------------------------------------
    // 2. SCROLL REVEAL ANIMATIONS (Intersection Observer)
    // ---------------------------------------------------------
    const scrollRevealItems = document.querySelectorAll('.animate-scroll');
    
    const observerOptions = {
        root: null, // viewport
        threshold: 0.15 // trigger when 15% of element is visible
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Optional: stop observing once revealed
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    scrollRevealItems.forEach(item => {
        revealObserver.observe(item);
    });


    // ---------------------------------------------------------
    // 3. EVASIVE "GAMAU" BUTTON LOGIC
    // ---------------------------------------------------------
    const btnNo = document.getElementById('btnNo');

    function evadeButton(e) {
        // Prevent default tap behaviors on mobile
        if (e.type === 'touchstart') {
            e.preventDefault();
        }

        // Add class to change it to fixed positioning
        btnNo.classList.add('evade');

        // Button dimensions
        const btnWidth = btnNo.offsetWidth;
        const btnHeight = btnNo.offsetHeight;

        // Viewport dimensions (padding included to keep it on-screen)
        const margin = 60;
        const maxX = window.innerWidth - btnWidth - margin;
        const maxY = window.innerHeight - btnHeight - margin;

        // Generate random coordinates
        let newX = Math.random() * (maxX - margin) + margin;
        let newY = Math.random() * (maxY - margin) + margin;

        // Get cursor/finger positions to avoid spawning directly under the cursor
        let clientX = 0;
        let clientY = 0;
        if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        // If random position is too close to cursor, offset it
        const distThreshold = 100;
        const dx = Math.abs(newX - clientX);
        const dy = Math.abs(newY - clientY);

        if (dx < distThreshold && dy < distThreshold) {
            newX = (newX + distThreshold * 1.5) % maxX;
            newY = (newY + distThreshold * 1.5) % maxY;
            // Bound checks
            if (newX < margin) newX = margin;
            if (newY < margin) newY = margin;
        }

        // Apply new position
        btnNo.style.left = `${newX}px`;
        btnNo.style.top = `${newY}px`;
    }

    btnNo.addEventListener('mouseover', evadeButton);
    btnNo.addEventListener('touchstart', evadeButton);


    // ---------------------------------------------------------
    // 4. "MAU" BUTTON & HEART CELEBRATION
    // ---------------------------------------------------------
    const btnYes = document.getElementById('btnYes');
    const successScreen = document.getElementById('successScreen');
    let heartInterval = null;

    // Heart particles generator
    function spawnHeart() {
        const heart = document.createElement('div');
        heart.classList.add('heart-particle');
        
        // Randomize character
        const heartEmojis = ['❤️', '💖', '💝', '💕', '🌸', '✨', '💗', '🥰'];
        heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
        
        // Set CSS variables for float direction and sizes
        const randomX = Math.random() * 100; // 0% to 100% width
        const duration = Math.random() * 3 + 3; // 3s to 6s
        const size = Math.random() * 1.5 + 1.2; // 1.2rem to 2.7rem
        const rot = Math.random() * 360 - 180; // rotation

        heart.style.setProperty('--x', `${randomX}vw`);
        heart.style.setProperty('--duration', `${duration}s`);
        heart.style.setProperty('--size', `${size}rem`);
        heart.style.setProperty('--rot', `${rot}deg`);

        document.body.appendChild(heart);

        // Remove element after animation ends
        heart.addEventListener('animationend', () => {
            heart.remove();
        });
    }

    btnYes.addEventListener('click', () => {
        // Play music if it wasn't playing
        if (bgMusic.paused) {
            bgMusic.play()
                .then(() => {
                    musicControl.classList.add('playing');
                    musicText.textContent = 'Pause Musik ⏸️';
                    musicIcon.style.animationPlayState = 'running';
                });
        }

        // Show Success Overlay
        successScreen.classList.add('active');

        // Burst first batch of hearts
        for (let i = 0; i < 45; i++) {
            setTimeout(spawnHeart, Math.random() * 800);
        }

        // Loop to continuously spawn hearts
        heartInterval = setInterval(spawnHeart, 250);
    });

    // Clean up heart interval when leaving success screen (if she refreshes or goes back)
    window.addEventListener('beforeunload', () => {
        if (heartInterval) clearInterval(heartInterval);
    });
});
