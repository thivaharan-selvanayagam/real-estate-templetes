"use client";

import { useState } from "react";
import Link from "next/link";
import { Star, Quote, ArrowRight, Home, Key, TrendingUp, Building2 } from "lucide-react";
import GetInTouch from "@/components/GetInTouch";
import { BRAND_CONFIG } from "@/config/brand";

type Category = "All" | "Buyer" | "Seller" | "Investor" | "Pre-Construction";

interface Testimonial {
  name: string;
  location: string;
  category: "Buyer" | "Seller" | "Investor" | "Pre-Construction";
  text: string;
  rating: number;
  tag: string;
  reviewUrl?: string;
}

const testimonials: Testimonial[] = [
  {
    name: "Geeta B. G. Rukmini Bolisetty",
    location: "GTA, ON",
    category: "Buyer",
    text: "Our family is blessed to have Pirasha as Our realtor. It is the one best choice we me made when looking for a house, she takes care of everything. She educated, guided and reminded me, at every step, about what to look for, starting from home searching until the closing and even after that. She made sure to understand our interests and always focused to work towards our goals. She has been very flexible to work as per our schedule availability. Pirasha also assisted with other processes including referring to mortgage specialist, getting home insurance and finding a lawyer. She was always there for us, we can reach her anytime for clarifications. She is still there with us, continuing to support us with our next steps with the new home. Pirasha, I want to thank you for taking so much care during the entire process of buying the new home, giving the assurance that you are there and actually being there for us.",
    rating: 5,
    tag: "Homebuyer",
    reviewUrl: "https://www.google.com/maps/contrib/103579536436682622231/reviews?hl=en-GB"
  },
  {
    name: "Mohamed Hagi",
    location: "Toronto, ON",
    category: "Buyer",
    text: "Reema was an absolute pleasure to work with! She helped me find the condo I wanted very quickly and made the whole process smooth and stress-free. She always had my best interest at heart, was attentive to my needs, and went above and beyond.",
    rating: 5,
    tag: "Condo Buyer"
  },
  {
    name: "Susan T",
    location: "GTA, ON",
    category: "Buyer",
    text: "I had the pleasure of working with Pirasha to buy my condo, and I couldn’t be happier with the experience. She was incredibly informative every step of the way, taking the time to explain the process and answer all my questions. Her knowledge of the market really stood out, she gave honest insights and always had my best interest in mind. It’s clear that Pirasha genuinely cares about her clients and is committed to helping them make the right decision. If you’re looking for a real estate agent who is professional, knowledgeable, and truly on your side, I highly recommend working with Pirasha!",
    rating: 5,
    tag: "Condo Buyer",
    reviewUrl: "https://www.google.com/maps/contrib/110085351221670522813/reviews?hl=en-GB"
  },
  {
    name: "Leanne Taylor",
    location: "GTA, ON",
    category: "Buyer",
    text: "Reema was an absolute joy to work with! She had helped me originally with my first rental, and now purchasing my very first home! She walked me through every step, and was so supportive in the process.",
    rating: 5,
    tag: "First-Time Buyer"
  },
  {
    name: "Jenny K",
    location: "GTA, ON",
    category: "Seller",
    text: "Pirasha takes her time & makes everything so seamless! She really cares about her clientele and isn’t so centred on how she can benefit from their transaction like many other agents I’ve come across. She’s always readily available and answers all your questions and concerns even if you’ve asked the same question multiple times. Realtors are everywhere in the GTA but realtors like pirasha are extremely rare. She’s always going above and beyond, during the process of us selling our home she was so informative, she really went over the top for us and that’s something my husband and I are so grateful for. She’s an amazing realtor & a great asset to her brokerage!",
    rating: 5,
    tag: "Home Seller",
    reviewUrl: "https://www.google.com/maps/contrib/113360294609721091612/reviews?hl=en-GB"
  },
  {
    name: "Nicole Taylor",
    location: "Toronto, ON",
    category: "Buyer",
    text: "I really appreciated the care and dedication Reema brings to her work. After a lot of thought, I decided it was time for me to relocate from the eastern suburbs to Toronto to help cut down the strain commuting was putting on me. Reema was exceptionally supportive throughout.",
    rating: 5,
    tag: "Relocation Buyer"
  },
  {
    name: "Gajani Baskaranathan",
    location: "GTA, ON",
    category: "Buyer",
    text: "My husband and I are both first time home buyers and purchasing our first home was an absolute breeze with Pirasha. She was very mindful with our preferences and took so much time and effort to find us potential places. She was very attentive to the feedback provided by each for each home as saw and took that into consideration with our upcoming showings. Not only that, when settling on our final home she walked us through the process with so much care and ensured that the property was perfect and safe to live in! She was always available for any questions or advice for this process at any time which is something we really valued as this was our first time purchasing a home. She even got us the home we wanted which was perfect and well affordable within our budget! We highly recommend her to anyone who is purchasing a home, especially for the first time due to her supportive and kindhearted nature. It’s never a business transaction with Pirasha, but a memorable process!",
    rating: 5,
    tag: "First-Time Buyer",
    reviewUrl: "https://www.google.com/maps/contrib/108055781248917098436/reviews?hl=en-GB"
  },
  {
    name: "Sobia Khatoon",
    location: "GTA, ON",
    category: "Seller",
    text: "Reema is amazing! We put our brand new home for rent with Reema as our agent. I was very apprehensive about putting our home on the renter's market; it was our baby. Reema was patient, kind, empathetic, and understanding towards our feelings.",
    rating: 5,
    tag: "Home Leasing"
  },
  {
    name: "Agith Ananthagobal",
    location: "GTA, ON",
    category: "Investor",
    text: "Pirasha, is a professional that sets the standard when it comes to being a great real estate agent/advisor. My family and I have used Pirasha for multiple real estate transactions. Her service speaks for itself! Thank you Pirasha for always delivering results!",
    rating: 5,
    tag: "Repeat Client",
    reviewUrl: "https://www.google.com/maps/contrib/101106383010231094706/reviews?hl=en-GB"
  },
  {
    name: "Rusha Khan",
    location: "GTA, ON",
    category: "Buyer",
    text: "Reema has a problem-solving mindset and understands the housing market very well. As a first-time home buyer with very little knowledge about the market, Reema was helpful, honest, and made the whole experience fantastic.",
    rating: 5,
    tag: "First-Time Buyer"
  },
  {
    name: "Genika Fernandes",
    location: "GTA, ON",
    category: "Buyer",
    text: "My husband and I had an incredible experience working with Pirasha. From start to finish, she was extremely professional, responsive and genuinely invested in helping us find the best home and starting our next chapter in our lives. As first-time homebuyers, we had a lot of questions and Pirasha was patient, knowledgeable and took the time to guide us through every step of this process. Her expertise and dedication made what could have been a stressful experience seem seamless and enjoyable. We truly couldn’t have asked for a better Realtor and are beyond grateful for her support in helping us get into our first home. She is just amazing! Highly recommend!",
    rating: 5,
    tag: "First-Time Buyer",
    reviewUrl: "https://www.google.com/maps/contrib/111191582026435353197/reviews?hl=en-GB"
  },
  {
    name: "Nabeel Rahman",
    location: "GTA, ON",
    category: "Investor",
    text: "Reema has helped me with buying a house and also renting out a house, and both times she was exceptional. She was understanding, empathetic, and very knowledgeable. She presented us with all options available and was very patient.",
    rating: 5,
    tag: "Buyer & Landlord"
  },
  {
    name: "Sowthan Ratnaganthy",
    location: "GTA, ON",
    category: "Seller",
    text: "Pirasha was a fantastic partner in our recent home sale. From securing the staging of our home, virtual walkthrough and, more importantly, working around our life schedules with two small children - she was able to sell our home with the exact conditions we wanted - unconditional offer! She stayed on top of all the logistics to ensure a smooth close and we couldn't have been more thrilled about how smooth the process was. I highly recommend her if you're looking for a realtor who's not only going to get you top dollar, but keep you grounded and calm throughout the entire process.",
    rating: 5,
    tag: "Home Seller",
    reviewUrl: "https://www.google.com/maps/contrib/115028298915005932841/reviews?hl=en-GB"
  },
  {
    name: "Phillip Henriques",
    location: "GTA, ON",
    category: "Investor",
    text: "I had an incredible experience working with Reema Shahzad as our realtor. She went above and beyond to help us find the perfect income property, and her expertise was evident throughout the entire process.",
    rating: 5,
    tag: "Income Property"
  },
  {
    name: "Thibi Nathan",
    location: "GTA, ON",
    category: "Buyer",
    text: "As first-time home buyers, we were very clueless and nervous about the entire process. I cannot recommend Pirasha enough! She was incredible and made this whole process stress free. She explained every step of the process to us, and answered our several questions. You can tell Pirasha is highly experienced in this industry by the way she communicates her knowledge to us, as well as how smoothly she handled the transactions between us and the seller. Along with her professionalism, she also worked around our complicated scheduled to meet. She would follow up with us and ask us how our side of the application is going, and if we have any questions or if we need any help. We are so grateful to have worked with Pirasha and will definitely be recommending her to our friends and family. For any first-time home buyer, if you are looking for someone who is professional, relatable, reliable and cares, Pirasha is without a doubt an amazing choice!",
    rating: 5,
    tag: "First-Time Buyer",
    reviewUrl: "https://www.google.com/maps/contrib/100927344197525060895/reviews?hl=en-GB"
  },
  {
    name: "Hamza Bin Zubair",
    location: "GTA, ON",
    category: "Buyer",
    text: "Reema was the most professional person I have met in the industry. She was so knowledgeable about everything we had asked her; including interest rates, market rents, comparisons, overall an amazing understanding of the market. And she got me my dream first home!",
    rating: 5,
    tag: "First-Time Buyer"
  },
  {
    name: "Kiran Sethi",
    location: "GTA, ON",
    category: "Buyer",
    text: "Reema worked with us extensively and was committed to helping us find the perfect home. Her positive attitude and bubbly personality was easy going and a breath of fresh air to be around. Highly recommend her as a realtor.",
    rating: 5,
    tag: "Homebuyer"
  },
  {
    name: "Umna Asim",
    location: "Mississauga, ON",
    category: "Buyer",
    text: "Reema helped us get a condo in Mississauga last year in a very competitive market. She was super helpful and was also driving us to places since we didn’t have a car. She went above and beyond and to this day, we’re in touch and she continues to help.",
    rating: 5,
    tag: "Condo Buyer"
  },
  {
    name: "Sal",
    location: "GTA, ON",
    category: "Seller",
    text: "Reema is very courteous and thoughtful when considering the needs of her real estate clients. She is timely in her follow-up and was great at helping me understand process nuances and next-steps. 10/10 would recommend.",
    rating: 5,
    tag: "Client Success"
  },
  {
    name: "Nabeel Syed",
    location: "GTA, ON",
    category: "Investor",
    text: "With Reema’s help I purchased my second investment property. She also helped me lease out 2 of my other properties. I appreciate that she has been a valuable resource for me throughout these transactions. Would highly recommend her!",
    rating: 5,
    tag: "Portfolio Investor"
  },
  {
    name: "God Holiday",
    location: "GTA, ON",
    category: "Buyer",
    text: "Reema was a pleasure to work with, she went above and beyond to help my wife and I find exactly what we were looking for. Truly happy in our new place. Thank you Reema!",
    rating: 5,
    tag: "Homebuyer"
  }
];

