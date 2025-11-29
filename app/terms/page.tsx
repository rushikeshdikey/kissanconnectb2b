import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mb-6">Terms of Service</h1>
        <p className="text-gray-600 mb-8">Last updated: January 2025</p>

        <div className="prose prose-lg max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">1. Acceptance of Terms</h2>
            <p className="text-gray-700 leading-relaxed">
              By accessing and using Kissan B2B Connect (&quot;the Platform&quot;), you accept and agree to be
              bound by the terms and provision of this agreement. If you do not agree to abide by the
              above, please do not use this service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">2. User Accounts</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              To use our platform, you must:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Be at least 18 years of age</li>
              <li>Provide accurate and complete registration information</li>
              <li>Maintain the security of your password and account</li>
              <li>Notify us immediately of any unauthorized use of your account</li>
              <li>Accept responsibility for all activities that occur under your account</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">3. For Vendors (Buyers)</h2>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">3.1 Ordering</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
              <li>Orders must be placed before the cutoff time for next-day delivery</li>
              <li>Prices are subject to change based on real-time mandi rates</li>
              <li>Minimum order values may apply</li>
              <li>Delivery times are estimated and not guaranteed</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3">3.2 Payment Terms</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
              <li>Payment can be made via UPI, credit/debit cards, or net banking</li>
              <li>Net-2 credit is available for verified vendors only</li>
              <li>Credit payments must be settled within 2 days of delivery</li>
              <li>Late payments may result in suspension of credit privileges</li>
              <li>All transactions are processed through Razorpay</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3">3.3 Quality and Returns</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>All produce is graded (A/B/C) based on quality standards</li>
              <li>Quality issues must be reported within 2 hours of delivery</li>
              <li>Refunds or replacements are subject to verification</li>
              <li>Fresh produce cannot be returned after acceptance</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">4. For Suppliers</h2>
            <h3 className="text-xl font-semibold text-gray-800 mb-3">4.1 Product Listing</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
              <li>Products must meet quality standards and accurate descriptions</li>
              <li>Pricing must be competitive and reflect real market rates</li>
              <li>Origin information must be accurate</li>
              <li>Stock availability must be updated regularly</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3">4.2 Fulfillment</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4 mb-4">
              <li>Orders must be delivered between 5-8 AM as scheduled</li>
              <li>Produce must match the quality grade specified</li>
              <li>Proper packaging and handling is required</li>
              <li>Delivery delays must be communicated immediately</li>
            </ul>

            <h3 className="text-xl font-semibold text-gray-800 mb-3">4.3 Commission</h3>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Platform charges 5-8% commission per transaction</li>
              <li>Commission covers logistics, quality checks, and platform maintenance</li>
              <li>Payouts are processed within the agreed timeframe</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">5. Prohibited Activities</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Users must not:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Use the platform for any illegal purpose</li>
              <li>Violate any laws in your jurisdiction</li>
              <li>Infringe on intellectual property rights</li>
              <li>Transmit any harmful code or malware</li>
              <li>Attempt to gain unauthorized access to the platform</li>
              <li>Engage in price manipulation or fraud</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">6. Limitation of Liability</h2>
            <p className="text-gray-700 leading-relaxed">
              Kissan B2B Connect acts as a marketplace platform connecting vendors and suppliers. We are
              not responsible for the quality of products, delivery delays beyond our control, or disputes
              between users. Our liability is limited to the transaction value.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">7. Termination</h2>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to terminate or suspend access to our platform immediately, without
              prior notice, for conduct that we believe violates these Terms of Service or is harmful to
              other users, us, or third parties, or for any other reason.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">8. Changes to Terms</h2>
            <p className="text-gray-700 leading-relaxed">
              We reserve the right to modify these terms at any time. Changes will be effective immediately
              upon posting to the website. Continued use of the platform after changes constitutes
              acceptance of the modified terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-green-700 mb-4">9. Contact Us</h2>
            <p className="text-gray-700 leading-relaxed">
              If you have any questions about these Terms of Service, please contact us at:
              <br />
              <strong>Phone:</strong> +91 98765 43210
              <br />
              <strong>Operating Hours:</strong> 5 AM to 10 PM daily
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
