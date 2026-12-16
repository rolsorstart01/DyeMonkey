import { useCart } from '../cart.jsx';

export default function Header() {
  const { count, setOpen } = useCart();
  return (
    <header className="masthead">
      <div className="mast-top">
        <a className="wordmark" href="/#top">Dye Monkey</a>
        <button className="bag-btn" onClick={() => setOpen(true)} aria-label={`Open bag, ${count} items`}>
          Bag <span className="bag-count">{count}</span>
        </button>
      </div>
      <nav className="mast-nav" aria-label="Main">
        <a href="/#collection">The Collection</a>
        <a href="/#story">The Maison</a>
        <a href="/#values">Our Ethos</a>
        <a href="/track">Track Order</a>
        <a href="https://www.instagram.com/dye_monkey" target="_blank" rel="noopener">Instagram</a>
      </nav>
    </header>
  );
}
