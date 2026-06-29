import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";
import { 
  INITIAL_WRESTLERS, 
  INITIAL_LEADERBOARD, 
  INITIAL_NEWS, 
  DEFAULT_USER_STABLE 
} from "./src/data/initialData";

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to file-based user database
const DB_PATH = path.join(process.cwd(), "users_db.json");

// Helper to load database, initializing with the 10 famous manager accounts if empty or not present
async function loadDB() {
  try {
    const data = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    const initialDB: Record<string, any> = {};
    const presets = [
      { user: 'vince', pass: '1234', stable: 'McMahon Masters', points: 12950, desc: 'Corporate Powerhouse' },
      { user: 'heyman', pass: 'ecw99', stable: 'The Bloodline Clan', points: 14850, desc: 'Wise-man Strategist' },
      { user: 'goldberg', pass: 'spear', stable: 'Streak Dynasty', points: 13320, desc: 'Pure Destruction' },
      { user: 'stephanie', pass: 'queent', stable: 'Billion Dollar Dynasty', points: 13510, desc: 'Elite Legacy' },
      { user: 'bischoff', pass: 'nwo96', stable: 'WCW Alliance', points: 13850, desc: 'Controversial Genius' },
      { user: 'hunter', pass: 'dxforever', stable: 'The Authority', points: 14620, desc: 'The King of Kings' },
      { user: 'cornette', pass: 'classic', stable: 'Midnight Express', points: 13640, desc: 'Traditionalist' },
      { user: 'angle', pass: 'integrity', stable: 'Olympic Gold', points: 14210, desc: 'Pure Intensity' },
      { user: 'flair', pass: 'woooo', stable: 'The Four Horsemen', points: 13980, desc: 'Stylin & Profilin' },
      { user: 'foley', pass: 'mankind', stable: 'Hardcore Legends', points: 13100, desc: 'Ultimate Grit' },
    ];

    presets.forEach(p => {
      initialDB[p.user] = {
        username: p.user,
        passwordHash: p.pass,
        wrestlers: INITIAL_WRESTLERS,
        stable: {
          ...DEFAULT_USER_STABLE,
          name: p.stable,
          managerName: p.user.toUpperCase(),
          totalPoints: p.points,
        },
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
    });

    await fs.writeFile(DB_PATH, JSON.stringify(initialDB, null, 2), "utf-8");
    return initialDB;
  }
}

// Helper to save database
async function saveDB(data: any) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// Initialize DB on boot
loadDB().then(() => console.log("Database initialized successfully."));

// ---------------- API ENDPOINTS ----------------

// Register a new Manager Account
app.post("/api/register", async (req, res) => {
  const { username, passwordHash, stableName } = req.body;
  const trimmedUser = (username || "").trim().toLowerCase();
  const trimmedStable = (stableName || "").trim();

  if (!trimmedUser || !passwordHash || !trimmedStable) {
    return res.status(400).json({ success: false, error: "Username, password, and stable name are required." });
  }

  try {
    const db = await loadDB();
    if (db[trimmedUser]) {
      return res.status(400).json({ success: false, error: "Username is already taken by another general manager." });
    }

    const userStable = {
      name: trimmedStable,
      managerName: username.trim(),
      wrestlerIds: ['cody_rhodes', 'seth_rollins', 'la_knight', 'bron_breakker', 'chad_gable', 'tiffany_stratton', 'ricochet', 'giulia', 'johnny_gargano', 'r_truth'],
      captainId: 'cody_rhodes',
      budget: 1350000,
      totalPoints: 11250,
      wildcardAvailable: true,
      wildcardActive: false,
      freeTransfers: 2,
    };

    db[trimmedUser] = {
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

    await saveDB(db);
    res.json({ success: true, profile: db[trimmedUser] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Login Manager Account
app.post("/api/login", async (req, res) => {
  const { username, passwordHash } = req.body;
  const trimmedUser = (username || "").trim().toLowerCase();

  if (!trimmedUser || !passwordHash) {
    return res.status(400).json({ success: false, error: "Username and password are required." });
  }

  try {
    const db = await loadDB();
    const user = db[trimmedUser];
    if (!user || user.passwordHash !== passwordHash.trim()) {
      return res.status(400).json({ success: false, error: "Invalid manager username or credentials." });
    }

    res.json({ success: true, profile: user });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Save Full Profile/Stable State
app.post("/api/save-state", async (req, res) => {
  const { username, state } = req.body;
  const trimmedUser = (username || "").trim().toLowerCase();

  if (!trimmedUser || !state) {
    return res.status(400).json({ success: false, error: "Username and state content are required." });
  }

  try {
    const db = await loadDB();
    if (!db[trimmedUser]) {
      return res.status(404).json({ success: false, error: "Manager profile not found on server." });
    }

    // Merge state updates
    db[trimmedUser] = {
      ...db[trimmedUser],
      wrestlers: state.wrestlers,
      stable: state.stable,
      currentWeek: state.currentWeek,
      careerSim: state.careerSim,
      lastSimulatedMatch: state.lastSimulatedMatch,
      news: state.news,
      leaderboard: state.leaderboard,
    };

    await saveDB(db);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Load Single Profile/Stable State
app.get("/api/load-state", async (req, res) => {
  const { username } = req.query;
  const trimmedUser = (username as string || "").trim().toLowerCase();

  if (!trimmedUser) {
    return res.status(400).json({ success: false, error: "Username query parameter is required." });
  }

  try {
    const db = await loadDB();
    const user = db[trimmedUser];
    if (!user) {
      return res.status(404).json({ success: false, error: "Manager profile not found." });
    }

    res.json({ success: true, profile: user });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get Live Merged Dynamic Global Leaderboard
app.get("/api/leaderboard", async (req, res) => {
  try {
    const db = await loadDB();
    const users = Object.values(db);

    const mapped = users.map((u: any) => {
      const activeWrestlers = u.wrestlers || INITIAL_WRESTLERS;
      const teamStrength = Math.round(activeWrestlers.reduce((acc: number, cur: any) => acc + cur.rating, 0) / 25 * 10) / 10;
      const teamValue = u.stable.budget + activeWrestlers.reduce((acc: number, cur: any) => acc + cur.cost, 0);

      return {
        id: `u_${u.username}`,
        rank: 1,
        rankChange: 0,
        managerName: u.stable.managerName || u.username.toUpperCase(),
        stableName: u.stable.name,
        totalPoints: u.stable.totalPoints,
        teamStrength,
        teamValue,
        isUser: false // Resolved client-side dynamically
      };
    });

    // Sort descending by points
    mapped.sort((a, b) => b.totalPoints - a.totalPoints);

    // Re-rank
    const ranked = mapped.map((item, index) => ({
      ...item,
      rank: index + 1
    }));

    res.json({ success: true, leaderboard: ranked });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve frontend assets and SPA routing fallback
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files serving ready.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://0.0.0.0:${PORT}`);
  });
}

setupVite().catch(err => {
  console.error("Vite startup failed:", err);
});
