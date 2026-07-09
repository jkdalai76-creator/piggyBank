// Kiki, the wealth concierge. With a user-supplied Anthropic API key, replies
// come live from Claude (called directly from the browser — the key never
// leaves this device except to api.anthropic.com). Without a key, Kiki falls
// back to local, portfolio-aware canned replies.
import Anthropic from '@anthropic-ai/sdk';
import { cats } from '../data/portfolio';
import { pct } from './format';
import { rangeStats } from './history';
import type { CategoryId, Holding, Snapshot } from '../types';

export interface ConciergeCtx {
  userName: string;
  holdings: Holding[];
  snapshots: Snapshot[];
  grand: number;
  catTotal: (id: CategoryId) => number;
  fmt: (inr: number, opt?: { exact?: boolean }) => string;
}

export function contextStr(ctx: ConciergeCtx): string {
  const parts = cats
    .filter((c) => ctx.catTotal(c.id) > 0)
    .map((c) => c.label + ': ' + ctx.fmt(ctx.catTotal(c.id)));
  const top = topHolding(ctx);
  return (
    (parts.length ? parts.join(', ') + '. ' : 'No holdings yet. ') +
    `Net worth ${ctx.fmt(ctx.grand)}.` +
    (top ? ` Largest single holding: ${top.name} (${ctx.fmt(top.val)}).` : '')
  );
}

function topHolding(ctx: ConciergeCtx): Holding | null {
  if (!ctx.holdings.length) return null;
  return [...ctx.holdings].sort((a, b) => b.val - a.val)[0];
}

function topCategory(ctx: ConciergeCtx) {
  return cats
    .map((c) => ({ ...c, v: ctx.catTotal(c.id) }))
    .sort((a, b) => b.v - a.v)[0];
}

export function summaryText(ctx: ConciergeCtx): string {
  if (!ctx.holdings.length) {
    return `Welcome, ${ctx.userName}. I'm Kiki, your wealth concierge. Once you add your holdings — stocks, funds, property, anything — I can help with allocation, concentration risk, and cash-flow thinking, all grounded in your actual numbers. Start with the “Add holding” button up top.`;
  }
  const top = topCategory(ctx);
  const pctTop = ((top.v / ctx.grand) * 100).toFixed(0);
  const rs = rangeStats(ctx.snapshots, '1Y');
  const trend = rs ? ` You're ${rs.abs >= 0 ? 'up' : 'down'} ${pct(rs.pct)} over the period I've tracked so far.` : '';
  return `Good evening, ${ctx.userName}. Your net worth stands at ${ctx.fmt(ctx.grand)}. Your largest exposure is ${top.label} at ${pctTop}% (${ctx.fmt(top.v)}).${trend} Ask me anything — rebalancing, risk, tax, or cash flow.`;
}

export function localReply(question: string, ctx: ConciergeCtx): string {
  const q = question.toLowerCase();
  const g = ctx.grand;

  if (!ctx.holdings.length || g === 0) {
    return `I don't see any holdings yet, so there's nothing to analyse. Add your assets with the “Add holding” button and I'll have real numbers to work with.`;
  }

  const p = (id: CategoryId) => (ctx.catTotal(id) / g) * 100;
  const top = topHolding(ctx)!;
  const topCat = topCategory(ctx);

  if (q.includes('rebalanc') || q.includes('allocat')) {
    const breakdown = cats
      .filter((c) => ctx.catTotal(c.id) > 0)
      .map((c) => `${c.label} ${p(c.id).toFixed(0)}%`)
      .join(', ');
    return `Your current allocation is ${breakdown}. ${topCat.label} dominates at ${(
      (topCat.v / g) * 100
    ).toFixed(0)}% — a common HNW starting point is ~55% equities, ~25% real assets, ~20% fixed income and cash. If you want to diversify, trimming ~${ctx.fmt(
      g * 0.05,
    )} from ${topCat.label.toLowerCase()} into under-weighted classes would be a gentle first step.`;
  }

  if (q.includes('risk') || q.includes('concentr')) {
    const topPct = ((top.val / g) * 100).toFixed(0);
    return `Your single largest position is ${top.name} at ${ctx.fmt(top.val)} — ~${topPct}% of net worth. Anything above 10% in one name adds concentration risk. Your largest asset class, ${topCat.label}, is ${(
      (topCat.v / g) *
      100
    ).toFixed(0)}% of the portfolio.`;
  }

  if (q.includes('tax') || q.includes('harvest')) {
    return `Broad strokes for India: LTCG on listed equity above ₹1.25L is taxed at 12.5%, short-term at 20%. Reviewing positions with unrealised losses near year-end for harvesting, and preferring holding periods past the LTCG threshold, are the usual levers. For your specific numbers, a chartered accountant is the right next step — I can only sketch the shape.`;
  }

  if (q.includes('cash') || q.includes('liquid') || q.includes('flow')) {
    const liquid = ctx.catTotal('cash') + ctx.catTotal('crypto');
    return `Liquid assets (cash + crypto) are ${ctx.fmt(liquid)} — ${((liquid / g) * 100).toFixed(
      0,
    )}% of your net worth. A common guideline is keeping 6–12 months of expenses liquid; the rest can work harder elsewhere.`;
  }

  return `Across your portfolio (${contextStr(ctx)}) — want me to look at rebalancing, concentration risk, tax, or cash flow specifically?`;
}

/**
 * Live reply via the user's own Anthropic API key, called directly from the
 * browser. Falls back to a local canned reply when no key is set; surfaces a
 * clear message when the key is rejected.
 */
export async function askKiki(
  question: string,
  ctx: ConciergeCtx,
  apiKey: string | null,
): Promise<string> {
  if (!apiKey) return localReply(question, ctx);

  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const system =
    'You are Kiki, a discreet private-wealth concierge for the PiggyBank app. ' +
    'Be concise, warm, and precise — a few sentences unless asked for detail. ' +
    'Use the client\'s real figures where relevant. You are not a licensed ' +
    'financial advisor; frame suggestions as ideas, not advice. ' +
    `Live portfolio context: ${contextStr(ctx)}`;

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 2048,
      thinking: { type: 'adaptive' },
      system,
      messages: [{ role: 'user', content: question }],
    });
    const text = response.content
      .filter((b): b is Anthropic.TextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('')
      .trim();
    return text || localReply(question, ctx);
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return 'Your Anthropic API key was rejected — it may be invalid or revoked. Update it in the panel on the right, or remove it to use my built-in replies.';
    }
    if (err instanceof Anthropic.RateLimitError) {
      return 'Your Anthropic account is rate-limited right now. Give it a moment and try again — meanwhile: ' + localReply(question, ctx);
    }
    return localReply(question, ctx);
  }
}
