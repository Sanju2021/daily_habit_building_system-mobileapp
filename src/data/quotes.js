// src/data/quotes.js

export const QUOTES = {
  health: [
    { q: "Take care of your body. It's the only place you have to live.", a: 'Jim Rohn' },
    { q: "The groundwork of all happiness is health.", a: 'Leigh Hunt' },
    { q: "The first wealth is health.", a: 'Ralph Waldo Emerson' },
  ],
  family: [
    { q: "Family is not an important thing. It's everything.", a: 'Michael J. Fox' },
    { q: "The bond that links your true family is respect and joy in each other's life.", a: 'Richard Bach' },
    { q: "Other things may change us, but we start and end with family.", a: 'Anthony Brandt' },
  ],
  finance: [
    { q: "Do not save what is left after spending, spend what is left after saving.", a: 'Warren Buffett' },
    { q: "Financial freedom is available to those who learn about it and work for it.", a: 'Robert Kiyosaki' },
    { q: "Wealth is the ability to fully experience life.", a: 'Henry David Thoreau' },
  ],
  career: [
    { q: "The future belongs to those who believe in the beauty of their dreams.", a: 'Eleanor Roosevelt' },
    { q: "Your work is going to fill a large part of your life. Do what you believe is great work.", a: 'Steve Jobs' },
    { q: "Success is not the key to happiness. Happiness is the key to success.", a: 'Albert Schweitzer' },
  ],
  knowledge: [
    { q: "An investment in knowledge pays the best interest.", a: 'Benjamin Franklin' },
    { q: "Live as if you were to die tomorrow. Learn as if you were to live forever.", a: 'Mahatma Gandhi' },
    { q: "Education is the most powerful weapon you can use to change the world.", a: 'Nelson Mandela' },
  ],
  personal: [
    { q: "We are what we repeatedly do. Excellence is not an act but a habit.", a: 'Aristotle' },
    { q: "You don't have to be great to start, but you have to start to be great.", a: 'Zig Ziglar' },
    { q: "Your life does not get better by chance, it gets better by change.", a: 'Jim Rohn' },
  ],
  all: [
    { q: "Discipline is the bridge between goals and accomplishment.", a: 'Jim Rohn' },
    { q: "Small daily improvements over time lead to stunning results.", a: 'Robin Sharma' },
    { q: "Success is the sum of small efforts, repeated day in and day out.", a: 'Robert Collier' },
  ],
};

export function getRandomQuote(category) {
  const pool = [...(QUOTES[category] || []), ...QUOTES.all];
  return pool[Math.floor(Math.random() * pool.length)];
}
