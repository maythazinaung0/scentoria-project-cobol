import { Link } from 'react-router-dom';
import {
  Heart, Package, Award, Truck, Shield, Leaf,
  Phone, Mail, MapPin, Clock, ChevronDown, ChevronUp
} from 'lucide-react';
import { useState } from 'react';
import ScentoriaLogo from '../components/ScentoriaLogo';
import { theme } from '../theme';

const faqs = [
  {
    q: 'Are your fragrances authentic?',
    a: 'Our fragrances are premium inspired alternatives — expertly crafted to closely mirror iconic designer and niche scents using high-quality fragrance oils. They are not counterfeit products but original formulations that capture the spirit of luxury perfumery.',
  },
  {
    q: 'How long do your fragrances last?',
    a: 'Our high-concentration oils typically last 6–10 hours on skin, sometimes longer on fabric. Regular size (full bottle) contains more oil for extended wear, while the small size is perfect for trying a new scent or carrying with you.',
  },
  {
    q: 'How does the Virtual Wallet work?',
    a: 'Top up your Scentoria Wallet from your profile page. Once admin approves your top-up (usually within 24 hours), the balance is added. You can then use it to checkout instantly — no need to pay each time.',
  },
  {
    q: 'What is the delivery area?',
    a: 'We currently deliver across Yangon and selected cities in Myanmar. Delivery times vary by location — typically 1–3 business days within Yangon.',
  },
  {
    q: 'Can I return or exchange a product?',
    a: 'We accept returns within 7 days if the product is unused and in original packaging. For exchanges, please contact us via Viber or Facebook before returning the item.',
  },
  {
    q: 'How do I know which scent is right for me?',
    a: 'Browse our Scent Profiles page — each profile explains the fragrance family, top/middle/base notes, and the mood it evokes. You can also message us on Facebook or Viber and we\'ll recommend based on your preferences.',
  },
];

