"use strict";

// Each file in the data folder calls this. It puts the packed data on the page,
// where game/unpack.js looks for it. Done this way (not with fetch) so the game
// still works when index.html is opened with a double-click.
function addGameData(id, sizes, text) {
	const holder = document.createElement("script");
	holder.type = "application/octet-stream"; // plain data, the browser does not run it
	holder.id = id;
	for(const name in sizes) holder.setAttribute(name, sizes[name]);
	holder.textContent = text;
	document.head.appendChild(holder);
}
