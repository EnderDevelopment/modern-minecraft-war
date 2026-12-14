import { world, system, EquipmentSlot } from "@minecraft/server";

// ---------- Faction helpers ----------
const PLAYER_FACTION_TAG = "player_faction";
const ENEMY_FACTION_TAG = "enemy_faction";

function hasFamily(entity, family) {
  try {
    return entity.typeFamily?.includes?.(family) ?? entity.matches({ families: [family] });
  } catch {
    return false;
  }
}

function sameFaction(a, b) {
  const aPlayer = a.typeId === "minecraft:player";
  const bPlayer = b.typeId === "minecraft:player";
  if (aPlayer && bPlayer) return true;
  if (aPlayer) return hasFamily(b, PLAYER_FACTION_TAG);
  if (bPlayer) return hasFamily(a, PLAYER_FACTION_TAG);
  return (
    (hasFamily(a, PLAYER_FACTION_TAG) && hasFamily(b, PLAYER_FACTION_TAG)) ||
    (hasFamily(a, ENEMY_FACTION_TAG) && hasFamily(b, ENEMY_FACTION_TAG))
  );
}

// ---------- Weapon firing ----------
const GUN_ITEMS = {
  "dunkelheitmod:battle_rifle": { projectile: "dunkelheitmod:bullet", sound: "fire.assault_rifle" },
  "dunkelheitmod:pistol": { projectile: "dunkelheitmod:bullet", sound: "fire.pistol" }
};

world.beforeEvents.itemUse.subscribe((event) => {
  const item = event.itemStack;
  const gun = GUN_ITEMS[item.typeId];
  if (gun) {
    event.source.dimension.spawnEntity(gun.projectile, {
      x: event.source.location.x,
      y: event.source.location.y + 1.5,
      z: event.source.location.z
    });
    event.source.dimension.playSound(gun.sound, event.source.location);
  }
});

// ---------- Grenades ----------
world.beforeEvents.itemReleaseUse.subscribe((event) => {
  const id = event.itemStack?.typeId;
  const player = event.source;
  const dir = player.getViewDirection();
  const spawnLoc = {
    x: player.location.x + dir.x,
    y: player.location.y + 1.4,
    z: player.location.z + dir.z
  };
  if (id === "dunkelheitmod:grenade") {
    const proj = player.dimension.spawnEntity("dunkelheitmod:grenade_projectile", spawnLoc);
    proj.applyImpulse({ x: dir.x * 1.5, y: dir.y * 1.5 + 0.3, z: dir.z * 1.5 });
    system.runTimeout(() => explode(player.dimension, proj.location, 4, 3), 40);
  } else if (id === "dunkelheitmod:smoke_grenade") {
    const proj = player.dimension.spawnEntity("dunkelheitmod:smoke_projectile", spawnLoc);
    proj.applyImpulse({ x: dir.x * 1.2, y: dir.y * 1.2 + 0.3, z: dir.z * 1.2 });
    system.runTimeout(() => deploySmoke(player.dimension, proj.location), 40);
  }
});

function explode(dimension, loc, radius, damage) {
  dimension.createExplosion(loc, radius, { breaksBlocks: false, causesFire: false });
  for (const e of dimension.getEntities({ location: loc, distance: radius })) {
    if (e.typeId === "minecraft:player") continue;
    try { e.applyDamage(damage); } catch {}
  }
}

function deploySmoke(dimension, loc) {
  for (let t = 0; t < 12; t++) {
    system.runTimeout(() => {
      try {
        dimension.spawnParticle("minecraft:large_explosion", {
          x: loc.x + (Math.random() - 0.5) * 4,
          y: loc.y + Math.random() * 2,
          z: loc.z + (Math.random() - 0.5) * 4
        });
      } catch {}
    }, t * 10);
  }
  // Infantry inside the smoke take cover
  for (const e of dimension.getEntities({ location: loc, distance: 6 })) {
    if (hasFamily(e, "army_unit")) {
      try { e.addTag("in_cover"); system.runTimeout(() => e.removeTag("in_cover"), 100); } catch {}
    }
  }
}

