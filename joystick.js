"use strict";

// Roblox-style joystick for phones and tablets. It replaces the game's arrow buttons.
// Turn it off in config.js to get the arrows back.
(function() {
	const cfg = window.mobileControls || {};
	const isTouch = navigator.maxTouchPoints > 0 && matchMedia("(pointer: coarse)").matches;
	if(!isTouch || cfg.joystick === false) return;

	// ---- Hide the arrow buttons ----
	// All touch buttons share one picture. Rub out the arrows and the sneak
	// button in the middle of them as the game loads it. The size identifies it.
	const TOUCH_PICTURE_BYTES = 13590;
	const ERASE = [[56, 0, 23, 89], [18, 0, 18, 36], [18, 108, 18, 36]]; // x, y, width, height
	const pictures = new Set();
	const createURL = URL.createObjectURL;
	URL.createObjectURL = function(blob) {
		const url = createURL.call(URL, blob);
		if(blob && blob.type === "image/png" && blob.size === TOUCH_PICTURE_BYTES) pictures.add(url);
		return url;
	};
	const drawImage = CanvasRenderingContext2D.prototype.drawImage;
	CanvasRenderingContext2D.prototype.drawImage = function(image) {
		drawImage.apply(this, arguments);
		if(pictures.size && image && pictures.has(image.src)) {
			for(const r of ERASE) this.clearRect(r[0], r[1], r[2], r[3]);
		}
	};

	// ---- Press the game's movement keys ----
	const KEYS = {
		forward: ["KeyW", "w", 87],
		left: ["KeyA", "a", 65],
		back: ["KeyS", "s", 83],
		right: ["KeyD", "d", 68],
		sprint: ["KeyR", "r", 82],
		sneak: ["ShiftLeft", "Shift", 16]
	};
	const down = new Set();
	function setKey(name, pressed) {
		if(down.has(name) === pressed) return;
		if(pressed) down.add(name); else down.delete(name);
		const k = KEYS[name];
		const e = new KeyboardEvent(pressed ? "keydown" : "keyup", {
			code: k[0], key: k[1], location: name === "sneak" ? 1 : 0, cancelable: true
		});
		Object.defineProperty(e, "which", { value: k[2] });
		Object.defineProperty(e, "keyCode", { value: k[2] });
		window.dispatchEvent(e);
	}

	// ---- The joystick ----
	const box = document.createElement("div");
	box.id = "joystick";
	box.hidden = true;
	box.innerHTML =
		'<div id="stickZone"></div>' +
		'<div id="stickBase"><div id="stickKnob"></div></div>' +
		'<button id="sneakButton" type="button" aria-pressed="false">Sneak</button>';
	const zone = box.querySelector("#stickZone");
	const base = box.querySelector("#stickBase");
	const knob = box.querySelector("#stickKnob");
	const sneak = box.querySelector("#sneakButton");

	let radius = 60; // how far the knob travels
	let home = { x: 0, y: 0 }; // where the joystick rests
	let center = home;
	let finger = null;

	function moveBase(p) {
		center = p;
		base.style.left = p.x + "px";
		base.style.top = p.y + "px";
	}

	function steer(e) {
		const dx = e.clientX - center.x;
		const dy = e.clientY - center.y;
		const dist = Math.hypot(dx, dy);
		const pull = Math.min(1, radius / (dist || 1));
		knob.style.transform = "translate(" + dx * pull + "px, " + dy * pull + "px)";

		// Eight directions. Ignore tiny movements near the middle.
		const moving = dist > radius * 0.25;
		const x = moving ? dx / dist : 0;
		const y = moving ? dy / dist : 0;
		setKey("forward", y < -0.38);
		setKey("back", y > 0.38);
		setKey("left", x < -0.38);
		setKey("right", x > 0.38);
		// Push past the edge, forward, to run
		const run = y < -0.7 && dist > radius * 1.15 && !down.has("sneak");
		setKey("sprint", run);
		base.classList.toggle("run", run);
	}

	function letGo() {
		finger = null;
		for(const k of ["forward", "back", "left", "right", "sprint"]) setKey(k, false);
		knob.style.transform = "";
		base.classList.remove("held", "run");
		moveBase(home);
	}

	function setSneak(on) {
		setKey("sneak", on);
		sneak.setAttribute("aria-pressed", String(on));
	}

	zone.addEventListener("pointerdown", function(e) {
		e.preventDefault();
		if(finger !== null) return;
		finger = e.pointerId;
		try { zone.setPointerCapture(finger); }catch(err) { /* finger already lifted */ }
		// Like Roblox, the joystick jumps to your thumb, but stays on the screen
		const edge = radius * 1.1;
		moveBase({
			x: Math.max(edge, e.clientX),
			y: Math.min(window.innerHeight - edge, e.clientY)
		});
		base.classList.add("held");
		steer(e);
	});
	zone.addEventListener("pointermove", function(e) {
		if(e.pointerId === finger) steer(e);
	});
	for(const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
		zone.addEventListener(type, function(e) {
			if(e.pointerId === finger) letGo();
		});
	}
	sneak.addEventListener("pointerdown", function(e) {
		e.preventDefault();
		setSneak(!down.has("sneak"));
	});
	box.addEventListener("contextmenu", function(e) { e.preventDefault(); });

	// Cover the old arrows, but leave the item bar free. One unit is one menu pixel.
	function layout(menuWidth, menuHeight) {
		const px = window.innerWidth / menuWidth;
		const w = 155 * px;
		const h = 155 * px;
		const barLeft = (menuWidth / 2 - 93) * px;
		const barTop = h - 24 * px;
		zone.style.width = w + "px";
		zone.style.height = h + "px";
		zone.style.clipPath = barLeft < w
			? "polygon(0 0, 100% 0, 100% " + barTop + "px, " + barLeft + "px " + barTop + "px, " + barLeft + "px 100%, 0 100%)"
			: "none";
		radius = Math.min(60, 38 * px);
		base.style.width = base.style.height = radius * 2 + "px";
		const roomy = barLeft > radius * 2.3; // enough space beside the item bar?
		home = {
			x: Math.max(radius * 1.3, 62 * px),
			y: window.innerHeight - (roomy ? Math.max(radius * 1.3, 62 * px) : 62 * px + radius * 1.1)
		};
		sneak.style.left = 112 * px + "px";
		sneak.style.bottom = 112 * px + "px";
		if(finger === null) moveBase(home);
	}

	let started = false;
	const opts = window.eaglercraftXOpts;
	const hooks = opts.hooks = opts.hooks || {};
	const previous = hooks.screenChanged;
	hooks.screenChanged = function(screen, menuWidth, menuHeight) {
		if(typeof previous === "function") previous.apply(this, arguments);
		if(screen) started = true;
		const playing = started && !screen; // no menu open
		if(!playing) {
			letGo();
			setSneak(false);
		}else {
			layout(menuWidth, menuHeight);
			if(!box.isConnected) document.body.appendChild(box);
		}
		box.hidden = !playing;
	};

	function stop() {
		letGo();
		setSneak(false);
	}
	window.addEventListener("blur", stop);
	document.addEventListener("visibilitychange", stop);
})();
