import { world, system } from "@minecraft/server";
import * as Vector3 from "./vector3.js";

world.afterEvents.projectileHitEntity.subscribe(e => {
    try {
        const arrow = e.projectile;
        const hitEntity = e.getEntityHit()?.entity;
        if (!hitEntity) return;
        const l = hitEntity.location;

        //ICE ARROW
        if (arrow.typeId === 'mythwood:ice_arrow') {
            hitEntity.addEffect('minecraft:slow_falling', 200, { showParticles: false, amplifier: 255 });
            hitEntity.runCommand(`execute positioned ${l.x} ${l.y} ${l.z} run fill ~~~ ~~1~ mythwood:freezing_ice`)
        }
    } catch (e) {
        console.warn(e);
    }
});

world.afterEvents.entityHitEntity.subscribe(e => {
    const causer = e.damagingEntity;

    if (causer.typeId === 'mythwood:seeker_arrow') {
        causer.triggerEvent('mythwood:despawn');
    }
})

world.afterEvents.projectileHitEntity.subscribe(e => {
    const player = e.source;
    const proj = e.projectile;
    const hitEntity = e.getEntityHit()?.entity;
    if (!hitEntity) return;
    const dim = e.dimension;

    if (proj.typeId === 'mythwood:ender_arrow') {
        const playerLoc = player.location;
        const hitLoc = hitEntity.location;
        player.tryTeleport(hitLoc);
        hitEntity.tryTeleport(playerLoc);
        system.runTimeout(() => {
            dim.playSound('mob.shulker.teleport', playerLoc);
            dim.playSound('mob.shulker.teleport', hitLoc);
        }, 5);
    }
})

world.afterEvents.itemStopUse.subscribe(e => {
    const player = e.source;
    const item = e.itemStack;

    if (item.typeId === 'mythwood:tri_bow') {
        const offset = { x: 0, y: 0 + 1, z: 0 };
        const offset2 = { x: 0, y: 0 - 1, z: 0 };
        shootEntityFromPlayer('mythwood:tri_arrow', player, offset);
        shootEntityFromPlayer('mythwood:tri_arrow', player, offset2);
    }
})

function shootEntityFromPlayer(entityId, player, offset = { x: 0, y: 0, z: 0 }) {
    const direction = Vector3.fromRotation(player.getRotation());

    const base = player.location;

    const origin = {
        x: base.x + (offset.x ?? 0),
        y: base.y + (offset.y ?? 0),
        z: base.z + (offset.z ?? 0),
    };

    const spawn = {
        x: origin.x + direction.x * 2,
        y: origin.y + 1.5 + direction.y * 2,
        z: origin.z + direction.z * 2,
    };

    const projectile = player.dimension.spawnEntity(entityId, spawn);

    const vel = direction.multiply(4);

    projectile.applyImpulse(vel);
    projectile.setRotation(player.getRotation());
}