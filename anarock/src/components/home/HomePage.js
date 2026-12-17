"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PrivacyNotice from "@/components/common/PrivacyNotice";
import {
  SECURITY_CHECK_MESSAGE,
  useFormGuard,
} from "@/components/common/FormGuard";
import HeroSection from "@/components/home/HeroSection";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Users,
  Sparkles,
  BarChart3,
  Handshake,
  Leaf,
  Brain,
  Minus,
  Plus,
  ArrowRight,
  Search,
  Compass,
  Scale,
  CheckCircle2,
  ChevronDown,
} from "lucide-react";
import { PHONE_COUNTRIES as phoneCountries } from "@/lib/phoneCountries";


const popularCities = [
  {
    name: "Bengaluru",
    slug: "bengaluru",
    url: "https://images.unsplash.com/photo-1720954006045-6b801f7f919e?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0",
  },
  {
    name: "Chennai",
    slug: "chennai",
    url: "https://images.unsplash.com/photo-1616843413587-9e3a37f7bbd8?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0",
  },
  {
    name: "Delhi",
    slug: "delhi",
    url: "https://plus.unsplash.com/premium_photo-1697729438410-d53c666e3810?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0",
  },
  {
    name: "Gurugram",
    slug: "gurugram",
    url: "https://images.unsplash.com/photo-1707549573382-de5ebcb30dae?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0",
  },
  {
    name: "Hyderabad",
    slug: "hyderabad",
    url: "https://images.unsplash.com/photo-1657981630164-769503f3a9a8?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0",
  },
  {
    name: "Kolkata",
    slug: "kolkata",
    url: "https://images.unsplash.com/photo-1682582036641-91dfe7b66ba6?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0",
  },
  {
    name: "Mumbai",
    slug: "mumbai",
    url: "https://images.unsplash.com/photo-1569758267239-d08deb78bb1a?q=80&w=2487&auto=format&fit=crop&ixlib=rb-4.1.0",
  },
  {
    name: "Noida",
    slug: "noida",
    url: "https://images.unsplash.com/photo-1661858435242-ed971767e954?w=800&auto=format&fit=crop&q=60&ixlib=rb-4.1.0",
  },
  {
    name: "Pune",
    slug: "pune",
    url: "https://images.unsplash.com/photo-1608019425630-bec4810ccb60?q=80&w=1335&auto=format&fit=crop&ixlib=rb-4.1.0",
  },
];


const features = [
  {
    icon: Users,
    title: "Client-Centric",
    desc: "Advisory shaped around your business objectives, real estate needs and long-term priorities.",
  },
  {
    icon: Sparkles,
    title: "AI-Enabled",
    desc: "Technology and AI integrated into research, analysis and decision-making to deliver smarter outcomes.",
  },
  {
    icon: BarChart3,
    title: "Data-Driven",
    desc: "Data, analytics and market evidence that inform every stage of the real estate decision-making process.",
  },
  {
    icon: Handshake,
    title: "Transaction Expertise",
    desc: "End-to-end support from strategy and site selection through negotiations and transaction execution.",
  },
  {
    icon: Leaf,
    title: "Sustainability-Focused",
    desc: "Integrating sustainability and ESG considerations into your overall strategy",
  },
  {
    icon: Brain,
    title: "Market Intelligence",
    desc: "Deep market knowledge and granular insights to identify opportunities, assess risks and guide decisions.",
  },
];

const journey = [
  {
    icon: Compass,
    title: "Define",
    desc: "Mention location, space, budget and other preferences to define what you're looking for.",
  },
  {
    icon: Search,
    title: "Discover",
    desc: "Browse properties that match your requirements and discover relevant locations, buildings and spaces.",
  },
  {
    icon: Scale,
    title: "Evaluate",
    desc: "Shortlist your preferred properties and compare them side by side across key parameters.",
  },
  {
    icon: CheckCircle2,
    title: "Decide",
    desc: " Review property details, insights and comparisons to identify the option that best meets your needs.",
  },
  {
    icon: Handshake,
    title: "Connect",
    desc: "Connect with our team to discuss your shortlisted property and move forward with your requirement.",
  },
];

function GlassField({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
  min,
  pattern,
  title,
}) {
  const [error, setError] = useState("");
  const errorId = `${name}-error`;
  const checkEmail = (input) => {
    const value = input.value.trim();
    const message = value && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)
      ? "Enter a valid email address, e.g. name@company.com."
      : "";
    input.setCustomValidity(message);
    return message;
  };
  const emailProps = type === "email"
    ? {
      onBlur: (event) => setError(checkEmail(event.target)),
      onInvalid: (event) => setError(checkEmail(event.target) || event.target.validationMessage),
      onChange: (event) => { checkEmail(event.target); setError(""); },
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? errorId : undefined,
    }
    : {};
  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className="text-xs font-semibold tracking-wide text-black">
        {label} {required && <span className="text-[#A054A0]">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        min={min}
        pattern={pattern}
        title={title}
        {...emailProps}
        step={type === "number" ? "any" : undefined}
        placeholder={placeholder}
        className="w-full min-w-0 h-[clamp(2.75rem,5vh,3.5rem)] rounded-xl border border-[#A054A0]/20 bg-white/70 px-4 text-sm font-medium text-black outline-none transition-all duration-200 placeholder:text-black/40 hover:bg-white focus:border-[#A054A0] focus:bg-white focus:ring-[3px] focus:ring-[#A054A0]/10"
      />
      {error && (
        <p id={errorId} className="text-xs font-medium text-red-700">{error}</p>
      )}
    </div>
  );
}


