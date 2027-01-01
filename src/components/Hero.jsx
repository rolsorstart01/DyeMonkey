import { Doodle } from './Doodles.jsx';

export default function Hero() {
  return (
    <>
      <section className="hero" id="top">
        <div className="wash-orb" aria-hidden="true" />
        <div className="wash-orb small" aria-hidden="true" />
        <Doodle kind="star" className="d-star1" />
        <Doodle kind="star" className="d-star2" />
        <Doodle kind="heart" className="d-heart1" />
        <Doodle kind="spiral" className="d-spiral1" />
        <Doodle kind="arrow" className="d-arrow1" />
        <div className="hero-inner">
          <span className="eyebrow">Est. 2023 · Handmade in India</span>
          <h1 className="hero-title"><span className="hero-mask"><span className="hero-rise">Dye <span className="tint">Monkey</span></span></span></h1>
          <hr className="dye-line" />
          <p className="hero-tag">Hand-dyed. Heart-made. Planet-kind.</p>
          <p className="hero-copy">
            Each piece is thoughtfully made with a focus on sustainability, reusability and reducing waste — a quiet
            celebration of colour, creativity and conscious living.
          </p>
          <div className="btn-row">
            <a className="btn btn-solid" href="#collection">Explore the Collection</a>
            <a className="btn" href="#story">Meet the Makers</a>
          </div>
        </div>
      </section>
      <div className="credo" aria-hidden="true">
        <span>Sustainable</span><i>·</i><span>Reusable</span><i>·</i><span>Zero-Waste</span><i>·</i>
        <span>Hand-Dyed</span><i>·</i><span>One of a Kind</span>
      </div>
    </>
  );
}
