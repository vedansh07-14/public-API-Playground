/**
 * Public API Playground - Core Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- UI Elements ---
    const toastContainer = document.getElementById('toast-container');

    // --- Utility Functions ---

    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        toastContainer.appendChild(toast);

        // Force reflow
        toast.offsetHeight;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    async function managedFetch(cardId, url, successCallback) {
        const loader = document.getElementById(`${cardId}-loader`);
        const errorMsg = document.getElementById(`${cardId}-error`);
        const display = document.getElementById(`${cardId}-display`);

        loader.style.display = 'flex';
        errorMsg.style.display = 'none';
        
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);
            const data = await response.json();
            
            // Clear display with a slight fade
            if (display) {
                display.style.opacity = '0';
                setTimeout(() => {
                    display.innerHTML = '';
                    successCallback(data);
                    display.style.opacity = '1';
                }, 200);
            } else {
                successCallback(data);
            }
        } catch (error) {
            console.error(`Error fetching for ${cardId}:`, error);
            errorMsg.textContent = "Request failed. Check your connection.";
            errorMsg.style.display = 'block';
        } finally {
            loader.style.display = 'none';
        }
    }

    // --- 1. Dog Finder ---
    const getDogBtn = document.getElementById('get-dog-btn');
    const copyDogBtn = document.getElementById('copy-dog-url');
    let currentDogUrl = '';

    getDogBtn.addEventListener('click', () => {
        managedFetch('dog', 'https://dog.ceo/api/breeds/image/random', (data) => {
            currentDogUrl = data.message;
            const breed = currentDogUrl.split('/')[4].split('-').reverse().join(' ');
            
            const display = document.getElementById('dog-display');
            display.innerHTML = `
                <img src="${currentDogUrl}" alt="Dog" class="result-img">
                <span class="breed-badge">${breed}</span>
            `;
            copyDogBtn.disabled = false;
        });
    });

    copyDogBtn.addEventListener('click', () => {
        if (currentDogUrl) {
            navigator.clipboard.writeText(currentDogUrl);
            showToast('Dog URL copied!');
        }
    });

    // --- 2. Joke Generator ---
    const getJokeBtn = document.getElementById('get-joke-btn');

    getJokeBtn.addEventListener('click', () => {
        managedFetch('joke', 'https://official-joke-api.appspot.com/random_joke', (data) => {
            const display = document.getElementById('joke-display');
            display.innerHTML = `
                <div class="placeholder-content" style="animation: slideUp 0.5s ease; text-align: center;">
                    <p style="font-weight: 500; font-size: 1.1rem; color: #fff; line-height: 1.4; margin-bottom: 15px;">${data.setup}</p>
                    <p style="color: var(--accent-yellow); font-style: italic; font-weight: 600;">— ${data.punchline}</p>
                </div>
            `;
            getJokeBtn.innerHTML = '<i class="fa-solid fa-dice"></i> Next Joke';
        });
    });

    // --- 3. Random User ---
    const getUserBtn = document.getElementById('get-user-btn');

    getUserBtn.addEventListener('click', () => {
        managedFetch('user', 'https://randomuser.me/api/', (data) => {
            const user = data.results[0];
            const display = document.getElementById('user-display');
            display.innerHTML = `
                <div class="user-info" style="animation: slideUp 0.5s ease;">
                    <img src="${user.picture.large}" style="width: 100px; height: 100px; border-radius: 50%; border: 3px solid var(--accent-purple); margin-bottom: 15px; box-shadow: 0 0 20px rgba(168, 85, 247, 0.2);" alt="User">
                    <h3 style="font-size: 1.25rem; margin-bottom: 5px;">${user.name.first} ${user.name.last}</h3>
                    <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 10px;">${user.location.city}, ${user.location.country}</p>
                    <div style="display: flex; flex-direction: column; gap: 5px; font-size: 0.8rem;">
                        <span><i class="fa-solid fa-envelope" style="width: 20px;"></i> ${user.email}</span>
                        <span><i class="fa-solid fa-phone" style="width: 20px;"></i> ${user.phone}</span>
                        <span><i class="fa-solid fa-calendar" style="width: 20px;"></i> Age: ${user.dob.age}</span>
                    </div>
                </div>
            `;
        });
    });

    // --- 4. QR Generator ---
    const generateQrBtn = document.getElementById('generate-qr-btn');
    const downloadQrBtn = document.getElementById('download-qr-btn');
    const qrInput = document.getElementById('qr-input');
    const qrDisplay = document.getElementById('qr-display');
    let lastQrUrl = '';

    generateQrBtn.addEventListener('click', () => {
        const text = qrInput.value.trim();
        if (!text) {
            showToast('Please enter text or URL');
            return;
        }

        const size = document.querySelector('input[name="qr-size"]:checked').value === '300' ? '300' : '150';
        const loader = document.getElementById('qr-loader');
        
        loader.style.display = 'flex';
        qrDisplay.innerHTML = '';
        
        // Switched to api.qrserver.com for better CORS support
        lastQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
        
        const img = new Image();
        img.crossOrigin = "anonymous"; 
        img.onload = () => {
            loader.style.display = 'none';
            img.className = 'result-img';
            img.style.width = 'auto';
            img.style.maxHeight = '180px';
            img.style.background = '#fff';
            img.style.padding = '8px';
            img.style.borderRadius = '12px';
            qrDisplay.appendChild(img);
            downloadQrBtn.disabled = false;
        };
        img.onerror = () => {
            loader.style.display = 'none';
            document.getElementById('qr-error').textContent = "Connection error. Try again.";
            document.getElementById('qr-error').style.display = 'block';
        };
        img.src = lastQrUrl;
    });

    downloadQrBtn.addEventListener('click', async () => {
        if (!lastQrUrl) return;
        try {
            const response = await fetch(lastQrUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `qrcode_${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
            showToast('QR Code download started!');
        } catch (e) {
            showToast('Download failed');
        }
    });

    // --- 5. Book Search ---
    const getBookBtn = document.getElementById('get-book-btn');
    const isbnInput = document.getElementById('isbn-input');
    const bookDisplay = document.getElementById('book-display');

    getBookBtn.addEventListener('click', async () => {
        const isbn = isbnInput.value.trim();
        if (!isbn) {
            showToast('Enter an ISBN');
            return;
        }

        const loader = document.getElementById('book-loader');
        const errorMsg = document.getElementById('book-error');
        
        loader.style.display = 'flex';
        errorMsg.style.display = 'none';
        bookDisplay.innerHTML = '';

        try {
            const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`;
            const response = await fetch(url);
            const data = await response.json();
            
            const bookKey = `ISBN:${isbn}`;
            if (data[bookKey]) {
                const book = data[bookKey];
                const authorNames = book.authors ? book.authors.map(a => a.name).join(', ') : 'Unknown Author';
                const coverImg = book.cover ? book.cover.medium : 'https://placehold.co/150x220/1e293b/94a3b8?text=No+Cover';

                bookDisplay.innerHTML = `
                    <div class="book-info" style="animation: slideUp 0.5s ease;">
                        <img src="${coverImg}" class="result-img" style="width: auto; height: 160px; margin-bottom: 12px;" alt="Cover">
                        <p style="font-weight: 700; color: #fff; margin-bottom: 5px;">${book.title}</p>
                        <p style="font-size: 0.8rem; color: var(--text-muted);">By ${authorNames}</p>
                    </div>
                `;
            } else {
                errorMsg.textContent = "Book not found.";
                errorMsg.style.display = 'block';
            }
        } catch (err) {
            errorMsg.textContent = "Request failed.";
            errorMsg.style.display = 'block';
        } finally {
            loader.style.display = 'none';
        }
    });

    // --- 6. Music Search (Local API) ---
    const searchMusicBtn = document.getElementById('search-music-btn');
    const musicInput = document.getElementById('music-input');
    const musicDisplay = document.getElementById('music-display');

    searchMusicBtn.addEventListener('click', async () => {
        const query = musicInput.value.trim();
        if (!query) {
            showToast('Enter song name');
            return;
        }

        const loader = document.getElementById('music-loader');
        const errorMsg = document.getElementById('music-error');
        
        loader.style.display = 'flex';
        errorMsg.style.display = 'none';
        musicDisplay.innerHTML = '';

        const apiEndpoints = [
            `http://127.0.0.1:5100/result/?query=${encodeURIComponent(query)}&lyrics=true`,
            `https://saavnapi-nine.vercel.app/result/?query=${encodeURIComponent(query)}&lyrics=true`
        ];

        let success = false;

        for (const url of apiEndpoints) {
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);

                const response = await fetch(url, { signal: controller.signal });
                clearTimeout(timeoutId);

                if (!response.ok) continue;
                
                const data = await response.json();
                let songData = Array.isArray(data) ? data[0] : (data?.song ? data : null);

                if (songData) {
                    const lyricsHtml = songData.lyrics
                        ? songData.lyrics.replace(/\n/g, '<br>')
                        : '<em>No lyrics available</em>';

                    musicDisplay.innerHTML = `
                        <div class="music-info" style="animation: slideUp 0.5s ease;">
                            <img src="${songData.image}" 
                                 class="result-img" 
                                 style="border-radius: 12px; width: 100px; height: 100px; object-fit: cover; margin: 0 auto 12px; display: block;" 
                                 alt="Album art"
                                 onerror="this.src='https://placehold.co/100x100/1e293b/eb4899?text=🎵'">
                            <p style="font-weight:700; color: #fff; margin-bottom: 2px;">${songData.song}</p>
                            <p style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 8px;">${songData.singers}</p>
                            <div style="max-height: 80px; overflow-y: auto; font-size: 0.75rem; color: var(--text-muted); background: rgba(0,0,0,0.2); border-radius: 8px; padding: 10px; text-align: left; line-height: 1.5;">
                                ${lyricsHtml}
                            </div>
                        </div>
                    `;
                    success = true;
                    break;
                }
            } catch (err) {
                console.warn(`Failed: ${url}`);
            }
        }

        if (!success) {
            errorMsg.innerHTML = "API unreachable.<br><small>Start server in <code>api-server/</code></small>";
            errorMsg.style.display = 'block';
        }
        
        loader.style.display = 'none';
    });
});