function SectionHeading({ children, subtitle, className = "" }) {
  return (
    <div className={`mx-auto mb-10 max-w-4xl text-center ${className}`}>
      <h2 className="text-3xl font-semibold tracking-tight text-black sm:text-4xl">
        {children}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base leading-7 text-slate-700">{subtitle}</p>
      )}
    </div>
  );
}
function PhoneInput({
  phone,
  selectedCountry,
  countryOpen,
  setCountryOpen,
  countrySearch,
  setCountrySearch,
  phoneError,
  handlePhoneChange,
  handleCountrySelect,
  filteredCountries,
  countrySearchRef,
}) {
  return (
    <div className={`min-w-0 space-y-1.5 relative ${countryOpen ? "z-50" : "z-10"}`}>
      <label
        htmlFor="requirement-phone"
        className="text-xs font-semibold tracking-wide text-black"
      >
        Contact Number <span className="ml-1 text-[#A054A0]">*</span>
      </label>

      <div className="relative">
        <div
          className={`flex h-[clamp(2.75rem,5vh,3.5rem)] w-full min-w-0 overflow-visible rounded-xl border bg-white/70 shadow-sm backdrop-blur-md transition-all duration-200 ${phoneError
            ? "border-[#A054A0] ring-2 ring-[#A054A0]/10"
            : countryOpen
              ? "border-[#A054A0] bg-white ring-[3px] ring-[#A054A0]/10 shadow-lg"
              : "border-[#A054A0]/20 hover:border-[#A054A0] hover:bg-white focus-within:border-[#A054A0] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#A054A0]/10"
            }`}
        >
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setCountryOpen((prev) => !prev)}
              aria-expanded={countryOpen}
              aria-haspopup="listbox"
              aria-label={`Country code: ${selectedCountry.name} ${selectedCountry.dial}`}
              className="flex h-full items-center gap-1.5 rounded-l-xl border-r border-[#A054A0]/20 bg-white/60 px-3 text-[13px] sm:text-sm font-semibold text-black outline-none transition-all duration-150 hover:bg-white active:scale-95"
            >
              <span aria-hidden="true" className="text-[16px] sm:text-[18px] leading-none">
                {selectedCountry.flag}
              </span>
              <span className="whitespace-nowrap font-medium text-black">{selectedCountry.dial}</span>
              <ChevronDown
                size={14}
                strokeWidth={2}
                className={`transition-transform duration-200 ${countryOpen ? "rotate-180 text-[#A054A0]" : "text-black"
                  }`}
              />
            </button>

            {countryOpen && (
              <div className="absolute left-0 top-[calc(100%+8px)] z-[9999] w-[310px] max-w-[calc(100vw-20px)] overflow-hidden rounded-xl border border-white/90 bg-white/95 shadow-2xl backdrop-blur-2xl">
                <div className="border-b border-black/10 p-3">
                  <div className="flex items-center gap-2 rounded-xl border border-[#A054A0]/20 bg-white/70 px-3 shadow-inner">
                    <Search size={14} className="shrink-0 text-black/40" />
                    <input
                      ref={countrySearchRef}
                      type="text"
                      value={countrySearch}
                      onChange={(event) => setCountrySearch(event.target.value)}
                      placeholder="Search country or code..."
                      autoFocus
                      className="h-9 min-w-0 flex-1 bg-transparent text-[10px] sm:text-sm font-normal text-black outline-none placeholder:text-black/40"
                    />
                    {countrySearch && (
                      <button
                        type="button"
                        onClick={() => setCountrySearch("")}
                        className="flex h-5 w-5 items-center justify-center rounded-xl hover:bg-black/10"
                      >
                        <span className="text-black">×</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-[250px] overflow-y-auto overscroll-contain p-1.5 space-y-1">
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((country) => {
                      const isSelected =
                        country.code === selectedCountry.code &&
                        country.dial === selectedCountry.dial;

                      return (
                        <button
                          key={`${country.code}-${country.dial}`}
                          type="button"
                          onClick={() => handleCountrySelect(country)}
                          className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-[13px] transition-colors sm:text-sm ${isSelected
                            ? "bg-[#A054A0] font-semibold text-white shadow-sm"
                            : "text-black hover:bg-[#A054A0]/10 hover:text-[#A054A0]"
                            }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[16px] leading-none">
                              {country.flag}
                            </span>
                            <span className="min-w-0 truncate font-medium">
                              {country.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[12px] font-medium ${isSelected ? "text-white" : "text-black/70"}`}>
                              {country.dial}
                            </span>
                            {isSelected && (
                              <CheckCircle2 size={14} className="shrink-0 text-white ml-2" />
                            )}
                          </div>
                        </button>
                      );
                    })
                  ) : (
                    <div className="px-3 py-6 text-center text-[13px] text-black/60">
                      No country found
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <input
            id="requirement-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={handlePhoneChange}
            placeholder="Enter phone number"
            required
            autoComplete="tel-national"
            aria-invalid={phoneError ? true : undefined}
            aria-describedby={phoneError ? "requirement-phone-error" : undefined}
            className="min-w-0 flex-1 rounded-r-xl bg-transparent px-3 text-[13px] sm:text-sm font-medium text-black outline-none placeholder:text-black/40"
          />
        </div>

        {phoneError && (
          <p id="requirement-phone-error" role="alert" className="mt-1.5 text-[12px] font-medium text-[#A054A0]">{phoneError}</p>
        )}
      </div>
    </div>
  );
}

function JourneyCard({ item, index }) {
  const shouldReduceMotion = useReducedMotion();

  const cardVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 50,
      scale: shouldReduceMotion ? 1 : 0.985,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.7,
        delay: shouldReduceMotion ? 0 : index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -30px 0px" }}
      className="group relative h-full min-w-0"
    >
      <motion.div
        whileHover={
          shouldReduceMotion
            ? undefined
            : {
              y: -6,
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
            }
        }
        className="relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-xl border border-white/85 bg-white/95 p-5 shadow-xl backdrop-blur-xl transition-[border-color,box-shadow] duration-500 hover:border-[#A054A0] hover:shadow-2xl min-[400px]:min-h-[310px] min-[600px]:min-h-[320px] md:min-h-[340px] md:p-6 xl:min-h-[370px] xl:p-7 2xl:min-h-[390px] 2xl:p-8"
      >
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#A054A0]/[0.05] via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" aria-hidden="true" />
        <div className="relative z-10 flex items-start justify-between">
          <motion.div
            whileHover={shouldReduceMotion ? undefined : { rotate: 6, scale: 1.06 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#A054A0]/20 bg-[#A054A0]/10 text-[#A054A0] transition-colors duration-500 group-hover:bg-[#A054A0] group-hover:text-white sm:h-12 sm:w-12 xl:h-14 xl:w-14"
          >
            <item.icon className="h-[1.15rem] w-[1.15rem] min-[600px]:h-5 min-[600px]:w-5 xl:h-[1.35rem] xl:w-[1.35rem]" />
          </motion.div>
          <span className="pointer-events-none absolute -right-2 -top-3 select-none text-[4.5rem] font-extrabold leading-none tracking-[-0.07em] text-black/[0.04] transition-all duration-700 group-hover:scale-105 group-hover:text-[#A054A0]/[0.08] min-[400px]:text-[5rem] xl:-right-4 xl:-top-5">
            0{index + 1}
          </span>
        </div>
        <div className="relative z-10 mt-8 min-[400px]:mt-9 md:mt-10 xl:mt-12">
          <h3 className="max-w-full pb-1 text-[1.35rem] font-bold leading-[1.1] tracking-[-0.04em] text-black min-[400px]:text-[1.45rem] sm:text-[1.5rem] xl:text-[1.7rem]">
            {item.title}
          </h3>
          <p className="mt-3 max-w-full text-[0.80rem] leading-[1.65] text-black/70 min-[400px]:text-[0.87rem] sm:text-[0.88rem] xl:mt-4 xl:text-[0.93rem]">
            {item.desc}
          </p>
        </div>
        <div className="relative z-10 mt-auto pt-6 xl:pt-8">
          <div className="h-px w-9 bg-black/10 transition-all duration-500 group-hover:w-16 group-hover:bg-[#A054A0] xl:w-10 xl:group-hover:w-20" />
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-[2px] z-0 origin-left scale-x-0 bg-gradient-to-r from-[#A054A0] to-[#DFA2DF] transition-transform duration-700 group-hover:scale-x-100" aria-hidden="true" />
      </motion.div>
    </motion.div>
  );
}

function PremiumDropdown({ id, name, value, placeholder, options, onChange }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!event.target.closest(`[data-dropdown="${id}"]`)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [id]);

  const selectedOption = options.find((option) => option.value === value);

  return (
    <div className={`relative w-full ${open ? "z-50" : "z-10"}`} data-dropdown={id}>
      <input type="hidden" id={id} name={name} value={value} />
      <button
        type="button"
        id={`${id}-button`}
        aria-labelledby={`${id}-label ${id}-button`}
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`group relative flex w-full h-[clamp(2.75rem,5vh,3.5rem)] items-center justify-between rounded-xl border px-4 text-left text-sm font-medium outline-none transition-all duration-200 ${open
          ? "border-[#A054A0] bg-white ring-[3px] ring-[#A054A0]/10 shadow-lg"
          : "border-[#A054A0]/20 bg-white/70 hover:border-[#A054A0] hover:bg-white"
          }`}
      >
        <span className={selectedOption ? "text-black font-medium" : "text-black/40"}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-200 ${open ? "rotate-180 text-[#A054A0]" : "text-black/40"
            }`}
        />
      </button>

      <div
        className={`absolute left-0 right-0 top-[calc(100%+8px)] z-[100] origin-top transition-all duration-200 ${open
          ? "pointer-events-auto scale-100 opacity-100"
          : "pointer-events-none scale-[0.98] opacity-0"
          }`}
      >
        <div className="overflow-hidden rounded-xl border border-white/90 bg-white/95 p-1.5 shadow-2xl backdrop-blur-2xl">
          <div className="max-h-64 overflow-y-auto overscroll-contain p-1.5 space-y-1">
            {options.map((option) => {
              const isSelected = value === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`flex min-h-[42px] w-full items-center justify-between rounded-xl px-3.5 py-2 text-left text-[13px] transition-colors sm:text-sm ${isSelected
                    ? "bg-[#A054A0] font-semibold text-white shadow-sm"
                    : "text-black hover:bg-[#A054A0]/10 hover:text-[#A054A0]"
                    }`}
                >
                  <span className="min-w-0 truncate">{option.label}</span>
                  {isSelected && <CheckCircle2 size={14} className="text-white shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [phone, setPhone] = useState("");
  const [openFaq, setOpenFaq] = useState(null);
  const [faqs, setFaqs] = useState([]);

  const [phoneError, setPhoneError] = useState("");
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitMessageType, setSubmitMessageType] = useState("success");
  const [selectedCountry, setSelectedCountry] = useState(phoneCountries[0]);
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const requirementGuard = useFormGuard();
  const countrySearchRef = useRef(null);
  const [requirementCity, setRequirementCity] = useState("");
  const [requirementType, setRequirementType] = useState("");
  const [requirementCityOptions, setRequirementCityOptions] = useState([]);
  const [locationData, setLocationData] = useState({
    street: "",
    city: "",
    province: "",
    postalCode: "",
    country: "",
  });

  const filteredCountries = useMemo(() => {
    const query = countrySearch.trim().toLowerCase();
    if (!query) return phoneCountries;
    return phoneCountries.filter((country) =>
      `${country.name} ${country.code} ${country.dial}`
        .toLowerCase()
        .includes(query),
    );
  }, [countrySearch]);

  const validatePhone = useCallback(
    (value = phone, country = selectedCountry) => {
      const digits = String(value || "").replace(/\D/g, "");
      if (!digits) {
        setPhoneError("Phone number is required.");
        return false;
      }
      if (digits.length < country.min || digits.length > country.max) {
        setPhoneError(`Please enter a valid ${country.name} phone number.`);
        return false;
      }
      setPhoneError("");
      return true;
    },
    [phone, selectedCountry],
  );

  const handlePhoneChange = (event) => {
    const digits = event.target.value.replace(/\D/g, "");
    if (digits.length > selectedCountry.max) return;
    setPhone(digits);
    if (!digits || digits.length < selectedCountry.min) {
      setPhoneError("");
      return;
    }
    validatePhone(digits, selectedCountry);
  };

  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setCountryOpen(false);
    setCountrySearch("");
    const digits = phone.replace(/\D/g, "").slice(0, country.max);
    setPhone(digits);
    if (!digits) {
      setPhoneError("");
      return;
    }
    if (digits.length >= country.min && digits.length <= country.max) {
      setPhoneError("");
    } else {
      setPhoneError(
        `Please enter ${country.min === country.max ? country.min : `${country.min}-${country.max}`
        } digits for ${country.name}.`,
      );
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const isPhoneValid = validatePhone(phone, selectedCountry);
    if (!isPhoneValid) return;
    if (!requirementGuard.ready) {
      setSubmitMessage(SECURITY_CHECK_MESSAGE);
      setSubmitMessageType("error");
      return;
    }
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    let lastSearch = {};
    try {
      const savedSearch = localStorage.getItem("anarock_last_searched_location");
      if (savedSearch) {
        lastSearch = JSON.parse(savedSearch);
      }
    } catch (error) {
      console.error("Failed to parse last searched filters:", error);
    }

    let finalRequirementCity = "";
    if (requirementCity === "__NONE__") {
      finalRequirementCity = "";
    } else if (requirementCity.trim()) {
      finalRequirementCity = requirementCity.trim();
    } else if (lastSearch?.city) {
      finalRequirementCity = String(lastSearch.city).trim();
    }
    const finalRequirementType =
      requirementType.trim() || String(lastSearch?.propertyType || "").trim();

    const crmData = {
      ...data,
      ...(finalRequirementType ? { Requirement_Type: finalRequirementType } : {}),
      ...(finalRequirementCity ? { Requirement_City: finalRequirementCity } : {}),
      ...(locationData.street ? { Street: locationData.street } : {}),
      ...(locationData.city ? { City: locationData.city } : {}),
      ...(locationData.province ? { Province: locationData.province } : {}),
      ...(locationData.postalCode ? { Postal_Code: locationData.postalCode } : {}),
      ...(locationData.country ? { Country: locationData.country } : {}),
      ...(finalRequirementType === "Managed Office/Co-working"
        ? {
          ...(data.requirementSeats ? { Requirement_Seats: Number(data.requirementSeats) } : {}),
          ...(data.requirementSeatPrice ? { Requirement_Seat_Price: Number(data.requirementSeatPrice) } : {}),
        }
        : {
          ...(data.requirementArea ? { Requirement_Area: Number(data.requirementArea) } : {}),
          ...(data.requirementRent ? { Requirement_Rent: Number(data.requirementRent) } : {}),
        }),
    };

    const payload = {
      ...crmData,
      fullPhone: `${selectedCountry.dial}${phone}`,
      ...requirementGuard.values(),
    };

    try {
      const response = await fetch("/api/lead2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSubmitMessage("Thank you. Our team will get in touch with you shortly.");
        setSubmitMessageType("success");
        e.target.reset();
        setPhone("");
        setRequirementCity("");
        setRequirementType("");
        setLocationData({ street: "", city: "", province: "", postalCode: "", country: "" });
      } else {
        setSubmitMessage(
          result.message || "We couldn't submit your requirement right now. Please try again.",
        );
        setSubmitMessageType("error");
      }
    } catch (error) {
      console.error("Form submission error:", error);
      setSubmitMessage("We couldn't submit your requirement right now. Please try again.");
      setSubmitMessageType("error");
    } finally {
      requirementGuard.afterSubmit();
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();

    const loadFaqs = async () => {
      try {
        const response = await fetch("/api/faqs", {
          signal: controller.signal,
        });
        const data = await response.json();
        if (response.ok && data?.success && Array.isArray(data.data)) {
          setFaqs(data.data);
        }
      } catch (error) {
        if (error?.name !== "AbortError") {
          console.error("Failed to fetch FAQs:", error);
        }
      }
    };

    // FAQ section is hidden, so the FAQs are not loaded. Uncomment to load them again.
    // loadFaqs();
    return () => controller.abort();
  }, []);

  function loadLocationData() {
    try {
      const savedLocation = sessionStorage.getItem("anarock_user_location");
      if (!savedLocation) {
        setLocationData({ street: "", city: "", province: "", postalCode: "", country: "" });
        return;
      }
      const location = JSON.parse(savedLocation);
      setLocationData({
        street: location.area || "",
        city: location.city || "",
        province: location.state || "",
        postalCode: location.pincode || "",
        country: location.country || "",
      });
    } catch (error) {
      console.error("Failed to load location:", error);
      setLocationData({ street: "", city: "", province: "", postalCode: "", country: "" });
    }
  }
  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch("/api/cities");
        const data = await response.json();
        if (data.success && Array.isArray(data.cities)) {
          setRequirementCityOptions(data.cities);
        }
      } catch (error) {
        console.error("Failed to fetch cities:", error);
      }
      try {
        const savedSearch = localStorage.getItem("anarock_last_searched_location");
        if (savedSearch) {
          const parsedSearch = JSON.parse(savedSearch);
          if (parsedSearch.city) setRequirementCity(parsedSearch.city);
          if (parsedSearch.propertyType) setRequirementType(parsedSearch.propertyType);
        }
      } catch (error) {
        console.error("Failed to load last searched filters:", error);
      }
      loadLocationData();
    };

    loadData();
    window.addEventListener("anarock-location-updated", loadLocationData);
    return () => {
      window.removeEventListener("anarock-location-updated", loadLocationData);
    };
  }, []);



  return (
    <>
      <div className="premium-page relative w-full overflow-hidden bg-gradient-to-tr from-[#A054A0]/10 via-amber-200/5 to-purple-100/30 font-sans text-black selection:bg-[#A054A0] selection:text-white">
        <HeroSection locationData={locationData} />

        {/* POPULAR CITIES */}
        <section id="popularCities" className="relative overflow-hidden py-14 sm:py-16 md:py-20 lg:py-24">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#A054A0]/[0.05] blur-3xl" />
            <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#A054A0]/[0.04] blur-3xl" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <div className="mb-10 flex flex-col gap-5 sm:mb-12 lg:mb-14 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
              <h2 className="max-w-3xl text-[clamp(2rem,4.2vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.055em] text-[#A054A0]">
                Explore India&apos;s Key Cities
              </h2>
              <p className="mt-0 max-w-2xl text-sm leading-6 text-black sm:text-base sm:leading-7 lg:max-w-xl lg:text-lg lg:leading-8">
                Discover premium commercial real estate opportunities across India&apos;s leading business destinations.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 min-[600px]:flex min-[600px]:flex-wrap min-[600px]:justify-center min-[600px]:gap-5">
              {popularCities.map((city) => (
                <Link
                  key={city.slug}
                  href={`/kyc/city/${city.slug}`}
                  className="group relative isolate w-full min-w-0 overflow-hidden rounded-xl border border-[#A054A0]/20 bg-white shadow-xl transition-all duration-500 ease-out hover:-translate-y-2 hover:border-[#A054A0] hover:shadow-2xl aspect-square min-[600px]:aspect-auto min-[600px]:w-[calc(50%-0.625rem)] min-[600px]:rounded-xl md:w-[calc(33.333%-0.85rem)] lg:w-[calc(25%-0.9375rem)] xl:w-[calc(20%-1rem)]"
                >
                  <div className="relative h-full aspect-square overflow-hidden bg-[#A054A0]/5 min-[600px]:h-auto min-[600px]:aspect-[4/3] lg:aspect-square">
                    <Image
                      src={city.url}
                      alt={`${city.name} commercial real estate`}
                      width={800}
                      height={600}
                      unoptimized
                      decoding="async"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 lg:p-5">
                      <div className="mb-3 h-px w-8 bg-[#A054A0] transition-all duration-500 group-hover:w-14" />
                      <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl lg:text-xl">
                        {city.name}
                      </h3>
                      <div className="mt-2.5 flex items-center justify-between gap-3">
                        <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-white sm:text-[10px]">
                          Explore
                        </p>
                        <ArrowRight className="h-4 w-4 shrink-0 text-white transition-all duration-300 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                  <div className="h-1 w-0 bg-[#A054A0] transition-all duration-500 group-hover:w-full" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* WHY CHOOSE ANAROCK */}
        <section className="relative overflow-hidden py-12 sm:py-14 md:py-16 lg:py-20 xl:py-24">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-40 top-20 h-80 w-80 rounded-full bg-[#A054A0]/[0.035] blur-3xl sm:h-96 sm:w-96" />
            <div className="absolute -right-40 bottom-0 h-80 w-80 rounded-full bg-[#A054A0]/[0.03] blur-3xl sm:h-96 sm:w-96" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-10 xl:px-12">
            <div className="mx-auto mb-10 max-w-4xl text-center sm:mb-12 md:mb-14 lg:mb-16">
              <h2 className="text-[clamp(2rem,3.8vw,4rem)] font-bold leading-[0.98] tracking-[-0.055em] text-[#A054A0]">
                Why Choose Anarock
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-black sm:mt-5 sm:text-base sm:leading-7 lg:text-lg lg:leading-8">
                Your trusted partner in real estate, combining deep industry expertise with market data.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
              {features.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={idx}
                    className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-[#A054A0]/20 bg-white/95 p-5 shadow-xl backdrop-blur-xl transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-[#A054A0] hover:shadow-2xl min-[600px]:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] lg:p-6 lg:rounded-2xl"
                  >
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#A054A0]/[0.05] via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <div className="relative z-10 flex h-full flex-col">
                      <div className="mb-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#A054A0]/10 text-[#A054A0] transition-all duration-300 ease-out group-hover:scale-110 group-hover:bg-[#A054A0] group-hover:text-white sm:h-12 sm:w-12">
                        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                      </div>
                      <h3 className="mb-2 text-lg font-bold leading-tight tracking-[-0.02em] text-black transition-colors duration-200 group-hover:text-[#A054A0] sm:text-xl">
                        {feature.title}
                      </h3>
                      <p className="flex-grow text-sm leading-6 text-black/70 sm:leading-7">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CLIENT JOURNEY */}
        <section id="client-journey" className="relative isolate overflow-hidden py-6 sm:py-12 md:py-16 lg:py-20 xl:py-24">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-32 top-16 h-64 w-64 rounded-full bg-[#A054A0]/[0.035] blur-3xl sm:-left-40 sm:top-20 sm:h-96 sm:w-96" />
            <div className="absolute -right-32 bottom-0 h-64 w-64 rounded-full bg-[#A054A0]/[0.03] blur-3xl sm:-right-40 sm:h-96 sm:w-96" />
          </div>

          <div className="relative z-10 mx-auto w-full max-w-[1700px] px-4 min-[400px]:px-5 sm:px-8 lg:px-10 xl:px-12 2xl:px-14">
            <motion.div
              initial={{ y: 40 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mb-5 w-full max-w-6xl text-center min-[400px]:mb-6 sm:mb-10 md:mb-14 lg:mb-16 xl:mb-20"
            >
              <h2 className="mx-auto max-w-[1100px] text-[1.7rem] font-bold leading-[1.05] tracking-[-0.045em] text-[#A054A0] min-[400px]:text-[2rem] sm:text-[clamp(2.2rem,5vw,3.25rem)] lg:text-[clamp(2.5rem,3.8vw,4rem)]">
                Find Your Next Office in 5 Simple Steps
              </h2>
            </motion.div>

            <div className="relative">
              <div aria-hidden="true" className="pointer-events-none absolute left-[8%] right-[8%] top-1/2 hidden h-px bg-gradient-to-r from-transparent via-[#A054A0]/20 to-transparent min-[1800px]:block" />
              <div className="flex flex-wrap items-stretch justify-center gap-3 min-[400px]:gap-4 sm:gap-6">
                {journey.map((item, index) => {
                  const isLastOddStep = journey.length % 2 !== 0 && index === journey.length - 1;
                  return (
                    <div
                      key={item.title}
                      className={`w-[calc(50%-0.375rem)] min-w-0 ${isLastOddStep ? "max-[599px]:w-[calc(50%-0.375rem)] max-[599px]:mx-auto" : ""
                        } min-[600px]:w-[calc(50%-0.625rem)] md:w-[calc((100%-3rem)/3)] min-[1800px]:w-[calc((100%-6rem)/5)]`}
                    >
                      <JourneyCard item={item} index={index} />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* POST A REQUIREMENT */}
        <section id="enquiry" className="relative isolate overflow-hidden py-[clamp(3.5rem,8vw,7.5rem)]">
          <div className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-0 opacity-[0.035]" />
            <motion.div
              animate={{ x: [0, 30, 0], y: [0, -25, 0] }}
              transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -left-[15%] top-[5%] h-[clamp(18rem,35vw,40rem)] w-[clamp(18rem,35vw,40rem)] rounded-full blur-[120px]"
            />
            <motion.div
              animate={{ x: [0, -30, 0], y: [0, 30, 0] }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-[15%] right-[-10%] h-[clamp(18rem,35vw,40rem)] w-[clamp(18rem,35vw,40rem)] rounded-full blur-[120px]"
            />
          </div>

          <div className="relative mx-auto w-full max-w-[1800px] px-[clamp(1rem,4vw,5rem)]">
            <div className="grid grid-cols-1 items-start gap-[clamp(2.5rem,6vw,8rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-[clamp(3rem,6vw,8rem)]">
              <motion.div
                initial={{ opacity: 0, x: -45 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col lg:sticky lg:top-28"
              >
                <h2 className="text-[clamp(1.2rem,4.2vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.055em] text-[#A054A0]">
                  Find your Perfect Space
                </h2>
                <p className="mt-7 max-w-[32rem] text-[clamp(0.9rem,1.3vw,1.125rem)] leading-[1.8] tracking-[-0.01em] text-black/70">
                  Tell us what you&apos;re looking for, and our experts will help you discover the right commercial real estate opportunity.
                </p>
                <div className="mt-12 hidden h-px w-full max-w-[22rem] bg-gradient-to-r from-[#A054A0]/30 to-transparent lg:block" />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 45, y: 20 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="relative min-w-0"
              >
                <div className="pointer-events-none absolute -inset-3 rounded-2xl bg-gradient-to-br from-[#A054A0]/10 via-transparent to-[#DFA2DF]/10 blur-2xl" />

                <div className="relative overflow-hidden rounded-2xl border border-white/85 bg-white/95 p-[clamp(1.25rem,3vw,3rem)] shadow-2xl backdrop-blur-2xl">
                  <div className="pointer-events-none absolute inset-0 rounded-[inherit] border border-[#A054A0]/[0.06]" />

                  <div className="relative z-10 mb-8 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="mt-2 text-xl font-bold tracking-tight text-black sm:text-2xl">
                        Tell us what you need
                      </h3>
                    </div>
                  </div>

                  <form onSubmit={handleFormSubmit} className="relative z-10 space-y-6">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <GlassField
                        label="Full Name"
                        name="name"
                        pattern="[^<>]*"
                        title="Please remove the < and > characters."
                        placeholder="Enter your full name"
                        required
                      />
                      <PhoneInput
                        phone={phone}
                        selectedCountry={selectedCountry}
                        countryOpen={countryOpen}
                        setCountryOpen={setCountryOpen}
                        countrySearch={countrySearch}
                        setCountrySearch={setCountrySearch}
                        phoneError={phoneError}
                        handlePhoneChange={handlePhoneChange}
                        handleCountrySelect={handleCountrySelect}
                        filteredCountries={filteredCountries}
                        countrySearchRef={countrySearchRef}
                      />
                      <GlassField
                        label="Email Address"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                      />
                      <GlassField
                        label="Company Name"
                        name="company"
                        placeholder="Enter your company name"
                      />
                      <div className="space-y-1.5">
                        <label id="requirementType-label" htmlFor="requirementType-button" className="text-xs font-bold tracking-wide text-black">
                          Requirement Type
                        </label>
                        <PremiumDropdown
                          id="requirementType"
                          name="requirementType"
                          value={requirementType}
                          placeholder="Select requirement type"
                          onChange={setRequirementType}
                          options={[
                            { value: "Conventional", label: "Conventional" },
                            { value: "Managed Office/Co-working", label: "Managed Office / Co-working" },
                          ]}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label id="requirementCity-label" htmlFor="requirementCity-button" className="text-xs font-bold tracking-wide text-black">
                          Preferred City
                        </label>
                        <PremiumDropdown
                          id="requirementCity"
                          name="requirementCity"
                          value={requirementCity}
                          placeholder="- Select your preferred city -"
                          onChange={setRequirementCity}
                          options={requirementCityOptions.map((city) => ({
                            value: city,
                            label: city,
                          }))}
                        />
                      </div>

                      {requirementType === "Managed Office/Co-working" ? (
                        <>
                          <GlassField
                            label="Required Seats"
                            name="requirementSeats"
                            min="1"
                            type="number"
                            placeholder="Enter required seat count"
                          />
                          <GlassField
                            label="Per Seat Cost / Month"
                            name="requirementSeatPrice"
                            min="1"
                            type="number"
                            placeholder="Enter Min Seat price /Month"
                          />
                        </>
                      ) : (
                        <>
                          <GlassField
                            label="Required Area"
                            name="requirementArea"
                            min="1"
                            type="number"
                            placeholder="Enter required area in sqft"
                          />
                          <GlassField
                            label="Rent/sqft/month"
                            name="requirementRent"
                            min="1"
                            type="number"
                            placeholder="Enter rent budget per sqft/month"
                          />
                        </>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="message" className="text-xs font-bold tracking-wide text-black">
                        Describe your Requirement
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={4}
                        placeholder="Tell us more about your requirements..."
                        className="w-full resize-none rounded-xl border border-[#A054A0]/20 bg-white/70 px-4 py-3.5 text-sm font-medium text-black outline-none transition-all duration-200 placeholder:text-black/40 hover:bg-white focus:border-[#A054A0] focus:bg-white focus:ring-[3px] focus:ring-[#A054A0]/10"
                      />
                    </div>

                    {requirementGuard.fields}

                    <div className="flex flex-col gap-3 border-black/10 sm:flex-row sm:items-center sm:justify-between">
                      <PrivacyNotice className="max-w-[22rem] text-center sm:text-left" />

                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileHover={{ y: -3, scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.25 }}
                        className="group inline-flex w-full shrink-0 items-center justify-center gap-3 rounded-xl bg-[#A054A0] px-6 py-4 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:bg-[#8d478d] hover:shadow-xl disabled:opacity-50 sm:w-auto"
                      >
                        {isSubmitting ? "Submitting..." : "Submit Requirement"}
                        <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </motion.button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          </div>
        </section>


        {submitMessage && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/65 px-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="submission-popup-title"
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.96 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/90 bg-white/95 p-7 shadow-2xl backdrop-blur-2xl sm:p-8"
            >
              <div className={`pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full blur-3xl ${submitMessageType === "success" ? "bg-[#A054A0]/15" : "bg-[#A054A0]/10"}`} />

              <button
                type="button"
                onClick={() => setSubmitMessage("")}
                aria-label="Close"
                className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-black shadow-sm backdrop-blur-md transition-all duration-200 hover:rotate-90 hover:bg-white hover:text-[#A054A0]"
              >
                <span className="text-black text-lg leading-none">×</span>
              </button>

              <div className="relative z-10 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.1, duration: 0.4, type: "spring", stiffness: 220, damping: 15 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg bg-[#A054A0] text-white"
                >
                  <CheckCircle2 size={30} strokeWidth={2} />
                </motion.div>

                <h3 id="submission-popup-title" className="mt-6 text-xl font-bold tracking-tight text-black sm:text-2xl">
                  {submitMessageType === "success" ? "Requirement Submitted" : "Submission Unsuccessful"}
                </h3>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-black/70">
                  {submitMessage}
                </p>

                <button
                  type="button"
                  onClick={() => setSubmitMessage("")}
                  className="mt-7 inline-flex items-center justify-center rounded-xl bg-[#A054A0] px-7 py-3 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#8d478d] hover:shadow-xl"
                >
                  {submitMessageType === "success" ? "Done" : "Try Again"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
        {/* FAQ section hidden for now. Remove this comment wrapper to show it again.
        <section className="py-10 sm:py-12">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <SectionHeading>Frequently Asked Questions</SectionHeading>
            <div >
              {faqs.map((faq, index) => {
                const isOpen = openFaq === index;

                return (
                  <article key={faq.id || faq.question}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center gap-3 py-5 text-left"
                    >
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A054A0]" />
                      <span
                        className={`flex-1 text-sm font-semibold leading-6 sm:text-base ${isOpen ? "text-[#A054A0]" : "text-black"
                          }`}
                      >
                        {faq.question}
                      </span>
                      {isOpen ? (
                        <Minus size={18} className="shrink-0 text-[#A054A0]" />
                      ) : (
                        <Plus size={18} className="shrink-0 text-[#A054A0]" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="pb-7 pl-5 pr-2 sm:pl-6">
                        <p className="text-sm leading-6 text-black sm:text-base">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
        */}
      </div>

    </>
  );
}