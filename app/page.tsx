"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  ShoppingCart,
  Phone,
  Store,
  CheckCircle2,
  Clock,
  TrendingUp,
  Shield,
  FileText,
  Users,
  CreditCard,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Globe,
} from "lucide-react";

type Language = "en" | "hi" | "mr";

export default function HomePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [lang, setLang] = useState<Language>("en");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [activeTab, setActiveTab] = useState<"vendor" | "supplier">("vendor");

  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      if (session.user.role === "ADMIN") {
        router.push("/admin/dashboard");
        return;
      }
      if (session.user.role === "VENDOR" && session.user.hasVendorProfile) {
        router.push("/products");
        return;
      }
      if (session.user.role === "SUPPLIER" && session.user.hasSupplierProfile) {
        router.push("/supplier/dashboard");
        return;
      }
      if (!session.user.hasVendorProfile && !session.user.hasSupplierProfile) {
        router.push("/register");
        return;
      }
    }
  }, [status, session, router]);

  const t = {
    // Navigation
    nav: {
      howItWorks: {
        en: "How it Works",
        hi: "यह कैसे काम करता है",
        mr: "हे कसे काम करते",
      },
      forVendors: {
        en: "For Vendors",
        hi: "विक्रेताओं के लिए",
        mr: "विक्रेत्यांसाठी",
      },
      forSuppliers: {
        en: "For Suppliers",
        hi: "आपूर्तिकर्ताओं के लिए",
        mr: "पुरवठादारांसाठी",
      },
      pricing: {
        en: "Pricing",
        hi: "मूल्य निर्धारण",
        mr: "किंमत",
      },
      faqs: {
        en: "FAQs",
        hi: "सामान्य प्रश्न",
        mr: "सामान्य प्रश्न",
      },
      login: {
        en: "Login",
        hi: "लॉगिन",
        mr: "लॉगिन",
      },
      getAccess: {
        en: "Get Early Access",
        hi: "शीघ्र पहुंच प्राप्त करें",
        mr: "लवकर प्रवेश मिळवा",
      },
    },
    // Hero Section
    hero: {
      badge: {
        en: "🚀 Now Live in Nagpur",
        hi: "🚀 अब नागपुर में उपलब्ध",
        mr: "🚀 आता नागपूरमध्ये उपलब्ध",
      },
      headline: {
        en: "Fresh Mandi to Kitchen – By 8 AM, Every Day",
        hi: "ताज़ी सब्ज़ियाँ मंडी से किचन तक – हर सुबह 8 बजे तक",
        mr: "ताजी भाजी मंडीपासून किचनपर्यंत – दररोज सकाळी 8 वाजेपर्यंत",
      },
      subheadline: {
        en: "India's first B2B vegetable marketplace connecting restaurants, hotels & shops directly with farmers & mandi traders",
        hi: "भारत का पहला B2B सब्जी बाजार जो रेस्टोरेंट, होटल और दुकानों को सीधे किसानों और मंडी व्यापारियों से जोड़ता है",
        mr: "भारतातील पहिला B2B भाजी बाजार जो रेस्टॉरंट, हॉटेल आणि दुकाने थेट शेतकरी आणि मंडई व्यापार्‍यांशी जोडतो",
      },
      vendorCTA: {
        en: "Sign up as Vendor",
        hi: "विक्रेता के रूप में साइन अप करें",
        mr: "विक्रेता म्हणून साइन अप करा",
      },
      supplierCTA: {
        en: "Sign up as Supplier",
        hi: "आपूर्तिकर्ता के रूप में साइन अप करें",
        mr: "पुरवठादार म्हणून साइन अप करा",
      },
      seeHow: {
        en: "See how it works",
        hi: "देखें यह कैसे काम करता है",
        mr: "हे कसे काम करते ते पहा",
      },
      trust1: {
        en: "Early access in Nagpur",
        hi: "नागपुर में शीघ्र पहुंच",
        mr: "नागपूरमध्ये लवकर प्रवेश",
      },
      trust2: {
        en: "Secure Razorpay payments",
        hi: "सुरक्षित Razorpay भुगतान",
        mr: "सुरक्षित Razorpay पेमेंट",
      },
      trust3: {
        en: "Net-2 credit for verified vendors",
        hi: "सत्यापित विक्रेताओं के लिए Net-2 क्रेडिट",
        mr: "सत्यापित विक्रेत्यांसाठी Net-2 क्रेडिट",
      },
    },
    // Problem-Solution
    problemSolution: {
      title: {
        en: "Why Kissan B2B Connect?",
        hi: "किसान B2B Connect क्यों?",
        mr: "किसान B2B Connect का?",
      },
      problemsTitle: {
        en: "Traditional Problems",
        hi: "पारंपरिक समस्याएं",
        mr: "पारंपारिक समस्या",
      },
      solutionsTitle: {
        en: "Our Solutions",
        hi: "हमारे समाधान",
        mr: "आमचे समाधान",
      },
      problem1: {
        en: "Wasting early mornings calling multiple suppliers",
        hi: "सुबह-सुबह कई आपूर्तिकर्ताओं को कॉल करने में समय बर्बाद",
        mr: "सकाळी अनेक पुरवठादारांना कॉल करण्यात वेळ वाया",
      },
      problem2: {
        en: "Unpredictable prices and quality",
        hi: "अनिश्चित कीमतें और गुणवत्ता",
        mr: "अनिश्चित किंमती आणि गुणवत्ता",
      },
      problem3: {
        en: "No proper bills or order history",
        hi: "कोई उचित बिल या ऑर्डर इतिहास नहीं",
        mr: "योग्य बिले किंवा ऑर्डर इतिहास नाही",
      },
      problem4: {
        en: "Cash-only, zero credit structure",
        hi: "केवल नकद, शून्य क्रेडिट संरचना",
        mr: "फक्त रोख, शून्य क्रेडिट संरचना",
      },
      solution1: {
        en: "One app for all daily veggie needs",
        hi: "सभी दैनिक सब्जी की जरूरतों के लिए एक ऐप",
        mr: "सर्व दैनंदिन भाजीच्या गरजांसाठी एक अॅप",
      },
      solution2: {
        en: "Mandi-linked pricing, quality grading (A/B/C)",
        hi: "मंडी-लिंक्ड मूल्य निर्धारण, गुणवत्ता ग्रेडिंग (A/B/C)",
        mr: "मंडई-लिंक्ड किंमत, गुणवत्ता ग्रेडिंग (A/B/C)",
      },
      solution3: {
        en: "Digital invoices & complete order history",
        hi: "डिजिटल चालान और पूर्ण ऑर्डर इतिहास",
        mr: "डिजिटल बिले आणि संपूर्ण ऑर्डर इतिहास",
      },
      solution4: {
        en: "Net-2 credit for verified partners",
        hi: "सत्यापित भागीदारों के लिए Net-2 क्रेडिट",
        mr: "सत्यापित भागीदारांसाठी Net-2 क्रेडिट",
      },
    },
    // How It Works
    howItWorks: {
      title: {
        en: "How It Works",
        hi: "यह कैसे काम करता है",
        mr: "हे कसे काम करते",
      },
      subtitle: {
        en: "Simple 4-step process for seamless ordering",
        hi: "सहज ऑर्डरिंग के लिए सरल 4-चरण प्रक्रिया",
        mr: "सहज ऑर्डरिंगसाठी साधी 4-चरण प्रक्रिया",
      },
      forVendorsTab: {
        en: "For Vendors",
        hi: "विक्रेताओं के लिए",
        mr: "विक्रेत्यांसाठी",
      },
      forSuppliersTab: {
        en: "For Suppliers",
        hi: "आपूर्तिकर्ताओं के लिए",
        mr: "पुरवठादारांसाठी",
      },
      vendorStep1Title: {
        en: "Browse Fresh Produce",
        hi: "ताजा उत्पाद ब्राउज़ करें",
        mr: "ताजी उत्पादने ब्राउझ करा",
      },
      vendorStep1Desc: {
        en: "Explore vegetables, fruits, leafy greens with real-time pricing",
        hi: "वास्तविक समय मूल्य निर्धारण के साथ सब्जियां, फल, हरी पत्तेदार सब्जियां देखें",
        mr: "रिअल-टाइम किंमतीसह भाज्या, फळे, पालेभाज्या एक्सप्लोर करा",
      },
      vendorStep2Title: {
        en: "Select Quantities & Slot",
        hi: "मात्रा और स्लॉट चुनें",
        mr: "प्रमाण आणि स्लॉट निवडा",
      },
      vendorStep2Desc: {
        en: "Choose delivery slot (default 5-8 AM next day)",
        hi: "डिलीवरी स्लॉट चुनें (डिफ़ॉल्ट अगले दिन सुबह 5-8 बजे)",
        mr: "डिलिव्हरी स्लॉट निवडा (डिफॉल्ट पुढील दिवशी सकाळी 5-8)",
      },
      vendorStep3Title: {
        en: "Pay or Use Credit",
        hi: "भुगतान करें या क्रेडिट का उपयोग करें",
        mr: "पेमेंट करा किंवा क्रेडिट वापरा",
      },
      vendorStep3Desc: {
        en: "Pay via UPI/card OR use Net-2 credit if approved",
        hi: "UPI/कार्ड के माध्यम से भुगतान करें या स्वीकृत होने पर Net-2 क्रेडिट का उपयोग करें",
        mr: "UPI/कार्डद्वारे पेमेंट करा किंवा मंजूर असल्यास Net-2 क्रेडिट वापरा",
      },
      vendorStep4Title: {
        en: "Receive Before Opening",
        hi: "खोलने से पहले प्राप्त करें",
        mr: "उघडण्यापूर्वी प्राप्त करा",
      },
      vendorStep4Desc: {
        en: "Get sorted, graded produce at your doorstep by 8 AM",
        hi: "सुबह 8 बजे तक अपने दरवाजे पर क्रमबद्ध, ग्रेडेड उत्पाद प्राप्त करें",
        mr: "सकाळी 8 वाजेपर्यंत तुमच्या दारात क्रमवारी केलेली, ग्रेड केलेली उत्पादने मिळवा",
      },
      supplierStep1Title: {
        en: "Accept Orders via Dashboard",
        hi: "डैशबोर्ड के माध्यम से ऑर्डर स्वीकार करें",
        mr: "डॅशबोर्डद्वारे ऑर्डर स्वीकारा",
      },
      supplierStep1Desc: {
        en: "View consolidated order quantities on your web dashboard",
        hi: "अपने वेब डैशबोर्ड पर समेकित ऑर्डर मात्रा देखें",
        mr: "तुमच्या वेब डॅशबोर्डवर एकत्रित ऑर्डर प्रमाण पहा",
      },
      supplierStep2Title: {
        en: "Prepare & Grade",
        hi: "तैयार और ग्रेड करें",
        mr: "तयार करा आणि ग्रेड करा",
      },
      supplierStep2Desc: {
        en: "Sort and grade produce according to quality standards",
        hi: "गुणवत्ता मानकों के अनुसार उत्पाद को क्रमबद्ध और ग्रेड करें",
        mr: "गुणवत्ता मानकांनुसार उत्पादने क्रमवारी लावा आणि ग्रेड करा",
      },
      supplierStep3Title: {
        en: "Dispatch to Vendors",
        hi: "विक्रेताओं को भेजें",
        mr: "विक्रेत्यांना पाठवा",
      },
      supplierStep3Desc: {
        en: "Deliver fresh produce to multiple vendors efficiently",
        hi: "कुशलतापूर्वक कई विक्रेताओं को ताजा उत्पाद वितरित करें",
        mr: "अनेक विक्रेत्यांना कार्यक्षमतेने ताजी उत्पादने वितरित करा",
      },
      supplierStep4Title: {
        en: "Get Payouts & Insights",
        hi: "भुगतान और अंतर्दृष्टि प्राप्त करें",
        mr: "पेआउट आणि इनसाइट्स मिळवा",
      },
      supplierStep4Desc: {
        en: "Receive timely payments and track business analytics",
        hi: "समय पर भुगतान प्राप्त करें और व्यवसाय विश्लेषण ट्रैक करें",
        mr: "वेळेवर पेमेंट मिळवा आणि बिझनेस अॅनालिटिक्स ट्रॅक करा",
      },
    },
    // Key Benefits
    benefits: {
      title: {
        en: "Why Choose Us",
        hi: "हमें क्यों चुनें",
        mr: "आम्हाला का निवडावे",
      },
      benefit1Title: {
        en: "Early Morning Delivery",
        hi: "सुबह जल्दी डिलीवरी",
        mr: "पहाटे डिलिव्हरी",
      },
      benefit1Desc: {
        en: "Guaranteed delivery between 5-8 AM, before you open",
        hi: "आपके खुलने से पहले सुबह 5-8 बजे के बीच गारंटीड डिलीवरी",
        mr: "तुम्ही उघडण्यापूर्वी सकाळी 5-8 दरम्यान हमीदार डिलिव्हरी",
      },
      benefit2Title: {
        en: "Mandi-Linked Pricing",
        hi: "मंडी-लिंक्ड मूल्य निर्धारण",
        mr: "मंडई-लिंक्ड किंमत",
      },
      benefit2Desc: {
        en: "Transparent pricing based on real mandi rates with volume discounts",
        hi: "वॉल्यूम छूट के साथ वास्तविक मंडी दरों पर आधारित पारदर्शी मूल्य निर्धारण",
        mr: "व्हॉल्यूम सवलतीसह वास्तविक मंडई दरांवर आधारित पारदर्शक किंमत",
      },
      benefit3Title: {
        en: "Net-2 Credit",
        hi: "Net-2 क्रेडिट",
        mr: "Net-2 क्रेडिट",
      },
      benefit3Desc: {
        en: "Flexible credit terms for verified vendors - pay in 2 days",
        hi: "सत्यापित विक्रेताओं के लिए लचीली क्रेडिट शर्तें - 2 दिनों में भुगतान करें",
        mr: "सत्यापित विक्रेत्यांसाठी लवचिक क्रेडिट अटी - 2 दिवसात पेमेंट करा",
      },
      benefit4Title: {
        en: "Digital Invoices",
        hi: "डिजिटल चालान",
        mr: "डिजिटल बिले",
      },
      benefit4Desc: {
        en: "GST-ready digital invoices and complete order history",
        hi: "GST-तैयार डिजिटल चालान और पूर्ण ऑर्डर इतिहास",
        mr: "GST-तयार डिजिटल बिले आणि संपूर्ण ऑर्डर इतिहास",
      },
      benefit5Title: {
        en: "Real-Time Updates",
        hi: "रियल-टाइम अपडेट",
        mr: "रिअल-टाइम अपडेट्स",
      },
      benefit5Desc: {
        en: "WhatsApp & SMS notifications for order status updates",
        hi: "ऑर्डर स्थिति अपडेट के लिए WhatsApp और SMS नोटिफिकेशन",
        mr: "ऑर्डर स्थिती अपडेटसाठी WhatsApp आणि SMS सूचना",
      },
      benefit6Title: {
        en: "Mobile-First Platform",
        hi: "मोबाइल-फर्स्ट प्लेटफॉर्म",
        mr: "मोबाइल-फर्स्ट प्लॅटफॉर्म",
      },
      benefit6Desc: {
        en: "Easy-to-use mobile interface optimized for quick ordering",
        hi: "त्वरित ऑर्डरिंग के लिए अनुकूलित उपयोग में आसान मोबाइल इंटरफ़ेस",
        mr: "जलद ऑर्डरिंगसाठी ऑप्टिमाइझ केलेला वापरण्यास सोपा मोबाइल इंटरफेस",
      },
      benefit7Title: {
        en: "Multi-Supplier Network",
        hi: "मल्टी-सप्लायर नेटवर्क",
        mr: "मल्टी-सप्लायर नेटवर्क",
      },
      benefit7Desc: {
        en: "Not dependent on single trader - reliable supply chain",
        hi: "एकल व्यापारी पर निर्भर नहीं - विश्वसनीय आपूर्ति श्रृंखला",
        mr: "एकाच व्यापार्यावर अवलंबून नाही - विश्वासार्ह पुरवठा साखळी",
      },
      benefit8Title: {
        en: "Quality & Origin Info",
        hi: "गुणवत्ता और मूल जानकारी",
        mr: "गुणवत्ता आणि मूळ माहिती",
      },
      benefit8Desc: {
        en: "Quality grades (A/B/C) and origin details (Nashik, Satara, etc.)",
        hi: "गुणवत्ता ग्रेड (A/B/C) और मूल विवरण (नासिक, सतारा, आदि)",
        mr: "गुणवत्ता ग्रेड (A/B/C) आणि मूळ तपशील (नाशिक, सातारा, इ.)",
      },
    },
    // Metrics
    metrics: {
      title: {
        en: "Our Growth Roadmap",
        hi: "हमारा विकास रोडमैप",
        mr: "आमचा विकास रोडमॅप",
      },
      subtitle: {
        en: "Phase 1 targets for Nagpur",
        hi: "नागपुर के लिए चरण 1 लक्ष्य",
        mr: "नागपूरसाठी टप्पा 1 लक्ष्य",
      },
      vendors: {
        en: "Vendors (Year 1 Target)",
        hi: "विक्रेता (वर्ष 1 लक्ष्य)",
        mr: "विक्रेते (वर्ष 1 लक्ष्य)",
      },
      suppliers: {
        en: "Trusted Farmers & Traders",
        hi: "विश्वसनीय किसान और व्यापारी",
        mr: "विश्वासू शेतकरी आणि व्यापारी",
      },
      gmv: {
        en: "Monthly GMV Target",
        hi: "मासिक GMV लक्ष्य",
        mr: "मासिक GMV लक्ष्य",
      },
      avgOrder: {
        en: "Average Order Value",
        hi: "औसत ऑर्डर मूल्य",
        mr: "सरासरी ऑर्डर व्हॅल्यू",
      },
    },
    // Trust Section
    trust: {
      title: {
        en: "Safe & Transparent Credit",
        hi: "सुरक्षित और पारदर्शी क्रेडिट",
        mr: "सुरक्षित आणि पारदर्शक क्रेडिट",
      },
      subtitle: {
        en: "Grow your business with simple, transparent Net-2 credit",
        hi: "सरल, पारदर्शी Net-2 क्रेडिट के साथ अपने व्यवसाय को बढ़ाएं",
        mr: "साध्या, पारदर्शक Net-2 क्रेडिटसह तुमचा व्यवसाय वाढवा",
      },
      point1: {
        en: "Credit limit decided based on order history and business size",
        hi: "ऑर्डर इतिहास और व्यवसाय के आकार के आधार पर क्रेडिट सीमा तय की गई",
        mr: "ऑर्डर इतिहास आणि व्यवसायाच्या आकारावर आधारित क्रेडिट मर्यादा ठरवली जाते",
      },
      point2: {
        en: "Payment reminders sent 2 days before due date",
        hi: "नियत तिथि से 2 दिन पहले भुगतान अनुस्मारक भेजे गए",
        mr: "देय तारखेच्या 2 दिवस आधी पेमेंट रिमाइंडर पाठवले जातात",
      },
      point3: {
        en: "No hidden charges - completely transparent",
        hi: "कोई छिपा हुआ शुल्क नहीं - पूरी तरह से पारदर्शी",
        mr: "कोणतेही लपलेले शुल्क नाही - पूर्णपणे पारदर्शक",
      },
      point4: {
        en: "Secure payments via Razorpay integration",
        hi: "Razorpay एकीकरण के माध्यम से सुरक्षित भुगतान",
        mr: "Razorpay इंटिग्रेशनद्वारे सुरक्षित पेमेंट",
      },
    },
    // Supplier Section
    supplierSection: {
      title: {
        en: "For Farmers & Mandi Traders",
        hi: "किसानों और मंडी व्यापारियों के लिए",
        mr: "शेतकरी आणि मंडई व्यापार्‍यांसाठी",
      },
      subtitle: {
        en: "Join our supplier network and access predictable B2B demand",
        hi: "हमारे आपूर्तिकर्ता नेटवर्क में शामिल हों और अनुमानित B2B मांग तक पहुंचें",
        mr: "आमच्या पुरवठादार नेटवर्कमध्ये सामील व्हा आणि अंदाजे B2B मागणी मिळवा",
      },
      benefit1Title: {
        en: "Predictable Daily Demand",
        hi: "अनुमानित दैनिक मांग",
        mr: "अंदाजे दैनंदिन मागणी",
      },
      benefit1Desc: {
        en: "Know what to harvest and stock with advance order visibility",
        hi: "पहले से ऑर्डर दृश्यता के साथ क्या काटना और स्टॉक करना है जानें",
        mr: "आगाऊ ऑर्डर दृश्यतेसह काय कापायचे आणि स्टॉक करायचे ते जाणून घ्या",
      },
      benefit2Title: {
        en: "Faster Payments",
        hi: "तेज़ भुगतान",
        mr: "जलद पेमेंट",
      },
      benefit2Desc: {
        en: "Digital reconciliation and faster payment cycles",
        hi: "डिजिटल सुलह और तेज़ भुगतान चक्र",
        mr: "डिजिटल रिकन्सिलिएशन आणि जलद पेमेंट सायकल",
      },
      benefit3Title: {
        en: "Simple Dashboard",
        hi: "सरल डैशबोर्ड",
        mr: "साधे डॅशबोर्ड",
      },
      benefit3Desc: {
        en: "Easy-to-use interface in English, Hindi, and Marathi",
        hi: "अंग्रेज़ी, हिंदी और मराठी में उपयोग में आसान इंटरफ़ेस",
        mr: "इंग्रजी, हिंदी आणि मराठीमध्ये वापरण्यास सोपा इंटरफेस",
      },
      benefit4Title: {
        en: "Digital Order Pipeline",
        hi: "डिजिटल ऑर्डर पाइपलाइन",
        mr: "डिजिटल ऑर्डर पाइपलाइन",
      },
      benefit4Desc: {
        en: "Track all orders, deliveries, and payments in one place",
        hi: "सभी ऑर्डर, डिलीवरी और भुगतान को एक ही स्थान पर ट्रैक करें",
        mr: "सर्व ऑर्डर, डिलिव्हरी आणि पेमेंट एकाच ठिकाणी ट्रॅक करा",
      },
      cta: {
        en: "Apply as Supplier",
        hi: "आपूर्तिकर्ता के रूप में आवेदन करें",
        mr: "पुरवठादार म्हणून अर्ज करा",
      },
    },
    // FAQs
    faqs: {
      title: {
        en: "Frequently Asked Questions",
        hi: "अक्सर पूछे जाने वाले प्रश्न",
        mr: "वारंवार विचारले जाणारे प्रश्न",
      },
      q1: {
        en: "Is Kissan B2B Connect only for Nagpur?",
        hi: "क्या किसान B2B Connect केवल नागपुर के लिए है?",
        mr: "किसान B2B Connect फक्त नागपूरसाठी आहे का?",
      },
      a1: {
        en: "Currently, we're focusing on Nagpur for Phase 1. We'll expand to other cities based on demand and success in Nagpur.",
        hi: "वर्तमान में, हम चरण 1 के लिए नागपुर पर ध्यान केंद्रित कर रहे हैं। हम नागपुर में मांग और सफलता के आधार पर अन्य शहरों में विस्तार करेंगे।",
        mr: "सध्या, आम्ही टप्पा 1 साठी नागपूरवर लक्ष केंद्रित करत आहोत. नागपूरमधील मागणी आणि यशावर आधारित आम्ही इतर शहरांमध्ये विस्तार करू.",
      },
      q2: {
        en: "What are the delivery timings?",
        hi: "डिलीवरी का समय क्या है?",
        mr: "डिलिव्हरीची वेळ काय आहे?",
      },
      a2: {
        en: "All deliveries are made between 5 AM to 8 AM, ensuring fresh produce reaches you before your business opens.",
        hi: "सभी डिलीवरी सुबह 5 बजे से 8 बजे के बीच की जाती है, यह सुनिश्चित करते हुए कि आपके व्यवसाय के खुलने से पहले ताजा उत्पाद आप तक पहुंच जाए।",
        mr: "सर्व डिलिव्हरी सकाळी 5 ते 8 दरम्यान केली जाते, तुमचा व्यवसाय उघडण्यापूर्वी ताजी उत्पादने तुमच्यापर्यंत पोहोचतात याची खात्री करते.",
      },
      q3: {
        en: "How does Net-2 credit work?",
        hi: "Net-2 क्रेडिट कैसे काम करता है?",
        mr: "Net-2 क्रेडिट कसे काम करते?",
      },
      a3: {
        en: "After verification, eligible vendors get a credit limit. You can order on credit and payment is due within 2 days. We send reminders 1 day before the due date.",
        hi: "सत्यापन के बाद, पात्र विक्रेताओं को क्रेडिट सीमा मिलती है। आप क्रेडिट पर ऑर्डर कर सकते हैं और 2 दिनों के भीतर भुगतान देय है। हम नियत तिथि से 1 दिन पहले अनुस्मारक भेजते हैं।",
        mr: "सत्यापनानंतर, पात्र विक्रेत्यांना क्रेडिट मर्यादा मिळते. तुम्ही क्रेडिटवर ऑर्डर करू शकता आणि 2 दिवसांच्या आत पेमेंट देय आहे. आम्ही देय तारखेच्या 1 दिवस आधी रिमाइंडर पाठवतो.",
      },
      q4: {
        en: "Which payment modes are supported?",
        hi: "कौन से भुगतान मोड समर्थित हैं?",
        mr: "कोणते पेमेंट मोड समर्थित आहेत?",
      },
      a4: {
        en: "We accept UPI, credit/debit cards, and net banking via Razorpay. Verified vendors can also use Net-2 credit.",
        hi: "हम Razorpay के माध्यम से UPI, क्रेडिट/डेबिट कार्ड और नेट बैंकिंग स्वीकार करते हैं। सत्यापित विक्रेता Net-2 क्रेडिट का भी उपयोग कर सकते हैं।",
        mr: "आम्ही Razorpay द्वारे UPI, क्रेडिट/डेबिट कार्ड आणि नेट बँकिंग स्वीकारतो. सत्यापित विक्रेते Net-2 क्रेडिट देखील वापरू शकतात.",
      },
      q5: {
        en: "Is there a mobile app available?",
        hi: "क्या मोबाइल ऐप उपलब्ध है?",
        mr: "मोबाइल अॅप उपलब्ध आहे का?",
      },
      a5: {
        en: "Yes! You can access Kissan B2B Connect through our mobile-optimized website on any smartphone. We're also working on dedicated Android and iOS apps coming soon.",
        hi: "हां! आप किसी भी स्मार्टफोन पर हमारी मोबाइल-अनुकूलित वेबसाइट के माध्यम से किसान B2B Connect तक पहुंच सकते हैं। हम जल्द ही आने वाले समर्पित Android और iOS ऐप पर भी काम कर रहे हैं।",
        mr: "होय! तुम्ही कोणत्याही स्मार्टफोनवर आमच्या मोबाइल-ऑप्टिमाइझ वेबसाइटद्वारे किसान B2B Connect मध्ये प्रवेश करू शकता. आम्ही लवकरच येणार्‍या समर्पित Android आणि iOS अॅप्सवर देखील काम करत आहोत.",
      },
      q6: {
        en: "What quality grades do you offer?",
        hi: "आप कौन से गुणवत्ता ग्रेड प्रदान करते हैं?",
        mr: "तुम्ही कोणते गुणवत्ता ग्रेड ऑफर करता?",
      },
      a6: {
        en: "We grade all produce as A (premium), B (standard), or C (economy) based on size, freshness, and appearance. Prices vary by grade.",
        hi: "हम आकार, ताजगी और उपस्थिति के आधार पर सभी उत्पादों को A (प्रीमियम), B (मानक), या C (अर्थव्यवस्था) के रूप में ग्रेड करते हैं। कीमतें ग्रेड के अनुसार भिन्न होती हैं।",
        mr: "आम्ही आकार, ताजेपणा आणि देखावा यावर आधारित सर्व उत्पादनांना A (प्रीमियम), B (स्टँडर्ड), किंवा C (इकॉनॉमी) म्हणून ग्रेड करतो. ग्रेडनुसार किंमती बदलतात.",
      },
      q7: {
        en: "How do I become a supplier?",
        hi: "मैं आपूर्तिकर्ता कैसे बनूं?",
        mr: "मी पुरवठादार कसा होऊ?",
      },
      a7: {
        en: "Click on 'Sign up as Supplier', fill in your details, and our team will verify and onboard you within 2-3 business days.",
        hi: "'आपूर्तिकर्ता के रूप में साइन अप करें' पर क्लिक करें, अपना विवरण भरें, और हमारी टीम 2-3 व्यावसायिक दिनों के भीतर आपको सत्यापित और ऑनबोर्ड करेगी।",
        mr: "'पुरवठादार म्हणून साइन अप करा' वर क्लिक करा, तुमचे तपशील भरा आणि आमची टीम 2-3 व्यावसायिक दिवसांत तुम्हाला सत्यापित आणि ऑनबोर्ड करेल.",
      },
      q8: {
        en: "What commission does the platform charge?",
        hi: "प्लेटफ़ॉर्म कितना कमीशन लेता है?",
        mr: "प्लॅटफॉर्म किती कमिशन आकारतो?",
      },
      a8: {
        en: "We charge 5-8% commission per transaction, which covers logistics, quality checks, and platform maintenance.",
        hi: "हम प्रति लेनदेन 5-8% कमीशन लेते हैं, जो लॉजिस्टिक्स, गुणवत्ता जांच और प्लेटफ़ॉर्म रखरखाव को कवर करता है।",
        mr: "आम्ही प्रति ट्रान्झॅक्शन 5-8% कमिशन आकारतो, जे लॉजिस्टिक्स, गुणवत्ता तपासणी आणि प्लॅटफॉर्म देखभाल कव्हर करते.",
      },
    },
    // Footer
    footer: {
      tagline: {
        en: "India's trusted B2B vegetable marketplace",
        hi: "भारत का विश्वसनीय B2B सब्जी बाजार",
        mr: "भारतातील विश्वासार्ह B2B भाजी बाजार",
      },
      pune: {
        en: "Built for Nagpur first, onboarding other cities soon",
        hi: "पहले नागपुर के लिए बनाया गया, जल्द ही अन्य शहरों में ऑनबोर्डिंग",
        mr: "प्रथम नागपूरसाठी तयार केले, लवकरच इतर शहरे ऑनबोर्डिंग",
      },
      about: {
        en: "About",
        hi: "के बारे में",
        mr: "बद्दल",
      },
      terms: {
        en: "Terms",
        hi: "नियम और शर्तें",
        mr: "अटी",
      },
      privacy: {
        en: "Privacy",
        hi: "गोपनीयता",
        mr: "गोपनीयता",
      },
      contact: {
        en: "Contact",
        hi: "संपर्क करें",
        mr: "संपर्क",
      },
      whatsapp: {
        en: "WhatsApp Support",
        hi: "WhatsApp समर्थन",
        mr: "WhatsApp सपोर्ट",
      },
      langNote: {
        en: "Available in English, Hindi, and Marathi",
        hi: "अंग्रेज़ी, हिंदी और मराठी में उपलब्ध",
        mr: "इंग्रजी, हिंदी आणि मराठीमध्ये उपलब्ध",
      },
    },
  };

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Sticky Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-green-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2">
              <div className="text-3xl">🌾</div>
              <span className="text-xl font-bold text-green-700">
                Kissan B2B Connect
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-6">
              <a
                href="#how-it-works"
                className="text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                {t.nav.howItWorks[lang]}
              </a>
              <a
                href="#for-vendors"
                className="text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                {t.nav.forVendors[lang]}
              </a>
              <a
                href="#for-suppliers"
                className="text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                {t.nav.forSuppliers[lang]}
              </a>
              <a
                href="#pricing"
                className="text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                {t.nav.pricing[lang]}
              </a>
              <a
                href="#faqs"
                className="text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                {t.nav.faqs[lang]}
              </a>
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-4">
              {/* Language Switcher */}
              <div className="relative">
                <button
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-green-200 hover:bg-green-50 transition-colors"
                >
                  <Globe className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {lang === "en" ? "EN" : lang === "hi" ? "हिन्दी" : "मराठी"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </button>
                {showLangMenu && (
                  <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-xl border border-green-100 py-2 z-50">
                    <button
                      onClick={() => {
                        setLang("en");
                        setShowLangMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-green-50 transition-colors"
                    >
                      English
                    </button>
                    <button
                      onClick={() => {
                        setLang("hi");
                        setShowLangMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-green-50 transition-colors"
                    >
                      हिन्दी
                    </button>
                    <button
                      onClick={() => {
                        setLang("mr");
                        setShowLangMenu(false);
                      }}
                      className="w-full px-4 py-2 text-left hover:bg-green-50 transition-colors"
                    >
                      मराठी
                    </button>
                  </div>
                )}
              </div>

              {/* Login Button */}
              <Button
                asChild
                variant="ghost"
                className="hidden md:flex text-green-700 hover:text-green-800 hover:bg-green-50"
              >
                <Link href="/login">{t.nav.login[lang]}</Link>
              </Button>

              {/* CTA Button */}
              <Button
                asChild
                className="hidden md:flex bg-green-600 hover:bg-green-700 text-white shadow-md"
              >
                <Link href="/login">{t.nav.getAccess[lang]}</Link>
              </Button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-gray-700"
              >
                {mobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 border-t border-green-100 pt-4 space-y-3">
              <a
                href="#how-it-works"
                className="block py-2 text-gray-700 hover:text-green-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t.nav.howItWorks[lang]}
              </a>
              <a
                href="#for-vendors"
                className="block py-2 text-gray-700 hover:text-green-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t.nav.forVendors[lang]}
              </a>
              <a
                href="#for-suppliers"
                className="block py-2 text-gray-700 hover:text-green-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t.nav.forSuppliers[lang]}
              </a>
              <a
                href="#pricing"
                className="block py-2 text-gray-700 hover:text-green-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t.nav.pricing[lang]}
              </a>
              <a
                href="#faqs"
                className="block py-2 text-gray-700 hover:text-green-600 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                {t.nav.faqs[lang]}
              </a>
              <Button asChild variant="outline" className="w-full">
                <Link href="/login">{t.nav.login[lang]}</Link>
              </Button>
              <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                <Link href="/login">{t.nav.getAccess[lang]}</Link>
              </Button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 opacity-5 pointer-events-none">
          <div className="absolute top-20 left-10 text-[150px]">🥬</div>
          <div className="absolute top-40 right-20 text-[120px]">🍅</div>
          <div className="absolute bottom-20 left-1/4 text-[100px]">🥕</div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4">
          <div className="text-center space-y-8">
            {/* Badge */}
            <div className="inline-block">
              <Badge className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-2 text-base font-semibold shadow-lg">
                {t.hero.badge[lang]}
              </Badge>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-gray-900 leading-tight max-w-5xl mx-auto">
              <span className="bg-gradient-to-r from-green-600 to-green-700 bg-clip-text text-transparent">
                {t.hero.headline[lang]}
              </span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              {t.hero.subheadline[lang]}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6">
              <Button
                asChild
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white h-14 px-8 text-lg font-bold shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
              >
                <Link href="/login?register=vendor">
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {t.hero.vendorCTA[lang]}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-2 border-green-600 text-green-700 hover:bg-green-50 h-14 px-8 text-lg font-bold shadow-lg hover:shadow-xl transition-all"
              >
                <Link href="/login?register=supplier">
                  <Store className="mr-2 h-5 w-5" />
                  {t.hero.supplierCTA[lang]}
                </Link>
              </Button>
            </div>

            {/* Secondary CTA */}
            <div>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 text-green-600 hover:text-green-700 font-semibold text-lg transition-colors"
              >
                {t.hero.seeHow[lang]}
                <ChevronRight className="h-5 w-5" />
              </a>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-8">
              <div className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full border border-green-100 shadow-sm">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-gray-700">
                  {t.hero.trust1[lang]}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full border border-green-100 shadow-sm">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-gray-700">
                  {t.hero.trust2[lang]}
                </span>
              </div>
              <div className="flex items-center gap-2 bg-white/60 backdrop-blur-sm px-4 py-2 rounded-full border border-green-100 shadow-sm">
                <CreditCard className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-gray-700">
                  {t.hero.trust3[lang]}
                </span>
              </div>
            </div>

            {/* PWA Screenshot Mockup */}
            <div className="pt-12 max-w-4xl mx-auto">
              <div className="relative">
                {/* Phone Frame */}
                <div className="mx-auto w-full max-w-sm bg-gradient-to-br from-gray-800 to-gray-900 rounded-[3rem] p-3 shadow-2xl">
                  <div className="bg-white rounded-[2.5rem] overflow-hidden">
                    {/* Status Bar */}
                    <div className="bg-gray-100 px-6 py-3 flex items-center justify-between text-xs">
                      <span className="font-semibold">9:41</span>
                      <div className="flex gap-1">
                        <div className="w-4 h-4">📶</div>
                        <div className="w-4 h-4">📱</div>
                        <div className="w-4 h-4">🔋</div>
                      </div>
                    </div>
                    {/* App Content */}
                    <div className="p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-lg">Fresh Vegetables</h3>
                        <Badge className="bg-green-600">5-8 AM</Badge>
                      </div>
                      {/* Product Cards */}
                      <div className="space-y-2">
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center text-2xl">
                            🥬
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-sm">
                              Cabbage (Grade A)
                            </div>
                            <div className="text-xs text-gray-600">
                              ₹30/kg • Nashik
                            </div>
                          </div>
                          <Button size="sm" className="bg-green-600 text-xs">
                            Add
                          </Button>
                        </div>
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-2xl">
                            🍅
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-sm">
                              Tomato (Grade B)
                            </div>
                            <div className="text-xs text-gray-600">
                              ₹25/kg • Satara
                            </div>
                          </div>
                          <Button size="sm" className="bg-green-600 text-xs">
                            Add
                          </Button>
                        </div>
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                          <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center text-2xl">
                            🥕
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-sm">
                              Carrot (Grade A)
                            </div>
                            <div className="text-xs text-gray-600">
                              ₹40/kg • Nagpur
                            </div>
                          </div>
                          <Button size="sm" className="bg-green-600 text-xs">
                            Add
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem-Solution Section */}
      <section id="for-vendors" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              {t.problemSolution.title[lang]}
            </h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Problems */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-red-600 mb-6 flex items-center gap-3">
                <span className="text-4xl">❌</span>
                {t.problemSolution.problemsTitle[lang]}
              </h3>
              <Card className="border-2 border-red-200 bg-red-50/50">
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-3">
                    <Clock className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">
                      {t.problemSolution.problem1[lang]}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <TrendingUp className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">
                      {t.problemSolution.problem2[lang]}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <FileText className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">
                      {t.problemSolution.problem3[lang]}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <CreditCard className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">
                      {t.problemSolution.problem4[lang]}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Solutions */}
            <div className="space-y-4">
              <h3 className="text-2xl font-bold text-green-600 mb-6 flex items-center gap-3">
                <span className="text-4xl">✅</span>
                {t.problemSolution.solutionsTitle[lang]}
              </h3>
              <Card className="border-2 border-green-200 bg-green-50/50 shadow-lg">
                <CardContent className="p-6 space-y-4">
                  <div className="flex gap-3">
                    <ShoppingCart className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700 font-medium">
                      {t.problemSolution.solution1[lang]}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <TrendingUp className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700 font-medium">
                      {t.problemSolution.solution2[lang]}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <FileText className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700 font-medium">
                      {t.problemSolution.solution3[lang]}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <CreditCard className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700 font-medium">
                      {t.problemSolution.solution4[lang]}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-gradient-to-br from-green-50 to-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              {t.howItWorks.title[lang]}
            </h2>
            <p className="text-xl text-gray-600">{t.howItWorks.subtitle[lang]}</p>
          </div>

          {/* Tab Buttons */}
          <div className="flex justify-center gap-4 mb-12">
            <Button
              size="lg"
              onClick={() => setActiveTab("vendor")}
              className={
                activeTab === "vendor"
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-white text-green-700 border-2 border-green-600 hover:bg-green-50"
              }
            >
              {t.howItWorks.forVendorsTab[lang]}
            </Button>
            <Button
              size="lg"
              onClick={() => setActiveTab("supplier")}
              className={
                activeTab === "supplier"
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-white text-green-700 border-2 border-green-600 hover:bg-green-50"
              }
            >
              {t.howItWorks.forSuppliersTab[lang]}
            </Button>
          </div>

          {/* Steps for Vendors */}
          {activeTab === "vendor" && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Step 1 */}
            <Card className="relative bg-gradient-to-br from-green-500 to-green-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-8">
                <div className="text-7xl mb-6 text-center">🥬</div>
                <div className="bg-white text-green-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                  1
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">
                  {t.howItWorks.vendorStep1Title[lang]}
                </h3>
                <p className="text-green-50 text-center text-sm">
                  {t.howItWorks.vendorStep1Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Step 2 */}
            <Card className="relative bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-8">
                <div className="text-7xl mb-6 text-center">📦</div>
                <div className="bg-white text-blue-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                  2
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">
                  {t.howItWorks.vendorStep2Title[lang]}
                </h3>
                <p className="text-blue-50 text-center text-sm">
                  {t.howItWorks.vendorStep2Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Step 3 */}
            <Card className="relative bg-gradient-to-br from-orange-500 to-orange-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-8">
                <div className="text-7xl mb-6 text-center">💳</div>
                <div className="bg-white text-orange-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                  3
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">
                  {t.howItWorks.vendorStep3Title[lang]}
                </h3>
                <p className="text-orange-50 text-center text-sm">
                  {t.howItWorks.vendorStep3Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Step 4 */}
            <Card className="relative bg-gradient-to-br from-purple-500 to-purple-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
              <CardContent className="p-8">
                <div className="text-7xl mb-6 text-center">🚚</div>
                <div className="bg-white text-purple-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                  4
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">
                  {t.howItWorks.vendorStep4Title[lang]}
                </h3>
                <p className="text-purple-50 text-center text-sm">
                  {t.howItWorks.vendorStep4Desc[lang]}
                </p>
              </CardContent>
            </Card>
          </div>
          )}

          {/* Steps for Suppliers */}
          {activeTab === "supplier" && (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Supplier Step 1 */}
              <Card className="relative bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
                <CardContent className="p-8">
                  <div className="text-7xl mb-6 text-center">📋</div>
                  <div className="bg-white text-blue-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                    1
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-center">
                    {t.howItWorks.supplierStep1Title[lang]}
                  </h3>
                  <p className="text-blue-50 text-center text-sm">
                    {t.howItWorks.supplierStep1Desc[lang]}
                  </p>
                </CardContent>
              </Card>

              {/* Supplier Step 2 */}
              <Card className="relative bg-gradient-to-br from-purple-500 to-purple-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
                <CardContent className="p-8">
                  <div className="text-7xl mb-6 text-center">⚖️</div>
                  <div className="bg-white text-purple-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                    2
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-center">
                    {t.howItWorks.supplierStep2Title[lang]}
                  </h3>
                  <p className="text-purple-50 text-center text-sm">
                    {t.howItWorks.supplierStep2Desc[lang]}
                  </p>
                </CardContent>
              </Card>

              {/* Supplier Step 3 */}
              <Card className="relative bg-gradient-to-br from-orange-500 to-orange-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
                <CardContent className="p-8">
                  <div className="text-7xl mb-6 text-center">🚚</div>
                  <div className="bg-white text-orange-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                    3
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-center">
                    {t.howItWorks.supplierStep3Title[lang]}
                  </h3>
                  <p className="text-orange-50 text-center text-sm">
                    {t.howItWorks.supplierStep3Desc[lang]}
                  </p>
                </CardContent>
              </Card>

              {/* Supplier Step 4 */}
              <Card className="relative bg-gradient-to-br from-green-500 to-green-600 text-white border-none shadow-xl hover:shadow-2xl transition-shadow">
                <CardContent className="p-8">
                  <div className="text-7xl mb-6 text-center">💰</div>
                  <div className="bg-white text-green-600 rounded-full w-14 h-14 flex items-center justify-center text-2xl font-bold mb-4 mx-auto shadow-lg">
                    4
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-center">
                    {t.howItWorks.supplierStep4Title[lang]}
                  </h3>
                  <p className="text-green-50 text-center text-sm">
                    {t.howItWorks.supplierStep4Desc[lang]}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* Key Benefits Grid */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              {t.benefits.title[lang]}
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Benefit 1 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">⏰</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit1Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit1Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Benefit 2 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">💰</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit2Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit2Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Benefit 3 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">💳</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit3Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit3Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Benefit 4 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">📄</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit4Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit4Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Benefit 5 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">📱</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit5Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit5Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Benefit 6 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">📶</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit6Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit6Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Benefit 7 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">🌐</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit7Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit7Desc[lang]}
                </p>
              </CardContent>
            </Card>

            {/* Benefit 8 */}
            <Card className="border-2 border-green-100 hover:border-green-300 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">✅</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.benefits.benefit8Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.benefits.benefit8Desc[lang]}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Metrics Section */}
      <section id="pricing" className="py-20 bg-gradient-to-br from-green-600 to-green-700 text-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">
              {t.metrics.title[lang]}
            </h2>
            <p className="text-xl text-green-100">{t.metrics.subtitle[lang]}</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-8 text-center">
                <div className="text-5xl font-extrabold mb-2">2,000+</div>
                <p className="text-green-100">{t.metrics.vendors[lang]}</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-8 text-center">
                <div className="text-5xl font-extrabold mb-2">50+</div>
                <p className="text-green-100">{t.metrics.suppliers[lang]}</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-8 text-center">
                <div className="text-5xl font-extrabold mb-2">₹75L+</div>
                <p className="text-green-100">{t.metrics.gmv[lang]}</p>
              </CardContent>
            </Card>
            <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
              <CardContent className="p-8 text-center">
                <div className="text-5xl font-extrabold mb-2">₹2,500</div>
                <p className="text-green-100">{t.metrics.avgOrder[lang]}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Trust & Credit Section */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              {t.trust.title[lang]}
            </h2>
            <p className="text-xl text-gray-600">{t.trust.subtitle[lang]}</p>
          </div>

          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-white shadow-xl">
            <CardContent className="p-8 md:p-12">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">{t.trust.point1[lang]}</p>
                  </div>
                  <div className="flex gap-4">
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">{t.trust.point2[lang]}</p>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <CheckCircle2 className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">{t.trust.point3[lang]}</p>
                  </div>
                  <div className="flex gap-4">
                    <Shield className="h-6 w-6 text-green-600 flex-shrink-0 mt-1" />
                    <p className="text-gray-700">{t.trust.point4[lang]}</p>
                  </div>
                </div>
              </div>

              {/* Payment logos */}
              <div className="mt-8 pt-8 border-t border-green-200 flex flex-wrap items-center justify-center gap-6">
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-bold text-blue-600">Razorpay</span>
                </div>
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-bold text-green-600">WhatsApp</span>
                </div>
                <div className="bg-white px-6 py-3 rounded-lg shadow-sm border border-gray-200">
                  <span className="font-bold text-purple-600">UPI</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* For Suppliers Section */}
      <section id="for-suppliers" className="py-20 bg-gradient-to-br from-orange-50 to-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              {t.supplierSection.title[lang]}
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              {t.supplierSection.subtitle[lang]}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
            <Card className="border-2 border-orange-200 hover:border-orange-400 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">📊</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.supplierSection.benefit1Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.supplierSection.benefit1Desc[lang]}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-orange-200 hover:border-orange-400 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">⚡</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.supplierSection.benefit2Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.supplierSection.benefit2Desc[lang]}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-orange-200 hover:border-orange-400 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">📱</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.supplierSection.benefit3Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.supplierSection.benefit3Desc[lang]}
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-orange-200 hover:border-orange-400 hover:shadow-xl transition-all">
              <CardContent className="p-6">
                <div className="text-5xl mb-4">📈</div>
                <h3 className="text-lg font-bold mb-2">
                  {t.supplierSection.benefit4Title[lang]}
                </h3>
                <p className="text-sm text-gray-600">
                  {t.supplierSection.benefit4Desc[lang]}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="text-center">
            <Button
              asChild
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 text-white h-14 px-10 text-lg font-bold shadow-xl"
            >
              <Link href="/login?register=supplier">
                <Users className="mr-2 h-5 w-5" />
                {t.supplierSection.cta[lang]}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section id="faqs" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              {t.faqs.title[lang]}
            </h2>
          </div>

          <div className="space-y-4">
            {/* FAQ 1 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q1[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a1[lang]}</p>
              </CardContent>
            </Card>

            {/* FAQ 2 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q2[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a2[lang]}</p>
              </CardContent>
            </Card>

            {/* FAQ 3 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q3[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a3[lang]}</p>
              </CardContent>
            </Card>

            {/* FAQ 4 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q4[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a4[lang]}</p>
              </CardContent>
            </Card>

            {/* FAQ 5 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q5[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a5[lang]}</p>
              </CardContent>
            </Card>

            {/* FAQ 6 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q6[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a6[lang]}</p>
              </CardContent>
            </Card>

            {/* FAQ 7 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q7[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a7[lang]}</p>
              </CardContent>
            </Card>

            {/* FAQ 8 */}
            <Card className="border-2 border-green-100 hover:border-green-300 transition-colors">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-3 text-gray-900">
                  {t.faqs.q8[lang]}
                </h3>
                <p className="text-gray-600">{t.faqs.a8[lang]}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-20 bg-gradient-to-r from-green-600 to-green-700 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="text-6xl mb-6">🚀</div>
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            {lang === "en"
              ? "Ready to Get Started?"
              : lang === "hi"
              ? "शुरू करने के लिए तैयार हैं?"
              : "सुरुवात करायला तयार आहात?"}
          </h2>
          <p className="text-xl mb-12 text-green-100">
            {lang === "en"
              ? "Join Kissan B2B Connect today and transform your vegetable business"
              : lang === "hi"
              ? "आज ही किसान B2B Connect में शामिल हों और अपने सब्जी व्यवसाय को बदलें"
              : "आज किसान B2B Connect मध्ये सामील व्हा आणि तुमचा भाजी व्यवसाय बदला"}
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-white text-green-600 hover:bg-gray-100 h-16 px-10 text-xl font-bold shadow-2xl"
            >
              <Link href="/login?register=vendor">
                <ShoppingCart className="mr-2 h-6 w-6" />
                {t.hero.vendorCTA[lang]}
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              className="bg-orange-600 hover:bg-orange-700 text-white h-16 px-10 text-xl font-bold shadow-2xl border-4 border-white"
            >
              <Link href="/login?register=supplier">
                <Store className="mr-2 h-6 w-6" />
                {t.hero.supplierCTA[lang]}
              </Link>
            </Button>
          </div>

          <div className="mt-12 bg-white/10 backdrop-blur-lg rounded-2xl p-6 max-w-md mx-auto border border-white/20">
            <p className="text-lg mb-2">
              {lang === "en"
                ? "Need Help?"
                : lang === "hi"
                ? "मदद चाहिए?"
                : "मदत हवी आहे?"}
            </p>
            <a
              href="tel:+919876543210"
              className="text-2xl font-bold underline flex items-center justify-center gap-2"
            >
              <Phone className="h-6 w-6" />
              +91 98765 43210
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="text-3xl">🌾</div>
                <span className="text-2xl font-bold text-white">
                  Kissan B2B Connect
                </span>
              </div>
              <p className="text-lg mb-2">{t.footer.tagline[lang]}</p>
              <p className="text-green-400">{t.footer.pune[lang]}</p>
            </div>

            <div>
              <h4 className="text-white font-semibold text-lg mb-4">
                {lang === "en" ? "Quick Links" : lang === "hi" ? "त्वरित लिंक" : "द्रुत दुवे"}
              </h4>
              <ul className="space-y-2">
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    {t.footer.about[lang]}
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    {t.footer.terms[lang]}
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    {t.footer.privacy[lang]}
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    {t.footer.contact[lang]}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold text-lg mb-4">
                {lang === "en" ? "Contact" : lang === "hi" ? "संपर्क" : "संपर्क"}
              </h4>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Phone className="h-5 w-5 text-green-400" />
                  <a
                    href="tel:+919876543210"
                    className="hover:text-white transition-colors"
                  >
                    +91 98765 43210
                  </a>
                </div>
                <div>
                  <a
                    href="https://wa.me/919876543210"
                    className="text-green-400 hover:text-green-300 transition-colors"
                  >
                    {t.footer.whatsapp[lang]}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center">
            <p>&copy; 2025 Kissan B2B Connect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
