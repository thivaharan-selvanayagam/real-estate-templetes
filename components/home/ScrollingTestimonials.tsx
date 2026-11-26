"use client";

import React from "react";
import { Star, Home, TrendingUp, Key, Building2 } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

interface Testimonial {
  name: string;
  role: string;
  location: string;
  category: "Buyer" | "Seller" | "Investor" | "Pre-Construction";
  text: string;
}

const row1Testimonials: Testimonial[] = [
  {
    name: "Mohamed Hagi",
    role: "Condo Buyer",
    location: "Toronto",
    category: "Buyer",
    text: "Reema was an absolute pleasure to work with! She helped me find the condo I wanted very quickly and made the whole process smooth and stress-free. She always had my best interest at heart."
  },
  {
    name: "Susan T",
    role: "Condo Buyer",
    location: "GTA",
    category: "Buyer",
    text: "I had the pleasure of working with Pirasha to buy my condo, and I couldn’t be happier with the experience. Her knowledge of the market really stood out, giving honest insights and always having my best interest in mind!"
  },
  {
    name: "Leanne Taylor",
    role: "First-Time Buyer",
    location: "GTA",
    category: "Buyer",
    text: "Reema was an absolute joy to work with! She helped me originally with my first rental, and now purchasing my very first home! She walked me through every step and was so supportive."
  },
  {
    name: "Jenny K",
    role: "Home Seller",
    location: "GTA",
    category: "Seller",
    text: "Pirasha takes her time & makes everything so seamless! Realtors are everywhere in the GTA, but realtors like Pirasha are extremely rare. During the process of selling our home she really went over the top for us!"
  },
  {
    name: "Phillip Henriques",
    role: "Income Property Investor",
    location: "GTA",
    category: "Investor",
    text: "I had an incredible experience working with Reema Shahzad. She went above and beyond to help us find the perfect income property, and her expertise was evident throughout the entire process."
  },
  {
    name: "Genika Fernandes",
    role: "First-Time Buyer",
    location: "GTA",
    category: "Buyer",
    text: "My husband and I had an incredible experience working with Pirasha. Her expertise and dedication made what could have been a stressful first-time homebuying experience seem seamless and enjoyable!"
  },
  {
    name: "Rusha Khan",
    role: "First-Time Buyer",
    location: "GTA",
    category: "Buyer",
    text: "Reema has a problem-solving mindset and understands the housing market very well. As a first-time home buyer with very little knowledge, she was helpful, honest, and truly fantastic."
  },
  {
    name: "Agith Ananthagobal",
    role: "Repeat Client",
    location: "GTA",
    category: "Investor",
    text: "Pirasha is a professional that sets the standard when it comes to being a great real estate agent/advisor. My family and I have used Pirasha for multiple real estate transactions. Her service speaks for itself!"
  },
  {
    name: "Sobia Khatoon",
    role: "Property Landlord",
    location: "GTA",
    category: "Seller",
    text: "We put our brand new home for rent with Reema as our agent. I was very apprehensive, but Reema was patient, kind, empathetic, and understanding towards our feelings."
  },
  {
    name: "Hamza Bin Zubair",
    role: "First-Time Buyer",
    location: "GTA",
    category: "Buyer",
    text: "Reema was the most professional person I have met in the industry. So knowledgeable about interest rates, market rents, comparisons, and got me my dream first home!"
  }
];

const row2Testimonials: Testimonial[] = [
  {
    name: "Geeta B. G. Rukmini Bolisetty",
    role: "Homebuyer",
    location: "GTA",
    category: "Buyer",
    text: "Our family is blessed to have Pirasha as our realtor. She educated, guided and reminded us at every step from home searching until closing and even after that—truly taking care of everything!"
  },
  {
    name: "Nabeel Syed",
    role: "Portfolio Investor",
    location: "GTA",
    category: "Investor",
    text: "With Reema’s help I purchased my second investment property. She also helped me lease out 2 of my other properties. I appreciate that she has been a valuable resource for me throughout!"
  },
  {
    name: "Sowthan Ratnaganthy",
    role: "Home Seller",
    location: "GTA",
    category: "Seller",
    text: "Pirasha was a fantastic partner in our home sale. From staging and virtual walkthroughs to working around our schedule with two small children, she sold our home with an unconditional offer!"
  },
  {
    name: "Umna Asim",
    role: "Condo Buyer",
    location: "Mississauga",
    category: "Buyer",
    text: "Reema helped us get a condo in Mississauga in a very competitive market. She went above and beyond and drove us to showings when we didn't have a car! To this day she continues to help."
  },
  {
    name: "Gajani Baskaranathan",
    role: "First-Time Buyer",
    location: "GTA",
    category: "Buyer",
    text: "Purchasing our first home was an absolute breeze with Pirasha. She got us the exact home we wanted well within our budget! It’s never a business transaction with Pirasha, but a memorable process."
  },
  {
    name: "Nicole Taylor",
    role: "Relocation Buyer",
    location: "Toronto",
    category: "Buyer",
    text: "I really appreciated the care and dedication Reema brings to her work. She helped me relocate from the eastern suburbs to Toronto to cut down on commuting strain seamlessly."
  },
  {
    name: "Thibi Nathan",
    role: "First-Time Buyer",
    location: "GTA",
    category: "Buyer",
    text: "As first-time home buyers, Pirasha was incredible and made this whole process stress-free. She explained every step, worked around our schedule, and handled the transaction smoothly!"
  },
  {
    name: "Nabeel Rahman",
    role: "Buyer & Landlord",
    location: "GTA",
    category: "Investor",
    text: "Reema has helped me with buying a house and also renting out a house, and both times she was exceptional. Understanding, empathetic, knowledgeable, and presented all options clearly."
  },
  {
    name: "Kiran Sethi",
    role: "Homebuyer",
    location: "GTA",
    category: "Buyer",
    text: "Reema worked with us extensively and was committed to helping us find the perfect home. Her positive attitude and bubbly personality made her a breath of fresh air to be around."
  },
  {
    name: "Sal",
    role: "Homeowner",
    location: "GTA",
    category: "Seller",
    text: "Reema is very courteous and thoughtful when considering the needs of her clients. She is timely in her follow-up and great at helping understand process nuances and next steps. 10/10!"
  }
];

