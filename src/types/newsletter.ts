export interface Transit {
  planet: string;
  sign: string;
  dateEst: string;
  timeEst: string;
  dateIst: string;
  timeIst: string;
  description: string;
}

export interface HoraEntry {
  time: string;
  planet: string;
  significance: string;
}

export interface LuckyTime {
  category: string;
  time: string;
  description: string;
}

export interface DosAndDonts {
  dos: string[];
  donts: string[];
  motivation: string;
}

export interface SignHoroscope {
  sign: string;
  horoscope: string;
}

export interface NewsletterData {
  weekLabel: string;
  transits: Transit[];
  timezoneGuide: string;
  horaEntries: HoraEntry[];
  luckyTimes: LuckyTime[];
  dosAndDonts: DosAndDonts;
  signHoroscopes: SignHoroscope[];
}

export const defaultNewsletterData: NewsletterData = {
  weekLabel: "March 3 – March 9, 2026",
  transits: [
    { planet: "Mercury", sign: "Pisces", dateEst: "Mar 3", timeEst: "6:42 AM", dateIst: "Mar 3", timeIst: "5:12 PM", description: "Communication turns intuitive and dreamy. Trust your gut feelings over logic this week. Creative writing and artistic expression are highly favored." },
    { planet: "Venus", sign: "Aries", dateEst: "Mar 5", timeEst: "11:18 PM", dateIst: "Mar 6", timeIst: "9:48 AM", description: "Passion ignites in relationships. Bold romantic gestures are favored. New attractions may spark suddenly — embrace the fire but don't rush commitments." },
    { planet: "Mars", sign: "Cancer", dateEst: "Mar 7", timeEst: "3:05 PM", dateIst: "Mar 8", timeIst: "1:35 AM", description: "Energy turns inward and protective. Focus on home improvements, family bonding, and nurturing your inner world. Avoid unnecessary confrontations." },
  ],
  timezoneGuide: "All times are listed in both EST (Eastern Standard Time) and IST (Indian Standard Time). IST is 10 hours and 30 minutes ahead of EST. Adjust accordingly for your local timezone.",
  horaEntries: [
    { time: "6:00 – 7:00 AM", planet: "Sun", significance: "Leadership decisions, career moves, public speaking" },
    { time: "7:00 – 8:00 AM", planet: "Venus", significance: "Creative work, beauty routines, romantic conversations" },
    { time: "8:00 – 9:00 AM", planet: "Mercury", significance: "Writing, learning, important emails and calls" },
    { time: "9:00 – 10:00 AM", planet: "Moon", significance: "Meditation, emotional healing, nurturing activities" },
    { time: "10:00 – 11:00 AM", planet: "Saturn", significance: "Discipline, long-term planning, legal matters" },
    { time: "11:00 – 12:00 PM", planet: "Jupiter", significance: "Financial planning, spiritual study, teaching" },
    { time: "12:00 – 1:00 PM", planet: "Mars", significance: "Physical exercise, competitive tasks, bold actions" },
    { time: "1:00 – 2:00 PM", planet: "Sun", significance: "Self-promotion, vitality practices, leadership" },
  ],
  luckyTimes: [
    { category: "Love & Romance", time: "Friday, 7:00 PM", description: "Venus hour aligns with the Moon in Libra — perfect for date nights and heartfelt conversations." },
    { category: "Career & Finance", time: "Wednesday, 10:00 AM", description: "Mercury-Jupiter trine creates a powerful window for negotiations, interviews, and business proposals." },
    { category: "Health & Wellness", time: "Sunday, 6:00 AM", description: "Sun hora at sunrise — ideal for starting a new fitness routine or wellness practice." },
    { category: "Spiritual Growth", time: "Thursday, 9:00 PM", description: "Jupiter hour under the waning Moon — deep meditation and introspection yield powerful insights." },
  ],
  dosAndDonts: {
    dos: [
      "Start creative projects — Mercury in Pisces fuels imagination",
      "Have honest conversations about feelings and boundaries",
      "Invest time in home organization and family connections",
      "Practice mindfulness and journaling before bed",
      "Take bold steps in career moves — Mars supports courage",
    ],
    donts: [
      "Don't sign major contracts before Wednesday's Mercury stabilization",
      "Avoid impulsive spending during the Venus-Aries transit",
      "Don't suppress emotions — find healthy outlets instead",
      "Avoid starting arguments during the Mars-Cancer square",
      "Don't neglect self-care in pursuit of productivity",
    ],
    motivation: "The stars don't dictate your destiny — they illuminate the path. Walk it with courage, grace, and an open heart.",
  },
  signHoroscopes: [
    { sign: "Aries", horoscope: "A surge of creative energy propels you forward this week. Venus entering your sign brings magnetic charm — use it wisely in both personal and professional spheres." },
    { sign: "Taurus", horoscope: "Financial matters come into focus. A hidden opportunity may reveal itself midweek. Trust your instincts about investments but do your research thoroughly." },
    { sign: "Gemini", horoscope: "Communication is your superpower this week. Mercury's influence sharpens your wit. A meaningful conversation on Thursday could change your perspective entirely." },
    { sign: "Cancer", horoscope: "Mars entering your sign ignites inner fire. Channel this energy into passion projects rather than emotional reactions. Home renovations are especially favored." },
    { sign: "Leo", horoscope: "The spotlight finds you naturally. A leadership opportunity emerges at work. Romance heats up over the weekend — plan something special for a loved one." },
    { sign: "Virgo", horoscope: "Details matter more than ever. Your analytical skills solve a complex problem others overlooked. Health improvements made now will have lasting positive effects." },
    { sign: "Libra", horoscope: "Balance between work and relationships requires attention. A partnership — romantic or business — reaches a pivotal turning point. Choose harmony over perfection." },
    { sign: "Scorpio", horoscope: "Deep transformation continues. A secret or hidden truth surfaces, bringing clarity. Financial planning and strategic moves are strongly supported by planetary alignments." },
    { sign: "Sagittarius", horoscope: "Adventure calls, but wisdom says to plan carefully first. Travel plans solidify. An educational pursuit or philosophical insight brings unexpected joy and growth." },
    { sign: "Capricorn", horoscope: "Career ambitions align with cosmic support. A mentor figure offers valuable guidance. Patience with family matters pays off by week's end — stay grounded." },
    { sign: "Aquarius", horoscope: "Innovation flows freely. A tech project or community initiative gains momentum. Friendships deepen through shared intellectual pursuits. Stay open to unconventional solutions." },
    { sign: "Pisces", horoscope: "Mercury in your sign heightens intuition and communication. Dreams carry important messages this week. Creative expression reaches new heights — share your art with the world." },
  ],
};
