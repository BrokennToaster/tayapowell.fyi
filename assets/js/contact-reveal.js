/*
 * Fill the contact buttons and provide the same email and phone number to
 * the resume and portfolio viewers.
 */
(() => {
	// The email and phone are split and rearranged to make casual scraping
	// harder. This does not make them secret: visitors can still read them.
	// To update a value, Base64-encode it, split the result into pieces, and
	// store those pieces in reverse order as shown below.
	const fragments = {
		email: ["LnBvd2VsbEBnbWFpbC5jb20=", "dGF5YS5y"],
		phone: ["OC0zNzIw", "NzM3LTIy"]
	};
	const decodeFragment = (key) => atob(fragments[key].slice().reverse().join(""));
	window.getResumeContactDetails = () => ({
		email: decodeFragment("email"),
		phone: decodeFragment("phone")
	});
	const revealButtons = document.querySelectorAll("[data-contact-toggle]:not([data-contact-bottom]):not(.bottom-contact-hide)");
	const contactDetails = document.getElementById("contact-details");
	const bottomDetails = document.getElementById("bottom-contact-details");
	const bottomLinks = bottomDetails?.querySelector(".bottom-contact-links");
	const bottomButton = document.querySelector("[data-contact-bottom]");
	const bottomHide = bottomDetails?.querySelector("[data-contact-toggle]");
	const topDetails = document.getElementById("top-contact-details");
	const topLinks = topDetails?.querySelector(".top-contact-links");
	const topHide = topDetails?.querySelector(".top-contact-hide");
	const topButton = document.querySelector(".top-bar [data-contact-toggle]");
	const mobileContact = matchMedia("(max-width: 767.98px)");
	let isExpanded = false;
	let wantsExpanded = true;
	// On mobile the top panel starts closed, independently of the floating default.
	let topOpened = false;
	let isFloating = false;
	let wasExpandedBeforePrint = false;

	function addContactLink(container, label, iconName, href, value) {
		const row = document.createElement("div");
		const link = document.createElement("a");
		const icon = document.createElement("i");

		link.href = href;
		link.setAttribute("aria-label", `${label}: ${value}`);
		icon.className = `bi ${iconName} me-1`;
		icon.setAttribute("aria-hidden", "true");
		link.append(icon, document.createTextNode(value));
		row.append(link);
		container.append(row);
	}

	// Rebuild the links when opening and update the buttons for screen readers.
	function setExpanded(expanded, rememberChoice = true) {
		const restoreTopFocus = expanded
			? document.activeElement === topButton
			: topDetails?.contains(document.activeElement);
		if (rememberChoice) {
			wantsExpanded = expanded;
			topOpened = expanded;
		}
		isExpanded = expanded;
		contactDetails.replaceChildren();

		if (expanded) {
			const { email, phone } = window.getResumeContactDetails();

			addContactLink(contactDetails, "Email", "bi-envelope", `mailto:${email}`, email);
			addContactLink(contactDetails, "Phone", "bi-telephone", `tel:${phone}`, phone);
			contactDetails.hidden = false;
		} else {
			contactDetails.hidden = true;
		}
		if (topDetails && topLinks) {
			topLinks.replaceChildren(...Array.from(contactDetails.childNodes, (node) => node.cloneNode(true)));
			topDetails.hidden = !expanded || (mobileContact.matches && isFloating);
		}

		revealButtons.forEach((button) => {
			button.setAttribute("aria-expanded", String(expanded && !(mobileContact.matches && isFloating)));
		});
		if (restoreTopFocus) (expanded ? topHide : topButton)?.focus({ preventScroll: true });
		// Desktop navigation mirrors the actual links and reveal state after this update.
		document.dispatchEvent(new CustomEvent("resume-contact-change", { detail: { expanded } }));
	}

	// The bottom contact button opens and closes independently of the top one.
	function setBottomExpanded(expanded) {
		if (!bottomDetails || !bottomLinks || !bottomButton || !bottomHide) return;
		const restoreFocus = expanded
			? document.activeElement === bottomButton
			: bottomDetails.contains(document.activeElement);
		bottomLinks.replaceChildren();
		if (expanded) {
			const { email, phone } = window.getResumeContactDetails();
			addContactLink(bottomLinks, "Email", "bi-envelope", `mailto:${email}`, email);
			addContactLink(bottomLinks, "Phone", "bi-telephone", `tel:${phone}`, phone);
		}
		bottomDetails.hidden = !expanded;
		bottomButton.hidden = expanded;
		bottomButton.setAttribute("aria-expanded", String(expanded));
		bottomHide.setAttribute("aria-expanded", String(expanded));
		if (restoreFocus) (expanded ? bottomHide : bottomButton).focus({ preventScroll: true });
	}
	bottomButton?.addEventListener("click", () => setBottomExpanded(true));
	bottomHide?.addEventListener("click", () => setBottomExpanded(false));
	setBottomExpanded(true);

	if (!contactDetails || revealButtons.length === 0) {
		return;
	}

	topHide?.addEventListener("click", () => setExpanded(false));

	revealButtons.forEach((button) => {
		button.addEventListener("click", () => {
			setExpanded(!isExpanded);
		});
	});
	window.setResumeContactExpanded = setExpanded;
	function updateAutomaticContact() {
		const expanded = mobileContact.matches
			? (isFloating ? wantsExpanded : topOpened)
			: wantsExpanded;
		setExpanded(expanded, false);
	}
	window.setResumeContactFloating = (floating) => {
		if (isFloating === floating) return;
		isFloating = floating;
		updateAutomaticContact();
	};
	updateAutomaticContact();
	mobileContact.addEventListener("change", updateAutomaticContact);

	// Show contact details on the printed page, then restore the previous state.
	window.addEventListener("beforeprint", () => {
		wasExpandedBeforePrint = isExpanded;
		if (!isExpanded) {
			setExpanded(true, false);
		}
	});

	window.addEventListener("afterprint", () => {
		if (!wasExpandedBeforePrint) {
			setExpanded(false, false);
		}
	});
})();