export default function ScrollingTestimonials() {
  const cleanPrimaryText = BRAND_CONFIG.theme.primaryText;

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const getCategoryIcon = (category: Testimonial["category"]) => {
    switch (category) {
      case "Buyer":
        return <Home size={12} className="text-stone-700" />;
      case "Seller":
        return <Key size={12} className="text-stone-700" />;
      case "Investor":
        return <TrendingUp size={12} className="text-stone-700" />;
      case "Pre-Construction":
        return <Building2 size={12} className="text-stone-700" />;
    }
  };

  const renderCard = (card: Testimonial, idx: string | number) => (
    <div 
      key={idx}
      className="w-[360px] sm:w-[410px] bg-[#F9F6F0] rounded-[24px] p-6 text-left flex flex-col justify-between shrink-0 mx-3 border border-stone-200/80 shadow-sm hover:shadow-md transition-shadow"
    >
      <div>
        {/* Header: User Initials & Category Badge */}
        <div className="flex items-center justify-between gap-3 mb-4 w-full">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-slate-900 text-[#F9F6F0] flex items-center justify-center font-bold text-xs shrink-0 tracking-wider shadow-sm">
              {getInitials(card.name)}
            </div>
            <div className="flex flex-col">
              <h4 className={`text-sm font-semibold ${cleanPrimaryText} tracking-wide`}>{card.name}</h4>
              <p className="text-stone-500 text-[11px] font-medium">{card.role} • {card.location}</p>
            </div>
          </div>

          {/* Category Tag */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-200/60 border border-stone-300/40 text-[10px] font-semibold text-stone-800 shrink-0">
            {getCategoryIcon(card.category)}
            <span>{card.category}</span>
          </div>
        </div>

        {/* 5-Star Rating */}
        <div className="flex gap-0.5 mb-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} size={13} className="text-stone-800 fill-stone-800" />
          ))}
        </div>
        
        {/* Testimonial Quote */}
        <p className="text-stone-700 font-normal text-xs sm:text-sm leading-relaxed text-left">
          "{card.text}"
        </p>
      </div>
    </div>
  );

  return (
    <section className="py-20 md:py-28 bg-[#FDFBF7] overflow-hidden relative z-20 w-full">
      
      {/* SECTION HEADER */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col items-center text-center mb-16">
        <div className="bg-stone-200/60 text-stone-900 text-[10px] md:text-xs font-semibold tracking-widest uppercase px-5 py-2 rounded-full mb-5 shadow-sm border border-stone-300/40">
          Client Experiences
        </div>
        
        <h2 className={`font-display text-3xl md:text-4xl lg:text-5xl font-bold ${cleanPrimaryText} tracking-tight leading-[1.15] mb-5`}>
          Trusted Across the GTA
        </h2>
        
        <p className="text-stone-600 text-sm md:text-base leading-relaxed font-normal max-w-2xl">
          Read real Google reviews from homebuyers, sellers, and investors who experienced seamless real estate transactions with Reema and Pirasha.
        </p>
      </div>

      {/* INFINITE SCROLLING TICKER CONTAINER */}
      <div className="w-full flex flex-col gap-6 relative">
        {/* Gradient Side Fades */}
        <div className="absolute top-0 bottom-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[#FDFBF7] to-transparent z-10 pointer-events-none" />
        <div className="absolute top-0 bottom-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[#FDFBF7] to-transparent z-10 pointer-events-none" />

        {/* ROW 1: Ticker Moving Left */}
        <div className="w-full overflow-hidden flex select-none">
          <div className="animate-ticker-left flex">
            {row1Testimonials.map((card, i) => renderCard(card, i))}
            {row1Testimonials.map((card, i) => renderCard(card, `dup1-${i}`))}
          </div>
        </div>

        {/* ROW 2: Ticker Moving Right */}
        <div className="w-full overflow-hidden flex select-none">
          <div className="animate-ticker-right flex">
            {row2Testimonials.map((card, i) => renderCard(card, i))}
            {row2Testimonials.map((card, i) => renderCard(card, `dup2-${i}`))}
          </div>
        </div>
      </div>

    </section>
  );
}