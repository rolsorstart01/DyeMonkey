const W = { filter: 'url(#wobble)' };
const C = { filter: 'url(#crayon)' };

export default function Values() {
  return (
    <section id="values">
      <div className="wrap">
        <div className="sec-head">
          <span className="eyebrow">Our Ethos</span>
          <h2>Made With a Conscience</h2>
          <hr className="dye-line" />
          <p className="lede">Three promises behind every spiral, splash and stripe.</p>
        </div>
        <div className="values-grid">
          <div className="value">
            <svg className="vicon" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="47" r="34" fill="#A3CFDA" opacity=".75" {...C} />
              <circle cx="50" cy="47" r="27" fill="#BADDE6" opacity=".8" {...C} />
              <circle cx="48" cy="49" r="15" fill="#fff" stroke="#2E2A26" strokeWidth="2.2" {...W} />
              <path d="M35 44 C43 40 55 40 61 46 M34 51 C42 47 56 47 62 52 M36 57 C44 54 54 54 60 58" fill="none" stroke="#2E2A26" strokeWidth="1.8" strokeLinecap="round" {...W} />
              <path d="M28 68 L70 28" stroke="#2E2A26" strokeWidth="2.4" strokeLinecap="round" {...W} />
              <path d="M70 28 C74 25 76 27 74 31 C72 34 69 33 70 28 Z" fill="#fff" stroke="#2E2A26" strokeWidth="2" {...W} />
            </svg>
            <h3>Natural Fibers</h3><p>Honest cottons and yarns, chosen to be kind to skin and soil alike.</p>
          </div>
          <div className="value">
            <svg className="vicon" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="47" r="34" fill="#EBD9A2" opacity=".8" {...C} />
              <circle cx="50" cy="47" r="27" fill="#F3E6BC" opacity=".85" {...C} />
              <path d="M30 56 C30 38 70 38 70 56 M36 56 C36 44 64 44 64 56 M42 56 C42 49 58 49 58 56" fill="none" stroke="#2E2A26" strokeWidth="2.2" strokeLinecap="round" {...W} />
              <path d="M24 58 C20 55 22 50 27 51 C27 47 33 46 35 50 C39 49 41 54 37 57 C33 60 27 61 24 58 Z" fill="#fff" stroke="#2E2A26" strokeWidth="2" {...W} />
              <path d="M64 58 C61 54 64 49 69 51 C70 47 76 47 77 51 C81 51 82 57 78 59 C73 61 67 61 64 58 Z" fill="#fff" stroke="#2E2A26" strokeWidth="2" {...W} />
            </svg>
            <h3>Natural Colours</h3><p>Dyes drawn from gentle palettes — every rainbow made responsibly.</p>
          </div>
          <div className="value">
            <svg className="vicon" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="47" r="34" fill="#E08A8A" opacity=".8" {...C} />
              <circle cx="50" cy="47" r="27" fill="#E9A6A6" opacity=".85" {...C} />
              <path d="M50 66 C30 52 27 40 35 33 C41 28 48 32 50 38 C52 32 59 28 65 33 C73 40 70 52 50 66 Z" fill="#fff" stroke="#2E2A26" strokeWidth="2.2" {...W} />
              <path d="M38 38 C42 35 46 36 47 40 C45 44 40 44 38 38 Z M54 43 C58 40 63 42 63 46 C60 50 55 48 54 43 Z M46 52 C49 51 51 53 50 56 C47 57 45 55 46 52 Z" fill="#2E2A26" opacity=".85" {...W} />
            </svg>
            <h3>Zero Waste</h3><p>Scraps become tassels, toys and trims — nothing beautiful is thrown away.</p>
          </div>
          <div className="value">
            <svg className="vicon" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="47" r="34" fill="#F0B8C8" opacity=".8" {...C} />
              <circle cx="50" cy="47" r="27" fill="#F5CBD7" opacity=".85" {...W} />
              <rect x="36" y="42" width="28" height="24" rx="2" fill="#fff" stroke="#2E2A26" strokeWidth="2.2" {...W} />
              <path d="M36 42 L30 36 M64 42 L70 36" stroke="#2E2A26" strokeWidth="2.2" strokeLinecap="round" {...W} />
              <circle cx="45" cy="52" r="1.6" fill="#2E2A26" /><circle cx="55" cy="52" r="1.6" fill="#2E2A26" />
              <path d="M44 58 C47 61 53 61 56 58" fill="none" stroke="#2E2A26" strokeWidth="2" strokeLinecap="round" {...W} />
              <path d="M50 42 C46 38 54 36 50 32 C46 28 54 26 51 22" fill="none" stroke="#2E2A26" strokeWidth="2" strokeLinecap="round" {...W} />
              <path d="M51 22 C48 18 52 15 54 18 C57 15 60 18 57 21 C60 23 57 26 54 24 C52 27 49 25 51 22 Z" fill="#fff" stroke="#2E2A26" strokeWidth="1.8" {...W} />
            </svg>
            <h3>Biodegradable Packaging</h3><p>Wrapped to return to the earth — packaging that disappears politely.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
