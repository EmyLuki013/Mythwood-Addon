// by Berg210
import { world, system, EntityComponentTypes } from "@minecraft/server";

const INTERVALO_TICKS = 20;
const PORCENTAGEM_CURA = 0.002;

const MOBS = {
  "mythwood:naga": PORCENTAGEM_CURA,
  "mythwood:centaurshroom": PORCENTAGEM_CURA
};

system.runInterval(() => {
  const dimensoes = new Map();
  for (const player of world.getAllPlayers()) {
    dimensoes.set(player.dimension.id, player.dimension);
  }

  for (const dim of dimensoes.values()) {
    for (const tipo of Object.keys(MOBS)) {
      for (const ent of dim.getEntities({ type: tipo })) {
        const health = ent.getComponent(EntityComponentTypes.Health);
        if (!health) continue;

        const atual = health.currentValue;
        const max = health.effectiveMax;
        if (atual >= max) continue;

        health.setCurrentValue(Math.min(atual + max * MOBS[tipo], max));
      }
    }
  }
}, INTERVALO_TICKS);