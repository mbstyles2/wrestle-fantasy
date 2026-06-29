import { useState, useEffect, useCallback } from 'react';
import { 
  Wrestler, UserStable, MatchType, LeaderboardEntry, 
  CareerSimState, NewsArticle, NavigationTab, SimulatedMatch, MatchEventLog, CareerEventLog 
} from '../types';
import { 
  INITIAL_WRESTLERS, INITIAL_MATCH_TYPES, INITIAL_LEADERBOARD, 
  INITIAL_NEWS, DEFAULT_USER_STABLE 
} from '../data/initialData';

export interface LeagueStore {
  isLoggedIn: boolean;
  currentUser: string | null;
  wrestlers: Wrestler[];
  stable: UserStable;
  matchTypes: MatchType[];
  leaderboard: LeaderboardEntry[];
  news: NewsArticle[];
  careerSim: CareerSimState;
  currentTab: NavigationTab;
  currentWeek: number;
  lastSimulatedMatch: SimulatedMatch | null;
  notification: string | null;
  
  // Actions
  setCurrentTab: (tab: NavigationTab) => void;
  buyWrestler: (wrestlerId: string) => boolean;
  sellWrestler: (wrestlerId: string) => void;
  setCaptain: (wrestlerId: string) => void;
  toggleWildcard: () => void;
  simulateMatchWeek: () => SimulatedMatch;
  startCareerSim: (wrestlerId: string) => void;
  advanceCareerWeek: () => void;
  toggleAutoCareer: () => void;
  clearNotification: () => void;
  resetAllData: () => void;

  // Auth Actions
  login: (username: string, passwordHash: string) => { success: boolean; error?: string };
  register: (username: string, passwordHash: string, stableName: string) => { success: boolean; error?: string };
  logout: () => void;
}

