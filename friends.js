"use strict";

// "Join a friend" box on the main menu.
// The game can only open a friend's world while it is starting up, so
// clicking Join remembers the code, reloads the page, and goes straight there.
(function() {
	const CODE_KEY = "joinFriend.code";
	const MAIN_MENU = "net.minecraft.client.gui.GuiMainMenu";
	const opts = window.eaglercraftXOpts;

	// Did we just reload to join someone?
	try {
		const code = sessionStorage.getItem(CODE_KEY);
		sessionStorage.removeItem(CODE_KEY);
		if(code) {
			opts.joinWorld = code;
			window.joiningFriend = true; // game.js skips the countdown
		}
	}catch(e) {
		console.warn("Join a friend: storage is not available", e);
	}

	// The game asks "Leave site?" when the page reloads. Skip that only when joining
	// a friend: the box is only on the main menu, so there is no open world to lose.
	let leavingToJoin = false;
	window.addEventListener("beforeunload", function(e) {
		if(leavingToJoin) e.stopImmediatePropagation();
	});

	const box = document.createElement("form");
	box.id = "joinFriend";
	box.hidden = true;
	box.innerHTML =
		'<button id="joinToggle" type="button" aria-expanded="false">Join a friend</button>' +
		'<div id="joinFields">' +
		'<label for="joinCode">Join a friend</label>' +
		'<input id="joinCode" type="text" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Join code" aria-label="Join code" />' +
		'<button type="submit">Join</button>' +
		'<p id="joinMessage" role="status"></p>' +
		'</div>';
	const input = box.querySelector("#joinCode");
	const message = box.querySelector("#joinMessage");
	const toggle = box.querySelector("#joinToggle");

	function setOpen(open) {
		box.classList.toggle("open", open);
		toggle.setAttribute("aria-expanded", String(open));
	}

	// Keep typing in the box from also controlling the game
	for(const type of ["keydown", "keyup", "keypress"]) {
		box.addEventListener(type, function(e) { e.stopPropagation(); });
	}

	toggle.addEventListener("click", function() {
		const open = !box.classList.contains("open");
		setOpen(open);
		if(open) input.focus();
	});

	box.addEventListener("submit", function(e) {
		e.preventDefault();
		const code = input.value.trim();
		if(!code) {
			message.textContent = "Type a join code first.";
			input.focus();
			return;
		}
		try {
			sessionStorage.setItem(CODE_KEY, code);
		}catch(err) {
			message.textContent = "Your browser blocked this. Use Singleplayer > Join Shared World.";
			return;
		}
		leavingToJoin = true;
		location.reload();
	});

	// Put the box in the free space to the right of the menu buttons
	function place(menuWidth, menuHeight) {
		const px = window.innerWidth / menuWidth; // size of one menu pixel on the page
		const free = (menuWidth / 2 - 100) * px;
		const small = free < 175;
		const upright = small && menuHeight > menuWidth; // phone held upright: room is below the buttons
		const width = small ? 150 : Math.min(260, free - 30);
		box.classList.toggle("small", small);
		box.style.width = width + "px";
		box.style.right = (upright ? (window.innerWidth - width) / 2 : small ? 6 : (free - width) / 2) + "px";
		box.style.top = upright ? (menuHeight / 4 + 165) * px + "px" : small ? 20 * px + "px" : "50%";
		box.style.transform = small ? "none" : "translateY(-50%)";
	}

	let showTimer = 0;
	const hooks = opts.hooks = opts.hooks || {};
	const previous = hooks.screenChanged;
	hooks.screenChanged = function(screen, menuWidth, menuHeight) {
		if(typeof previous === "function") previous.apply(this, arguments);
		clearTimeout(showTimer);
		if(screen !== MAIN_MENU) {
			box.hidden = true;
			input.blur();
			setOpen(false);
			message.textContent = "";
			return;
		}
		place(menuWidth, menuHeight);
		// The menu flashes past while a world loads, so wait a moment
		showTimer = setTimeout(function() {
			if(!box.isConnected) document.body.appendChild(box);
			box.hidden = false;
		}, 200);
	};
})();
