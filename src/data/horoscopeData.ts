// Daily horoscope templates that rotate based on date + sign index
// This creates a unique-feeling horoscope for each sign each day without a backend

interface DailyHoroscope {
  general: string;
  love: string;
  career: string;
  luckyNumber: number;
  luckyColor: string;
  mood: string;
  compatibility: string;
}

const generalReadings = [
  "The stars align in your favor today, bringing clarity to a situation that has been clouding your mind. Trust your instincts and let the cosmic energy guide your decisions.",
  "A powerful lunar influence encourages deep reflection. Take time to meditate on your goals — the universe is preparing to open doors you didn't know existed.",
  "Today's celestial alignment sparks your creative fire. Channel this energy into passion projects and watch the magic unfold around you.",
  "Mercury's transit brings important communications your way. Pay attention to subtle signs — a conversation today could change your trajectory.",
  "The cosmic tide shifts in your favor. Old obstacles begin to dissolve, making way for fresh starts and renewed determination.",
  "Venus casts a warm glow over your interactions today. Kindness you extend now will return to you tenfold in unexpected ways.",
  "A rare planetary alignment heightens your intuition. Dreams and gut feelings carry special significance — keep a journal of your impressions.",
  "The sun illuminates hidden truths today. Embrace transparency and you'll find that authenticity attracts exactly what you need.",
  "Jupiter's expansive energy opens your horizons. Say yes to new experiences — the universe rewards courage with abundance.",
  "Saturn's steadying influence helps you build lasting foundations. Patience and discipline are your superpowers today.",
  "The moon's gentle pull draws you toward emotional healing. Release what no longer serves you and make space for joy.",
  "Mars energizes your ambitions today. Bold action taken now sets the stage for remarkable achievements in the weeks ahead.",
];

const loveReadings = [
  "Romance blooms in unexpected places. Keep your heart open to subtle gestures — someone may be expressing affection in their own quiet way.",
  "Deep emotional connections strengthen today. Vulnerability is your greatest asset in matters of the heart.",
  "The stars favor honest conversations with loved ones. Share what's truly on your mind and watch bonds deepen.",
  "A magnetic energy surrounds you today, drawing admirers closer. Your natural charm is amplified by cosmic forces.",
  "Patience in love pays off beautifully. Trust the timing of the universe — what's meant for you will not pass you by.",
  "Today invites you to nurture existing relationships. Small acts of care create lasting memories and unbreakable bonds.",
  "An unexpected encounter could spark a meaningful connection. Stay present and open to the possibility of new beginnings.",
  "The cosmos encourages self-love today. Pour into yourself first, and you'll have more to offer those you cherish.",
  "Passion runs high under today's stars. Express your feelings boldly — the universe supports authentic emotional expression.",
  "Harmony returns to your love life. Past misunderstandings clear, revealing the strength beneath the surface.",
  "A romantic surprise may be on the horizon. The universe delights in rewarding those who believe in love's magic.",
  "Trust and loyalty are highlighted today. The bonds you've built through consistency prove their worth in beautiful ways.",
];

const careerReadings = [
  "Professional opportunities emerge from unexpected directions. Stay alert to offers that may not fit your usual pattern — they could be golden.",
  "Your leadership qualities shine brightly today. Others look to you for guidance, and your confidence inspires the team.",
  "A creative breakthrough at work sets you apart. Don't hesitate to share your innovative ideas — they're exactly what's needed.",
  "Financial planning favors you today. Review your strategies and make adjustments — the stars support smart money moves.",
  "Collaboration brings success. Reach out to colleagues and partners — combined efforts yield results far greater than solo work.",
  "Today's energy supports long-term career planning. Plant seeds now for the professional harvest you desire.",
  "Recognition for past efforts arrives. Accept praise gracefully and use this momentum to aim even higher.",
  "A mentor figure may appear in your professional sphere. Be receptive to wisdom offered — it carries cosmic significance.",
  "Your work ethic catches the attention of key decision-makers. Continue your steady pace and rewards will follow.",
  "Innovation is your currency today. Challenge conventional approaches and propose fresh solutions that reflect your unique vision.",
  "Networking opportunities abound. Each conversation is a potential doorway — engage with genuine curiosity and watch connections multiply.",
  "The stars favor strategic risk-taking in your career. A calculated leap of faith could lead to extraordinary advancement.",
];

const luckyColors = [
  "Celestial Gold", "Midnight Blue", "Rose Quartz", "Emerald Green",
  "Silver Moon", "Amber", "Lavender", "Crimson", "Ivory",
  "Sapphire", "Coral", "Obsidian",
];

const moods = [
  "Inspired", "Reflective", "Energized", "Peaceful",
  "Adventurous", "Romantic", "Focused", "Dreamy",
  "Confident", "Nurturing", "Playful", "Determined",
];

const compatibilitySigns = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

// Deterministic pseudo-random based on date and sign
function getDayHash(signIndex: number): number {
  const today = new Date();
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 86400000
  );
  return (dayOfYear * 7 + signIndex * 13 + today.getFullYear()) % 12;
}

export function getDailyHoroscope(signId: string): DailyHoroscope {
  const signIndex = compatibilitySigns.findIndex(
    (s) => s.toLowerCase() === signId.toLowerCase()
  );
  const idx = signIndex >= 0 ? signIndex : 0;
  const hash = getDayHash(idx);

  return {
    general: generalReadings[(hash + idx) % generalReadings.length],
    love: loveReadings[(hash + idx + 3) % loveReadings.length],
    career: careerReadings[(hash + idx + 7) % careerReadings.length],
    luckyNumber: ((hash + idx) * 7 + 3) % 99 + 1,
    luckyColor: luckyColors[(hash + idx + 5) % luckyColors.length],
    mood: moods[(hash + idx + 2) % moods.length],
    compatibility: compatibilitySigns[(hash + idx + 4) % compatibilitySigns.length],
  };
}
