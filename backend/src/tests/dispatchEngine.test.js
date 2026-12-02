import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { evaluateHeroConflicts } from '../services/conflictService.js';
import {
  areAllContributionsComplete,
  computeCombinedMissionProgress,
  computeSkillBasedContributions,
} from '../services/contributionService.js';
import {
  calculateCompletionReward,
  calculateDeadlinePenalty,
  calculateLateCompletionReward,
} from '../services/missionExpiryService.js';
import { evaluateHeroFit, rankRecommendations } from '../services/recommendService.js';

describe('evaluateHeroConflicts', () => {
  const baseMission = {
    startTime: new Date('2026-12-01T10:00:00Z'),
    endTime: new Date('2026-12-01T14:00:00Z'),
  };

  it('blocks resting heroes', () => {
    const hero = {
      codename: 'Human Torch',
      availabilityStatus: 'resting',
      unavailabilityWindows: [],
      maxConcurrentMissions: 1,
    };
    const result = evaluateHeroConflicts(hero, baseMission, [], false);
    assert.equal(result.hasConflict, true);
    assert.ok(result.reasons[0].includes('resting'));
  });

  it('detects overlapping active mission double-booking', () => {
    const hero = {
      codename: 'The Thing',
      availabilityStatus: 'on_mission',
      unavailabilityWindows: [],
      maxConcurrentMissions: 1,
    };
    const activeAssignments = [
      {
        missionId: {
          _id: 'm-1',
          codename: 'OP: BEDROCK',
          title: 'Bridge Collapse',
          status: 'active',
          startTime: new Date('2026-12-01T11:00:00Z'),
          endTime: new Date('2026-12-01T13:00:00Z'),
        },
      },
    ];
    const result = evaluateHeroConflicts(hero, baseMission, activeAssignments, false);
    assert.equal(result.hasConflict, true);
    assert.equal(result.conflictingMissions.length, 1);
  });

  it('allows available hero with non-overlapping schedule', () => {
    const hero = {
      codename: 'Invisible Woman',
      availabilityStatus: 'available',
      unavailabilityWindows: [],
      maxConcurrentMissions: 1,
    };
    const result = evaluateHeroConflicts(hero, baseMission, [], false);
    assert.equal(result.hasConflict, false);
    assert.equal(result.reasons.length, 0);
  });
});

describe('evaluateHeroFit', () => {
  const fireMission = {
    threatLevel: 'high',
    priority: 'critical',
    minPowerLevel: 85,
    requiredSkills: [
      { name: 'Pyrokinesis', minLevel: 8 },
      { name: 'Thermal Dissipation', minLevel: 7 },
    ],
  };

  it('ranks skill-matched available hero higher than unmatched or conflicted hero', () => {
    const humanTorch = {
      codename: 'Human Torch',
      powerLevel: 89,
      availabilityStatus: 'available',
      maxConcurrentMissions: 1,
      skills: [
        { name: 'Pyrokinesis', level: 9 },
        { name: 'Thermal Dissipation', level: 8 },
      ],
    };

    const theThingResting = {
      codename: 'The Thing',
      powerLevel: 91,
      availabilityStatus: 'resting',
      maxConcurrentMissions: 1,
      skills: [{ name: 'Superhuman Strength', level: 10 }],
    };

    const torchEval = evaluateHeroFit(
      humanTorch,
      fireMission,
      { hasConflict: false, reasons: [] },
      0
    );
    const thingEval = evaluateHeroFit(
      theThingResting,
      fireMission,
      { hasConflict: true, reasons: ['Currently resting'] },
      0
    );

    assert.equal(torchEval.scoreBreakdown.skillScore, 45);
    assert.equal(torchEval.scoreBreakdown.availabilityScore, 20);
    assert.equal(torchEval.scoreBreakdown.workloadScore, 10);
    assert.ok(torchEval.fitScore >= 90);
    assert.ok(torchEval.fitScore > thingEval.fitScore);
    assert.equal(thingEval.hasConflict, true);
  });

  it('does not mark unassigned heroes as recommended when squad capacity is already full', () => {
    const rankedFull = rankRecommendations(
      [
        { hero: { codename: 'Human Torch' }, fitScore: 95, hasConflict: false, isAssigned: true },
        { hero: { codename: 'Invisible Woman' }, fitScore: 88, hasConflict: false, isAssigned: true },
        { hero: { codename: 'The Thing' }, fitScore: 53, hasConflict: false, isAssigned: false },
      ],
      2,
      2
    );

    const thingEntry = rankedFull.find((r) => r.hero.codename === 'The Thing');
    assert.equal(thingEntry.isRecommended, false);

    const rankedOpen = rankRecommendations(
      [
        { hero: { codename: 'Human Torch' }, fitScore: 95, hasConflict: false, isAssigned: true },
        { hero: { codename: 'The Thing' }, fitScore: 53, hasConflict: false, isAssigned: false },
      ],
      2,
      1
    );
    const openThingEntry = rankedOpen.find((r) => r.hero.codename === 'The Thing');
    assert.equal(openThingEntry.isRecommended, true);
  });
});

