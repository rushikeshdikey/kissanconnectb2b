import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Phone, MessageCircle, MapPin, Clock } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <Link href="/">
          <Button variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <h1 className="text-4xl font-bold text-gray-900 mb-6">Contact Us</h1>
        <p className="text-xl text-gray-600 mb-12">
          We&apos;re here to help! Reach out to us through any of the channels below.
        </p>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Phone Contact */}
          <Card className="border-2 border-green-200 hover:border-green-400 transition-colors">
            <CardContent className="p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-green-100 p-4 rounded-full">
                  <Phone className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Phone Support</h3>
                  <p className="text-gray-600">Call us directly</p>
                </div>
              </div>
              <a
                href="tel:+917775879463"
                className="text-2xl font-bold text-green-600 hover:text-green-700"
              >
                +91 77758 79463
              </a>
              <p className="text-gray-600 mt-2">Available 5 AM - 10 PM daily</p>
            </CardContent>
          </Card>

          {/* WhatsApp Contact */}
          <Card className="border-2 border-green-200 hover:border-green-400 transition-colors">
            <CardContent className="p-8">
              <div className="flex items-center gap-4 mb-4">
                <div className="bg-green-100 p-4 rounded-full">
                  <MessageCircle className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">WhatsApp</h3>
                  <p className="text-gray-600">Chat with us</p>
                </div>
              </div>
              <a
                href="https://wa.me/917775879463"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block"
              >
                <Button className="bg-green-600 hover:bg-green-700">
                  <MessageCircle className="mr-2 h-5 w-5" />
                  Open WhatsApp
                </Button>
              </a>
              <p className="text-gray-600 mt-4">Get instant responses on WhatsApp</p>
            </CardContent>
          </Card>
        </div>

        {/* Operating Hours */}
        <Card className="border-2 border-green-200 mb-12">
          <CardContent className="p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-green-100 p-4 rounded-full">
                <Clock className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Operating Hours</h3>
                <p className="text-gray-600">We&apos;re here to serve you</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-lg text-gray-800 mb-3">Customer Support</h4>
                <div className="space-y-2 text-gray-700">
                  <p>Monday - Sunday: 5:00 AM - 10:00 PM</p>
                  <p className="text-sm text-gray-600">Available for order support, queries, and issues</p>
                </div>
              </div>
              <div>
                <h4 className="font-bold text-lg text-gray-800 mb-3">Delivery Hours</h4>
                <div className="space-y-2 text-gray-700">
                  <p>Monday - Sunday: 5:00 AM - 8:00 AM</p>
                  <p className="text-sm text-gray-600">Fresh produce delivered before business hours</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location */}
        <Card className="border-2 border-green-200 mb-12">
          <CardContent className="p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-green-100 p-4 rounded-full">
                <MapPin className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">Our Location</h3>
                <p className="text-gray-600">Currently serving Nagpur</p>
              </div>
            </div>

            <div className="space-y-4 text-gray-700">
              <p className="text-lg">
                <strong>Service Area:</strong> Nagpur, Maharashtra, India
              </p>
              <p className="text-gray-600">
                We&apos;re proudly serving the Nagpur region with plans to expand to other cities soon.
                Stay tuned for updates!
              </p>
            </div>
          </CardContent>
        </Card>

        {/* FAQs and Support */}
        <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white">
          <CardContent className="p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Need Quick Answers?</h3>
            <p className="text-gray-700 mb-6">
              Check out our FAQs section on the home page for answers to common questions about
              ordering, delivery, payment, and more.
            </p>
            <Link href="/#faqs">
              <Button variant="outline" className="border-green-600 text-green-700 hover:bg-green-50">
                View FAQs
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Business Inquiries */}
        <div className="mt-12 p-8 bg-white rounded-xl border-2 border-green-200">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Business Inquiries & Partnerships</h3>
          <p className="text-gray-700 mb-4">
            For business partnerships, bulk orders, or enterprise solutions, please contact us at:
          </p>
          <div className="space-y-2">
            <p className="text-lg">
              <Phone className="inline h-5 w-5 text-green-600 mr-2" />
              <strong>Phone:</strong>{" "}
              <a href="tel:+917775879463" className="text-green-600 hover:text-green-700">
                +91 77758 79463
              </a>
            </p>
            <p className="text-gray-600">Our team will get back to you within 24 hours.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
