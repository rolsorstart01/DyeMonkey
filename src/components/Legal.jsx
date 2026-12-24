// Terms, Privacy Policy and Refund & Shipping Policy pages (/terms, /privacy, /refunds).
// These are drafts written for India's DPDP Act 2023 first, with GDPR/CCPA wording where
// it applies. Replace every [placeholder] and have them reviewed before launch.

const UPDATED = '24 Dec 2026';

function Draft() {
  return (
    <p className="legal-draft" role="note">
      Draft for review — not legal advice. Last updated: {UPDATED}.
    </p>
  );
}

function Page({ title, children }) {
  return (
    <section className="legal">
      <div className="legal-inner">
        <Draft />
        <h1>{title}</h1>
        {children}
      </div>
    </section>
  );
}

export function Terms() {
  return (
    <Page title="Terms of Service">
      <p>
        These terms apply when you browse this website or buy from Dye Monkey, run by [Business legal name]
        ("we", "us"), [Registered address], India. By placing an order you agree to them.
      </p>
      <h2>1. Our products</h2>
      <p>
        Every piece is hand-dyed, so colour, pattern and size vary slightly from the photos. These variations are
        part of the product and are not defects.
      </p>
      <h2>2. Orders and prices</h2>
      <p>
        Prices are in Indian Rupees and include applicable taxes unless stated. An order is accepted once payment
        succeeds and we send a confirmation. We may cancel and fully refund an order if an item is out of stock,
        was mispriced, or the order looks fraudulent.
      </p>
      <h2>3. Payment</h2>
      <p>
        Payments are processed by Razorpay. We never see or store your full card, UPI PIN or bank login details.
      </p>
      <h2>4. Shipping, returns and refunds</h2>
      <p>
        See our <a href="/refunds">Refund &amp; Shipping Policy</a>.
      </p>
      <h2>5. Your use of the site</h2>
      <p>
        Do not misuse the site, try to break its security, or use it for anything unlawful. Photos, text and designs
        on this site belong to us and may not be copied for commercial use without permission.
      </p>
      <h2>6. Liability</h2>
      <p>
        To the extent the law allows, our total liability for any order is limited to the amount you paid for it.
        Nothing here limits your rights under the Consumer Protection Act, 2019 or other law that cannot be excluded.
      </p>
      <h2>7. Governing law</h2>
      <p>
        These terms are governed by the laws of India. Courts at [City], India have jurisdiction, subject to any
        consumer forum you are entitled to approach.
      </p>
      <h2>8. Contact and grievances</h2>
      <p>
        Questions or complaints: [Contact email], [Phone]. Grievance officer: [Grievance officer name],
        [Grievance email]. We acknowledge complaints within 48 hours and aim to resolve them within 30 days.
      </p>
      <h2>9. Changes</h2>
      <p>We may update these terms. The date above shows the latest version.</p>
    </Page>
  );
}

