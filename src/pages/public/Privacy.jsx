import Reveal from '../../components/ui/Reveal'
import { useData } from '../../context/DataContext'

export default function Privacy() {
  const { settings } = useData()

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Legal</span>
          <h1>Privacy policy</h1>
          <p>How {settings.businessName} collects and uses your information.</p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 80, maxWidth: 800 }}>
        <Reveal className="card card-pad legal-page">
          <h3>Information we collect</h3>
          <p>When you request a booking we collect your name, phone number, email address (optional), pick-up location, rental dates, and any notes you choose to share. We also keep the booking reference we give you.</p>

          <h3>How we use it</h3>
          <p>We use your details only to manage your rental — confirming bookings, contacting you about your reservation, and arranging pick-up or delivery. We do not sell or share your information with third parties for marketing.</p>

          <h3>Payments</h3>
          <p>Online payments are processed securely by Stripe. We never see or store your card details on this website.</p>

          <h3>Data storage</h3>
          <p>Booking records are stored in our secure database. You can ask us to view, correct, or delete your information at any time by contacting us.</p>

          <h3>Website storage</h3>
          <p>This site uses your browser's local storage to remember preferences like your theme and recent booking lookups. We do not use tracking cookies.</p>

          <h3>Contact</h3>
          <p>Questions about this policy? Reach us at <a href={`mailto:${settings.email}`}>{settings.email}</a> or {settings.phone}.</p>
        </Reveal>
      </section>
    </>
  )
}
