"use strict";

// Countdown screen, then starts the game.
(function(){
	var launchInterval = -1;
	var launchCounter = 1;
	var launchCountdownNumberElement = null;
	var launchCountdownProgressElement = null;
	var launchSkipCountdown = false;

	var launchNow = function() {
		var el = document.getElementById("launch_countdown_screen");
		if(el && el.parentNode) el.parentNode.removeChild(el);
		document.body.style.backgroundColor = "black";
		// Let fps-boost.js finish changing the settings first
		Promise.resolve(window.fpsBoostReady).then(function() { main(); });
	};

	var launchTick = function() {
		launchCountdownNumberElement.innerText = "" + Math.floor(6.0 - launchCounter * 0.06);
		launchCountdownProgressElement.style.width = "" + launchCounter + "%";
		if(++launchCounter > 100 || launchSkipCountdown) {
			clearInterval(launchInterval);
			launchNow();
		}
	};

	window.addEventListener("load", function() {
		if(launchSkipCountdown || (window.eaglercraftXOpts && window.eaglercraftXOpts.launchSkipCountdown === true)) {
			launchNow();
			return;
		}
		launchCountdownNumberElement = document.getElementById("launchCountdownNumber");
		launchCountdownProgressElement = document.getElementById("launchCountdownProgress");
		launchInterval = setInterval(launchTick, 50);
		document.getElementById("skipCountdown").addEventListener("click", function() {
			clearInterval(launchInterval);
			launchNow();
		});

		// Join a friend: the game opens their shared world as soon as it loads
		var joinCode = document.getElementById("joinCode");
		joinCode.addEventListener("focus", function() {
			clearInterval(launchInterval); // don't start the game while someone is typing
		});
		document.getElementById("joinFriend").addEventListener("submit", function(e) {
			e.preventDefault();
			var code = joinCode.value.trim();
			if(!code) {
				document.getElementById("joinMessage").innerText = "Type a join code first.";
				joinCode.focus();
				return;
			}
			clearInterval(launchInterval);
			window.eaglercraftXOpts.joinWorld = code;
			launchNow();
		});
	});
})();
