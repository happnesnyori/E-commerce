import { Link } from 'react-router-dom';
import { Shirt, Sparkles, ShoppingBag, Headphones } from 'lucide-react';

export default function AboutUs() {
  const features = [
    {
      icon: Shirt,
      title: 'Quality Fashion',
      description: 'We carefully select clothing that combines quality materials, comfort, durability, and modern style.',
    },
    {
      icon: Sparkles,
      title: 'Latest Styles',
      description: 'Explore fashionable pieces and collections designed to keep your wardrobe fresh and stylish.',
    },
    {
      icon: ShoppingBag,
      title: 'Easy Shopping',
      description: 'Browse our collection, choose your favorite items, and order conveniently from anywhere.',
    },
    {
      icon: Headphones,
      title: 'Customer Support',
      description: 'Our team is available to help with orders, product information, sizing, and other questions.',
    },
  ];

  return (
    <div className="min-h-screen bg-white font-sans">
      <section className="py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="heading-xl text-[#111827] mb-4">
            About ELEGANCE
          </h1>
          <p className="text-body max-w-2xl mx-auto">
            Discover quality fashion, carefully selected styles, and clothing designed to help you look and feel your best.
          </p>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="heading-lg text-[#111827] mb-6">
              Who We Are
            </h2>
            <p className="text-body mb-4">
              We are an online fashion store dedicated to bringing you stylish, comfortable, and quality clothing for every occasion. From everyday essentials to modern statement pieces, we carefully select our collections to make shopping for fashion simple and enjoyable.
            </p>
            <p className="text-body">
              We provide a convenient online shopping experience where customers can browse products, choose their preferred sizes and colors, add products to their cart, and place orders easily.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#fefaf6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="heading-section text-[#111827] mb-3">
              What We Offer
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-center"
              >
                <div className="w-12 h-12 rounded-full bg-[#fff7ed] text-[#f97316] flex items-center justify-center mx-auto mb-4">
                  <feature.icon size={22} />
                </div>
                <h3 className="text-title text-[#111827] mb-2">{feature.title}</h3>
                <p className="text-body-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/shop" className="inline-flex items-center justify-center gap-2 bg-[#f97316] text-white px-8 py-3.5 rounded-full text-sm font-bold shadow-lg shadow-orange-200 hover:bg-[#ea580c] transition-all">
              Shop Collection
            </Link>
            <Link to="/contact-us" className="inline-flex items-center justify-center gap-2 bg-white text-[#f97316] border-2 border-[#f97316] px-8 py-3.5 rounded-full text-sm font-bold hover:bg-[#fff7ed] transition-all">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
