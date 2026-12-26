// Scroll cue: five dots that light one after the other, downward, at the bottom of the side margin.
// Desktop only (over 1000px), only on pages that scroll, gone after 40px of scrolling. It keeps off pictures:
// right margin first, left if a picture is there, not shown if both are taken.
(function () {
    var css = document.createElement('style');
    css.textContent =
        '.cue { position: fixed; bottom: 2rem; right: 10px; z-index: 50; display: none; flex-direction: column;' +
        'align-items: center; gap: 9px; margin: 0; padding: 4px 8px; border: 0; background: none; color: inherit;' +
        'cursor: pointer; transition: opacity 0.3s ease, visibility 0s; }' +
        '.cue.left { right: auto; left: 10px; }' +
        '.cue i { display: block; width: 4px; height: 4px; border-radius: 50%; background: currentColor;' +
        'animation: cue 1.6s infinite backwards; }' +
        '.cue i:nth-child(2) { animation-delay: 0.15s; }' +
        '.cue i:nth-child(3) { animation-delay: 0.3s; }' +
        '.cue i:nth-child(4) { animation-delay: 0.45s; }' +
        '.cue i:nth-child(5) { animation-delay: 0.6s; }' +
        '.cue:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }' +
        '.cue.gone { opacity: 0; visibility: hidden; transition: opacity 0.3s ease, visibility 0s linear 0.3s; }' +
        '@keyframes cue { 0%, 100% { opacity: 0.15; } 40% { opacity: 1; } }' +
        '@media (min-width: 1001px) { .cue.on { display: flex; } }' +
        '@media (prefers-reduced-motion: reduce) { .cue i { animation: none; } }';
    document.head.appendChild(css);

    var cue = document.createElement('button');
    cue.type = 'button';
    cue.className = 'cue';
    cue.setAttribute('aria-label', 'Scroll down');
    cue.innerHTML = '<i aria-hidden="true"></i>'.repeat(5);
    document.body.appendChild(cue);

    // does the marker's spot, plus a little air, touch a picture on the first screen?
    function hits() {
        var c = cue.getBoundingClientRect(), y = window.scrollY, air = 2;
        return Array.prototype.some.call(document.querySelectorAll('img, video, iframe'), function (el) {
            var r = el.getBoundingClientRect();
            return r.width && r.height && r.left < c.right + air && r.right > c.left - air &&
                r.top + y < c.bottom + air && r.bottom + y > c.top - air;
        });
    }

    function place() {
        cue.classList.remove('left');
        var scrolls = document.documentElement.scrollHeight - window.innerHeight > 120;
        cue.classList.toggle('on', scrolls);
        if (!scrolls || !hits()) return;
        cue.classList.add('left');
        if (hits()) cue.classList.remove('on');
    }

    function gone() { cue.classList.toggle('gone', window.scrollY > 40); }

    cue.addEventListener('click', function () {
        var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollBy({ top: window.innerHeight * 0.8, behavior: calm ? 'auto' : 'smooth' });
    });
    addEventListener('scroll', gone, { passive: true });
    addEventListener('resize', place);
    addEventListener('load', place);
    // galleries grow as their pictures land
    if (window.ResizeObserver) new ResizeObserver(place).observe(document.body);
    place();
    gone();
})();
