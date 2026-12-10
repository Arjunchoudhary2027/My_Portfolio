import { env } from '../config/env.js';

const cache = new Map();
const TTL = 60 * 60 * 1000;

const headers = () => ({
  Accept: 'application/vnd.github+json',
  'User-Agent': 'portfolio-server',
  ...(env.githubToken && { Authorization: `Bearer ${env.githubToken}` }),
});

export const usernameFromUrl = (u = '') => {
  try {
    return new URL(u).pathname.split('/').filter(Boolean)[0] || null;
  } catch {
    return null;
  }
};

export async function getGithubData(username) {
  const hit = cache.get(username);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers: headers() }),
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed`, { headers: headers() }),
  ]);
  if (!userRes.ok) throw new Error(`GitHub responded with ${userRes.status}`);
  const user = await userRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];

  const topRepos = repos
    .filter((r) => !r.fork)
    .sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, 6)
    .map((r) => ({
      name: r.name,
      description: r.description,
      url: r.html_url,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
    }));

  let contributions = null;
  if (env.githubToken) {
    try {
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { ...headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
          variables: { login: username },
        }),
      });
      const json = await res.json();
      const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
      if (cal) {
        contributions = {
          total: cal.totalContributions,
          weeks: cal.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount }))),
        };
      }
    } catch (err) {
      console.warn('GitHub contributions unavailable:', err.message);
    }
  }

  const data = {
    username,
    url: user.html_url,
    avatar: user.avatar_url,
    publicRepos: user.public_repos,
    followers: user.followers,
    topRepos,
    contributions,
  };
  cache.set(username, { at: Date.now(), data });
  return data;
}
