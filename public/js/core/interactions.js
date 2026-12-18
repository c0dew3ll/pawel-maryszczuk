export class InteractionEngine {
  constructor({ interactions, ctx, cooldownMs = 45000, idleMs = 42000, onFinished = null }) {
    this.interactions = interactions;
    this.ctx = ctx;
    this.cooldownMs = cooldownMs;
    this.idleMs = idleMs;
    this.onFinished = onFinished;
    this.active = false;
    this.idleTimer = 0;
  }

  eligible() {
    return this.interactions
      .filter(interaction => !interaction.requires || interaction.requires(this.ctx))
      .sort((a, b) => (a.order || 100) - (b.order || 100));
  }

  async maybeTrigger(reason, { force = false } = {}) {
    if (this.active) return false;
    if (!this.ctx.codec || !this.ctx.codec.isStandby()) return false;
    const eligible = this.eligible();
    if (!eligible.length) return false;
    const state = this.ctx.state;
    const now = Date.now();
    const first = !(state.mantisTotal > 0);
    if (!force) {
      if (first) {
        if (reason !== 'call-end' || (state.completedCalls || 0) < 1) return false;
      } else {
        if (now - (state.mantisLastAt || 0) < this.cooldownMs) return false;
        if (reason === 'call-end') {
          const callsSince = (state.completedCalls || 0) - (state.mantisCallMark || 0);
          if (callsSince < 2) return false;
          if (Math.random() > 0.72) return false;
        } else if (reason === 'idle') {
          if ((state.completedCalls || 0) < 1) return false;
        } else {
          return false;
        }
      }
    }
    const counts = eligible.map(interaction => (state.mantisSeen && state.mantisSeen[interaction.id]) || 0);
    const minSeen = Math.min(...counts);
    const interaction = eligible.find((item, index) => counts[index] === minSeen) || eligible[0];
    return this.trigger(interaction, reason);
  }

  async trigger(interaction, reason = 'manual') {
    if (this.active || !interaction) return false;
    this.active = true;
    this.cancelIdle();
    const ctx = this.ctx;
    const state = ctx.state;
    ctx.codec?.setInterrupted?.(true);
    const wasFirst = !(state.mantisTotal > 0);
    state.mantisTotal = (state.mantisTotal || 0) + 1;
    state.mantisLastAt = Date.now();
    state.mantisCallMark = state.completedCalls || 0;
    state.mantisSeen = state.mantisSeen || {};
    state.mantisSeen[interaction.id] = (state.mantisSeen[interaction.id] || 0) + 1;
    if (wasFirst && !state.unlocked.includes('deepthroat')) {
      state.unlocked.push('deepthroat');
      state.deepthroatNoticePending = true;
    }
    ctx.actions.save();
    ctx.audio?.staticBurst?.(0.7, 0.09);
    try {
      await interaction.run(ctx);
    } catch (error) {
      console.error('interaction failed', interaction.id, error);
    }
    this.active = false;
    if (interaction.navigates) return true;
    ctx.mantis?.closeImmediate?.();
    ctx.codec?.setInterrupted?.(false);
    this.onFinished?.(interaction);
    return true;
  }

  armIdle() {
    this.cancelIdle();
    this.idleTimer = setTimeout(() => {
      this.idleTimer = 0;
      this.maybeTrigger('idle').then(triggered => {
        if (!triggered && !this.active && this.ctx.codec?.isStandby?.()) this.armIdle();
      });
    }, this.idleMs);
  }

  cancelIdle() {
    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = 0;
    }
  }

  resetIdle() {
    if (!this.active && this.ctx.codec?.isStandby?.()) this.armIdle();
    else this.cancelIdle();
  }
}
