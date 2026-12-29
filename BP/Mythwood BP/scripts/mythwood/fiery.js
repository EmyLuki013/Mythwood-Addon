import { world, EquipmentSlot } from '@minecraft/server';

world.afterEvents.entityHitEntity.subscribe(e => {
    try {
        const atacante = e.damagingEntity;
        const atacado = e.hitEntity;

        if (getHandItem(atacante)?.typeId === 'mythwood:fiery_sword') {
            atacado.setOnFire(10);
        }
        else if (detectFullArmor(atacado, 'mythwood:fiery')) {
            atacante.setOnFire(10);
        }
    } catch (e) {
        //world.sendMessage(`${e}`);
    }
})

function getHandItem(player, slot = 'Mainhand') {
    const equippable = player.getComponent('minecraft:equippable');
    return equippable?.getEquipment(slot);
}

function detectFullArmor(source, armorName) {
    const equippable = source.getComponent("minecraft:equippable");

    if (!equippable) return false;
    const head = equippable.getEquipmentSlot(EquipmentSlot.Head);
    if (!head.hasItem()) return;
    const chest = equippable.getEquipmentSlot(EquipmentSlot.Chest);
    if (!chest.hasItem()) return;
    const legs = equippable.getEquipmentSlot(EquipmentSlot.Legs);
    if (!legs.hasItem()) return;
    const feet = equippable.getEquipmentSlot(EquipmentSlot.Feet);
    if (!feet.hasItem()) return;

    if (head?.typeId === `${armorName}_helmet` &&
        chest?.typeId === `${armorName}_chestplate` &&
        legs?.typeId === `${armorName}_leggings` &&
        feet?.typeId === `${armorName}_boots`) {
        return true;
    }

    return false;
}