export function Privacy() {
  return (
    <Page title="Privacy Policy">
      <p>
        This policy explains what personal data [Business legal name] ("Dye Monkey", "we") collects, why, who we share
        it with and your rights. We act as the data fiduciary (controller) under India's Digital Personal Data
        Protection Act, 2023 ("DPDP Act").
      </p>
      <h2>1. What we collect</h2>
      <ul>
        <li>Order details you give us at checkout: name, email, phone, delivery address, city, state, pincode and any gift note.</li>
        <li>What you ordered, amounts paid, discount codes used, and payment and order reference numbers from Razorpay. We do not receive your card, UPI PIN or bank login.</li>
        <li>Delivery information: courier and tracking numbers.</li>
        <li>Messages you send us by email, Instagram or WhatsApp.</li>
        <li>Basic technical data our hosting provider logs, such as IP address and browser type, for security.</li>
      </ul>
      <h2>2. Why we use it</h2>
      <ul>
        <li>To take payment, make and deliver your order, and send order, shipping and refund updates (performance of your order).</li>
        <li>To handle returns, refunds, complaints and support.</li>
        <li>To keep invoices and records that tax and accounting law requires.</li>
        <li>To prevent fraud and keep the site secure.</li>
      </ul>
      <p>We do not sell your personal data and we do not use it for advertising profiles.</p>
      <h2>3. Who we share it with (sub-processors)</h2>
      <ul>
        <li><strong>Razorpay</strong> (India) — payment processing.</li>
        <li><strong>Supabase</strong> — database that stores orders and customer records.</li>
        <li><strong>Vercel</strong> — website and server hosting.</li>
        <li><strong>Resend</strong> — order and shipping emails, if enabled.</li>
        <li><strong>Shiprocket</strong> and courier partners (for example Delhivery, Blue Dart, DTDC, India Post, Xpressbees, Ekart) — delivery of your parcel.</li>
        <li><strong>Google Fonts</strong> — the site loads fonts from Google, which receives your IP address when a page loads.</li>
        <li><strong>Meta (WhatsApp, Instagram)</strong> — only if you contact us there, or if we message you on WhatsApp about your order.</li>
      </ul>
      <p>
        Some of these providers may store data outside India. We only use providers that protect data under contract,
        and transfers follow any restrictions notified under the DPDP Act. We may also disclose data when the law requires it.
      </p>
      <h2>4. Cookies and local storage</h2>
      <p>
        We do not use advertising or analytics cookies. Your bag is saved in your browser's local storage so it is
        still there when you come back, and the admin area uses a sign-in cookie for staff. Both are strictly
        necessary, so we do not show a cookie banner. You can clear them in your browser settings at any time.
      </p>
      <h2>5. How long we keep it</h2>
      <p>
        Order and invoice records are kept for as long as tax and accounting law requires (generally 6 to 8 years in India),
        then deleted. Abandoned checkouts are deleted after [N] days. Support messages are kept for up to [N] months.
      </p>
      <h2>6. Your rights</h2>
      <p>
        Under the DPDP Act (and, where they apply to you, the GDPR or CCPA/CPRA) you can ask us to: access a summary of
        your data and who we shared it with; correct or update it; erase it where we no longer need to keep it by law;
        withdraw consent you gave; and nominate someone to exercise these rights for you. You can also complain to us
        and, if not satisfied, to the Data Protection Board of India (or your local regulator). Email
        [Contact email] from the address on your order. We reply within 30 days.
      </p>
      <h2>7. Children</h2>
      <p>
        This shop is for adults. If you are under 18, please ask a parent or guardian to place the order. We do not
        knowingly collect data from children without verifiable parental consent, and will delete it if we learn we have.
      </p>
      <h2>8. Security</h2>
      <p>
        Payment secrets and database keys stay on our server, the database blocks public access, and the site uses
        HTTPS. No system is perfectly secure; if a breach affects you, we will tell you and the authorities as the law requires.
      </p>
      <h2>9. Contact and grievance officer</h2>
      <p>
        [Business legal name], [Registered address]. Email: [Contact email]. Grievance officer: [Grievance officer name],
        [Grievance email].
      </p>
    </Page>
  );
}

export function Refunds() {
  return (
    <Page title="Refund & Shipping Policy">
      <h2>Shipping</h2>
      <p>
        We ship within India. Orders are packed by hand and usually dispatched within [N] working days, then take
        [N–N] working days to arrive depending on your pincode. Shipping charges, if any, are shown before you pay.
        You will get a tracking number by email when your order ships, and you can follow it on our{' '}
        <a href="/track">Track Order</a> page.
      </p>
      <h2>Cancellations</h2>
      <p>You can cancel an order before it ships by emailing [Contact email] with your order number. We refund the full amount.</p>
      <h2>Returns and refunds</h2>
      <p>
        If your item arrives damaged or is not what you ordered, email [Contact email] within [N] days of delivery with
        your order number and photos. We will replace it or refund you. Because each piece is hand-dyed, small
        variations in colour and pattern are not a reason for return. [Add whether change-of-mind returns are accepted.]
      </p>
      <p>
        Approved refunds go back to your original payment method through Razorpay and usually reach you within 5–7
        working days.
      </p>
      <h2>Contact</h2>
      <p>[Contact email], [Phone]. Grievance officer: [Grievance officer name], [Grievance email].</p>
    </Page>
  );
}