export function useLeagueStore(): LeagueStore {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  const [wrestlers, setWrestlers] = useState<Wrestler[]>(INITIAL_WRESTLERS);
  const [stable, setStable] = useState<UserStable>(DEFAULT_USER_STABLE);
  const [matchTypes] = useState<MatchType[]>(INITIAL_MATCH_TYPES);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(INITIAL_LEADERBOARD);
  const [news, setNews] = useState<NewsArticle[]>(INITIAL_NEWS);
  const [currentTab, setCurrentTab] = useState<NavigationTab>('stable');
  const [currentWeek, setCurrentWeek] = useState<number>(14);
  const [lastSimulatedMatch, setLastSimulatedMatch] = useState<SimulatedMatch | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  
  const [careerSim, setCareerSim] = useState<CareerSimState>({
    inProgress: false,
    completed: false,
    currentWeek: 14,
    wrestlerId: 'cody_rhodes',
    wins: 10,
    losses: 2,
    titlesHeld: ['Undisputed WWE Champion'],
    rivalName: 'Seth Rollins',
    injuryWeeks: 0,
    logs: [
      { week: 13, title: 'Title Defense', description: 'Retained title in a brutal Ladder match vs AJ Styles.', outcomeType: 'title', ratingChange: 1 },
      { week: 12, title: 'Main Event Victory', description: 'Pinned Kevin Owens after two Cross Rhodes.', outcomeType: 'win' },
      { week: 11, title: 'Backstage Ambush', description: 'Attacked by Solo Sikoa. Minor ribs bruising.', outcomeType: 'rivalry' },
    ],
    autoPlay: false,
    speedMs: 250,
  });

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const activeUser = localStorage.getItem('wfl_active_user');
      const usersStr = localStorage.getItem('wfl_users');
      if (activeUser && usersStr) {
        const users = JSON.parse(usersStr);
        const profile = users[activeUser];
        if (profile) {
          setIsLoggedIn(true);
          setCurrentUser(activeUser);
          setWrestlers(profile.wrestlers || INITIAL_WRESTLERS);
          setStable(profile.stable || DEFAULT_USER_STABLE);
          setLeaderboard(profile.leaderboard || INITIAL_LEADERBOARD);
          setNews(profile.news || INITIAL_NEWS);
          setCurrentWeek(profile.currentWeek !== undefined ? profile.currentWeek : 14);
          setCareerSim(profile.careerSim || {
            inProgress: false,
            completed: false,
            currentWeek: 14,
            wrestlerId: 'cody_rhodes',
            wins: 10,
            losses: 2,
            titlesHeld: ['Undisputed WWE Champion'],
            rivalName: 'Seth Rollins',
            injuryWeeks: 0,
            logs: [],
            autoPlay: false,
            speedMs: 250,
          });
          setLastSimulatedMatch(profile.lastSimulatedMatch || null);
        }
      }
    } catch (e) {
      console.error('Failed to load WFL save data:', e);
    }
  }, []);

  // Save to localStorage when state changes for the current logged-in user
  useEffect(() => {
    if (!currentUser) return;
    try {
      const usersStr = localStorage.getItem('wfl_users') || '{}';
      const users = JSON.parse(usersStr);
      users[currentUser] = {
        username: currentUser,
        passwordHash: users[currentUser]?.passwordHash || '',
        wrestlers,
        stable,
        leaderboard,
        news,
        currentWeek,
        careerSim,
        lastSimulatedMatch
      };
      localStorage.setItem('wfl_users', JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save WFL save data:', e);
    }
  }, [wrestlers, stable, leaderboard, news, currentWeek, careerSim, lastSimulatedMatch, currentUser]);

  const clearNotification = useCallback(() => setNotification(null), []);

  const buyWrestler = useCallback((wrestlerId: string): boolean => {
    const target = wrestlers.find(w => w.id === wrestlerId);
    if (!target) return false;

    if (stable.wrestlerIds.length >= 10) {
      setNotification('Stable is full (10/10). Sell a wrestler first!');
      return false;
    }
    if (stable.wrestlerIds.includes(wrestlerId)) {
      setNotification('Wrestler is already in your active stable!');
      return false;
    }
    if (stable.budget < target.cost) {
      setNotification(`Insufficient budget ($${target.cost.toLocaleString()} required).`);
      return false;
    }

    setStable(prev => ({
      ...prev,
      wrestlerIds: [...prev.wrestlerIds, wrestlerId],
      budget: prev.budget - target.cost,
      captainId: prev.captainId || wrestlerId,
    }));

    setNotification(`Successfully signed ${target.name} for $${target.cost.toLocaleString()}!`);
    return true;
  }, [wrestlers, stable]);

  const sellWrestler = useCallback((wrestlerId: string) => {
    const target = wrestlers.find(w => w.id === wrestlerId);
    if (!target) return;

    setStable(prev => {
      const newIds = prev.wrestlerIds.filter(id => id !== wrestlerId);
      return {
        ...prev,
        wrestlerIds: newIds,
        budget: prev.budget + target.cost,
        captainId: prev.captainId === wrestlerId ? (newIds[0] || null) : prev.captainId,
      };
    });

    setNotification(`Released ${target.name}. Added $${target.cost.toLocaleString()} back to budget.`);
  }, [wrestlers]);

  const setCaptain = useCallback((wrestlerId: string) => {
    if (!stable.wrestlerIds.includes(wrestlerId)) return;
    setStable(prev => ({ ...prev, captainId: wrestlerId }));
    const w = wrestlers.find(x => x.id === wrestlerId);
    setNotification(`${w?.name || 'Wrestler'} named Stable Captain (2x Points)!`);
  }, [stable.wrestlerIds, wrestlers]);

  const toggleWildcard = useCallback(() => {
    setStable(prev => ({
      ...prev,
      wildcardActive: !prev.wildcardActive,
    }));
    setNotification(stable.wildcardActive ? 'Wildcard Deactivated.' : 'Wildcard Activated! Unlimited free transfers.');
  }, [stable.wildcardActive]);

  // Simulate Weekly Match
  const simulateMatchWeek = useCallback(() => {
    const nextWeek = currentWeek + 1;
    setCurrentWeek(nextWeek);

    // Pick a random user wrestler & random opponent matching their gender
    const activeWrestlers = wrestlers.filter(w => stable.wrestlerIds.includes(w.id));
    const userW = activeWrestlers[Math.floor(Math.random() * activeWrestlers.length)] || wrestlers[0];
    
    // Female wrestlers should face female wrestlers and vice versa
    const opponentCandidates = wrestlers.filter(w => !stable.wrestlerIds.includes(w.id) && w.status !== 'Injured' && w.gender === userW.gender);
    const oppW = opponentCandidates[Math.floor(Math.random() * opponentCandidates.length)] || wrestlers.find(w => w.gender === userW.gender && w.id !== userW.id) || wrestlers[1];

    const matchType = matchTypes[Math.floor(Math.random() * matchTypes.length)];

    // Dice rolls (1 to 20)
    const userRoll = Math.floor(Math.random() * 20) + 1;
    const oppRoll = Math.floor(Math.random() * 20) + 1;

    // Team strength modifier (total stable rating / 10)
    const totalStableRating = activeWrestlers.reduce((acc, w) => acc + w.rating, 0);
    const teamBonus = Math.round(totalStableRating / 25);

    // Modifier stat bonus
    const userMod = userW.stats[matchType.modifierStat] || 80;
    const oppMod = oppW.stats[matchType.modifierStat] || 80;
    const userModBonus = Math.round(userMod / 8);
    const oppModBonus = Math.round(oppMod / 8);

    const isCap = stable.captainId === userW.id;
    const capMultiplier = isCap ? 2 : 1;

    const userTotal = userRoll + userW.rating + teamBonus + userModBonus;
    const oppTotal = oppRoll + oppW.rating + oppModBonus;

    const userWon = userTotal >= oppTotal;
    const basePts = userWon ? 18 : 6;
    const ptsEarned = Math.round(basePts * matchType.excitementMultiplier * capMultiplier);

    // Generate immersive logs
    const logs: MatchEventLog[] = [
      {
        id: 'l1',
        timestamp: '[00:15]',
        text: `Bell rings! ${matchType.name} rules in effect.`,
        type: 'drama',
        colorClass: 'text-white/80'
      },
      {
        id: 'l2',
        timestamp: '[01:12]',
        text: `Skill Check: ${userW.name} (${userW.gender === 'female' ? 'Women\'s' : 'Men\'s'} Division) rolls (${userRoll}) + OVR (${userW.rating}) + Stable Bonus (+${teamBonus}) = ${userTotal}`,
        type: 'roll',
        colorClass: 'text-green-400 font-mono'
      },
      {
        id: 'l3',
        timestamp: '[01:45]',
        text: `Modifier Applied (${matchType.modifierStat.toUpperCase()}): ${userW.name} gains +${userModBonus} advantage vs opponent ${oppW.name} (${oppTotal})`,
        type: 'modifier',
        colorClass: 'text-blue-400 font-mono'
      },
      {
        id: 'l4',
        timestamp: '[02:30]',
        text: userWon 
          ? `${userW.name} hits their finisher to a thunderous pop! 1... 2... 3!` 
          : `${oppW.name} counters out of nowhere with a devastating strike! 1... 2... 3!`,
        type: 'finisher',
        colorClass: userWon ? 'text-red-500 font-bold' : 'text-orange-400 font-bold'
      },
      {
        id: 'l5',
        timestamp: '[02:45]',
        text: `Match Result: ${userWon ? userW.name + ' WINS!' : oppW.name + ' WINS.'} Fantasy Points Earned: +${ptsEarned} ${isCap ? '(Captain 2x!)' : ''}`,
        type: 'pinfall',
        colorClass: 'text-yellow-400 font-black tracking-wide'
      }
    ];

    const matchResult: SimulatedMatch = {
      id: `sim_${nextWeek}`,
      week: nextWeek,
      matchType,
      userWrestler: userW,
      opponentWrestler: oppW,
      userRoll,
      opponentRoll: oppRoll,
      userTotalScore: userTotal,
      opponentTotalScore: oppTotal,
      winnerId: userWon ? userW.id : oppW.id,
      pointsEarned: ptsEarned,
      log: logs,
      isCaptain: isCap
    };

    setLastSimulatedMatch(matchResult);

    // Update stable points
    setStable(prev => ({
      ...prev,
      totalPoints: prev.totalPoints + ptsEarned
    }));

    // Update wrestler points & dynamic pricing
    setWrestlers(prev => prev.map(w => {
      if (w.id === userW.id) {
        const priceDelta = userWon ? 25000 : -10000;
        return {
          ...w,
          seasonPoints: w.seasonPoints + ptsEarned,
          weeklyPoints: ptsEarned,
          cost: Math.min(3000000, Math.max(400000, w.cost + priceDelta)),
          priceChange: priceDelta,
          status: userWon ? 'Hot' : 'Active',
          record: {
            wins: w.record.wins + (userWon ? 1 : 0),
            losses: w.record.losses + (userWon ? 0 : 1)
          }
        };
      }
      return w;
    }));

    // Update leaderboard user entry
    setLeaderboard(prev => {
      const updated = prev.map(lb => {
        if (lb.isUser) {
          return {
            ...lb,
            totalPoints: lb.totalPoints + ptsEarned,
            teamStrength: Math.round((totalStableRating * 1.1) * 10) / 10
          };
        } else {
          // Simulate AI bot gains
          const botGain = Math.floor(Math.random() * 24) + 8;
          return {
            ...lb,
            totalPoints: lb.totalPoints + botGain
          };
        }
      });
      // Sort
      updated.sort((a, b) => b.totalPoints - a.totalPoints);
      return updated.map((lb, index) => {
        const oldRank = lb.rank;
        const newRank = index + 1;
        return {
          ...lb,
          rank: newRank,
          rankChange: oldRank - newRank
        };
      });
    });

    // Add breaking news headline
    const newArticle: NewsArticle = {
      id: `news_${Date.now()}`,
      category: userWon ? 'breaking' : 'match',
      text: userWon
        ? `• ${userW.name.toUpperCase()} (${userW.gender.toUpperCase()}) DOMINATES IN WEEK ${nextWeek} ${matchType.name.toUpperCase()} TO NET +${ptsEarned} FANTASY PTS!`
        : `• UPSET IN WEEK ${nextWeek}: ${oppW.name.toUpperCase()} (${oppW.gender.toUpperCase()}) SHUTS DOWN ${userW.name.toUpperCase()} IN ${matchType.name.toUpperCase()}`
    };

    setNews(prev => [newArticle, ...prev.slice(0, 9)]);
    setNotification(`Week ${nextWeek} simulation complete! +${ptsEarned} Points earned.`);

    return matchResult;
  }, [currentWeek, wrestlers, stable.wrestlerIds, stable.captainId, matchTypes]);

  // Start Career Sim Mode
  const startCareerSim = useCallback((wrestlerId: string) => {
    const w = wrestlers.find(x => x.id === wrestlerId);
    if (!w) return;

    // Determine initial title based on popularity/rating and gender
    let initialTitles: string[] = [];
    if (w.rating >= 91) {
      initialTitles = [w.gender === 'female' ? "WWE Women's Champion" : 'Undisputed WWE Champion'];
    } else if (w.rating >= 83) {
      initialTitles = [w.gender === 'female' ? "NXT Women's Champion" : 'Intercontinental Champion'];
    }

    // Pick an appropriate starting rival of the same gender and similar overall rating
    const sameGenderWrestlers = wrestlers.filter(x => x.id !== wrestlerId && x.gender === w.gender);
    const similarOvr = sameGenderWrestlers.sort((a, b) => Math.abs(a.rating - w.rating) - Math.abs(b.rating - w.rating));
    const startingRival = similarOvr[0]?.name || (w.gender === 'female' ? 'Rhea Ripley' : 'Seth Rollins');

    setCareerSim({
      inProgress: true,
      completed: false,
      currentWeek: 1,
      wrestlerId,
      wins: 1,
      losses: 0,
      titlesHeld: initialTitles,
      rivalName: startingRival,
      injuryWeeks: 0,
      logs: [
        { 
          week: 1, 
          title: 'Season Commenced!', 
          description: `Contract officially signed. Entering the ${w.gender === 'female' ? "Women's" : "Men's"} Division. ${startingRival} immediately confronted ${w.name} backstage, igniting a heated rivalry!`, 
          outcomeType: 'rivalry', 
          ratingChange: 1 
        }
      ],
      autoPlay: true,
      speedMs: 200
    });
    setCurrentTab('career');
    setNotification(`Commenced custom career simulation for ${w.name}!`);
  }, [wrestlers]);

  const advanceCareerWeek = useCallback(() => {
    setCareerSim(prev => {
      if (prev.completed || !prev.wrestlerId) return prev;
      const nextWeek = prev.currentWeek + 1;
      if (nextWeek > 52) {
        return { ...prev, inProgress: false, completed: true, autoPlay: false };
      }

      const w = wrestlers.find(x => x.id === prev.wrestlerId);
      const wName = w ? w.name : 'Superstar';
      const wGender = w ? w.gender : 'male';
      const wRating = w ? w.rating : 85;

      // Check if recovering from injury
      if (prev.injuryWeeks > 0) {
        return {
          ...prev,
          currentWeek: nextWeek,
          injuryWeeks: prev.injuryWeeks - 1,
          logs: [
            { 
              week: nextWeek, 
              title: 'Injury Recovery & Rehab', 
              description: `${wName} is undergoing intense physical therapy. Arch-rival ${prev.rivalName} cut an arrogant promo trash-talking them while they are out!`, 
              outcomeType: 'training' 
            },
            ...prev.logs
          ]
        };
      }

      // 25% chance of a rivalry shift to keep things fresh and full of rivalries
      let currentRival = prev.rivalName;
      let shiftedRivalryLog: CareerEventLog | null = null;
      if (!currentRival || Math.random() < 0.25) {
        const sameGenderWrestlers = wrestlers.filter(x => x.id !== prev.wrestlerId && x.gender === wGender);
        // Find wrestlers close in ranking/popularity (rating) to simulate proper placement matchings
        const suitableCandidates = sameGenderWrestlers.filter(x => Math.abs(x.rating - wRating) <= 12);
        const pool = suitableCandidates.length > 0 ? suitableCandidates : sameGenderWrestlers;
        const selected = pool[Math.floor(Math.random() * pool.length)];
        
        if (selected && selected.name !== currentRival) {
          currentRival = selected.name;
          shiftedRivalryLog = {
            week: nextWeek,
            title: '🔥 New Feud Ignited!',
            description: `Rivalry shifted! ${wName} got into a savage social media war and a locker-room brawl with ${currentRival}, sparking a brand new storyline!`,
            outcomeType: 'rivalry'
          };
        }
      }

      // Determine correct title targets depending on popularity/placement (OVR rating)
      let targetTitle = '';
      if (wGender === 'female') {
        if (wRating >= 88) {
          targetTitle = Math.random() > 0.5 ? "Women's World Championship" : "WWE Women's Championship";
        } else {
          targetTitle = Math.random() > 0.5 ? "NXT Women's Championship" : "WWE Women's Speed Championship";
        }
      } else {
        if (wRating >= 90) {
          targetTitle = Math.random() > 0.5 ? "Undisputed WWE Championship" : "World Heavyweight Championship";
        } else if (wRating >= 80) {
          targetTitle = Math.random() > 0.5 ? "Intercontinental Championship" : "United States Championship";
        } else {
          targetTitle = Math.random() > 0.5 ? "NXT Championship" : "NXT North American Championship";
        }
      }

      // Generate simulation event
      const roll = Math.random();
      let title = '';
      let desc = '';
      let outcomeType: CareerEventLog['outcomeType'] = 'win';
      let winsDelta = 0;
      let lossDelta = 0;
      let ratingDelta = 0;
      let newTitles = [...prev.titlesHeld];
      let newInjury = 0;

      // Win probability adjusted by OVR
      const baseWinChance = 0.55 + (wRating - 85) * 0.015;
      const userWinsMatch = Math.random() < Math.min(0.9, Math.max(0.1, baseWinChance));

      if (roll < 0.35) {
        // --- Rivalry Showdown Match ---
        outcomeType = userWinsMatch ? 'win' : 'loss';
        title = `Rivalry: Match vs ${currentRival}`;
        if (userWinsMatch) {
          winsDelta = 1;
          ratingDelta = Math.random() < 0.3 ? 1 : 0;
          desc = `In a highly anticipated main event, ${wName} pinned arch-rival ${currentRival} clean in the center of the ring after hitting their signature finishing move!`;
        } else {
          lossDelta = 1;
          desc = `Heartbreaker! ${currentRival} blindsided ${wName} with an illegal foreign object while the referee was distracted, stealing a controversial victory.`;
        }
      } else if (roll < 0.65) {
        // --- Championship Defense or Championship Chase Match ---
        outcomeType = 'title';
        const holdsTitle = newTitles.length > 0;

        if (holdsTitle) {
          // Championship defense!
          const titleToDefend = newTitles[0];
          title = `Title Defense: ${titleToDefend}`;
          if (userWinsMatch) {
            winsDelta = 1;
            ratingDelta = Math.random() < 0.25 ? 1 : 0;
            desc = `Champion Status! ${wName} successfully defended the ${titleToDefend} against a fierce challenge from ${currentRival} in a Match of the Year candidate!`;
          } else {
            lossDelta = 1;
            newTitles = []; // lost the title
            desc = `Shocking Title Loss! ${wName} was defeated by ${currentRival}, who captured the ${titleToDefend}. The crowd is in absolute disbelief!`;
          }
        } else {
          // Chasing a title based on placement and popularity!
          title = `Championship Match: ${targetTitle}`;
          // Better chance to win title if popularity/rating is high
          const titleWinChance = baseWinChance - 0.05;
          const wonTitle = Math.random() < titleWinChance;

          if (wonTitle) {
            winsDelta = 1;
            ratingDelta = 2;
            newTitles.push(targetTitle);
            desc = `And NEW Champion! ${wName} overcame all odds to defeat the reigning champion, capturing the prestigious ${targetTitle}! Balloons fall from the rafters!`;
          } else {
            lossDelta = 1;
            desc = `${wName} gave their absolute all in a brutal title bout for the ${targetTitle}, but fell just short after a devastating spear from the champion.`;
          }
        }
      } else if (roll < 0.82) {
        // --- Promo / Mic Battle / Brand Popularity Segment ---
        outcomeType = 'promo';
        title = 'Heated Promo Battle';
        const promoRatingGain = Math.random() < 0.4 ? 1 : 0;
        ratingDelta = promoRatingGain;
        desc = `${wName} and ${currentRival} went face-to-face in the center of the ring for a live promo. ${wName} absolutely destroyed them on the microphone to a massive pop!`;
      } else if (roll < 0.92) {
        // --- Training & Physical Progression ---
        outcomeType = 'training';
        title = 'Gym Workout & Drills';
        ratingDelta = 1;
        desc = `${wName} went back to the roots, spending the entire week training with legendary Hall of Famers. Overall popularity and technique increased!`;
      } else {
        // --- Injury Setback ---
        outcomeType = 'injury';
        title = 'Backstage Ambush & Injury!';
        newInjury = 2;
        desc = `Disaster strikes! ${currentRival} brutally ambushed ${wName} from behind with a steel chair in the parking lot. ${wName} suffered a minor injury and must recover.`;
        if (newTitles.length > 1) {
          // If they held multiple titles, they might have to vacate one
          const vacated = newTitles.pop();
          desc += ` Due to the injury, they were forced to vacate the ${vacated}!`;
        }
      }

      // Update actual wrestler overall if rating changed to keep live data synced
      if (ratingDelta !== 0 && w) {
        setWrestlers(currList => currList.map(item => item.id === w.id ? { ...item, rating: Math.min(99, Math.max(70, item.rating + ratingDelta)) } : item));
      }

      const logsArray = [...prev.logs];
      if (shiftedRivalryLog) {
        logsArray.unshift(shiftedRivalryLog);
      }

      const mainLog: CareerEventLog = {
        week: nextWeek,
        title,
        description: desc,
        outcomeType,
        ratingChange: ratingDelta || undefined
      };

      logsArray.unshift(mainLog);

      const isFinished = nextWeek === 52;

      return {
        ...prev,
        currentWeek: nextWeek,
        wins: prev.wins + winsDelta,
        losses: prev.losses + lossDelta,
        rivalName: currentRival,
        titlesHeld: newTitles,
        injuryWeeks: newInjury,
        logs: logsArray,
        completed: isFinished,
        inProgress: !isFinished,
        autoPlay: isFinished ? false : prev.autoPlay
      };
    });
  }, [wrestlers]);

  const toggleAutoCareer = useCallback(() => {
    setCareerSim(prev => ({ ...prev, autoPlay: !prev.autoPlay }));
  }, []);

  // Auto career timer
  useEffect(() => {
    if (!careerSim.autoPlay || careerSim.completed || !careerSim.inProgress) return;
    const timer = setTimeout(() => {
      advanceCareerWeek();
    }, careerSim.speedMs);
    return () => clearTimeout(timer);
  }, [careerSim.autoPlay, careerSim.completed, careerSim.inProgress, careerSim.currentWeek, advanceCareerWeek, careerSim.speedMs]);

  const resetAllData = useCallback(() => {
    if (!currentUser) return;
    try {
      const usersStr = localStorage.getItem('wfl_users') || '{}';
      const users = JSON.parse(usersStr);
      if (users[currentUser]) {
        const freshStable: UserStable = {
          name: 'Apex Predators',
          managerName: currentUser.toUpperCase(),
          wrestlerIds: ['cody_rhodes', 'seth_rollins', 'la_knight', 'bron_breakker', 'chad_gable', 'tiffany_stratton', 'ricochet', 'giulia', 'johnny_gargano', 'r_truth'],
          captainId: 'cody_rhodes',
          budget: 1350000,
          totalPoints: 11250,
          wildcardAvailable: true,
          wildcardActive: false,
          freeTransfers: 2,
        };

        setWrestlers(INITIAL_WRESTLERS);
        setStable(freshStable);
        setLeaderboard(INITIAL_LEADERBOARD);
        setNews(INITIAL_NEWS);
        setCurrentWeek(14);
        setLastSimulatedMatch(null);
        setCareerSim({
          inProgress: false,
          completed: false,
          currentWeek: 14,
          wrestlerId: 'cody_rhodes',
          wins: 10,
          losses: 2,
          titlesHeld: ['Undisputed WWE Champion'],
          rivalName: 'Seth Rollins',
          injuryWeeks: 0,
          logs: [
            { week: 13, title: 'Title Defense', description: 'Retained title in a brutal Ladder match vs AJ Styles.', outcomeType: 'title', ratingChange: 1 }
          ],
          autoPlay: false,
          speedMs: 250,
        });

        users[currentUser].stable = freshStable;
        users[currentUser].wrestlers = INITIAL_WRESTLERS;
        users[currentUser].leaderboard = INITIAL_LEADERBOARD;
        users[currentUser].news = INITIAL_NEWS;
        users[currentUser].currentWeek = 14;
        users[currentUser].lastSimulatedMatch = null;
        users[currentUser].careerSim = {
          inProgress: false,
          completed: false,
          currentWeek: 14,
          wrestlerId: 'cody_rhodes',
          wins: 10,
          losses: 2,
          titlesHeld: ['Undisputed WWE Champion'],
          rivalName: 'Seth Rollins',
          injuryWeeks: 0,
          logs: [
            { week: 13, title: 'Title Defense', description: 'Retained title in a brutal Ladder match vs AJ Styles.', outcomeType: 'title', ratingChange: 1 }
          ],
          autoPlay: false,
          speedMs: 250,
        };
        localStorage.setItem('wfl_users', JSON.stringify(users));
        setNotification('Your stable data has been reset to default state.');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  // Auth Operations
  const login = useCallback((username: string, passwordHash: string): { success: boolean; error?: string } => {
    const trimmedUser = username.trim().toLowerCase();
    if (!trimmedUser || !passwordHash.trim()) {
      return { success: false, error: 'Username and password cannot be empty.' };
    }
    try {
      const usersStr = localStorage.getItem('wfl_users') || '{}';
      const users = JSON.parse(usersStr);
      const user = users[trimmedUser];
      if (!user || user.passwordHash !== passwordHash.trim()) {
        return { success: false, error: 'Invalid username or password.' };
      }
      
      // Load user profile
      setWrestlers(user.wrestlers || INITIAL_WRESTLERS);
      setStable(user.stable || DEFAULT_USER_STABLE);
      setLeaderboard(user.leaderboard || INITIAL_LEADERBOARD);
      setNews(user.news || INITIAL_NEWS);
      setCurrentWeek(user.currentWeek !== undefined ? user.currentWeek : 14);
      setCareerSim(user.careerSim || {
        inProgress: false,
        completed: false,
        currentWeek: 14,
        wrestlerId: 'cody_rhodes',
        wins: 10,
        losses: 2,
        titlesHeld: ['Undisputed WWE Champion'],
        rivalName: 'Seth Rollins',
        injuryWeeks: 0,
        logs: [],
        autoPlay: false,
        speedMs: 250,
      });
      setLastSimulatedMatch(user.lastSimulatedMatch || null);
      
      setIsLoggedIn(true);
      setCurrentUser(trimmedUser);
      localStorage.setItem('wfl_active_user', trimmedUser);
      setNotification(`Welcome back, Manager ${username}!`);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'An error occurred during login.' };
    }
  }, []);

  const register = useCallback((username: string, passwordHash: string, stableName: string): { success: boolean; error?: string } => {
    const trimmedUser = username.trim().toLowerCase();
    if (!trimmedUser || !passwordHash.trim() || !stableName.trim()) {
      return { success: false, error: 'All fields are required.' };
    }
    if (trimmedUser.length < 3) {
      return { success: false, error: 'Username must be at least 3 characters.' };
    }
    if (stableName.trim().length < 3) {
      return { success: false, error: 'Stable name must be at least 3 characters.' };
    }
    try {
      const usersStr = localStorage.getItem('wfl_users') || '{}';
      const users = JSON.parse(usersStr);
      if (users[trimmedUser]) {
        return { success: false, error: 'Username is already taken.' };
      }

      // Prepare custom default user stable
      const userStable: UserStable = {
        name: stableName.trim(),
        managerName: username.trim(),
        wrestlerIds: ['cody_rhodes', 'seth_rollins', 'la_knight', 'bron_breakker', 'chad_gable', 'tiffany_stratton', 'ricochet', 'giulia', 'johnny_gargano', 'r_truth'],
        captainId: 'cody_rhodes',
        budget: 1350000,
        totalPoints: 11250,
        wildcardAvailable: true,
        wildcardActive: false,
        freeTransfers: 2,
      };

      // Prepare user record
      users[trimmedUser] = {
        username: trimmedUser,
        passwordHash: passwordHash.trim(),
        wrestlers: INITIAL_WRESTLERS,
        stable: userStable,
        leaderboard: INITIAL_LEADERBOARD,
        news: INITIAL_NEWS,
        currentWeek: 14,
        careerSim: {
          inProgress: false,
          completed: false,
          currentWeek: 14,
          wrestlerId: 'cody_rhodes',
          wins: 10,
          losses: 2,
          titlesHeld: ['Undisputed WWE Champion'],
          rivalName: 'Seth Rollins',
          injuryWeeks: 0,
          logs: [
            { week: 13, title: 'Title Defense', description: 'Retained title in a brutal Ladder match vs AJ Styles.', outcomeType: 'title', ratingChange: 1 },
            { week: 12, title: 'Main Event Victory', description: 'Pinned Kevin Owens after two Cross Rhodes.', outcomeType: 'win' },
            { week: 11, title: 'Backstage Ambush', description: 'Attacked by Solo Sikoa. Minor ribs bruising.', outcomeType: 'rivalry' },
          ],
          autoPlay: false,
          speedMs: 250,
        },
        lastSimulatedMatch: null
      };

      localStorage.setItem('wfl_users', JSON.stringify(users));
      
      // Load user state
      setWrestlers(INITIAL_WRESTLERS);
      setStable(userStable);
      setLeaderboard(INITIAL_LEADERBOARD);
      setNews(INITIAL_NEWS);
      setCurrentWeek(14);
      setLastSimulatedMatch(null);
      setCareerSim({
        inProgress: false,
        completed: false,
        currentWeek: 14,
        wrestlerId: 'cody_rhodes',
        wins: 10,
        losses: 2,
        titlesHeld: ['Undisputed WWE Champion'],
        rivalName: 'Seth Rollins',
        injuryWeeks: 0,
        logs: [
          { week: 13, title: 'Title Defense', description: 'Retained title in a brutal Ladder match vs AJ Styles.', outcomeType: 'title', ratingChange: 1 },
          { week: 12, title: 'Main Event Victory', description: 'Pinned Kevin Owens after two Cross Rhodes.', outcomeType: 'win' },
          { week: 11, title: 'Backstage Ambush', description: 'Attacked by Solo Sikoa. Minor ribs bruising.', outcomeType: 'rivalry' },
        ],
        autoPlay: false,
        speedMs: 250,
      });

      setIsLoggedIn(true);
      setCurrentUser(trimmedUser);
      localStorage.setItem('wfl_active_user', trimmedUser);
      setNotification(`Welcome, Manager ${username}! Initialized your fantasy stable.`);
      return { success: true };
    } catch (e) {
      return { success: false, error: 'Registration failed.' };
    }
  }, []);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    localStorage.removeItem('wfl_active_user');
    setNotification('Logged out successfully.');
    
    // Clear back to generics
    setWrestlers(INITIAL_WRESTLERS);
    setStable(DEFAULT_USER_STABLE);
    setLeaderboard(INITIAL_LEADERBOARD);
    setNews(INITIAL_NEWS);
    setCurrentWeek(14);
    setLastSimulatedMatch(null);
  }, []);

  return {
    isLoggedIn,
    currentUser,
    wrestlers,
    stable,
    matchTypes,
    leaderboard,
    news,
    careerSim,
    currentTab,
    currentWeek,
    lastSimulatedMatch,
    notification,
    setCurrentTab,
    buyWrestler,
    sellWrestler,
    setCaptain,
    toggleWildcard,
    simulateMatchWeek,
    startCareerSim,
    advanceCareerWeek,
    toggleAutoCareer,
    clearNotification,
    resetAllData,
    login,
    register,
    logout
  };
}