export default function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-nature-bg text-nature-dark pt-24 pb-20">

      <div className="max-w-5xl mx-auto px-4 text-center mb-16">
        <div className="flex items-center justify-center gap-3 mb-5">
          <ScentoriaLogo className="w-9 h-11 text-nature-olive" />
          <h1 className="font-serif text-4xl sm:text-5xl text-nature-dark tracking-wide">{theme.brand.name}</h1>
        </div>
        <p className="text-lg sm:text-xl text-nature-muted max-w-2xl mx-auto leading-relaxed">
          Premium inspired fragrances at honest prices — helping you discover your signature scent.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <Link to="/products" className="bg-nature-olive hover:bg-nature-olive-dark text-white font-semibold px-6 py-3 rounded-xl transition-colors text-sm tracking-wider">
            SHOP NOW
          </Link>
          <Link to="/scents" className="border border-nature-olive/40 text-nature-olive hover:bg-nature-sage/10 px-6 py-3 rounded-xl transition-colors text-sm tracking-wider">
            EXPLORE SCENTS
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <img
              src="https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=700"
              alt="Scentoria perfume collection"
              className="w-full rounded-2xl object-cover h-72 lg:h-96 border border-nature-border"
            />
          </div>
          <div>
            <h2 className="font-serif text-3xl text-nature-dark mb-5">Our Story</h2>
            <div className="space-y-4 text-nature-dark leading-relaxed text-sm">
              <p>
                {theme.brand.name} was founded with one belief: everyone deserves to smell extraordinary. In Myanmar's fragrance market, authentic luxury scents remain out of reach for most. We set out to change that.
              </p>
              <p>
                We carefully craft inspired fragrances that capture the character and soul of iconic designer and niche perfumes — using premium fragrance oils formulated to perform at the same level as their inspirations.
              </p>
              <p>
                Every bottle is filled with care, and every order is personally packed by our team in Yangon. We're not a faceless warehouse — we're fragrance lovers who want to share the joy of great scent with you.
              </p>
            </div>
            <div className="flex items-center gap-5 mt-7">
              {[
                { value: '50+', label: 'Fragrances' },
                { value: '1K+', label: 'Happy Customers' },
              ].map(stat => (
                <div key={stat.label} className="text-center">
                  <p className="font-serif text-2xl text-nature-olive">{stat.value}</p>
                  <p className="text-nature-muted text-xs mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mb-16">
        <h2 className="font-serif text-3xl text-nature-dark text-center mb-2">Why Choose Scentoria</h2>
        <p className="text-nature-muted text-center text-sm mb-8">Quality you can trust, prices you'll love.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            { icon: Package, title: 'Premium Quality', desc: 'High-concentration fragrance oils that perform and last just as long as the originals.' },
            { icon: Award, title: 'Expert Selection', desc: 'Every scent is hand-picked and tested by our team before it reaches our catalogue.' },
            { icon: Heart, title: 'Fair Pricing', desc: 'No celebrity endorsements or extravagant advertising. Just great fragrance at fair cost.' },
            { icon: Shield, title: 'Safe & Cruelty-Free', desc: 'Skin-safe formulations with no animal testing. Safe for daily wear.' },
            { icon: Leaf, title: 'Thoughtful Packaging', desc: 'Clean, minimal packaging designed to protect your fragrance during delivery.' },
            { icon: Truck, title: 'Yangon Delivery', desc: 'Fast, safe delivery across Yangon and selected Myanmar cities within 1–3 business days.' },
          ].map((item) => (
            <div key={item.title} className="bg-nature-card border border-nature-border rounded-xl p-5 hover:border-nature-olive/50 transition-colors group">
              <item.icon className="w-5 h-5 text-nature-olive mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="text-nature-dark font-medium mb-1.5 text-sm">{item.title}</h3>
              <p className="text-nature-muted text-xs leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 mb-16">
        <h2 className="font-serif text-3xl text-nature-dark text-center mb-2">Frequently Asked Questions</h2>
        <p className="text-nature-muted text-sm text-center mb-8">Everything you need to know before ordering.</p>
        <div className="space-y-2">
          {faqs.map((faq, i) => (
            <div key={i} className="bg-nature-card border border-nature-border rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-nature-sage/10 transition-colors"
              >
                <span className="text-nature-dark text-sm font-medium pr-4">{faq.q}</span>
                {openFaq === i
                  ? <ChevronUp className="w-4 h-4 text-nature-olive flex-shrink-0" />
                  : <ChevronDown className="w-4 h-4 text-nature-muted flex-shrink-0" />
                }
              </button>
              {openFaq === i && (
                <div className="px-5 pb-4">
                  <p className="text-nature-muted text-sm leading-relaxed border-t border-nature-border pt-3">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4">
        <h2 className="font-serif text-3xl text-nature-dark text-center mb-2">Get In Touch</h2>
        <p className="text-nature-muted text-sm text-center mb-8">We're here to help you find your perfect fragrance.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <a
            href="tel:+959123456789"
            className="bg-nature-card border border-nature-border rounded-xl p-5 hover:border-nature-olive/50 hover:bg-nature-sage/10 transition-all group text-center"
          >
            <Phone className="w-6 h-6 text-nature-olive mx-auto mb-3 group-hover:scale-110 transition-transform" />
            <p className="text-nature-muted text-xs mb-1">Phone / Viber</p>
            <p className="text-nature-dark text-sm font-medium">+95 9 123 456 789</p>
          </a>
          <a
            href="mailto:hello@scentoria.com"
            className="bg-nature-card border border-nature-border rounded-xl p-5 hover:border-nature-olive/50 hover:bg-nature-sage/10 transition-all group text-center"
          >
            <Mail className="w-6 h-6 text-nature-olive mx-auto mb-3 group-hover:scale-110 transition-transform" />
            <p className="text-nature-muted text-xs mb-1">Email</p>
            <p className="text-nature-dark text-sm font-medium">hello@scentoria.com</p>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-nature-card border border-nature-border rounded-xl p-6 flex gap-4">
            <MapPin className="w-5 h-5 text-nature-olive flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-nature-dark font-medium text-sm mb-1">Delivery Area</p>
              <p className="text-nature-muted text-xs leading-relaxed">
                We deliver across <span className="text-nature-dark">Yangon</span> and selected townships in Myanmar.
                Orders are dispatched from our Yangon warehouse.
              </p>
            </div>
          </div>
          <div className="bg-nature-card border border-nature-border rounded-xl p-6 flex gap-4">
            <Clock className="w-5 h-5 text-nature-olive flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-nature-dark font-medium text-sm mb-1">Business Hours</p>
              <p className="text-nature-muted text-xs leading-relaxed">
                Mon – Sat: <span className="text-nature-dark">9:00 AM – 6:00 PM</span><br />
                Sunday: <span className="text-nature-dark">10:00 AM – 4:00 PM</span><br />
                <span className="text-nature-subtle">Public holidays may vary.</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
