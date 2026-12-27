// by Berg210
import { world } from "@minecraft/server";

const fontesKnockback = new Set([
  "mythwood:cshroom_cut",
  "mythwood:cshroom_impact"
]);

const voadores = new Set([
  "210:nothing"
]);

const imunes = new Set([
  "210:nothing"
]);

const forçaBase = 0.1;

world.afterEvents.entityHurt.subscribe(event => {

  const vitima = event.hurtEntity;
  const fonte = event.damageSource.damagingEntity;

  if (!vitima || !fonte) return;

  if (!fontesKnockback.has(fonte.typeId)) return;
  if (imunes.has(vitima.typeId)) return;

  const atacanteLoc = fonte.location;
  const vitimaLoc = vitima.location;

  const dx = vitimaLoc.x - atacanteLoc.x;
  const dz = vitimaLoc.z - atacanteLoc.z;

  const dist = Math.sqrt(dx * dx + dz * dz);
  const fatorProximidade = dist < 3 ? 1.5 : 1.0;
  const forçaEscalonada = forçaBase * fatorProximidade;

  const magnitude = Math.sqrt(dx * dx + dz * dz);
  const dirX = magnitude === 0 ? 0 : dx / magnitude;
  const dirZ = magnitude === 0 ? 0 : dz / magnitude;

  if (typeof vitima.applyKnockback === "function") {
    vitima.applyKnockback({ x: dirX * forçaEscalonada, z: dirZ * forçaEscalonada }, 1);
  }

  if (typeof vitima.setVelocity === "function") {
    vitima.setVelocity({
      x: dirX * forçaEscalonada * 0.5,
      y: 0.9,
      z: dirZ * forçaEscalonada * 0.5
    });
  }

  if (
    vitima.typeId !== "minecraft:player" &&
    typeof vitima.applyImpulse === "function"
  ) {
    vitima.applyImpulse({
      x: dirX * forçaEscalonada * 0.3,
      y: 0.9,
      z: dirZ * forçaEscalonada * 0.3
    });
  }

  if (
    vitima.hasComponent("minecraft:knockback_resistance") &&
    !voadores.has(vitima.typeId)
  ) {
    vitima.addEffect("levitation", 40, {
      amplifier: 0,
      showParticles: false
    });
  }

});