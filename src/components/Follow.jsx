import { Doodle } from './Doodles.jsx';

export function Follow() {
  return (
    <section id="follow">
      <Doodle kind="heart" className="d-heart3" />
      <Doodle kind="spiral" className="d-spiral2" />
      <Doodle kind="star" className="d-star5" />
      <div className="wrap">
        <span className="eyebrow">Say Hello</span>
        <h2>Follow the Colour</h2>
        <hr className="dye-line" />
        <p>New pieces, fresh dyes and behind-the-scenes splashes — all on Instagram.</p>
        <a className="btn" href="https://www.instagram.com/dye_monkey" target="_blank" rel="noopener">Follow @DYE_MONKEY</a>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer>
      <hr className="dye-line" />
      <div className="rows">
        <span>© {new Date().getFullYear()} Dye Monkey · Hand-dyed with love by Anusha &amp; Anika</span>
        <span>Instagram — <a href="https://www.instagram.com/dye_monkey" target="_blank" rel="noopener">@DYE_MONKEY</a></span>
        <span className="legal-links">
          <a href="/terms">Terms</a> · <a href="/privacy">Privacy</a> · <a href="/refunds">Refunds &amp; Shipping</a> · <a href="/track">Track order</a>
        </span>
      </div>
    </footer>
  );
}
