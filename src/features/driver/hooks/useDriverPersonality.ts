import { useState, useEffect } from 'react';

export type DriverPersonality = 
  | 'speedster'
  | 'careful-handler'
  | 'joker'
  | 'professional'
  | 'friendly'
  | 'eco-warrior'
  | 'night-owl'
  | 'early-bird';

export type PersonalityInfo = {
  id: DriverPersonality;
  name: string;
  description: string;
  icon: string;
  color: string;
  traits: string[];
};

const PERSONALITY_KEY = 'portal-driver-personality';

const personalityOptions: PersonalityInfo[] = [
  {
    id: 'speedster',
    name: 'The Speedster',
    description: 'Fast and efficient deliveries',
    icon: '⚡',
    color: 'bg-yellow-500',
    traits: ['Quick', 'Efficient', 'Reliable'],
  },
  {
    id: 'careful-handler',
    name: 'The Careful Handler',
    description: 'Treats packages like treasure',
    icon: '🛡️',
    color: 'bg-blue-500',
    traits: ['Gentle', 'Precise', 'Trustworthy'],
  },
  {
    id: 'joker',
    name: 'The Joker',
    description: 'Brings smiles with every delivery',
    icon: '😄',
    color: 'bg-pink-500',
    traits: ['Friendly', 'Fun', 'Upbeat'],
  },
  {
    id: 'professional',
    name: 'The Professional',
    description: 'Business-focused and punctual',
    icon: '💼',
    color: 'bg-gray-700',
    traits: ['Punctual', 'Formal', 'Dependable'],
  },
  {
    id: 'friendly',
    name: 'The Friendly Neighbor',
    description: 'Like a friend helping out',
    icon: '👋',
    color: 'bg-green-500',
    traits: ['Warm', 'Chatty', 'Helpful'],
  },
  {
    id: 'eco-warrior',
    name: 'The Eco Warrior',
    description: 'Green deliveries, every time',
    icon: '🌱',
    color: 'bg-emerald-600',
    traits: ['Eco-Friendly', 'Bike Delivery', 'Sustainable'],
  },
  {
    id: 'night-owl',
    name: 'The Night Owl',
    description: 'Late-night delivery specialist',
    icon: '🦉',
    color: 'bg-purple-600',
    traits: ['Night Shifts', 'Flexible', 'Reliable'],
  },
  {
    id: 'early-bird',
    name: 'The Early Bird',
    description: 'Morning deliveries are my specialty',
    icon: '🌅',
    color: 'bg-orange-500',
    traits: ['Morning Person', 'Energetic', 'Prompt'],
  },
];

export function useDriverPersonality() {
  const [personality, setPersonality] = useState<DriverPersonality>(() => {
    const stored = localStorage.getItem(PERSONALITY_KEY);
    return (stored as DriverPersonality) || 'professional';
  });

  useEffect(() => {
    localStorage.setItem(PERSONALITY_KEY, personality);
  }, [personality]);

  const updatePersonality = (newPersonality: DriverPersonality) => {
    setPersonality(newPersonality);
  };

  const getPersonalityInfo = (id?: DriverPersonality): PersonalityInfo => {
    const targetId = id || personality;
    return personalityOptions.find(p => p.id === targetId) || personalityOptions[3];
  };

  const getAllPersonalities = (): PersonalityInfo[] => {
    return personalityOptions;
  };

  return {
    personality,
    updatePersonality,
    getPersonalityInfo,
    getAllPersonalities,
  };
}
