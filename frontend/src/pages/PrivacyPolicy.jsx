import { Link } from 'react-router-dom';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white font-sans">
      <section className="py-16 lg:py-20 bg-[#fefaf6]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="heading-xl text-[#111827] mb-4">
            Privacy Policy
          </h1>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Information We Collect
            </h2>
            <p className="text-body">
              When you create an account, place an order, or contact us, we may collect your name, phone number, email address, delivery address, and order details.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              How We Use Your Information
            </h2>
            <p className="text-body">
              We use your information to process orders, arrange deliveries, provide customer support, manage your account, and improve our products and services.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Data Protection
            </h2>
            <p className="text-body">
              We take reasonable steps to protect your personal information from unauthorized access, misuse, or disclosure. We do not sell your personal information to third parties.
            </p>
          </div>

          <div>
            <h2 className="heading-md text-[#111827] mb-3">
              Contact
            </h2>
            <p className="text-body">
              For any privacy-related questions, please contact us through the <Link to="/contact-us" className="text-[#f97316] font-semibold hover:underline">Contact</Link> page.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
