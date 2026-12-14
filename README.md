# Modern Minecraft War - Minecraft Bedrock Add-on

Modern Minecraft War (Dunkelheit Mod - Modern War) is a Minecraft Bedrock add-on that brings modern warfare into your world: two custom factions (yours and the enemy's), armed units such as friendly and enemy infantry and officers, a rideable APC, a flyable strike aircraft, a patrol boat, and a scout drone. It includes custom weapons (battle rifle, pistol), throwable grenades and smoke grenades, composite armor, crafting stations (worktable and weapon table), an army command radio, a military flag to found your own military, and a base capture system: clear the enemy guards, raise your base flag, and then defend the position against enemy counterattack squads sent to take it back.

## Install

1. Download the packed `.mcaddon` file from this repository after a successful build.
2. Open the file on a device running Minecraft Bedrock Edition - it imports the behavior pack and the resource pack automatically.
3. Create or edit a world and activate both packs under Add-Ons.
4. Enable Cheats and the Beta APIs experiment so the Script API logic can run.

## Use

1. Craft the Worktable (4 planks + 4 iron ingots) and the Weapon Table (2 iron + 1 diamond + 2 planks) and place them down.
2. At the worktable, craft the Military Flag (planks + iron + red dye) and the Military Radio (iron + redstone + copper). Use the Military Flag to found your military.
3. At the weapon table, craft the Battle Rifle, Pistol, Grenades, Smoke Grenade, Drone Controller, and the composite armor set (helmet, vest, leggings, boots).
4. At the worktable, craft vehicles, the strike aircraft, and the patrol boat using planks, iron and diamonds. Right-click the APC or patrol boat to ride it; right-click the aircraft to fly it.
5. Spawn friendly infantry and an officer (spawn eggs). Use the Military Radio to command nearby units - it reports how many units respond and rallies your officers and troops.
6. Right-click your officer to relay orders to nearby infantry (attack, follow, take cover, throw smoke). Infantry in smoke cover gets a cover bonus.
7. Throw grenades for explosive damage; throw smoke grenades to create cover clouds.
8. Use the Drone Controller to deploy a scout drone: it flies up, scans a 32-block radius, marks nearby enemies with a particle effect, and reports the count in chat, then despawns.
9. Build or place an enemy base and spawn enemy guards with spawn eggs. Craft a Base Flag, hold use inside the base: if enemy guards are still nearby, capture is blocked ("base still defended"). Once it is clear, the base is captured and an enemy counterattack squad spawns after a delay - defend your new base.
10. Shooting enemy units marks them and nearby allies as aggressive, so bases fight back when provoked.

## Notes and limitations

- Texture and sound files are referenced by the resource pack but the PNG/audio files themselves are not included; add your own textures at the referenced paths.
- World-generation structures (military base, air base, harbor) are not generated automatically; build bases by hand or with structure blocks and use spawn eggs for the guards.
- Weapon/gun firing, grenade physics, and unit balance have not been fully verified in-game; exact damage values may need tuning.
- Requires Minecraft Bedrock 1.26.40+ and the `@minecraft/server` 2.9.0 script module.

## License

Open source - see the repository for license details.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/c6c4d766-2a4d-4b85-9d20-ae20d34d9bfd?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=c6c4d766-2a4d-4b85-9d20-ae20d34d9bfd