export default function TestimonialsPage() {
  const [activeCategory, setActiveCategory] = useState<Category>("All");

  const categories: Category[] = ["All", "Buyer", "Seller", "Investor", "Pre-Construction"];

  const filteredTestimonials = activeCategory === "All" 
    ? testimonials 
    : testimonials.filter(t => t.category === activeCategory);

  const getCategoryIcon = (cat: Category) => {
    switch (cat) {
      case "Buyer": return <Home size={13} />;
      case "Seller": return <Key size={13} />;
      case "Investor": return <TrendingUp size={13} />;
      case "Pre-Construction": return <Building2 size={13} />;
      default: return null;
    }
  };

  return (
    <div className="bg-[#FDFBF7] min-h-screen text-slate-900">
      
      {/* 1. HERO SECTION */}
      <section className="relative h-[420px] lg:h-[480px] flex flex-col items-center justify-center bg-slate-950 overflow-hidden pt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1600&q=80" 
            alt="RealtHer Client Experiences"
            className="w-full h-full object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/60 to-slate-950" />
        </div>
        
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto w-full mt-10">
          <div className="inline-block bg-[#4D71A3] text-white text-[10px] md:text-xs font-semibold tracking-widest uppercase px-5 py-2 rounded-full mb-4 shadow-md">
            Verified Google Reviews
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-white tracking-tight uppercase mb-4 leading-tight">
            Client Stories
          </h1>
          <p className="max-w-xl mx-auto text-[#F9F6F0]/85 text-sm md:text-base leading-relaxed font-light">
            Read authentic Google reviews from GTA homebuyers, sellers, and investors who partnered with Reema and Pirasha for strategic real estate moves.
          </p>
        </div>
      </section>

      {/* 2. REVIEWS & CATEGORY FILTER SECTION */}
      <section className="py-16 lg:py-24 max-w-[1440px] mx-auto px-6 lg:px-12">
        
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-16">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 font-sans ${
                activeCategory === cat
                  ? "bg-slate-900 text-[#F9F6F0] shadow-md"
                  : "bg-white text-stone-600 border border-stone-200 hover:bg-stone-100"
              }`}
            >
              {getCategoryIcon(cat)}
              <span>{cat}</span>
            </button>
          ))}
        </div>

        {/* Responsive Masonry / Multicolumn Grid */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6 [column-fill:_balance]">
          {filteredTestimonials.map((review, index) => (
            <div 
              key={index} 
              className="break-inside-avoid bg-white border border-stone-200/80 rounded-3xl p-8 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group relative overflow-hidden"
            >
              <Quote className="absolute right-6 top-6 text-stone-200/60 w-10 h-10 pointer-events-none group-hover:text-[#4D71A3]/20 transition-colors duration-300" />

              {/* Tag & Rating */}
              <div className="flex items-center justify-between gap-4 mb-5 relative z-10">
                <span className="text-[10px] font-semibold tracking-wider uppercase text-stone-800 bg-[#F9F6F0] border border-stone-200/80 px-3 py-1 rounded-full">
                  {review.tag}
                </span>
                <div className="flex gap-0.5">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} size={13} className="text-stone-800 fill-stone-800" />
                  ))}
                </div>
              </div>

              {/* Review Quote Text */}
              <p className="text-stone-700 text-xs sm:text-sm leading-relaxed font-normal mb-6 relative z-10 text-left">
                "{review.text}"
              </p>

              {/* Reviewer Meta Footer */}
              <div className="flex items-center gap-3 mt-auto border-t border-stone-100 pt-5 relative z-10">
                <div className="w-10 h-10 rounded-full bg-slate-900 text-[#F9F6F0] flex items-center justify-center font-semibold text-xs shrink-0 tracking-wider">
                  {review.name.trim().split(/\s+/).filter(Boolean).map((n, idx, arr) => idx === 0 || idx === arr.length - 1 ? n[0] : '').join('').slice(0, 2).toUpperCase()}
                </div>
                <div className="text-left">
                  {review.reviewUrl ? (
                    <a
                      href={review.reviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-slate-900 hover:text-[#4D71A3] transition-colors text-xs tracking-wide block"
                    >
                      {review.name}
                    </a>
                  ) : (
                    <h4 className="font-semibold text-slate-900 text-xs tracking-wide">{review.name}</h4>
                  )}
                  <p className="text-stone-500 text-[11px] font-normal mt-0.5">{review.location}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* 3. CALL TO ACTION BANNER */}
      <section className="bg-slate-950 py-20 text-center border-t border-white/10">
        <div className="max-w-3xl mx-auto px-6">
          <div className="bg-[#4D71A3] text-white text-[10px] md:text-xs font-semibold tracking-widest uppercase px-5 py-2 rounded-full mb-4 w-fit mx-auto shadow-sm">
            Start Your Real Estate Journey
          </div>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight uppercase mb-6 leading-tight">
            Ready to Plan Your Next Move?
          </h2>
          <p className="text-[#F9F6F0]/85 text-sm md:text-base font-light mb-8 max-w-xl mx-auto">
            Partner with Reema Shahzad and Pirasha Vygunthavasan for strategic advice, local GTA knowledge, and tenacious negotiation advocacy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/contact" 
              className="bg-[#F9F6F0] text-slate-900 hover:bg-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 font-sans"
            >
              Let's Talk About Your Next Move <ArrowRight size={14} />
            </Link>
            <Link 
              href="/all-homes" 
              className="border border-white/30 text-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-wider uppercase hover:bg-white hover:text-slate-900 transition-all font-sans"
            >
              Browse GTA Listings
            </Link>
          </div>
        </div>
      </section>

      {/* Global Contact Form */}
      <GetInTouch dark={true} />
    </div>
  );
}

export const dynamic = "force-dynamic";