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
})();
