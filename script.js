(() => {
    const sky = document.querySelector('.sky');
    const starCount = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 18;
    for (let i = 0; i < starCount; i += 1) {
        const star = document.createElement('span');
        star.className = 'shooting-star';
        star.style.setProperty('--top', `${Math.random() * 88}%`);
        star.style.setProperty('--left', `${15 + Math.random() * 100}%`);
        star.style.setProperty('--length', `${65 + Math.random() * 105}px`);
        star.style.setProperty('--duration', `${4 + Math.random() * 8}s`);
        star.style.setProperty('--delay', `${-Math.random() * 12}s`);
        sky.appendChild(star);
    }

    const lightbox = document.getElementById('lightbox');
    const enlarged = document.getElementById('lightbox-image');
    const close = lightbox.querySelector('.close-lightbox');
    const closeBox = () => {
        lightbox.classList.remove('open');
        document.body.classList.remove('modal-open');
        window.setTimeout(() => { if (!lightbox.classList.contains('open')) enlarged.src = ''; }, 260);
    };
    document.querySelectorAll('.photo').forEach((frame) => {
        const open = () => {
            const image = frame.querySelector('img');
            enlarged.src = image.src;
            enlarged.alt = image.alt;
            document.getElementById('lightbox-caption').textContent = image.dataset.caption || 'Cada instante contigo merece quedarse para siempre ♡';
            lightbox.classList.add('open');
            document.body.classList.add('modal-open');
            close.focus();
        };
        frame.addEventListener('click', open);
        frame.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
        });
    });
    close.addEventListener('click', closeBox);
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) closeBox(); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && lightbox.classList.contains('open')) closeBox(); });

    const downloadButton = document.getElementById('download-collage');
    downloadButton.addEventListener('click', async () => {
        const originalText = downloadButton.textContent;
        downloadButton.disabled = true;
        downloadButton.textContent = 'Creando tu collage…';
        try {
            const entries = await Promise.all(Array.from(document.querySelectorAll('.photo img')).map((image) => new Promise((resolve) => {
                const picture = new Image();
                picture.onload = () => resolve({ picture, caption: image.dataset.caption || image.alt });
                picture.onerror = () => resolve(null);
                picture.src = image.src;
            })));
            const photos = entries.filter(Boolean);
            if (!photos.length) throw new Error('No se encontraron fotos disponibles. Revisa que estén en la carpeta fotos.');

            const canvas = document.createElement('canvas');
            canvas.width = 1080;
            canvas.height = 1920;
            const ctx = canvas.getContext('2d');
            const skyGradient = ctx.createLinearGradient(0, 0, 1080, 1920);
            skyGradient.addColorStop(0, '#17182f');
            skyGradient.addColorStop(.55, '#352541');
            skyGradient.addColorStop(1, '#704568');
            ctx.fillStyle = skyGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Estrellas suaves en el cielo del fondo de pantalla.
            for (let i = 0; i < 125; i += 1) {
                const x = Math.random() * canvas.width;
                const y = Math.random() * canvas.height;
                ctx.globalAlpha = .25 + Math.random() * .65;
                ctx.fillStyle = i % 4 === 0 ? '#ffd8ec' : '#fffaf8';
                ctx.beginPath();
                ctx.arc(x, y, .8 + Math.random() * 1.7, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            ctx.textAlign = 'center';
            ctx.fillStyle = '#fff8f5';
            ctx.shadowColor = '#f4c6dc88';
            ctx.shadowBlur = 18;
            ctx.font = '56px "Great Vibes", cursive';
            ctx.fillText('Nuestros recuerdos', 540, 105);
            ctx.shadowBlur = 0;
            ctx.font = '18px Poppins, sans-serif';
            ctx.fillStyle = '#f4dce8';
            ctx.fillText('Momentos que viven en el corazón', 540, 145);

            const cardW = 300;
            const cardH = 282;
            const photoW = 272;
            const photoH = 210;
            const startX = 55;
            const startY = 190;
            const gapX = 30;
            const gapY = 22;
            const drawCrop = (picture, x, y, width, height) => {
                const scale = Math.max(width / picture.width, height / picture.height);
                const sw = width / scale;
                const sh = height / scale;
                const sx = (picture.width - sw) / 2;
                const sy = (picture.height - sh) / 2;
                ctx.drawImage(picture, sx, sy, sw, sh, x, y, width, height);
            };
            photos.forEach(({ picture, caption }, index) => {
                const col = index % 3;
                const row = Math.floor(index / 3);
                const x = startX + col * (cardW + gapX);
                const y = startY + row * (cardH + gapY);
                ctx.save();
                ctx.translate(x + cardW / 2, y + cardH / 2);
                ctx.rotate(((index % 5) - 2) * .012);
                ctx.fillStyle = '#fffdf9';
                ctx.shadowColor = '#09091488';
                ctx.shadowBlur = 16;
                ctx.shadowOffsetY = 7;
                ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
                ctx.shadowColor = 'transparent';
                drawCrop(picture, -photoW / 2, -cardH / 2 + 14, photoW, photoH);
                ctx.fillStyle = '#9a5f70';
                ctx.font = '17px "Playfair Display", serif';
                ctx.textAlign = 'center';
                const cleanCaption = caption.replace(/[✨💗🌙🌷💞☀️📖💖💝♡♥]/gu, '').trim();
                const shortCaption = cleanCaption.length > 34 ? `${cleanCaption.slice(0, 32)}…` : cleanCaption;
                ctx.fillText(shortCaption, 0, cardH / 2 - 22, cardW - 24);
                ctx.restore();
            });

            ctx.textAlign = 'center';
            ctx.fillStyle = '#ffedf4';
            ctx.font = '30px "Great Vibes", cursive';
            ctx.fillText('Con cariño, para siempre ♥', 540, 1850);

            const link = document.createElement('a');
            link.download = 'collage-nuestros-recuerdos.jpg';
            link.href = canvas.toDataURL('image/jpeg', .94);
            link.click();
        } catch (error) {
            window.alert(error.message || 'No se pudo crear el collage.');
        } finally {
            downloadButton.disabled = false;
            downloadButton.textContent = originalText;
        }
    });
})();
