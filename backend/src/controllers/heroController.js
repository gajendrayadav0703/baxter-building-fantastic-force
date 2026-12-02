import { Hero } from '../models/Hero.js';
import { syncExpiredHeroRecoveries } from '../services/conflictService.js';
import { syncExpiredMissions } from '../services/missionExpiryService.js';

const DEFAULT_FANTASTIC_FOUR = [
  {
    codename: 'Mister Fantastic',
    realName: 'Reed Richards',
    divisionRole: 'Science & Tactics',
    powerLevel: 92,
    skills: [
      { name: 'Tactical Planning', level: 10 },
      { name: 'Scientific Analysis', level: 10 },
      { name: 'Elasticity & Infiltration', level: 8 },
    ],
    availabilityStatus: 'available',
    maxConcurrentMissions: 2,
    missionsCompleted: 14,
    bio: 'Leader of the Fantastic Four. Master of scientific crisis resolution and strategic coordination.',
  },
  {
    codename: 'Invisible Woman',
    realName: 'Sue Storm Richards',
    divisionRole: 'Defense & Stealth',
    powerLevel: 94,
    skills: [
      { name: 'Force Field Barrier', level: 10 },
      { name: 'Stealth Invisibility', level: 9 },
      { name: 'Hostage Protection', level: 9 },
    ],
    availabilityStatus: 'available',
    maxConcurrentMissions: 1,
    missionsCompleted: 18,
    bio: 'Field commander of emergency defense. Capable of shielding entire city sectors and discreet rescue.',
  },
  {
    codename: 'Human Torch',
    realName: 'Johnny Storm',
    divisionRole: 'Fire Support & Aerial Assault',
    powerLevel: 89,
    skills: [
      { name: 'Pyrokinesis', level: 9 },
      { name: 'Supersonic Flight', level: 9 },
      { name: 'Thermal Dissipation', level: 8 },
    ],
    availabilityStatus: 'available',
    maxConcurrentMissions: 1,
    missionsCompleted: 22,
    bio: 'Aerial rapid responder. First on scene for fire containment, aerial tracking, and high-impact offense.',
  },
  {
    codename: 'The Thing',
    realName: 'Ben Grimm',
    divisionRole: 'Heavy Assault & Structural Rescue',
    powerLevel: 91,
    skills: [
      { name: 'Superhuman Strength', level: 10 },
      { name: 'Structural Stabilization', level: 9 },
      { name: 'Heavy Demolition', level: 8 },
    ],
    availabilityStatus: 'available',
    maxConcurrentMissions: 1,
    missionsCompleted: 25,
    bio: 'The muscle of the Fantastic Four. Specializes in earthquake containment, building collapses, and raw defense.',
  },
];

export async function getHeroes(req, res, next) {
  try {
    await syncExpiredMissions();
    await syncExpiredHeroRecoveries();
    const { search, status, minPower } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { codename: { $regex: search, $options: 'i' } },
        { realName: { $regex: search, $options: 'i' } },
        { divisionRole: { $regex: search, $options: 'i' } },
        { 'skills.name': { $regex: search, $options: 'i' } },
      ];
    }

    if (status && status !== 'all') {
      query.availabilityStatus = status;
    }

    if (minPower) {
      query.powerLevel = { $gte: Number(minPower) };
    }

    const heroes = await Hero.find(query).sort({ powerLevel: -1, createdAt: -1 });
    res.json({ success: true, count: heroes.length, data: heroes });
  } catch (error) {
    next(error);
  }
}

export async function getHeroById(req, res, next) {
  try {
    await syncExpiredMissions();
    await syncExpiredHeroRecoveries();
    const hero = await Hero.findById(req.params.id);
    if (!hero) {
      return res.status(404).json({ success: false, message: 'Hero not found' });
    }
    res.json({ success: true, data: hero });
  } catch (error) {
    next(error);
  }
}

export async function createHero(req, res, next) {
  try {
    const { codename, realName, divisionRole, powerLevel, skills, availabilityStatus, maxConcurrentMissions, bio } = req.body;

    const existing = await Hero.findOne({ codename: new RegExp(`^${codename.trim()}$`, 'i') });
    if (existing) {
      return res.status(409).json({ success: false, message: `Hero codename "${codename}" already exists` });
    }

    const hero = await Hero.create({
      codename,
      realName,
      divisionRole,
      powerLevel: Number(powerLevel) || 75,
      skills: Array.isArray(skills) ? skills : [],
      availabilityStatus: availabilityStatus || 'available',
      maxConcurrentMissions: Number(maxConcurrentMissions) || 1,
      bio,
    });

    res.status(201).json({ success: true, message: 'Hero registered successfully', data: hero });
  } catch (error) {
    next(error);
  }
}

export async function updateHero(req, res, next) {
  try {
    const hero = await Hero.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!hero) {
      return res.status(404).json({ success: false, message: 'Hero not found' });
    }
    res.json({ success: true, message: 'Hero profile updated', data: hero });
  } catch (error) {
    next(error);
  }
}

export async function addUnavailabilityWindow(req, res, next) {
  try {
    const { startTime, endTime, reason } = req.body;
    if (!startTime || !endTime) {
      return res.status(400).json({ success: false, message: 'startTime and endTime are required' });
    }

    const hero = await Hero.findById(req.params.id);
    if (!hero) {
      return res.status(404).json({ success: false, message: 'Hero not found' });
    }

    hero.unavailabilityWindows.push({
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      reason: reason || 'Scheduled downtime',
    });

    if (hero.availabilityStatus === 'available') {
      hero.availabilityStatus = 'resting';
    }

    await hero.save();
    res.json({ success: true, message: 'Unavailability window added', data: hero });
  } catch (error) {
    next(error);
  }
}

export async function deleteHero(req, res, next) {
  try {
    const hero = await Hero.findByIdAndDelete(req.params.id);
    if (!hero) {
      return res.status(404).json({ success: false, message: 'Hero not found' });
    }
    res.json({ success: true, message: 'Hero decommissioned successfully' });
  } catch (error) {
    next(error);
  }
}

export async function seedHeroes(req, res, next) {
  try {
    for (const item of DEFAULT_FANTASTIC_FOUR) {
      await Hero.findOneAndUpdate(
        { codename: item.codename },
        { $setOnInsert: item },
        { upsert: true, new: true }
      );
    }
    const all = await Hero.find().sort({ powerLevel: -1 });
    res.json({ success: true, message: 'Fantastic Four roster seeded successfully', count: all.length, data: all });
  } catch (error) {
    next(error);
  }
}
