// by Berg210
import { world } from "@minecraft/server";

const kaijus = new Set([
  "mythwood:centaurshroom",
  "mythwood:naga"
]);

const voadores = new Set([
  "210:nothing"
]);

const imunes = new Set([
  "210:nothing"
]);

const forçaBase = 0.06;

world.afterEvents.entityHitEntity.subscribe(event => {
  const atacante = event.damagingEntity;
  const vitima = event.hitEntity;

  if (!atacante || !vitima) return;
  if (!kaijus.has(atacante.typeId)) return;
  if (imunes.has(vitima.typeId)) return;

  const atacanteLoc = atacante.location;
  const vitimaLoc = vitima.location;

  const dx = vitimaLoc.x - atacanteLoc.x;
  const dz = vitimaLoc.z - atacanteLoc.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  const fatorProximidade = dist < 2 ? 1.5 : 1.0;
  const forçaEscalonada = forçaBase * fatorProximidade;

  // Vetor de direção horizontal normalizado
  const magnitude = Math.sqrt(dx * dx + dz * dz);
  const dirX = magnitude === 0 ? 0 : dx / magnitude;
  const dirZ = magnitude === 0 ? 0 : dz / magnitude;

  // 1. Knockback normal
  if (typeof vitima.applyKnockback === "function") {
    vitima.applyKnockback({ x: dirX * forçaEscalonada, z: dirZ * forçaEscalonada }, 1);
  }

  // 2. Knockback via velocidade
  if (typeof vitima.setVelocity === "function") {
    vitima.setVelocity({
      x: dirX * forçaEscalonada * 0.5,
      y: 0.9,
      z: dirZ * forçaEscalonada * 0.5
    });
  }

  // 3. Impulso adicional (evita jogadores)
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

  // 4. Levitação se tiver knockback_resistance e não for voador
  if (
    vitima.hasComponent("minecraft:knockback_resistance") &&
    !voadores.has(vitima.typeId)
  ) {
    vitima.addEffect("levitation", 40, { amplifier: 0, showParticles: false });
  }
});