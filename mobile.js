"use strict";

// Phone and tablet support. Computers skip all of this.
// The touch buttons themselves are part of the game.
(function() {
	const isTouch = navigator.maxTouchPoints > 0 && matchMedia("(pointer: coarse)").matches;
	if(!isTouch) return;

	const MAIN_MENU = "net.minecraft.client.gui.GuiMainMenu";
	const PAUSE_MENU = "net.minecraft.client.gui.GuiIngameMenu";
	const opts = window.eaglercraftXOpts;
	const root = document.documentElement;
	root.classList.add("touch");

	// 1. Bigger buttons. The game makes its menus larger once the picture is at
	//    least 640x480, so draw just enough pixels for that. fps-boost.js uses this.
	function updateRatio() {
		// Opening the keyboard shrinks the page; keep the picture the same size
		const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName);
		if(typing && window.touchPixelRatio) return;
		window.touchPixelRatio = Math.max(0.75, 640 / window.innerWidth, 480 / window.innerHeight) + 0.005;
	}
	updateRatio();
	window.addEventListener("resize", updateRatio);

	// 2. Fullscreen, turned sideways. Browsers only allow this right after a tap.
	const canFullscreen = !!root.requestFullscreen;
	async function goFullscreen() {
		if(!canFullscreen || document.fullscreenElement) return;
		try {
			await root.requestFullscreen({ navigationUI: "hide" });
			await screen.orientation.lock("landscape");
		}catch(e) {
			// Some phones allow only one of these, or neither. The game still works.
		}
	}

	// 3. Keep the screen from turning off while playing
	let wakeLock = null;
	async function keepAwake() {
		if(!navigator.wakeLock || document.visibilityState !== "visible" || (wakeLock && !wakeLock.released)) return;
		try {
			wakeLock = await navigator.wakeLock.request("screen");
		}catch(e) {
			// Not allowed right now, for example in battery saver
		}
	}
	document.addEventListener("visibilitychange", keepAwake);

	// 4. A fullscreen button on the main menu and pause menu
	const button = document.createElement("button");
	button.id = "fullscreenButton";
	button.type = "button";
	button.textContent = "Fullscreen";
	button.hidden = true;
	button.addEventListener("click", goFullscreen);
	let onMenu = false;
	function updateButton() {
		button.hidden = !onMenu || !canFullscreen || !!document.fullscreenElement;
		// Only add it once a menu is open: the game restyles anything on the page while it loads
		if(!button.hidden && !button.isConnected) document.body.appendChild(button);
	}
	document.addEventListener("fullscreenchange", updateButton);

	const hooks = opts.hooks = opts.hooks || {};
	const previous = hooks.screenChanged;
	hooks.screenChanged = function(screen) {
		if(typeof previous === "function") previous.apply(this, arguments);
		onMenu = screen === MAIN_MENU || screen === PAUSE_MENU;
		updateButton();
	};

	// 5. Start screen: wait for a tap instead of counting down, because
	//    fullscreen needs one. game.js reads waitForTap.
	window.waitForTap = true;
	window.addEventListener("DOMContentLoaded", function() {
		const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
		if(ios && !("Suspending" in WebAssembly)) {
			const note = document.createElement("p");
			note.id = "touchNote";
			note.textContent = "This game needs iOS 27 or newer. Update in Settings > General > Software Update.";
			document.querySelector(".launch_box").appendChild(note);
		}
		const play = document.getElementById("skipCountdown");
		play.textContent = "Tap to play";
		play.addEventListener("click", function() {
			goFullscreen();
			keepAwake();
		});
	});

	// After "Join a friend" the page reloads and skips the start screen,
	// so go back to fullscreen on the first tap instead.
	window.addEventListener("load", function() {
		if(!window.joiningFriend) return;
		window.addEventListener("touchend", function() {
			goFullscreen();
			keepAwake();
		}, { once: true, capture: true });
	});
})();
