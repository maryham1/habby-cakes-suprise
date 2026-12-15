import { Mail, MapPin, Phone } from "lucide-react";

const ContactPage = () => {
  return (
    <section className="bg-blue-50/50 px-5 py-16">
      <div className="mx-auto max-w-7xl">
        <div className="text-center">
          <span className="rounded-full bg-blue-100 px-4 py-2 text-xs font-semibold text-blue-900">
            Get In Touch
          </span>

          <h1 className="mt-5 font-serif text-4xl font-bold text-blue-950">
            Let's Make Something Special
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">
            Have a celebration coming up or want to surprise someone? Tell us
            what you have in mind. We'd love to hear from you.
          </p>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {/* Contact information */}
          <div className="rounded-3xl bg-blue-950 p-8 text-white">
            <h2 className="font-serif text-2xl font-bold">
              Contact Information
            </h2>

            <p className="mt-3 text-sm leading-6 text-blue-100">
              Reach out to us for orders, bookings and enquiries.
            </p>

            <div className="mt-10 space-y-7">
              <div className="flex items-center gap-4">
                <Phone />
                <div>
                  <p className="text-xs text-blue-200">Phone</p>
                  <p className="text-sm">+234 801 234 5678</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Mail />
                <div>
                  <p className="text-xs text-blue-200">Email</p>
                  <p className="text-sm">hello@surprisedelights.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <MapPin />
                <div>
                  <p className="text-xs text-blue-200">Location</p>
                  <p className="text-sm">Ibadan, Oyo State, Nigeria</p>
                </div>
              </div>
            </div>
          </div>

          {/* Booking form placeholder */}
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-blue-950">
              Send Us a Message
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Fill in your details and tell us what you need.
            </p>

            <div className="mt-8">
              <p className="text-sm text-slate-500">
                Booking and enquiry form will be implemented here.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactPage;
