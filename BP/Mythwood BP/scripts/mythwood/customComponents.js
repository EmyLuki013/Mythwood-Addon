import { world, system } from "@minecraft/server";

system.beforeEvents.startup.subscribe(e => {
    e.blockComponentRegistry.registerCustomComponent('mythwood:freezing_ice', {
        onTick: e => {
            const dim = e.dimension;
            const loc = e.block.location;
            const entities = dim.getEntities({ maxDistance: 1, location: loc });

            entities.forEach(entity => {
                const freezeOffset = {
                    x: Math.floor(loc.x) + 0.5,
                    y: loc.y,
                    z: Math.floor(loc.z) + 0.5
                };

                entity.tryTeleport(freezeOffset);
                entity.clearVelocity();
            })
        },
        onPlace: e => {
            const dim = e.dimension;
            const block = e.block;

            dim.playSound('random.freezing', block.location);

            system.runTimeout(() => {
                block.setType('minecraft:air');
            }, 200);
        }
    });
});