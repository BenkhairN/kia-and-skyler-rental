import Reveal from '../../components/ui/Reveal'
import { useData } from '../../context/DataContext'

export default function Terms() {
  const { settings } = useData()

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Legal</span>
          <h1>Terms of service</h1>
          <p>The terms that apply when you rent a vehicle from {settings.businessName}.</p>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 80, maxWidth: 800 }}>
        <Reveal className="card card-pad legal-page">
          <h3>Bookings</h3>
          <p>Submitting a booking request does not guarantee a reservation. Your booking is confirmed only after we contact you by phone, email, or WhatsApp. Prices shown are quotes based on the dates and vehicle you select.</p>

          <h3>Payment and deposit</h3>
          <p>Rental rates start at ${settings.dailyRate} per day. A refundable security deposit of ${settings.deposit} is required and is returned when the vehicle comes back in the condition it left.</p>

          <h3>Driver requirements</h3>
          <p>Drivers must be {settings.minAge} years or older and hold a valid driver's license. Only drivers listed on the rental agreement may operate the vehicle.</p>

          <h3>Use of the vehicle</h3>
          <p>Vehicles must be driven on Grand Bahama Island unless we agree otherwise in writing. The renter is responsible for fuel, traffic violations, and damage caused during the rental period.</p>

          <h3>Cancellations</h3>
          <p>You may cancel a confirmed booking by contacting us. Contact us as early as possible so we can offer the vehicle to other customers.</p>

          <h3>Contact</h3>
          <p>Questions about these terms? Reach us at <a href={`mailto:${settings.email}`}>{settings.email}</a> or {settings.phone}.</p>
        </Reveal>
      </section>
    </>
  )
}
