import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  ShoppingCart,
  Check,
  Shirt,
  Cloud,
  Watch,
  Footprints
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { api } from '../services/api';

const IconPants = ({ size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M6 3h12l-1 18H7z" />
    <path d="M7 3h10" />
  </svg>
);

const IconDress = ({ size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 2l2 8h6l-1 12H7L6 10h6z" />
  </svg>
);

const IconHoodie = ({ size = 18, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 3l8 6v12H4V9z" />
    <path d="M8 21h8" />
    <path d="M12 3v6" />
  </svg>
);

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [prodsData, catsData] = await Promise.all([
          api.products.list({ limit: 8 }),
          api.products.categories(),
        ]);
        if (!cancelled) {
          setProducts(prodsData || []);
          setCategories(catsData || []);
        }
      } catch (err) {
        console.error('Failed to load products for home', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const displayCategories = categories.length > 0 ? categories.slice(0, 5) : [
    'Shirts', 'Pants', 'Jackets', 'Dresses', 'Hoodies'
  ];

  const categoryIconMap = {
    Shirts: Shirt,
    Tops: Shirt,
    'T-Shirts': Shirt,
    'Tshirts': Shirt,
    Dresses: IconDress,
    Hoodies: IconHoodie,
    Knitwear: Shirt,
    Pants: IconPants,
    Bottoms: IconPants,
    Trousers: IconPants,
    Jeans: IconPants,
    Jackets: Cloud,
    Outerwear: Cloud,
    Accessories: Watch,
    Shoes: Footprints,
  };

  const getCategoryIcon = (name) => {
    const normalized = name.trim();
    const IconComponent = categoryIconMap[normalized];
    if (IconComponent) return IconComponent;
    if (/shirt|top|tshirt|t-shirt|dress|hoodie|knit/i.test(normalized)) return Shirt;
    if (/pant|bottom|trouser|jean/i.test(normalized)) return IconPants;
    if (/jacket|outer/i.test(normalized)) return Cloud;
    if (/dress/i.test(normalized)) return IconDress;
    if (/hoodie/i.test(normalized)) return IconHoodie;
    if (/accessor|watch|glass/i.test(normalized)) return Watch;
    if (/shoe|foot/i.test(normalized)) return Footprints;
    return Shirt;
  };

  return (
    <div className="min-h-screen bg-white font-sans">

      {/* Hero / Promotional Section */}
      <section className="relative overflow-hidden bg-[#fefaf6] mx-4 sm:mx-6 lg:mx-8 rounded-[2rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 lg:pt-24 pb-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            {/* Left Content */}
            <div className="max-w-xl">
              <span className="inline-block text-xs font-bold uppercase text-[#f97316] mb-4">
                New Collection
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-extrabold text-[#111827] leading-tight mb-6">
                Style Made for <span className="text-[#f97316]">Every Day</span>
              </h1>
              <p className="text-base sm:text-lg text-[#64748b] leading-relaxed mb-8 max-w-lg">
                Discover carefully selected clothing designed to bring comfort, confidence, and effortless style to your everyday wardrobe.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <Link
                  to="/shop"
                  className="inline-flex items-center justify-center gap-2 bg-[#f97316] text-white px-8 py-3.5 rounded-full text-sm font-bold hover:bg-[#ea580c] transition-all active:scale-95"
                >
                  Explore More
                  <ArrowRight size={18} />
                </Link>
              </div>
            </div>

              {/* Right Hero Image */}
              <div className="relative flex justify-center lg:justify-end">
                {/* Decorative Circle Backdrop */}
                <div className="decorative-circle w-[120%] h-[120%] -top-[10%] -right-[10%] border-[#f97316]" style={{ maxWidth: '500px', maxHeight: '500px' }} />

                <div className="relative w-full max-w-xs sm:max-w-sm aspect-[3/4] rounded-[2rem] overflow-hidden shadow-2xl">
                  <img
                    src="/photo-1.jpg"
                    alt="Fashion Collection"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

           </div>
         </div>
       </section>

      {/* Shop by Category Section */}
      <section className="py-20 lg:py-28 bg-white mx-4 sm:mx-6 lg:mx-8 rounded-[2rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <h2 className="heading-section text-[#111827] mb-3">
              Shop by Category
            </h2>
            <p className="text-body-sm mt-3 max-w-xl mx-auto">
              Browse our collections by category and find exactly what you are looking for.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {displayCategories.map((cat) => {
              const CategoryIcon = getCategoryIcon(cat);
              return (
                <Link
                  key={cat}
                  to={`/shop?category=${encodeURIComponent(cat)}`}
                  className="group bg-[#fefaf6] rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 text-center"
                >
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#fff7ed] text-[#f97316] flex items-center justify-center mx-auto mb-2 sm:mb-3 group-hover:scale-110 transition-transform">
                    <CategoryIcon size={18} />
                  </div>
                  <h3 className="font-bold text-xs sm:text-sm text-[#111827] line-clamp-1">{cat}</h3>
                </Link>
              );
            })}
          </div>
          <div className="text-center mt-8">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-[#f97316] text-white px-8 py-3 rounded-full text-sm font-bold shadow-lg shadow-orange-200 hover:bg-[#ea580c] transition-all hover:shadow-xl hover:shadow-orange-200 active:scale-95"
            >
              View All Categories
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-20 lg:py-28 bg-[#fefaf6] mx-4 sm:mx-6 lg:mx-8 rounded-[2rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="text-center mb-10 lg:mb-14">
            <h2 className="heading-section text-[#111827] mb-3">
              Best Featured Products
            </h2>
            <p className="text-body-sm mt-3 max-w-xl mx-auto">
              Handpicked selection of our latest arrivals and customer favorites.
            </p>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-8 h-8 border-3 border-[#f97316] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-[#64748b] font-medium">Loading products...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* View All Products CTA */}
          <div className="text-center mt-12">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-[#f97316] text-white px-10 py-3.5 rounded-full text-sm font-bold shadow-lg shadow-orange-200 hover:bg-[#ea580c] transition-all hover:shadow-xl hover:shadow-orange-200 active:scale-95"
            >
              View All Products
              <ArrowRight size={18} />
            </Link>
          </div>

        </div>
      </section>

      {/* Brand / About Section */}
      <section className="py-20 lg:py-28 bg-white mx-4 sm:mx-6 lg:mx-8 rounded-[2rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            {/* Left Image */}
            <div className="relative">
              <div className="aspect-[3/4] rounded-[2rem] overflow-hidden shadow-xl max-w-sm">
                <img
                  src="/photo-2.jpg"
                  alt="Our Brand"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right Content */}
            <div>
              <span className="inline-block text-xs font-bold uppercase text-[#f97316] mb-3">
                About ELEGANCE
              </span>
              <h2 className="heading-lg text-[#111827] mb-6 leading-tight">
                More Than Just Clothing
              </h2>
              <p className="text-body mb-6">
                We are an online fashion store dedicated to bringing you stylish, comfortable, and quality clothing for every occasion. From everyday essentials to modern statement pieces, we carefully select our collections to make shopping for fashion simple and enjoyable.
              </p>

              <ul className="space-y-3 mb-8">
                {[
                  'Quality you can feel in every stitch',
                  'Styles made for everyday life',
                  'Comfortable fabrics for all-day wear',
                  'Designed with purpose and passion',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-[#111827]">
                    <span className="w-5 h-5 rounded-full bg-[#fff7ed] text-[#f97316] flex items-center justify-center flex-shrink-0">
                      <Check size={12} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/who-we-are"
                  className="inline-flex items-center gap-2 bg-white text-[#f97316] border-2 border-[#f97316] px-6 py-3 rounded-full text-sm font-bold hover:bg-[#fff7ed] transition-all"
                >
                  About ELEGANCE
                </Link>
                <Link
                  to="/who-we-are"
                  className="inline-flex items-center gap-2 bg-[#111827] text-white px-6 py-3 rounded-full text-sm font-bold hover:bg-[#1f2937] transition-all"
                >
                  Who We Are
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 lg:py-28 bg-[#fefaf6] mx-4 sm:mx-6 lg:mx-8 rounded-[2rem]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 lg:mb-16">
            <h2 className="heading-section text-[#111827] mb-3">
              Why Choose Us
            </h2>
            <p className="text-body-sm mt-3 max-w-xl mx-auto">
              We are committed to providing the best shopping experience with quality products and exceptional service.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              { icon: Sparkles, title: 'Quality Materials', desc: 'Comfortable fabrics and carefully selected materials for lasting wear.' },
              { icon: ShieldCheck, title: 'Modern Designs', desc: 'Contemporary styles designed for everyday fashion and comfort.' },
              { icon: ShoppingCart, title: 'Easy Shopping', desc: 'Simple browsing, smooth checkout, and secure payment options.' },
              { icon: Truck, title: 'Fast Delivery', desc: 'Reliable delivery so your new style reaches you quickly and safely.' },
            ].map((feature) => (
              <div
                key={feature.title}
                className="group bg-white rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-[#fff7ed] text-[#f97316] flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <feature.icon size={22} />
                </div>
                <h3 className="font-bold text-sm text-[#111827] mb-1.5">{feature.title}</h3>
                <p className="text-xs text-[#64748b] leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
