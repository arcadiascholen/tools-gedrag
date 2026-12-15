/** One globally named object; transactions persist counts, never request content. */
export class BudgetGuard {
  private rates = new Map<string, { count: number; expires: number }>();
  constructor(private ctx: DurableObjectState) {}
  async alarm() {
    const now = Date.now();
    const rows = await this.ctx.storage.list<{ expires: number }>({ prefix: 'count:' });
    for (const [key, value] of rows) if (value.expires <= now) await this.ctx.storage.delete(key);
    const leases = await this.ctx.storage.list<number>({ prefix: 'lease:' });
    for (const [key, expires] of leases) if (expires <= now) await this.ctx.storage.delete(key);
    const remaining = await this.ctx.storage.list<{ expires: number }>({ prefix: 'count:' });
    if (remaining.size) await this.ctx.storage.setAlarm(Math.min(now + 3600_000, ...[...remaining.values()].map(v => v.expires)));
  }
  async fetch(request: Request) {
    const body = await request.json() as { action: string; network?: string; lease?: string };
    const now = Date.now();
    if (body.action === 'rate') {
      for (const [key, value] of this.rates) if (value.expires <= now) this.rates.delete(key);
      if (typeof body.network !== 'string' || !/^[a-f0-9]{64}:(auth|ai)$/.test(body.network)) return new Response(null, { status: 400 });
      if (!this.rates.has(body.network) && this.rates.size >= 10000) return new Response(null, { status: 429 });
      const entry = this.rates.get(body.network) ?? { count: 0, expires: now + 60_000 };
      entry.count++;
      this.rates.set(body.network, entry);
      return new Response(null, { status: entry.count <= (body.network.endsWith(':auth') ? 10 : 30) ? 204 : 429 });
    }
    if (body.action === 'release') {
      await this.ctx.storage.delete(`lease:${body.lease}`);
      return new Response(null, { status: 204 });
    }
    if (body.action !== 'reserve') return new Response(null, { status: 400 });
    const lease = crypto.randomUUID();
    const accepted = await this.ctx.storage.transaction(async tx => {
      const leases = await tx.list<number>({ prefix: 'lease:' });
      let active = 0;
      for (const [key, expiry] of leases) {
        if (expiry <= now) await tx.delete(key); else active++;
      }
      if (active >= 4) return false;
      const day = new Date(now).toISOString().slice(0, 10);
      const month = day.slice(0, 7);
      const limits = [
        { key: `count:day:${day}`, limit: 500, expires: Date.parse(`${day}T00:00:00Z`) + 2 * 86400_000 },
        { key: `count:month:${month}`, limit: 5000, expires: Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth() + 1, 2) },
      ];
      for (const item of limits) if (((await tx.get<{ count: number }>(item.key))?.count ?? 0) >= item.limit) return false;
      for (const item of limits) {
        const count = ((await tx.get<{ count: number }>(item.key))?.count ?? 0) + 1;
        await tx.put(item.key, { count, expires: item.expires });
      }
      // Conservative lease beyond 25s timeout: a failed request cannot release a still-running remote call early.
      await tx.put(`lease:${lease}`, now + 60_000);
      return true;
    });
    if (!accepted) return new Response(null, { status: 429 });
    if (await this.ctx.storage.getAlarm() === null) await this.ctx.storage.setAlarm(now + 3600_000);
    return Response.json({ lease });
  }
}
