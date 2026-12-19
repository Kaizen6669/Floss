import { requireDatabase } from '../pool.js';

export async function createVoteSession({ guildId, commandName, initiatorId, requiredVotes, expiresAt }) {
  if (!guildId || !commandName || !initiatorId || !Number.isInteger(requiredVotes) || requiredVotes < 1 || !expiresAt) throw new TypeError('Invalid vote session arguments.');
  const db = requireDatabase();
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE command_vote_sessions SET completed_at = NOW() WHERE guild_id = $1 AND completed_at IS NULL AND expires_at <= NOW()', [guildId]);
    const result = await client.query(
      `INSERT INTO command_vote_sessions (guild_id, command_name, initiator_user_id, required_votes, expires_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, guild_id, command_name, initiator_user_id, required_votes, expires_at`,
      [guildId, commandName, initiatorId, requiredVotes, expiresAt]
    );
    const session = result.rows[0];
    await client.query('INSERT INTO command_vote_ballots (session_id, user_id) VALUES ($1, $2)', [session.id, initiatorId]);
    const passed = requiredVotes <= 1;
    if (passed) await client.query('UPDATE command_vote_sessions SET completed_at = NOW() WHERE id = $1', [session.id]);
    await client.query('COMMIT');
    return { ...session, voteCount: 1, passed };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}

export async function castVote({ sessionId, userId }) {
  if (!sessionId || !userId) throw new TypeError('sessionId and userId are required.');
  const db = requireDatabase();
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const locked = await client.query('SELECT * FROM command_vote_sessions WHERE id = $1 FOR UPDATE', [sessionId]);
    const session = locked.rows[0];
    if (!session || session.completed_at || new Date(session.expires_at).getTime() <= Date.now()) {
      await client.query('COMMIT');
      return { status: 'expired' };
    }
    const inserted = await client.query('INSERT INTO command_vote_ballots (session_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING user_id', [sessionId, userId]);
    if (!inserted.rowCount) { await client.query('COMMIT'); return { status: 'already_voted' }; }
    const count = await client.query('SELECT COUNT(*)::int AS votes FROM command_vote_ballots WHERE session_id = $1', [sessionId]);
    const voteCount = count.rows[0].votes;
    const passed = voteCount >= session.required_votes;
    if (passed) await client.query('UPDATE command_vote_sessions SET completed_at = NOW() WHERE id = $1', [sessionId]);
    await client.query('COMMIT');
    return { status: passed ? 'passed' : 'counted', voteCount, requiredVotes: session.required_votes, commandName: session.command_name, guildId: session.guild_id };
  } catch (error) { await client.query('ROLLBACK'); throw error; }
  finally { client.release(); }
}