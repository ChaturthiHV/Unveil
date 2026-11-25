require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Entry = require('../models/Entry');
const Competition = require('../models/Competition');

const CATEGORIES = [
  { name: 'Music', slug: 'music', description: 'Original tracks, acoustic covers, beats & compositions', icon: 'Music' },
  { name: 'Art', slug: 'art', description: 'Digital illustrations, sketches, paintings & character art', icon: 'Palette' },
  { name: 'Coding', slug: 'coding', description: 'Open-source tools, creative coding, web apps & algorithms', icon: 'Code2' },
  { name: 'Dance', slug: 'dance', description: 'Choreography, freestyle sessions & classical pieces', icon: 'Sparkles' },
  { name: 'Photography', slug: 'photography', description: 'Street frames, portraits, nature & visual stories', icon: 'Camera' },
  { name: 'Writing', slug: 'writing', description: 'Short fiction, poetry, essays & screenplays', icon: 'Feather' },
  { name: 'Design', slug: 'design', description: 'UI/UX concepts, brand systems & motion graphics', icon: 'Layers' },
  { name: 'Other', slug: 'other', description: 'Multifaceted hobbies & unique student creations', icon: 'Compass' },
];

async function seed() {
  await connectDB();

  for (const cat of CATEGORIES) {
    await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
  }

  const usersData = [
    {
      fullName: 'Chaturthi H V',
      username: 'chaturthi',
      email: 'chaturthi@unveil.local',
      password: 'Password123!',
      role: 'admin',
      bio: 'Team lead & platform architect building fair stages for student creators.',
      skills: ['System Design', 'Product Strategy', 'Full-Stack'],
      interests: ['Coding', 'Design'],
      badges: [{ code: 'FOUNDER_STAGE', label: 'Stage Architect' }],
    },
    {
      fullName: 'Drishti Hegde',
      username: 'drishti',
      email: 'drishti@unveil.local',
      password: 'Password123!',
      role: 'creator',
      bio: 'UI/UX storyteller crafting spotlight experiences and expressive portfolios.',
      skills: ['UI/UX', 'Motion', 'Frontend'],
      interests: ['Design', 'Art'],
      badges: [{ code: 'FIRST_SPARK', label: 'First Spark' }],
    },
    {
      fullName: 'Disha G',
      username: 'disha',
      email: 'disha@unveil.local',
      password: 'Password123!',
      role: 'judge',
      bio: 'Visual explorer & curator championing raw, unpolished student talent.',
      skills: ['Photography', 'Curation', 'Media'],
      interests: ['Photography', 'Art'],
      badges: [{ code: 'HIDDEN_GEM_SCOUT', label: 'Hidden Gem Scout' }],
    },
    {
      fullName: 'Anagha Bhat',
      username: 'anagha',
      email: 'anagha@unveil.local',
      password: 'Password123!',
      role: 'creator',
      bio: 'Indie musician and coder blending synth loops with interactive visuals.',
      skills: ['Music Production', 'React', 'Audio'],
      interests: ['Music', 'Coding'],
      badges: [{ code: 'RISING_STAR', label: 'Rising Star' }],
    },
  ];

  const users = {};
  for (const u of usersData) {
    let existing = await User.findOne({ email: u.email });
    if (!existing) {
      existing = await User.create(u);
    }
    users[u.username] = existing;
  }

  const sampleEntries = [
    {
      author: users.anagha._id,
      title: 'Midnight Monsoon Synth Sketch',
      description: 'Recorded a raw bedroom synth & guitar loop during a coastal rainstorm with zero commercial polish.',
      category: 'Music',
      tags: ['synth', 'indie', 'monsoon', 'bedroom-studio'],
      mediaType: 'link',
      externalProjectUrl: 'https://soundcloud.com',
      voteCount: 14,
      trendingScore: 11.2,
      isTalentOfTheDay: true,
      isFeatured: true,
    },
    {
      author: users.disha._id,
      title: 'Dawn Light Over Coastal Fishing Boats',
      description: 'Captured at 5:45 AM with natural mist and warm horizon tones.',
      category: 'Photography',
      tags: ['dawn', 'coastal', 'street', 'composition'],
      mediaType: 'link',
      externalProjectUrl: 'https://unsplash.com',
      voteCount: 4,
      trendingScore: 3.6,
      openToCollaborators: true,
    },
    {
      author: users.drishti._id,
      title: 'Spotlight Design System & Micro-Interactions',
      description: 'Accessible dark-mode tokens, curtain motion curves, and portfolio layouts for student creators.',
      category: 'Design',
      tags: ['ui-ux', 'design-system', 'accessibility'],
      mediaType: 'link',
      externalProjectUrl: 'https://figma.com',
      voteCount: 2,
      trendingScore: 1.9,
    },
    {
      author: users.chaturthi._id,
      title: 'Fair-Score Graph Visualizer in TypeScript',
      description: 'Interactive visualization comparing raw vote totals against recency-weighted and judge-rubric rankings.',
      category: 'Coding',
      tags: ['algorithms', 'visualization', 'open-source'],
      mediaType: 'link',
      externalProjectUrl: 'https://github.com',
      voteCount: 9,
      trendingScore: 7.4,
    },
  ];

  for (const item of sampleEntries) {
    await Entry.findOneAndUpdate(
      { title: item.title, author: item.author },
      item,
      { upsert: true, new: true }
    );
  }

  const now = Date.now();
  await Competition.findOneAndUpdate(
    { title: 'UNVEIL Open Spotlight Challenge #1' },
    {
      title: 'UNVEIL Open Spotlight Challenge #1',
      theme: 'Beginnings & First Sparks',
      isWeeklyChallenge: true,
      category: 'All',
      description: 'Share an original project or performance you started with no prior audience.',
      rules: 'Original work only. One submission per creator. Combined community vote share and judge rubric.',
      eligibility: 'Open to all registered creators.',
      stage: 'Open',
      registrationDeadline: new Date(now + 7 * 86400000),
      submissionDeadline: new Date(now + 14 * 86400000),
      voteWeight: 0.4,
      judgeWeight: 0.6,
      createdBy: users.chaturthi._id,
      judges: [users.disha._id, users.chaturthi._id],
    },
    { upsert: true, new: true }
  );

  console.log('Seed complete: users, categories, entries, and competition ready.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