// ---------- Drone spotter ----------
world.beforeEvents.itemUse.subscribe((event) => {
  if (event.itemStack.typeId !== "dunkelheitmod:drone_controller") return;
  const player = event.source;
  const drone = player.dimension.spawnEntity("dunkelheitmod:scout_drone", {
    x: player.location.x,
    y: player.location.y + 4,
    z: player.location.z
  });
  drone.teleport({ x: player.location.x, y: player.location.y + 6, z: player.location.z });
  system.runTimeout(() => {
    try {
      const enemies = player.dimension.getEntities({ location: player.location, distance: 32 });
      const spotted = enemies.filter(
        (e) => hasFamily(e, ENEMY_FACTION_TAG) && (hasFamily(e, "mob") || hasFamily(e, "vehicle"))
      );
      for (const e of spotted) {
        try {
          e.dimension.spawnParticle("minecraft:sonic_explosion", e.location);
        } catch {}
      }
      player.sendMessage(
        spotted.length > 0
          ? `Drone: ${spotted.length} hostile units spotted nearby.`
          : "Drone: area clear."
      );
      drone.kill();
    } catch {}
  }, 200);
});

// ---------- Army command via radio ----------
world.beforeEvents.itemUse.subscribe((event) => {
  if (event.itemStack.typeId !== "dunkelheitmod:military_radio") return;
  const player = event.source;
  const units = player.dimension
    .getEntities({ location: player.location, distance: 24 })
    .filter((e) => hasFamily(e, PLAYER_FACTION_TAG) && hasFamily(e, "army_unit"));
  // Officers rally the infantry around them
  for (const u of units) {
    if (hasFamily(u, "officer")) u.addTag("rally");
  }
  player.sendMessage(`Radio: ${units.length} units responding to command.`);
});

// ---------- Base capture with flag ----------
const CAPTURE_RADIUS = 24;
const RETAKE_DELAY_TICKS = 12000; // enemy counterattack delay

world.afterEvents.itemCompleteUse.subscribe((event) => {
  if (event.itemStack.typeId !== "dunkelheitmod:base_flag") return;
  const player = event.source;
  const loc = player.location;
  const enemies = player.dimension
    .getEntities({ location: loc, distance: CAPTURE_RADIUS })
    .filter((e) => hasFamily(e, ENEMY_FACTION_TAG) && hasFamily(e, "army_unit"));

  if (enemies.length > 0) {
    player.sendMessage("Base still defended: clear the guards before raising your flag.");
    return;
  }
  player.sendMessage("Base captured! Your faction now holds it. Expect a counterattack.");
  system.runTimeout(() => enemyCounterattack(player.dimension, loc), RETAKE_DELAY_TICKS);
});

function enemyCounterattack(dimension, loc) {
  for (let i = 0; i < 4; i++) {
    try {
      const x = loc.x + (Math.random() - 0.5) * 40;
      const z = loc.z + (Math.random() - 0.5) * 40;
      const officer = i === 0;
      const e = dimension.spawnEntity(
        officer ? "dunkelheitmod:enemy_officer" : "dunkelheitmod:enemy_infantry",
        { x, y: loc.y + 1, z }
      );
      e.addTag("counterattack");
    } catch {}
  }
  dimension.playSound("mob.wither.spawn", loc);
}

// ---------- Shooting guards makes the base faction hostile ----------
world.afterEvents.entityHurt.subscribe((event) => {
  const hurt = event.hurtEntity;
  const source = event.damageSource?.damagingEntity;
  if (!source || source.typeId !== "minecraft:player") return;
  if (hasFamily(hurt, ENEMY_FACTION_TAG)) {
    hurt.addTag("aggro");
    for (const ally of hurt.dimension.getEntities({ location: hurt.location, distance: 32 })) {
      if (hasFamily(ally, ENEMY_FACTION_TAG)) ally.addTag("aggro");
    }
  }
});

system.runInterval(() => {
  for (const dim of [world.getDimension("overworld"), world.getDimension("nether"), world.getDimension("the_end")]) {
    for (const e of dim.getEntities({ type: "dunkelheitmod:enemy_infantry" })) {
      if (e.hasTag("in_cover")) continue;
    }
  }
}, 100);
