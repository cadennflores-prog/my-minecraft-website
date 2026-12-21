"use strict";

// Game settings. This is the file to edit.
window.eaglercraftXOpts = {
	container: "game_frame",
	worldsDB: "worlds", // where worlds are saved in the browser; changing this hides existing worlds
	launchSkipCountdown: false, // set to true to skip the 5 second countdown
	// Servers on the Multiplayer screen. "localhost" means a server running on this computer.
	servers: [
		{ addr: "ws://localhost:25565", name: "My Server" }
	],
	relays: [
		{ addr: "wss://relay.eaglercraft.net/", comment: "Eaglercraft Shared World Relay", primary: true }
	]
};

// FPS boost, for singleplayer and multiplayer.
window.fpsBoost = {
	enabled: true, // set to false to go back to how the game was before
	resolutionScale: 0.75, // 1 = sharpest, 0.75 = faster, 0.5 = fastest but blocky
	settings: {
		particles: 2, // 0 = all, 1 = decreased, 2 = minimal
		renderClouds: false,
		entityShadows: false,
		fxaa: 2, // edge smoothing: 0 = auto, 1 = on, 2 = off
		connectedTexturesOF: 0,
		customSkyOF: false
	}
};

// Phones and tablets
window.mobileControls = {
	joystick: true // set to false to use the game's arrow buttons instead
};
