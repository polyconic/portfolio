// Scroll cue: five dots that light one after the other, downward, at the bottom of the side margin.
// Desktop only (over 1000px), only on pages that scroll, gone after 40px of scrolling. It keeps off pictures:
// right margin first, left if a picture is there, not shown if both are taken.
// With data-fill on the script tag (Digital, Analog, Design) the dots stay: they pulse at the top, then fill in
// one by one as you move down the page. At the very bottom a click goes back to the top.
(function () {
    var fill = document.currentScript.hasAttribute('data-fill');
    var css = document.createElement('style');
    css.textContent =
        '.cue { position: fixed; bottom: 2rem; right: 10px; z-index: 50; display: none; flex-direction: column;' +
        'align-items: center; gap: 9px; margin: 0; padding: 4px 8px; border: 0; background: none; color: inherit;' +
        'cursor: pointer; transition: opacity 0.3s ease, visibility 0s; }' +
        '.cue.left { right: auto; left: 10px; }' +
        '.cue i { display: block; width: 4px; height: 4px; border-radius: 50%; background: currentColor;' +
        'animation: cue 2.4s infinite backwards; }' +
        '.cue i:nth-child(2) { animation-delay: 0.22s; }' +
        '.cue i:nth-child(3) { animation-delay: 0.44s; }' +
        '.cue i:nth-child(4) { animation-delay: 0.66s; }' +
        '.cue i:nth-child(5) { animation-delay: 0.88s; }' +
        '.cue:focus-visible { outline: 1px solid currentColor; outline-offset: 2px; }' +
        '.cue.gone { opacity: 0; visibility: hidden; transition: opacity 0.3s ease, visibility 0s linear 0.3s; }' +
        '.cue.moved i { animation: none; opacity: calc(0.2 + 0.8 * var(--on, 0)); transition: opacity 0.4s ease; }' +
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

    function left() { return document.documentElement.scrollHeight - window.innerHeight - window.scrollY; }

    function gone() {
        var moved = window.scrollY > 40;
        if (!fill) { cue.classList.toggle('gone', moved); return; }
        cue.classList.toggle('moved', moved);
        // the first dot is lit as soon as you move, the last one is full at the end of the page
        var end = left() < 2, p = end ? 1 : window.scrollY / (window.scrollY + left());
        Array.prototype.forEach.call(cue.children, function (dot, i) {
            dot.style.setProperty('--on', Math.max(0, Math.min(1, p * 4 - i + 1)).toFixed(3));
        });
        cue.setAttribute('aria-label', end ? 'Back to top' : 'Scroll down');
    }

    cue.addEventListener('click', function () {
        var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        var to = fill && left() < 2 ? 0 : window.scrollY + window.innerHeight * 0.8;
        window.scrollTo({ top: to, behavior: calm ? 'auto' : 'smooth' });
    });
    addEventListener('scroll', gone, { passive: true });
    addEventListener('resize', function () { place(); gone(); });
    addEventListener('load', place);
    // galleries grow as their pictures land
    if (window.ResizeObserver) new ResizeObserver(function () { place(); gone(); }).observe(document.body);
    place();
    gone();
})();
