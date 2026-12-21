"use strict";

// Game settings. This is the file to edit.
window.eaglercraftXOpts = {
	container: "game_frame",
	worldsDB: "worlds", // where worlds are saved in the browser; changing this hides existing worlds
	launchSkipCountdown: false, // set to true to skip the 5 second countdown
	relays: [
		{ addr: "wss://relay.eaglercraft.net/", comment: "Eaglercraft Shared World Relay", primary: true }
	]
};
