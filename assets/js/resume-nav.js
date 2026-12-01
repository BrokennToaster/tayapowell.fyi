/*
 * Enhance the resume section links with a dismissible mobile menu.
 * Without JavaScript, the links remain visible and usable.
 */
(() => {
	const nav = document.querySelector(".resume-nav");
	const toggle = document.getElementById("resume-nav-toggle");
	const links = document.getElementById("resume-nav-links");

	if (!nav || !toggle || !links) {
		return;
	}

	// Only collapse the links once this script is running, so they stay reachable without JavaScript.
	nav.classList.add("is-enhanced");

	// CSS reads is-open while assistive technology reads aria-expanded.
	function setOpen(open) {
		toggle.setAttribute("aria-expanded", String(open));
		links.classList.toggle("is-open", open);
	}

	toggle.addEventListener("click", () => {
		setOpen(toggle.getAttribute("aria-expanded") !== "true");
	});

	links.addEventListener("click", (event) => {
		if (event.target.closest("a")) {
			setOpen(false);
		}
	});

	document.addEventListener("click", (event) => {
		if (!nav.contains(event.target)) {
			setOpen(false);
		}
	});

	// Returning focus makes the menu easy to dismiss with a keyboard.
	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
			event.preventDefault();
			setOpen(false);
			toggle.focus();
		}
	});
})();
