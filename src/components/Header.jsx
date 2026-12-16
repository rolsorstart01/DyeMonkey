import { useEffect, useRef, useState } from 'react';
import { useCart } from '../cart.jsx';

const LINKS = [
  ['/#collection', 'The Collection'],
  ['/#story', 'The Maison'],
  ['/#values', 'Our Ethos'],
  ['/track', 'Track Order'],
];
const IG = 'https://www.instagram.com/dye_monkey';

export default function Header() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const burgerRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    if (!menu) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') { setMenu(false); burgerRef.current?.focus(); }
      // keep keyboard focus inside the open menu
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll('a,button');
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    const onResize = () => window.innerWidth > 880 && setMenu(false);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector('a')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = '';
    };
  }, [menu]);

  const openBag = () => { setMenu(false); setOpen(true); };

  return (
    <>
      <header className="masthead">
        <div className="mast-top">
          <button
            ref={burgerRef}
            className={`burger ${menu ? 'is-open' : ''}`}
            onClick={() => setMenu(!menu)}
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            aria-controls="mobile-menu"
          >
            <span /><span /><span />
          </button>
          <a className="wordmark" href="/#top">Dye Monkey</a>
          <button className="bag-btn" onClick={openBag} aria-label={`Open bag, ${count} items`}>
            <span className="bag-word">Bag</span> <span className="bag-count">{count}</span>
          </button>
        </div>
        <nav className="mast-nav" aria-label="Main">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          <a href={IG} target="_blank" rel="noopener">Instagram</a>
        </nav>
      </header>

      <div className={`scrim mscrim ${menu ? 'show' : ''}`} onClick={() => setMenu(false)} aria-hidden="true" />
      <nav
        id="mobile-menu"
        ref={panelRef}
        className={`mnav ${menu ? 'open' : ''}`}
        aria-label="Menu"
        aria-hidden={!menu}
        inert={menu ? undefined : ''}
      >
        <div className="mnav-head">
          <span className="eyebrow">Menu</span>
          <button className="drawer-x" onClick={() => { setMenu(false); burgerRef.current?.focus(); }} aria-label="Close menu">×</button>
        </div>
        <ul className="mnav-links">
          {LINKS.map(([href, label]) => (
            <li key={href}><a href={href} onClick={() => setMenu(false)}>{label}</a></li>
          ))}
          <li><button onClick={openBag}>Your Bag <span className="bag-count">{count}</span></button></li>
        </ul>
        <div className="mnav-foot">
          <hr className="dye-line" />
          <p className="lede">Hand-dyed. Heart-made. Planet-kind.</p>
          <a className="btn" href={IG} target="_blank" rel="noopener">Follow on Instagram</a>
        </div>
      </nav>
    </>
  );
}
