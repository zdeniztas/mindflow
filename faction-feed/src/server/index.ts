import express from 'express';
import type { Request, Response } from 'express';
import { NATION } from '../shared/content';
import type { StateResponse, VoteRequest, VoterState } from '../shared/types';
import { resolveCycle, tickIfDue } from './engine';
import { LOCAL, identity, kv } from './kv';
import { ensureWorld, loadVoter, resetWorld, saveVoter, saveWorld } from './state';

const app = express();
app.use(express.json());

function bad(res: Response, status: number, error: string): void {
  res.status(status).json({ error });
}

const POST_TITLE = `${NATION.emblem} ${NATION.name} — one nation, four factions, steered by this community`;
const POST_FALLBACK =
  'Meridian is a nation run by its community: every cycle, one collective decision. Open this post on new Reddit or the mobile app to vote.';

async function createGamePost(): Promise<{ url: string; permalink: string; id: string }> {
  const { context, reddit } = await import('@devvit/web/server');
  const post = await reddit.submitCustomPost({
    subredditName: context.subredditName,
    title: POST_TITLE,
    textFallback: { text: POST_FALLBACK },
  });
  return { url: post.url, permalink: post.permalink, id: post.id };
}

/** ---------- Player-facing API ---------- */

app.get('/api/state', async (req: Request, res: Response) => {
  const now = Date.now();
  const world = await ensureWorld(now);
  await tickIfDue(world, now);

  const { userId, username } = await identity(req.headers);
  let voter: VoterState | null = null;
  let myVote: number | null = null;
  if (userId) {
    voter = await loadVoter(userId);
    const v = await kv.hGet(`votes:${world.cycle}`, userId);
    myVote = v === undefined ? null : Number(v);
    if (!voter && username) {
      voter = { userId, username, streak: 0, lastVotedCycle: 0, votesCast: 0 };
    }
  }

  const response: StateResponse = {
    world,
    myVote,
    voter,
    loggedIn: Boolean(userId),
    now,
  };
  res.json(response);
});

app.post('/api/vote', async (req: Request, res: Response) => {
  const now = Date.now();
  const { optionIndex } = req.body as VoteRequest;
  const { userId, username } = await identity(req.headers);
  if (!userId) return bad(res, 401, 'Log in to Reddit to vote.');

  const world = await ensureWorld(now);
  await tickIfDue(world, now);
  const decision = world.decision;
  if (!Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= decision.options.length) {
    return bad(res, 400, 'Unknown option.');
  }

  const voteKey = `votes:${world.cycle}`;
  const prev = await kv.hGet(voteKey, userId);
  if (prev !== undefined) {
    // Changing your mind is allowed until the cycle locks.
    decision.tally[Number(prev)] = Math.max(0, (decision.tally[Number(prev)] ?? 1) - 1);
  }
  await kv.hSet(voteKey, { [userId]: String(optionIndex) });
  decision.tally[optionIndex] = (decision.tally[optionIndex] ?? 0) + 1;

  let voter = await loadVoter(userId);
  if (prev === undefined) {
    if (!voter) {
      voter = { userId, username: username ?? 'anonymous', streak: 0, lastVotedCycle: 0, votesCast: 0 };
    }
    voter.streak = voter.lastVotedCycle === world.cycle - 1 ? voter.streak + 1 : 1;
    voter.lastVotedCycle = world.cycle;
    voter.votesCast += 1;
    await saveVoter(voter);
  }

  await saveWorld(world);
  res.json({ ok: true, tally: decision.tally, myVote: optionIndex, voter });
});

/** ---------- Internal endpoints (scheduler, menu, install) ---------- */

app.post('/internal/scheduler/cycle-tick', async (_req: Request, res: Response) => {
  const now = Date.now();
  const world = await ensureWorld(now);
  await tickIfDue(world, now);
  res.json({ ok: true, cycle: world.cycle });
});

app.post('/internal/menu/create-post', async (_req: Request, res: Response) => {
  const now = Date.now();
  const world = await ensureWorld(now);
  if (LOCAL) {
    res.json({ showToast: 'Local mode: no Reddit post created.' });
    return;
  }
  const post = await createGamePost();
  world.postId = post.id;
  await saveWorld(world);
  res.json({
    navigateTo: { url: post.url, permalink: post.permalink },
    showToast: { text: 'Meridian is live. The first cycle is already ticking.', appearance: 'success' },
  });
});

app.post('/internal/menu/advance-cycle', async (_req: Request, res: Response) => {
  const now = Date.now();
  const world = await ensureWorld(now);
  resolveCycle(world, now);
  await kv.del(`votes:${world.cycle - 1}`);
  await saveWorld(world);
  res.json({
    showToast: { text: `Cycle resolved. Cycle ${world.cycle} begins.`, appearance: 'success' },
  });
});

app.post('/internal/menu/reset', async (_req: Request, res: Response) => {
  await resetWorld(Date.now());
  res.json({ showToast: { text: 'Meridian starts over. Fresh nation, fresh grudges.', appearance: 'success' } });
});

app.post('/internal/triggers/on-install', async (_req: Request, res: Response) => {
  const now = Date.now();
  const world = await ensureWorld(now);
  if (!LOCAL && !world.postId) {
    try {
      const post = await createGamePost();
      world.postId = post.id;
      await saveWorld(world);
    } catch {
      // Best-effort: mods can create the post from the subreddit menu.
    }
  }
  res.json({ ok: true });
});

/** ---------- Boot ---------- */

async function main(): Promise<void> {
  if (LOCAL) {
    const port = Number(process.env.PORT ?? 3000);
    const path = await import('node:path');
    const fs = await import('node:fs');
    const clientDir = path.resolve(process.cwd(), 'dist/client');
    if (fs.existsSync(clientDir)) app.use(express.static(clientDir));
    app.listen(port, () => console.log(`[faction-feed] local server on http://localhost:${port}`));
    return;
  }
  const { createServer, getServerPort } = await import('@devvit/web/server');
  const server = createServer(app);
  server.listen(getServerPort());
}

void main();
