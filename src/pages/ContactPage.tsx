
import { useState, type FormEvent } from "react";
import {
  Phone,
  MapPin,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";

import { createBooking } from "../services/booking.service";
import type { BookingType } from "../types/booking.types";

const bookingOptions = [
  "Cakes",
  "Surprise Delivery",
  "Event Hosting",
  "Other",
];

const bookingTypeMap: Record<string, BookingType> = {
  Cakes: "CAKES",
  "Surprise Delivery": "SURPRISE_DELIVERY",
  "Event Hosting": "EVENT_HOSTING",
  Other: "OTHER",
};

const locationAddress =
  "Wuraola area beside Abegi house, off campus, Iree/Osogbo, Osun State, Nigeria.";

const directionsUrl =
  "https://www.google.com/maps/search/?api=1&query=Wuraola%20area%20beside%20Abegi%20house%2C%20off%20campus%2C%20Iree%2C%20Osun%20State%2C%20Nigeria";

const mapUrl =
  "https://maps.google.com/maps?q=Wuraola%20area%20beside%20Abegi%20house%2C%20off%20campus%2C%20Iree%2C%20Osun%20State%2C%20Nigeria&t=&z=15&ie=UTF8&iwloc=&output=embed";

type FormErrors = Partial<
  Record<
    | "fullName"
    | "phone"
    | "bookingType"
    | "otherRequest"
    | "eventDate"
    | "location"
    | "details",
    string
  >
>;

const inputClass = (hasError: boolean) =>
  `w-full rounded-xl border bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-400 focus:ring-4 ${
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-[#1765D1] focus:ring-blue-100"
  }`;

const ErrorMessage = ({ message }: { message?: string }) => {
  if (!message) return null;

  return (
    <p className="mt-2 text-xs font-medium text-red-500" role="alert">
      {message}
    </p>
  );
};

const ContactPage = () => {
  const [bookingType, setBookingType] = useState("");
  const [otherRequest, setOtherRequest] = useState("");
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (formData: FormData): FormErrors => {
    const validationErrors: FormErrors = {};

    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const location = String(formData.get("location") || "").trim();
    const details = String(formData.get("details") || "").trim();
    const eventDate = String(formData.get("eventDate") || "");

    if (!fullName) {
      validationErrors.fullName = "Please enter your full name.";
    } else if (fullName.length < 2) {
      validationErrors.fullName = "Your name must be at least 2 characters.";
    }

    if (!phone) {
      validationErrors.phone = "Please enter your phone number.";
    } else if (!/^[+\d][\d\s()-]{6,19}$/.test(phone)) {
      validationErrors.phone = "Please enter a valid phone number.";
    }

    if (!bookingType) {
      validationErrors.bookingType = "Please select what you would like to book.";
    }

    if (bookingType === "Other" && !otherRequest.trim()) {
      validationErrors.otherRequest = "Please specify what you would like to book.";
    }

    if (eventDate) {
      const selectedDate = new Date(`${eventDate}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (Number.isNaN(selectedDate.getTime())) {
        validationErrors.eventDate = "Please enter a valid event date.";
      } else if (selectedDate < today) {
        validationErrors.eventDate = "Event date cannot be in the past.";
      }
    }

    if (!location) {
      validationErrors.location = "Please enter your event or delivery location.";
    } else if (location.length < 3) {
      validationErrors.location = "Please enter a more specific location.";
    }

    if (details.length > 2000) {
      validationErrors.details = "Your message cannot exceed 2000 characters.";
    }

    return validationErrors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setSubmitError("");

    const form = e.currentTarget;
    const formData = new FormData(form);

    const validationErrors = validateForm(formData);

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstInvalidField = Object.keys(validationErrors)[0];

      document.getElementById(firstInvalidField)?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      await createBooking({
        fullName: String(formData.get("fullName") || "").trim(),
        phoneNumber: String(formData.get("phone") || "").trim(),
        bookingType: bookingTypeMap[bookingType],
        otherRequest:
          bookingType === "Other" ? otherRequest.trim() : undefined,
        eventDate: String(formData.get("eventDate") || "") || undefined,
        eventLocation: String(formData.get("location") || "").trim(),
        message: String(formData.get("details") || "").trim() || undefined,
      });

      form.reset();
      setBookingType("");
      setOtherRequest("");
      setErrors({});
      setShowConfirmation(true);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      // Display backend field validation errors beneath their fields.
      const fieldErrors: FormErrors = {};
      const errorLines = message.split("\n");

      errorLines.forEach((line) => {
        const separatorIndex = line.indexOf(":");

        if (separatorIndex === -1) return;

        const field = line.slice(0, separatorIndex).trim();
        const fieldMessage = line.slice(separatorIndex + 1).trim();

        const fieldMap: Record<string, keyof FormErrors> = {
          fullName: "fullName",
          phoneNumber: "phone",
          bookingType: "bookingType",
          otherRequest: "otherRequest",
          eventDate: "eventDate",
          eventLocation: "location",
          message: "details",
        };

        const mappedField = fieldMap[field];

        if (mappedField) {
          fieldErrors[mappedField] = fieldMessage;
        }
      });

      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      } else {
        setSubmitError(message);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-white">
      {/* Full-width Hero Section */}
      <div className="relative w-full overflow-hidden bg-[#021C73] px-5 py-15 text-left md:px-8 md:py-20 md:text-center lg:px-10">
        <div className="relative z-10 mx-auto mt-10 max-w-4xl md:mt-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white">
            <Sparkles size={14} />
            Contact Us
          </span>

          <h1 className="mt-5 font-serif text-2xl font-bold leading-tight text-white sm:text-3xl lg:text-4xl">
            Let's Make Your
            <span className="text-blue-300"> Special Moments </span>
            Unforgettable.
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-blue-100 md:mt-6 sm:text-base">
            Have a celebration in mind? Get in touch with us and let's
            discuss how we can make your special moments even more memorable
            with beautiful cakes, thoughtful surprises and unforgettable
            celebrations.
          </p>
        </div>
      </div>

      {/* Contact Details and Booking Form */}
      <div className="mx-auto grid max-w-7xl items-start gap-12 px-5 py-10 md:grid-cols-2 md:gap-16 md:px-8 lg:px-10 lg:py-15">
        {/* Left Column - Contact Information */}
        <div className="max-w-xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#1765D1]">
            Get In Touch
          </span>

          <h2 className="mt-3 font-serif text-2xl font-bold leading-tight text-[#021C73] sm:text-3xl">
            Let's Talk About Your Special Day
          </h2>

          <p className="mt-4 text-sm leading-8 text-slate-600 sm:text-base">
            We're here to answer your questions, discuss your booking
            requirements and help you create something special. Whether it's
            a cake, a surprise delivery or an event, we'd love to hear from
            you.
          </p>

          <div className="mt-2 border-t border-slate-200 md:mt-4">
            {/* Location */}
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-4 border-b border-slate-200 py-5 transition hover:text-[#1765D1]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
                <MapPin size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#021C73]">
                  Our Location
                </p>

                <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">
                  {locationAddress}
                </p>
              </div>
            </a>

            {/* Phone */}
            <a
              href="tel:+2349031836785"
              className="flex items-center gap-4 border-b border-slate-200 py-5 transition hover:text-[#1765D1]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
                <Phone size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#021C73]">Call Us</p>
                <p className="mt-1 text-sm text-slate-500">
                  +234 903 183 6785
                </p>
              </div>
            </a>

            {/* WhatsApp */}
            <a
              href="https://wa.me/2349031836785"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 py-5 transition hover:text-[#1765D1]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#1765D1]">
                <MessageCircle size={19} />
              </div>

              <div>
                <p className="text-sm font-bold text-[#021C73]">WhatsApp</p>
                <p className="mt-1 text-sm text-slate-500">
                  +234 903 183 6785
                </p>
              </div>
            </a>
          </div>

          {/* Map */}
          <div className="mt-3 overflow-hidden rounded-2xl border border-blue-100">
            <iframe
              title="Habby Cakes and Surprise location map"
              src={mapUrl}
              width="100%"
              height="300"
              style={{ border: 0, display: "block" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>

        {/* Right Column - Booking Enquiry */}
        <div className="rounded-3xl border border-blue-100 bg-white p-6 shadow-[0_10px_50px_rgba(2,28,115,0.07)] sm:p-9">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#1765D1]">
              Booking Enquiry
            </span>

            <h2 className="mt-3 font-serif text-2xl font-bold text-[#021C73] sm:text-3xl">
              Tell Us What You Need
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Fill in the details below so we can understand your request.
            </p>
          </div>

          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {/* Full Name */}
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Full Name <span className="text-red-500">*</span>
              </label>

              <input
                id="fullName"
                name="fullName"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                className={inputClass(Boolean(errors.fullName))}
                onChange={() =>
                  setErrors((prev) => ({ ...prev, fullName: undefined }))
                }
              />

              <ErrorMessage message={errors.fullName} />
            </div>

            {/* Phone Number */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Phone Number <span className="text-red-500">*</span>
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="e.g. 08012345678"
                autoComplete="tel"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? "phone-error" : undefined}
                className={inputClass(Boolean(errors.phone))}
                onChange={() =>
                  setErrors((prev) => ({ ...prev, phone: undefined }))
                }
              />

              <ErrorMessage message={errors.phone} />
            </div>

            {/* Booking Type */}
            <div>
              <label
                htmlFor="bookingType"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                What Would You Like to Book?{" "}
                <span className="text-red-500">*</span>
              </label>

              <select
                id="bookingType"
                name="bookingType"
                value={bookingType}
                aria-invalid={Boolean(errors.bookingType)}
                className={`${inputClass(Boolean(errors.bookingType))} text-slate-600`}
                onChange={(e) => {
                  setBookingType(e.target.value);
                  setOtherRequest("");
                  setErrors((prev) => ({
                    ...prev,
                    bookingType: undefined,
                    otherRequest: undefined,
                  }));
                }}
              >
                <option value="">Select a booking type</option>

                {bookingOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <ErrorMessage message={errors.bookingType} />
            </div>

            {/* Other Request */}
            {bookingType === "Other" && (
              <div>
                <label
                  htmlFor="otherRequest"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Please Specify <span className="text-red-500">*</span>
                </label>

                <input
                  id="otherRequest"
                  name="otherRequest"
                  type="text"
                  value={otherRequest}
                  onChange={(e) => {
                    setOtherRequest(e.target.value);
                    setErrors((prev) => ({
                      ...prev,
                      otherRequest: undefined,
                    }));
                  }}
                  placeholder="Tell us what you'd like to book"
                  aria-invalid={Boolean(errors.otherRequest)}
                  className={inputClass(Boolean(errors.otherRequest))}
                />

                <ErrorMessage message={errors.otherRequest} />
              </div>
            )}

            {/* Event Date - Optional */}
            <div>
              <label
                htmlFor="eventDate"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Event Date <span className="text-slate-400">(Optional)</span>
              </label>

              <input
                id="eventDate"
                name="eventDate"
                type="date"
                min={new Date().toLocaleDateString("en-CA")}
                aria-invalid={Boolean(errors.eventDate)}
                className={`${inputClass(Boolean(errors.eventDate))} text-slate-600`}
                onChange={() =>
                  setErrors((prev) => ({ ...prev, eventDate: undefined }))
                }
              />

              <ErrorMessage message={errors.eventDate} />
            </div>

            {/* Location */}
            <div>
              <label
                htmlFor="location"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Event / Delivery Location{" "}
                <span className="text-red-500">*</span>
              </label>

              <input
                id="location"
                name="location"
                type="text"
                placeholder="Where should we deliver or host the event?"
                aria-invalid={Boolean(errors.location)}
                className={inputClass(Boolean(errors.location))}
                onChange={() =>
                  setErrors((prev) => ({ ...prev, location: undefined }))
                }
              />

              <ErrorMessage message={errors.location} />
            </div>

            {/* Request Details - Optional */}
            <div>
              <label
                htmlFor="details"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Tell Us More About Your Request{" "}
                <span className="text-slate-400">(Optional)</span>
              </label>

              <textarea
                id="details"
                name="details"
                rows={5}
                maxLength={2000}
                placeholder="Share your ideas, preferred designs, quantity, budget or any special instructions..."
                aria-invalid={Boolean(errors.details)}
                className={`${inputClass(Boolean(errors.details))} resize-none`}
                onChange={() =>
                  setErrors((prev) => ({ ...prev, details: undefined }))
                }
              />

              <ErrorMessage message={errors.details} />
            </div>

            {/* General Submission Error */}
            {submitError && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-600"
              >
                {submitError}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#021C73] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#1765D1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Sending Request..." : "Send Booking Request"}

              {!isSubmitting && <Send size={17} />}
            </button>

            <p className="text-center text-xs leading-5 text-slate-400">
              Your details will help us understand your request and prepare
              for your booking.
            </p>
          </form>
        </div>
      </div>

      {/* Successful Booking Confirmation Modal */}
      {showConfirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#021C73]/60 px-5 backdrop-blur-sm"
          onClick={() => setShowConfirmation(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cancel Button */}
            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              aria-label="Cancel confirmation"
              className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={20} />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-[#1765D1]">
              <Sparkles size={30} />
            </div>

            <h3 className="mt-6 font-serif text-2xl font-bold text-[#021C73]">
              Thank You!
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              Your booking request has been received successfully!
              Habby Cakes & Surprise will contact you shortly.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

export default ContactPage;
