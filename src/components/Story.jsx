import { Doodle } from './Doodles.jsx';

export default function Story() {
  return (
    <section id="story">
      <div className="story-grid">
        <Doodle kind="arrow" className="d-arrow2" />
        <Doodle kind="heart" className="d-heart2" />
        <Doodle kind="star" className="d-star4" />
        <div className="founders-frame">
          <img src="/images/founders.webp" alt="Anusha Madan and Anika Narayan, the young founders of Dye Monkey, smiling in matching hand-dyed spiral tie-dye t-shirts" />
        </div>
        <div className="story-copy">
          <span className="eyebrow">The Maison</span>
          <h2>Two Girls, One Big Splash</h2>
          <hr className="dye-line" />
          <p>Dye Monkey began in 2023, when Anusha Madan and Anika Narayan — both just ten years old — turned their love of colour into something bigger than a craft project.</p>
          <p>What started with a bucket of dye and a lot of curiosity has grown into a brand with a purpose. Every piece is thoughtfully made with a focus on sustainability, reusability and reducing waste — proof that beautiful things need not cost the earth.</p>
          <p>Every Dye Monkey piece reflects their love for colour, creativity and conscious living.</p>
          <div className="founder-names">
            <div className="name-chip"><strong>Anusha Madan</strong><span>Co-founder</span></div>
            <div className="name-chip"><strong>Anika Narayan</strong><span>Co-founder</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