describe('multi-hero skill contributions', () => {
  it('assigns skill-weighted shares summing to 100 and combines partial progress accurately', () => {
    const heroes = [
      {
        _id: 'h1',
        codename: 'Human Torch',
        powerLevel: 89,
        divisionRole: 'Fire Support',
        skills: [
          { name: 'Pyrokinesis', level: 9 },
          { name: 'Thermal Dissipation', level: 8 },
        ],
      },
      {
        _id: 'h2',
        codename: 'Invisible Woman',
        powerLevel: 94,
        divisionRole: 'Defense',
        skills: [{ name: 'Force Field Barrier', level: 10 }],
      },
    ];

    const requiredSkills = [
      { name: 'Pyrokinesis', minLevel: 8 },
      { name: 'Thermal Dissipation', minLevel: 7 },
    ];

    const contribs = computeSkillBasedContributions(heroes, requiredSkills, [], 0, 2);
    assert.equal(contribs.length, 2);
    assert.equal(contribs[0].weightShare + contribs[1].weightShare, 100);
    assert.ok(contribs[0].weightShare > contribs[1].weightShare);
    assert.ok(contribs[0].skillFocus.includes('Pyrokinesis'));

    // Only Human Torch hits 100%, Invisible Woman still 0% -> combined < 100 and NOT complete
    contribs[0].progress = 100;
    const partialCombined = computeCombinedMissionProgress(contribs);
    assert.equal(partialCombined, contribs[0].weightShare);
    assert.equal(areAllContributionsComplete(contribs, 2), false);

    // Invisible Woman also hits 100% -> combined === 100 and complete
    contribs[1].progress = 100;
    assert.equal(computeCombinedMissionProgress(contribs), 100);
    assert.equal(areAllContributionsComplete(contribs, 2), true);
  });

  it('reserves unassigned slot share and prevents 100% completion when only 1 of 3 required heroes is deployed', () => {
    const singleHeroForThreeSlotMission = [
      {
        _id: 'h3',
        codename: 'The Thing',
        powerLevel: 91,
        divisionRole: 'Heavy Assault',
        skills: [{ name: 'Superhuman Strength', level: 10 }],
      },
    ];

    const contribs = computeSkillBasedContributions(
      singleHeroForThreeSlotMission,
      [{ name: 'Superhuman Strength', minLevel: 9 }],
      [],
      0,
      3
    );

    assert.equal(contribs.length, 1);
    assert.equal(contribs[0].weightShare, 33);

    contribs[0].progress = 100;
    assert.equal(computeCombinedMissionProgress(contribs), 33);
    assert.equal(areAllContributionsComplete(contribs, 3), false);
  });
});

describe('deadline penalty & completion reward', () => {
  it('reduces hero power and rating on missed deadline and clamps floor values', () => {
    const hero = { powerLevel: 89, rating: 95 };
    const penalty = calculateDeadlinePenalty(hero, 'omega');
    assert.equal(penalty.powerDrop, 7);
    assert.equal(penalty.ratingDrop, 10);
    assert.equal(penalty.nextPower, 82);
    assert.equal(penalty.nextRating, 85);

    const lowHero = { powerLevel: 42, rating: 22 };
    const clamped = calculateDeadlinePenalty(lowHero, 'omega');
    assert.equal(clamped.nextPower, 40);
    assert.equal(clamped.nextRating, 20);
  });

  it('rewards hero power and rating on timely mission completion, and grants partial recovery on late resolution', () => {
    const hero = { powerLevel: 85, rating: 90 };
    const reward = calculateCompletionReward(hero);
    assert.equal(reward.nextPower, 87);
    assert.equal(reward.nextRating, 93);

    const lateReward = calculateLateCompletionReward(hero);
    assert.equal(lateReward.nextPower, 86);
    assert.equal(lateReward.nextRating, 91);
  });
});
