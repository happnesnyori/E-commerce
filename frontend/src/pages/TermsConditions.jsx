import { Link } from 'react-router-dom';

export default function TermsConditions() {
  return (
    <div className="min-h-screen bg-white font-sans">
      <section className="py-16 lg:py-20 bg-[#fefaf6]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="heading-xl text-[#111827] mb-4">
            Terms & Conditions
          </h1>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Products & Orders
            </h2>
            <p className="text-body">
              All clothing products are subject to availability. Product images, colors, sizes, and descriptions are provided as accurately as possible. Prices are shown in Tanzanian Shillings (TZS) and may change without notice.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Delivery
            </h2>
            <p className="text-body">
              We deliver clothing orders to the locations specified during checkout. Delivery fees and delivery times may vary depending on your location and order size.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Returns & Exchanges
            </h2>
            <p className="text-body">
              Customers may request a return or exchange in accordance with our return policy. Clothing items must generally be unused, unworn, and in their original condition. Specific return conditions may apply.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Cancellations
            </h2>
            <p className="text-body">
              If you need to cancel an order, please contact us as soon as possible. Some orders may not be cancellable once processing or delivery has started.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Customer Responsibility
            </h2>
            <p className="text-body">
              Customers are responsible for providing accurate contact and delivery information when placing an order. We are not responsible for delays caused by incorrect information provided by the customer.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Contact
            </h2>
            <p className="text-body">
              For questions about these Terms & Conditions, please contact us through the <Link to="/contact-us" className="text-[#f97316] font-semibold hover:underline">Contact</Link> page.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
