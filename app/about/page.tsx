import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mb-6">About Kissan B2B Connect</h1>

        <div className="prose prose-lg max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">Our Mission</h2>
            <p className="text-gray-700 leading-relaxed">
              Kissan B2B Connect is revolutionizing the way fresh produce moves from farm to business in
              India. We&apos;re building a transparent, efficient marketplace that connects vegetable vendors
              (restaurants, hotels, retail shops) directly with farmers and mandi traders.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">What We Do</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              We provide a digital platform that simplifies vegetable procurement for businesses while
              ensuring fair prices and timely payments for suppliers. Our service includes:
            </p>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li>Early morning delivery (5-8 AM) before business hours</li>
              <li>Mandi-linked transparent pricing</li>
              <li>Quality grading (A/B/C) and origin information</li>
              <li>Digital invoicing and order history</li>
              <li>Net-2 credit terms for verified vendors</li>
              <li>WhatsApp & SMS order updates</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">Our Story</h2>
            <p className="text-gray-700 leading-relaxed">
              Founded in Nagpur, Kissan B2B Connect was born from a simple observation: too many
              middlemen were taking profits from the vegetable supply chain, leaving both farmers and
              restaurants with less. We set out to create a platform that eliminates unnecessary
              intermediaries while maintaining quality and reliability.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">Why Nagpur?</h2>
            <p className="text-gray-700 leading-relaxed">
              Nagpur is our Phase 1 city, chosen for its vibrant food and hospitality industry and
              proximity to major agricultural regions. We&apos;re starting here to perfect our service before
              expanding to other cities across India.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-bold text-green-700 mb-4">Our Values</h2>
            <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
              <li><strong>Transparency:</strong> Clear pricing based on real mandi rates</li>
              <li><strong>Reliability:</strong> Guaranteed early morning delivery</li>
              <li><strong>Fairness:</strong> Better prices for both vendors and suppliers</li>
              <li><strong>Simplicity:</strong> Easy-to-use mobile-first platform</li>
              <li><strong>Trust:</strong> Secure payments and verified partners</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-green-700 mb-4">Join Us</h2>
            <p className="text-gray-700 leading-relaxed mb-6">
              Whether you&apos;re a restaurant looking for reliable fresh produce or a farmer seeking
              predictable demand, Kissan B2B Connect is here to serve you. Join our growing network
              and experience the future of B2B vegetable trading.
            </p>
            <div className="flex gap-4">
              <Link href="/login?register=vendor">
                <Button className="bg-green-600 hover:bg-green-700">Sign up as Vendor</Button>
              </Link>
              <Link href="/login?register=supplier">
                <Button variant="outline" className="border-green-600 text-green-700 hover:bg-green-50">
                  Sign up as Supplier
                </Button>
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
